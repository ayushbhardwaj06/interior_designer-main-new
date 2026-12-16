"use server";

import { headers } from "next/headers";
import { consumeRateLimit } from "@/lib/rate-limit";
import { sendContactNotification } from "@/lib/email";
import { prisma } from "@/lib/prisma";
import { Session } from "@/lib/auth";
import {
  ContactSchema,
  formatFieldErrors,
  type ContactResult,
  type ContactRow,
} from "@/schemas/contactSchema";

/**
 * Abusive payloads are rejected before zod touches them. The JSON representation
 * is measured because it approximates what crossed the wire; the cap is well
 * above the largest valid submission (a 5000-char message with escaping) and
 * well below the server-action body limit. Unserializable input is rejected.
 */
const MAX_PAYLOAD_CHARS = 16_384;

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
/** Per-IP submissions allowed in the window. */
const RATE_LIMIT_MAX_REQUESTS = 10;

const DUPLICATE_WINDOW_MS = 10 * 60 * 1000;
/** Reject once this many matching submissions already exist in the window. */
const DUPLICATE_MAX_RECENT = 3;

const INVALID_MESSAGE = "Please check the form and try again.";
const RATE_LIMITED_MESSAGE =
  "Too many requests. Please wait a few minutes and try again.";
const DUPLICATE_MESSAGE =
  "We already have your request. Please give us a little time to reply.";
const GENERIC_ERROR_MESSAGE =
  "Something went wrong on our end. Please try again shortly.";
const SUCCESS_MESSAGE =
  "Thanks, your enquiry is with the studio. We'll be in touch soon.";

function exceedsPayloadLimit(input: unknown): boolean {
  try {
    return JSON.stringify(input).length > MAX_PAYLOAD_CHARS;
  } catch {
    // Circular references, BigInt, etc. are never valid form submissions.
    return true;
  }
}

/**
 * First `X-Forwarded-For` hop, then `X-Real-IP`.
 *
 * XFF is only trustworthy when a proxy in front of the app overwrites it;
 * otherwise clients can spoof it. That is acceptable here because the limit is
 * best-effort abuse friction, and the duplicate throttle still guards the data.
 */
async function getClientIp(): Promise<string> {
  try {
    const requestHeaders = await headers();
    const forwarded = requestHeaders.get("x-forwarded-for");
    const firstHop = forwarded?.split(",")[0]?.trim();

    return firstHop || requestHeaders.get("x-real-ip")?.trim() || "unknown";
  } catch {
    // No request context / header failure: share one bucket and stay up.
    return "unknown";
  }
}

/** Log non-PII metadata only: Prisma messages can embed row values. */
function logContactFailure(error: unknown): void {
  const record =
    typeof error === "object" && error !== null
      ? (error as { code?: unknown; name?: unknown })
      : {};

  console.error("CONTACT_CREATE_FAILED", {
    code: typeof record.code === "string" ? record.code : "UNKNOWN",
    name: typeof record.name === "string" ? record.name : "UnknownError",
  });
}

export async function contactPost(input: unknown): Promise<ContactResult> {
  // 1. Payload size guard.
  if (exceedsPayloadLimit(input)) {
    return {
      success: false,
      message: "That submission is too large. Please shorten it and try again.",
      fieldErrors: {},
    };
  }

  // 2. Runtime validation: `input` is untrusted regardless of its static type.
  const parsed = ContactSchema.safeParse(input);

  if (!parsed.success) {
    const fieldErrors = formatFieldErrors(parsed.error);

    return {
      success: false,
      // Prefer a field message; fall back to the first issue so a rejection is
      // never reduced to a generic "check the form" with nothing to fix.
      message:
        Object.values(fieldErrors)[0] ??
        parsed.error.issues[0]?.message ??
        INVALID_MESSAGE,
      fieldErrors,
    };
  }

  const data = parsed.data;

  const now = Date.now();

  // 4. Best-effort per-IP sliding window (fails open internally).
  const rate = consumeRateLimit(`contact:${await getClientIp()}`, {
    limit: RATE_LIMIT_MAX_REQUESTS,
    windowMs: RATE_LIMIT_WINDOW_MS,
    now,
  });

  if (!rate.allowed) {
    return {
      success: false,
      message: RATE_LIMITED_MESSAGE,
      fieldErrors: {},
    };
  }

  try {
    // 5. Business-level duplicate throttle. Count + insert is not atomic, so a
    // burst can still race past this; the IP window covers the common case.
    const recentMatches = await prisma.contact.count({
      where: {
        createdAt: { gte: new Date(now - DUPLICATE_WINDOW_MS) },
        OR: [
          { phoneNumber: data.phoneNumber },
          ...(data.email
            ? [{ email: { equals: data.email, mode: "insensitive" as const } }]
            : []),
        ],
      },
    });

    if (recentMatches >= DUPLICATE_MAX_RECENT) {
      return {
        success: false,
        message: DUPLICATE_MESSAGE,
        fieldErrors: {},
      };
    }

    // 6. Insert, returning just the identifier the client needs.
    const created = await prisma.contact.create({
      data,
      select: { id: true },
    });

    // 7. Notify the studio by email (no-op until SMTP is configured).
    await sendContactNotification(data);

    return {
      success: true,
      message: SUCCESS_MESSAGE,
      id: created.id,
    };
  } catch (error) {
    logContactFailure(error);

    return {
      success: false,
      message: GENERIC_ERROR_MESSAGE,
      fieldErrors: {},
    };
  }
}

/**
 * Read endpoint for the dashboard inbox. Lives in the same server-action module
 * as `contactPost` so the contact surface has a single action module; it is a
 * read-only counterpart, not a write path.
 */
const MAX_ROWS = 1_000;

export async function getContacts(): Promise<ContactRow[]> {
  const session = await Session();

  if (!session || session.user.role !== "ADMIN") {
    throw new Error("You are not authorised to view enquiries.");
  }

  const contacts = await prisma.contact.findMany({
    orderBy: { createdAt: "desc" },
    take: MAX_ROWS,
    select: {
      id: true,
      name: true,
      email: true,
      phoneNumber: true,
      message: true,
      location: true,
      createdAt: true,
    },
  });

  return contacts.map((contact) => ({
    ...contact,
    createdAt: contact.createdAt.toISOString(),
  }));
}
