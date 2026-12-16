import { z } from "zod";

/**
 * Contact form contract shared by the server action and the client hook.
 *
 * This module is intentionally **not** a `"use server"` file: server-action
 * modules may only export async functions, so schemas, helpers and types live
 * here. The client imports types with `import type`, so zod is not bundled into
 * the browser build.
 */

const EMAIL_MAX = 254;
const PHONE_MAX = 20;
const MESSAGE_MAX = 5000;
const LOCATION_MAX = 150;

/**
 * C0/C1 control characters, excluding tab/LF/CR because multi-line messages
 * legitimately contain them. Null bytes and other control bytes are never
 * useful here and can confuse logs, SQL and downstream tooling.
 */
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/;

/** Common phone punctuation only: `+ - ( ) . /` and whitespace. */
const PHONE_CHARS = /^\+?[0-9\s()./-]+$/;

function hasControlChars(value: string): boolean {
  return CONTROL_CHARS.test(value);
}

/**
 * Store phones as digits with an optional leading `+`. This makes duplicate
 * lookups consistent ("+91 98765 43210" and "+919876543210" are one value)
 * while still preserving an explicit country-code marker.
 */
function normalizePhone(value: string): string {
  const digits = value.replace(/\D/g, "");
  return value.startsWith("+") ? `+${digits}` : digits;
}

export const ContactSchema = z.object({
  name: z
    .string({ error: "Name is required" })
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name cannot exceed 100 characters")
    .refine((value) => !hasControlChars(value), {
      message: "Name contains characters we can't accept",
    }),

  // `email` is nullable in the database, so an empty or absent value is valid.
  // Trim and lowercase before validating so pasted addresses are accepted and
  // duplicate detection compares one canonical form.
  email: z.preprocess(
    (value) => {
      if (typeof value !== "string") return value;
      const trimmed = value.trim().toLowerCase();
      return trimmed === "" ? undefined : trimmed;
    },
    z
      .email("Please enter a valid email address")
      .max(EMAIL_MAX, "That email address is too long")
      .optional(),
  ),

  // Validated on digit count rather than raw length, so "+91 98765 43210"
  // passes while "abcdefghij" and "1234 56789" are rejected. Letters and
  // non-phone symbols are rejected before the digit count is checked.
  phoneNumber: z
    .string({ error: "A phone number helps us reach you" })
    .trim()
    .min(1, "A phone number helps us reach you")
    .max(PHONE_MAX, "Phone number cannot exceed 20 characters")
    .refine((value) => PHONE_CHARS.test(value), {
      message: "Use digits, spaces and + - ( ) . / only",
    })
    .refine(
      (value) => {
        const digits = value.replace(/\D/g, "");
        return digits.length >= 10 && digits.length <= 15;
      },
      { message: "Enter a valid phone number with 10 to 15 digits" },
    )
    .transform(normalizePhone),

  message: z
    .string({ error: "Message is required" })
    .trim()
    .min(10, "Message must be at least 10 characters")
    .max(MESSAGE_MAX, "Message cannot exceed 5000 characters")
    .refine((value) => !hasControlChars(value), {
      message: "Message contains characters we can't accept",
    }),

  // Required by the schema, so it needs a floor as well as a ceiling.
  location: z
    .string({ error: "Which city or area is the space in?" })
    .trim()
    .min(2, "Which city or area is the space in?")
    .max(LOCATION_MAX, "Location cannot exceed 150 characters")
    .refine((value) => !hasControlChars(value), {
      message: "Location contains characters we can't accept",
    }),
});

export type ContactInput = z.infer<typeof ContactSchema>;

export type ContactField = keyof ContactInput;

export type ContactSuccess = {
  success: true;
  message: string;
  id: string;
};

export type ContactFailure = {
  success: false;
  message: string;
  fieldErrors: Partial<Record<ContactField, string>>;
};

export type ContactResult = ContactSuccess | ContactFailure;

/**
 * A single contact-form enquiry, shaped for the admin dashboard table.
 *
 * Dates cross the server-action boundary as ISO strings, hence `createdAt`
 * being a string here rather than a `Date`.
 */
export type ContactRow = {
  id: string;
  name: string;
  email: string | null;
  phoneNumber: string;
  message: string;
  location: string;
  createdAt: string;
};

/**
 * Collects the first message per top-level field, which is all a form needs to
 * highlight inputs. Messages come from the schema above, so they are safe to
 * show to users; raw issues/stacks must never cross the action boundary.
 *
 * Reading issues directly (instead of `z.flattenError`) keeps the keys checked
 * against `ContactSchema.shape`, so `ContactField` stays accurate.
 */
export function formatFieldErrors(
  error: z.ZodError,
): Partial<Record<ContactField, string>> {
  const result: Partial<Record<ContactField, string>> = {};

  for (const issue of error.issues) {
    const field = issue.path[0];
    if (
      typeof field !== "string" ||
      !Object.hasOwn(ContactSchema.shape, field) ||
      field in result
    ) {
      continue;
    }

    result[field as ContactField] = issue.message;
  }

  return result;
}
