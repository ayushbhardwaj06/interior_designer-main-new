"use server";

import { Session } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/schemas/categorySchema";
import {
  ProductSchema,
  type ProductField,
  type ProductInput,
  type ProductResult,
  type ProductRow,
} from "@/schemas/productSchema";

const GENERIC_ERROR_MESSAGE =
  "Something went wrong on our end. Please try again shortly.";

/**
 * Product management for the dashboard. Every function re-checks the admin
 * session (the dashboard layout also gates pages, but server actions are
 * callable from anywhere).
 */
async function requireAdmin(): Promise<void> {
  const session = await Session();

  if (!session || session.user.role !== "ADMIN") {
    throw new Error("You are not authorised to manage products.");
  }
}

/** Log non-PII metadata only, matching the category action's approach. */
function logProductFailure(error: unknown): void {
  const record =
    typeof error === "object" && error !== null
      ? (error as { code?: unknown; name?: unknown })
      : {};

  console.error("PRODUCT_WRITE_FAILED", {
    code: typeof record.code === "string" ? record.code : "UNKNOWN",
    name: typeof record.name === "string" ? record.name : "UnknownError",
  });
}

function failure(
  message: string,
  fieldErrors: Partial<Record<ProductField, string>> = {},
): ProductResult {
  return { success: false, message, fieldErrors };
}

function parseInput(
  input: unknown,
): { success: true; data: ProductInput } | { success: false; result: ProductResult } {
  const parsed = ProductSchema.safeParse(input);

  if (parsed.success) {
    return { success: true, data: parsed.data };
  }

  const fieldErrors: Partial<Record<ProductField, string>> = {};
  const fields: ProductField[] = [
    "title",
    "slug",
    "categoryId",
    "imageUrl",
    "location",
    "description",
  ];

  for (const issue of parsed.error.issues) {
    const field = issue.path[0];

    if (
      typeof field === "string" &&
      fields.includes(field as ProductField) &&
      !(field in fieldErrors)
    ) {
      fieldErrors[field as ProductField] = issue.message;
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
  let candidate = base || "product";
  let suffix = 2;

  for (;;) {
    const existing = await prisma.product.findFirst({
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

async function categoryExists(categoryId: string): Promise<boolean> {
  const category = await prisma.category.findUnique({
    where: { id: categoryId },
    select: { id: true },
  });

  return category !== null;
}

function toRow(product: {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  imageUrl: string;
  location: string | null;
  categoryId: string;
  createdAt: Date;
  updatedAt: Date;
  category: { name: string; slug: string };
}): ProductRow {
  return {
    id: product.id,
    title: product.title,
    slug: product.slug,
    description: product.description,
    imageUrl: product.imageUrl,
    location: product.location,
    categoryId: product.categoryId,
    categoryName: product.category.name,
    categorySlug: product.category.slug,
    createdAt: product.createdAt.toISOString(),
    updatedAt: product.updatedAt.toISOString(),
  };
}

export async function getProducts(): Promise<ProductRow[]> {
  await requireAdmin();

  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
    include: { category: { select: { name: true, slug: true } } },
  });

  return products.map(toRow);
}

/**
 * Public read for the frontend (homepage, products & services page).
 * Optionally filtered to one category. No admin session needed; consumed
 * via `usePublicProducts` (TanStack).
 */
export async function getPublicProducts(categoryId?: string): Promise<ProductRow[]> {
  const safeCategoryId =
    typeof categoryId === "string" && categoryId.trim() !== ""
      ? categoryId
      : undefined;

  const products = await prisma.product.findMany({
    where: safeCategoryId ? { categoryId: safeCategoryId } : {},
    orderBy: { createdAt: "desc" },
    include: { category: { select: { name: true, slug: true } } },
  });

  return products.map(toRow);
}

export async function createProduct(input: unknown): Promise<ProductResult> {
  await requireAdmin();

  const parsed = parseInput(input);
  if (!parsed.success) return parsed.result;

  try {
    if (!(await categoryExists(parsed.data.categoryId))) {
      return failure("Please choose a valid category.", {
        categoryId: "Please choose a valid category.",
      });
    }

    const slug = await uniqueSlug(
      parsed.data.slug ?? slugify(parsed.data.title),
    );

    await prisma.product.create({
      data: {
        title: parsed.data.title,
        slug,
        description: parsed.data.description ?? null,
        imageUrl: parsed.data.imageUrl,
        location: parsed.data.location ?? null,
        categoryId: parsed.data.categoryId,
      },
      select: { id: true },
    });

    return { success: true, message: "Product created." };
  } catch (error) {
    logProductFailure(error);
    return failure(GENERIC_ERROR_MESSAGE);
  }
}

export async function updateProduct(
  id: string,
  input: unknown,
): Promise<ProductResult> {
  await requireAdmin();

  if (typeof id !== "string" || id.trim() === "") {
    return failure(GENERIC_ERROR_MESSAGE);
  }

  const parsed = parseInput(input);
  if (!parsed.success) return parsed.result;

  try {
    const existing = await prisma.product.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existing) {
      return failure("That product no longer exists.");
    }

    if (!(await categoryExists(parsed.data.categoryId))) {
      return failure("Please choose a valid category.", {
        categoryId: "Please choose a valid category.",
      });
    }

    const slug = await uniqueSlug(
      parsed.data.slug ?? slugify(parsed.data.title),
      id,
    );

    await prisma.product.update({
      where: { id },
      data: {
        title: parsed.data.title,
        slug,
        description: parsed.data.description ?? null,
        imageUrl: parsed.data.imageUrl,
        location: parsed.data.location ?? null,
        categoryId: parsed.data.categoryId,
      },
      select: { id: true },
    });

    return { success: true, message: "Product updated." };
  } catch (error) {
    logProductFailure(error);
    return failure(GENERIC_ERROR_MESSAGE);
  }
}

export async function deleteProduct(id: string): Promise<ProductResult> {
  await requireAdmin();

  if (typeof id !== "string" || id.trim() === "") {
    return failure(GENERIC_ERROR_MESSAGE);
  }

  try {
    await prisma.product.delete({
      where: { id },
      select: { id: true },
    });

    return { success: true, message: "Product deleted." };
  } catch (error) {
    logProductFailure(error);
    return failure(GENERIC_ERROR_MESSAGE);
  }
}
