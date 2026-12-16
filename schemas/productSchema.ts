import { z } from "zod";

/**
 * Product contract shared by the server actions and the dashboard hook.
 * Kept out of `"use server"` files (same pattern as category/contact) so
 * types can live here serializably.
 */

export const ProductSchema = z.object({
  title: z
    .string({ error: "Product title is required" })
    .trim()
    .min(2, "Title must be at least 2 characters")
    .max(120, "Title cannot exceed 120 characters"),

  // Optional: leave blank and the server generates the slug from the title.
  slug: z.preprocess(
    (value) => {
      if (typeof value !== "string") return value;
      const trimmed = value.trim().toLowerCase();
      return trimmed === "" ? undefined : trimmed;
    },
    z
      .string()
      .max(120, "Slug cannot exceed 120 characters")
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Use lowercase letters, numbers and hyphens only",
      )
      .optional(),
  ),

  categoryId: z
    .string({ error: "Choose a category" })
    .trim()
    .min(1, "Choose a category"),

  imageUrl: z
    .string({ error: "Product image is required" })
    .trim()
    .min(1, "Product image is required")
    .url("Paste a valid image link (or pick one from Media)")
    .max(2048, "Image link is too long"),

  location: z.preprocess(
    (value) => {
      if (typeof value !== "string") return value;
      const trimmed = value.trim();
      return trimmed === "" ? undefined : trimmed;
    },
    z.string().max(150, "Location cannot exceed 150 characters").optional(),
  ),

  description: z.preprocess(
    (value) => {
      if (typeof value !== "string") return value;
      const trimmed = value.trim();
      return trimmed === "" ? undefined : trimmed;
    },
    z.string().max(500, "Description cannot exceed 500 characters").optional(),
  ),
});

export type ProductInput = z.infer<typeof ProductSchema>;

export type ProductField = keyof ProductInput;

export type ProductSuccess = {
  success: true;
  message: string;
};

export type ProductFailure = {
  success: false;
  message: string;
  fieldErrors: Partial<Record<ProductField, string>>;
};

export type ProductResult = ProductSuccess | ProductFailure;

/**
 * A product row as it crosses the server → client boundary, with its
 * category flattened in for display. Dates are ISO strings.
 */
export type ProductRow = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  imageUrl: string;
  location: string | null;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  createdAt: string;
  updatedAt: string;
};
