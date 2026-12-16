import { z } from "zod";

/**
 * Leads pipeline contract shared by the lead action and dashboard hook.
 * A "lead" is either a website Contact message or a product/category
 * Enquiry — both flow through the same stage pipeline in the dashboard.
 */

export const LEAD_STAGES = [
  "New",
  "Called",
  "Site Visit",
  "Converted",
  "Lost",
] as const;

export type LeadStage = (typeof LEAD_STAGES)[number];

export const LeadStageSchema = z.enum(LEAD_STAGES);

export const LeadStageUpdateSchema = z.object({
  kind: z.enum(["Contact", "Enquiry"]),
  id: z.string().trim().min(1, "Missing lead"),
  stage: LeadStageSchema,
});

export type LeadStageUpdateInput = z.infer<typeof LeadStageUpdateSchema>;

/**
 * A lead as it crosses the server → client boundary.
 * `createdAt` is an ISO string (Server Action payloads must be serializable).
 */
export type LeadRow = {
  id: string;
  kind: "Contact" | "Enquiry";
  name: string;
  phoneNumber: string;
  location: string;
  /** Contact message excerpt, or the product/category enquired about. */
  subject: string;
  categoryName: string | null;
  stage: LeadStage;
  createdAt: string;
};
