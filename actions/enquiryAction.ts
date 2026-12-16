"use server";

import { headers } from "next/headers";
import { consumeRateLimit } from "@/lib/rate-limit";
import { sendEnquiryNotification } from "@/lib/email";
import { prisma } from "@/lib/prisma";
import { Session } from "@/lib/auth";
import {
  EnquirySchema,
  type EnquiryField,
  type EnquiryInput,
  type EnquiryResult,
  type EnquiryRow,
} from "@/schemas/enquirySchema";

/**
 * Product/category enquiries — stored in their own `Enquiry` table and
 * worked from `/dashboard/enquiries`, separately from website Contact
 * messages. Visitors send only name, phone number and location; the
 * subject (product/category) is attached by the page they enquired from.
 */

const MAX_PAYLOAD_CHARS = 4_096;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 10;

const SUCCESS_MESSAGE = "Enquiry sent! We'll contact you soon.";
const GENERIC_ERROR_MESSAGE =
  "Something went wrong on our end. Please try again shortly.";

function exceedsPayloadLimit(input: unknown): boolean {
  try {
    return JSON.stringify(input).length > MAX_PAYLOAD_CHARS;
  } catch {
    return true;
  }
}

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

/** Log non-PII metadata only, matching the contact action's approach. */
function logEnquiryFailure(error: unknown): void {
  const record =
    typeof error === "object" && error !== null
      ? (error as { code?: unknown; name?: unknown })
      : {};

  console.error("ENQUIRY_WRITE_FAILED", {
    code: typeof record.code === "string" ? record.code : "UNKNOWN",
    name: typeof record.name === "string" ? record.name : "UnknownError",
  });
}

async function requireAdmin(): Promise<void> {
  const session = await Session();

  if (!session || session.user.role !== "ADMIN") {
    throw new Error("You are not authorised to view enquiries.");
  }
}

export async function createEnquiry(input: unknown): Promise<EnquiryResult> {
  if (exceedsPayloadLimit(input)) {
    return {
      success: false,
      message: "That submission is too large. Please shorten it and try again.",
      fieldErrors: {},
    };
  }

  const rate = consumeRateLimit(`enquiry:${await getClientIp()}`, {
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

  const parsed = EnquirySchema.safeParse(input);

  if (!parsed.success) {
    const fieldErrors: Partial<Record<EnquiryField, string>> = {};

    for (const issue of parsed.error.issues) {
      const field = issue.path[0];

      if (
        (field === "name" || field === "phoneNumber" || field === "location") &&
        !(field in fieldErrors)
      ) {
        fieldErrors[field] = issue.message;
      }
    }

    return {
      success: false,
      message:
        Object.values(fieldErrors)[0] ??
        parsed.error.issues[0]?.message ??
        "Please check the form and try again.",
      fieldErrors,
    };
  }

  const data: EnquiryInput = parsed.data;

  try {
    await prisma.enquiry.create({
      data: {
        name: data.name,
        phoneNumber: data.phoneNumber,
        location: data.location,
        subjectType: data.subjectType,
        subjectTitle: data.subjectTitle,
        categoryName: data.categoryName ?? null,
        productId: data.productId ?? null,
        categoryId: data.categoryId ?? null,
      },
      select: { id: true },
    });

    await sendEnquiryNotification(data);

    return { success: true, message: SUCCESS_MESSAGE };
  } catch (error) {
    logEnquiryFailure(error);

    return {
      success: false,
      message: GENERIC_ERROR_MESSAGE,
      fieldErrors: {},
    };
  }
}

/** Read endpoint for the dashboard enquiries route (newest first). */
const MAX_ROWS = 1_000;

export async function getEnquiries(): Promise<EnquiryRow[]> {
  await requireAdmin();

  const enquiries = await prisma.enquiry.findMany({
    orderBy: { createdAt: "desc" },
    take: MAX_ROWS,
  });

  return enquiries.map((enquiry) => ({
    ...enquiry,
    createdAt: enquiry.createdAt.toISOString(),
  }));
}

export async function deleteEnquiry(id: string): Promise<EnquiryResult> {
  await requireAdmin();

  if (typeof id !== "string" || id.trim() === "") {
    return {
      success: false,
      message: GENERIC_ERROR_MESSAGE,
      fieldErrors: {},
    };
  }

  try {
    await prisma.enquiry.delete({
      where: { id },
      select: { id: true },
    });

    return { success: true, message: "Enquiry deleted." };
  } catch (error) {
    logEnquiryFailure(error);

    return {
      success: false,
      message: GENERIC_ERROR_MESSAGE,
      fieldErrors: {},
    };
  }
}
