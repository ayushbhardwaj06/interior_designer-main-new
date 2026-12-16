"use server";

import { prisma } from "@/lib/prisma";
import { Session } from "@/lib/auth";
import {
  LEAD_STAGES,
  LeadStageUpdateSchema,
  type LeadRow,
  type LeadStage,
} from "@/schemas/leadSchema";

const GENERIC_ERROR_MESSAGE =
  "Something went wrong on our end. Please try again shortly.";

/**
 * Leads pipeline backend. Combines website Contact messages and
 * product/category Enquiries into one board, each carrying a `stage`
 * the studio moves them through: New → Called → Site Visit → Converted
 * (or Lost).
 */

const MAX_PER_SOURCE = 500;

async function requireAdmin(): Promise<void> {
  const session = await Session();

  if (!session || session.user.role !== "ADMIN") {
    throw new Error("You are not authorised to view the pipeline.");
  }
}

function normalizeStage(value: string | null | undefined): LeadStage {
  return (LEAD_STAGES as readonly string[]).includes(value ?? "")
    ? (value as LeadStage)
    : "New";
}

export async function getPipelineLeads(): Promise<LeadRow[]> {
  await requireAdmin();

  const [contacts, enquiries] = await Promise.all([
    prisma.contact.findMany({
      orderBy: { createdAt: "desc" },
      take: MAX_PER_SOURCE,
    }),
    prisma.enquiry.findMany({
      orderBy: { createdAt: "desc" },
      take: MAX_PER_SOURCE,
    }),
  ]);

  const leads: LeadRow[] = [
    ...contacts.map((contact) => ({
      id: contact.id,
      kind: "Contact" as const,
      name: contact.name,
      phoneNumber: contact.phoneNumber,
      location: contact.location,
      subject: contact.message,
      categoryName: null,
      stage: normalizeStage(contact.stage),
      createdAt: contact.createdAt.toISOString(),
    })),
    ...enquiries.map((enquiry) => ({
      id: enquiry.id,
      kind: "Enquiry" as const,
      name: enquiry.name,
      phoneNumber: enquiry.phoneNumber,
      location: enquiry.location,
      subject: enquiry.subjectTitle,
      categoryName: enquiry.categoryName,
      stage: normalizeStage(enquiry.stage),
      createdAt: enquiry.createdAt.toISOString(),
    })),
  ];

  leads.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return leads;
}

export async function updateLeadStage(
  input: unknown,
): Promise<{ success: true } | { success: false; message: string }> {
  await requireAdmin();

  const parsed = LeadStageUpdateSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message:
        parsed.error.issues[0]?.message ?? "Please check and try again.",
    };
  }

  const { kind, id, stage } = parsed.data;

  try {
    if (kind === "Contact") {
      await prisma.contact.update({
        where: { id },
        data: { stage },
        select: { id: true },
      });
    } else {
      await prisma.enquiry.update({
        where: { id },
        data: { stage },
        select: { id: true },
      });
    }

    return { success: true };
  } catch {
    return { success: false, message: GENERIC_ERROR_MESSAGE };
  }
}
