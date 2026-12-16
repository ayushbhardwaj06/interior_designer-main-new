import { z } from "zod";

/**
 * Category contract shared by the server actions and the dashboard hook.
 * Kept out of `"use server"` files (same pattern as contact/newsletter) so
 * types and helpers can live here while the action module only exports
 * async functions.
 */

export const CategorySchema = z.object({
  name: z
    .string({ error: "Category name is required" })
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(80, "Name cannot exceed 80 characters"),

  // Optional: leave blank and the server generates the slug from the name.
  slug: z.preprocess(
    (value) => {
      if (typeof value !== "string") return value;
      const trimmed = value.trim().toLowerCase();
      return trimmed === "" ? undefined : trimmed;
    },
    z
      .string()
      .max(80, "Slug cannot exceed 80 characters")
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Use lowercase letters, numbers and hyphens only",
      )
      .optional(),
  ),

  description: z.preprocess(
    (value) => {
      if (typeof value !== "string") return value;
      const trimmed = value.trim();
      return trimmed === "" ? undefined : trimmed;
    },
    z.string().max(300, "Description cannot exceed 300 characters").optional(),
  ),

  // Optional category photo, picked from the Media library in the dashboard.
  imageUrl: z.preprocess(
    (value) => {
      if (typeof value !== "string") return value;
      const trimmed = value.trim();
      return trimmed === "" ? undefined : trimmed;
    },
    z
      .string()
      .url("Please pick a valid image from the Media library")
      .max(2048, "Image link is too long")
      .optional(),
  ),
});

export type CategoryInput = z.infer<typeof CategorySchema>;

export type CategoryField = keyof CategoryInput;

export type CategorySuccess = {
  success: true;
  message: string;
};

export type CategoryFailure = {
  success: false;
  message: string;
  fieldErrors: Partial<Record<CategoryField, string>>;
};

export type CategoryResult = CategorySuccess | CategoryFailure;

/**
 * A category row as it crosses the server → client boundary. Dates are ISO
 * strings because Server Action payloads must be serializable.
 */
export type CategoryRow = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  createdAt: string;
  updatedAt: string;
};

/**
 * A category as the public frontend needs it: cover photo resolved
 * (category photo, else its newest product photo) plus the product count.
 */
export type PublicCategoryRow = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  coverImage: string | null;
  productCount: number;
  createdAt: string;
};

/** "Living Room Ideas!" → "living-room-ideas" */
export function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}
