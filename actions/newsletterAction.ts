"use server";

import { headers } from "next/headers";
import { consumeRateLimit } from "@/lib/rate-limit";
import { sendSubscriberNotification } from "@/lib/email";
import { prisma } from "@/lib/prisma";
import { Session } from "@/lib/auth";
import {
  NewsletterSchema,
  type NewsletterResult,
  type NewsletterRow,
} from "@/schemas/newsletterSchema";

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 10;
const SUCCESS_MESSAGE = "Thanks for subscribing. We'll be in touch soon.";
const GENERIC_ERROR_MESSAGE =
  "Something went wrong on our end. Please try again shortly.";

async function getClientIp(): Promise<string> {
  try {
    const requestHeaders = await headers();
    const forwarded = requestHeaders.get("x-forwarded-for");
    const firstHop = forwarded?.split(",")[0]?.trim();

    return firstHop || requestHeaders.get("x-real-ip")?.trim() || "unknown";
  } catch {
    return "unknown";
  }
}

/**
 * Newsletter signup. Accepts the subscriber email and persists it once the
 * `Newsletter` model exists (rows land in the `newsletter` table).
 */
export async function newsletterSubscribe(
  input: unknown,
): Promise<NewsletterResult> {
  const rate = consumeRateLimit(`newsletter:${await getClientIp()}`, {
    limit: RATE_LIMIT_MAX_REQUESTS,
    windowMs: RATE_LIMIT_WINDOW_MS,
  });

  if (!rate.allowed) {
    return {
      success: false,
      message: "Too many requests. Please wait a few minutes and try again.",
      fieldErrors: {},
    };
  }

  const parsed = NewsletterSchema.safeParse(input);

  if (!parsed.success) {
    const fieldErrors = { email: parsed.error.issues[0]?.message ?? "Please enter a valid email address." };

    return {
      success: false,
      message: fieldErrors.email,
      fieldErrors,
    };
  }

  try {
    // Persist the subscriber now that the `Newsletter` model exists.
    await prisma.newsletter.create({
      data: { email: parsed.data.email },
      select: { id: true },
    });

    await sendSubscriberNotification(parsed.data.email);

    return { success: true, message: SUCCESS_MESSAGE };
  } catch (error) {
    console.error("NEWSLETTER_CREATE_FAILED", {
      code: typeof (error as { code?: unknown })?.code === "string" ? (error as { code: string }).code : "UNKNOWN",
    });

    return {
      success: false,
      message: GENERIC_ERROR_MESSAGE,
      fieldErrors: {},
    };
  }
}

/**
 * Read endpoint for the dashboard subscriber list. Lives in the same
 * server-action module as `newsletterSubscribe` (mirroring `getContacts` in
 * `contactAction.ts`), so the newsletter surface has a single action module.
 * Server Actions are callable from anywhere, so the admin check is repeated
 * here even though `app/dashboard/layout.tsx` also redirects non-admins.
 */
const MAX_ROWS = 1_000;

export async function getNewsletters(): Promise<NewsletterRow[]> {
  const session = await Session();

  if (!session || session.user.role !== "ADMIN") {
    throw new Error("You are not authorised to view subscribers.");
  }

  const subscribers = await prisma.newsletter.findMany({
    orderBy: { createdAt: "desc" },
    take: MAX_ROWS,
    select: {
      id: true,
      email: true,
      createdAt: true,
    },
  });

  return subscribers.map((subscriber) => ({
    ...subscriber,
    createdAt: subscriber.createdAt.toISOString(),
  }));
}
