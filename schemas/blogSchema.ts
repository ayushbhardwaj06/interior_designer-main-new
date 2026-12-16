import { z } from "zod";

/**
 * Blog contract shared by the server actions and the dashboard/public
 * hooks. Kept out of `"use server"` files (same pattern as product/
 * category) so types live here serializably.
 */

export const BlogStatusSchema = z.enum(["Draft", "Published"]);

export const BlogPostSchema = z.object({
  title: z
    .string({ error: "Title is required" })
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

  excerpt: z.preprocess(
    (value) => {
      if (typeof value !== "string") return value;
      const trimmed = value.trim();
      return trimmed === "" ? undefined : trimmed;
    },
    z.string().max(300, "Excerpt cannot exceed 300 characters").optional(),
  ),

  content: z
    .string({ error: "Write something for this article" })
    .trim()
    .min(1, "Write something for this article")
    .max(20000, "Article is too long (max 20,000 characters)"),

  // Optional cover photo, picked from the Media library in the dashboard.
  coverImage: z.preprocess(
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

  status: BlogStatusSchema.optional(),
});

export type BlogInput = z.infer<typeof BlogPostSchema>;

export type BlogField = keyof BlogInput;

export type BlogStatus = z.infer<typeof BlogStatusSchema>;

export type BlogSuccess = {
  success: true;
  message: string;
};

export type BlogFailure = {
  success: false;
  message: string;
  fieldErrors: Partial<Record<BlogField, string>>;
};

export type BlogResult = BlogSuccess | BlogFailure;

/**
 * A blog post row as it crosses the server → client boundary.
 * Dates are ISO strings (or null) because Server Action payloads
 * must be serializable.
 */
export type BlogRow = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  coverImage: string | null;
  status: BlogStatus;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

/** Listing shape for the public /blog page (no heavy content field). */
export type PublicBlogRow = Omit<BlogRow, "content">;
