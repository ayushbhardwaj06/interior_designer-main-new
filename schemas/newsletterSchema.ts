import { z } from "zod";

const EMAIL_MAX = 254;

/**
 * Newsletter signup contract, shared by the server action and the client hook.
 * Kept out of `"use server"` files on purpose (same as the contact schema) so
 * types/helpers can live here while the action module only exports async fns.
 */

export const NewsletterSchema = z.object({
  email: z.preprocess(
    (value) => (typeof value === "string" ? value.trim().toLowerCase() : value),
    z.email("Please enter a valid email address"),
  ),
});

export type NewsletterInput = z.infer<typeof NewsletterSchema>;

export type NewsletterSuccess = {
  success: true;
  message: string;
};

export type NewsletterFailure = {
  success: false;
  message: string;
  fieldErrors: { email?: string };
};

export type NewsletterResult = NewsletterSuccess | NewsletterFailure;

/**
 * A subscriber row as it crosses the server → client boundary.
 * `createdAt` is an ISO string because Server Action payloads must be
 * serializable.
 */
export type NewsletterRow = {
  id: string;
  email: string;
  createdAt: string;
};
