"use server";

import { Session } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  CategorySchema,
  slugify,
  type CategoryField,
  type CategoryInput,
  type CategoryResult,
  type CategoryRow,
  type PublicCategoryRow,
} from "@/schemas/categorySchema";

const GENERIC_ERROR_MESSAGE =
  "Something went wrong on our end. Please try again shortly.";

/**
 * Category management for the dashboard. Every function re-checks the admin
 * session (dashboard layout also gates pages, but server actions are
 * callable from anywhere).
 */
async function requireAdmin(): Promise<void> {
  const session = await Session();

  if (!session || session.user.role !== "ADMIN") {
    throw new Error("You are not authorised to manage categories.");
  }
}

/** Log non-PII metadata only, matching the contact action's approach. */
function logCategoryFailure(error: unknown): void {
  const record =
    typeof error === "object" && error !== null
      ? (error as { code?: unknown; name?: unknown })
      : {};

  console.error("CATEGORY_WRITE_FAILED", {
    code: typeof record.code === "string" ? record.code : "UNKNOWN",
    name: typeof record.name === "string" ? record.name : "UnknownError",
  });
}

function failure(
  message: string,
  fieldErrors: Partial<Record<CategoryField, string>> = {},
): CategoryResult {
  return { success: false, message, fieldErrors };
}

function parseInput(
  input: unknown,
): { success: true; data: CategoryInput } | { success: false; result: CategoryResult } {
  const parsed = CategorySchema.safeParse(input);

  if (parsed.success) {
    return { success: true, data: parsed.data };
  }

  const fieldErrors: Partial<Record<CategoryField, string>> = {};

  for (const issue of parsed.error.issues) {
    const field = issue.path[0];

    if (
      typeof field === "string" &&
      (field === "name" ||
        field === "slug" ||
        field === "description" ||
        field === "imageUrl") &&
      !(field in fieldErrors)
    ) {
      fieldErrors[field] = issue.message;
    }
  }

  return {
    success: false,
    result: {
      success: false,
      message:
        Object.values(fieldErrors)[0] ??
        parsed.error.issues[0]?.message ??
        "Please check the form and try again.",
      fieldErrors,
    },
  };
}

/** Base slug from the input, suffixed (-2, -3…) until it is free. */
async function uniqueSlug(base: string, excludeId?: string): Promise<string> {
  let candidate = base || "category";
  let suffix = 2;

  for (;;) {
    const existing = await prisma.category.findFirst({
      where: {
        slug: candidate,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: { id: true },
    });

    if (!existing) return candidate;

    candidate = `${base}-${suffix}`;
    suffix += 1;
  }
}

async function nameTaken(name: string, excludeId?: string): Promise<boolean> {
  const existing = await prisma.category.findFirst({
    where: {
      name: { equals: name, mode: "insensitive" },
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
    select: { id: true },
  });

  return existing !== null;
}

function toRow(category: {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
}): CategoryRow {
  return {
    ...category,
    createdAt: category.createdAt.toISOString(),
    updatedAt: category.updatedAt.toISOString(),
  };
}

export async function getCategories(): Promise<CategoryRow[]> {
  await requireAdmin();

  const categories = await prisma.category.findMany({
    orderBy: { createdAt: "asc" },
  });

  return categories.map(toRow);
}

/**
 * Public read for the frontend (homepage, categories page, footer).
 * No admin session needed; consumed via `usePublicCategories` (TanStack).
 */
export async function getPublicCategories(): Promise<PublicCategoryRow[]> {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: {
      products: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { imageUrl: true },
      },
      _count: { select: { products: true } },
    },
  });

  return categories.map((category) => ({
    id: category.id,
    name: category.name,
    slug: category.slug,
    description: category.description,
    coverImage: category.imageUrl ?? category.products[0]?.imageUrl ?? null,
    productCount: category._count.products,
    createdAt: category.createdAt.toISOString(),
  }));
}

export async function createCategory(input: unknown): Promise<CategoryResult> {
  await requireAdmin();

  const parsed = parseInput(input);
  if (!parsed.success) return parsed.result;

  try {
    if (await nameTaken(parsed.data.name)) {
      return failure("A category with this name already exists.", {
        name: "A category with this name already exists.",
      });
    }

    const slug = await uniqueSlug(
      parsed.data.slug ?? slugify(parsed.data.name),
    );

    await prisma.category.create({
      data: {
        name: parsed.data.name,
        slug,
        description: parsed.data.description ?? null,
        imageUrl: parsed.data.imageUrl ?? null,
      },
      select: { id: true },
    });

    return { success: true, message: "Category created." };
  } catch (error) {
    logCategoryFailure(error);
    return failure(GENERIC_ERROR_MESSAGE);
  }
}

export async function updateCategory(
  id: string,
  input: unknown,
): Promise<CategoryResult> {
  await requireAdmin();

  if (typeof id !== "string" || id.trim() === "") {
    return failure(GENERIC_ERROR_MESSAGE);
  }

  const parsed = parseInput(input);
  if (!parsed.success) return parsed.result;

  try {
    const existing = await prisma.category.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existing) {
      return failure("That category no longer exists.");
    }

    if (await nameTaken(parsed.data.name, id)) {
      return failure("A category with this name already exists.", {
        name: "A category with this name already exists.",
      });
    }

    const slug = await uniqueSlug(
      parsed.data.slug ?? slugify(parsed.data.name),
      id,
    );

    await prisma.category.update({
      where: { id },
      data: {
        name: parsed.data.name,
        slug,
        description: parsed.data.description ?? null,
        imageUrl: parsed.data.imageUrl ?? null,
      },
      select: { id: true },
    });

    return { success: true, message: "Category updated." };
  } catch (error) {
    logCategoryFailure(error);
    return failure(GENERIC_ERROR_MESSAGE);
  }
}

export async function deleteCategory(id: string): Promise<CategoryResult> {
  await requireAdmin();

  if (typeof id !== "string" || id.trim() === "") {
    return failure(GENERIC_ERROR_MESSAGE);
  }

  try {
    await prisma.category.delete({
      where: { id },
      select: { id: true },
    });

    return { success: true, message: "Category deleted." };
  } catch (error) {
    logCategoryFailure(error);
    return failure(GENERIC_ERROR_MESSAGE);
  }
}
