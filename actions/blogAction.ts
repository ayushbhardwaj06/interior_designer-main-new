"use server";

import { Session } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/schemas/categorySchema";
import {
  BlogPostSchema,
  type BlogField,
  type BlogInput,
  type BlogResult,
  type BlogRow,
  type BlogStatus,
  type PublicBlogRow,
} from "@/schemas/blogSchema";

const GENERIC_ERROR_MESSAGE =
  "Something went wrong on our end. Please try again shortly.";

/**
 * Blog management for the dashboard + public reads for /blog. Write
 * functions re-check the admin session (dashboard layout also gates
 * pages, but server actions are callable from anywhere).
 */
async function requireAdmin(): Promise<void> {
  const session = await Session();

  if (!session || session.user.role !== "ADMIN") {
    throw new Error("You are not authorised to manage blog posts.");
  }
}

/** Log non-PII metadata only, matching the other actions' approach. */
function logBlogFailure(error: unknown): void {
  const record =
    typeof error === "object" && error !== null
      ? (error as { code?: unknown; name?: unknown })
      : {};

  console.error("BLOG_WRITE_FAILED", {
    code: typeof record.code === "string" ? record.code : "UNKNOWN",
    name: typeof record.name === "string" ? record.name : "UnknownError",
  });
}

function failure(
  message: string,
  fieldErrors: Partial<Record<BlogField, string>> = {},
): BlogResult {
  return { success: false, message, fieldErrors };
}

function parseInput(
  input: unknown,
): { success: true; data: BlogInput } | { success: false; result: BlogResult } {
  const parsed = BlogPostSchema.safeParse(input);

  if (parsed.success) {
    return { success: true, data: parsed.data };
  }

  const fieldErrors: Partial<Record<BlogField, string>> = {};
  const fields: BlogField[] = [
    "title",
    "slug",
    "excerpt",
    "content",
    "coverImage",
    "status",
  ];

  for (const issue of parsed.error.issues) {
    const field = issue.path[0];

    if (
      typeof field === "string" &&
      fields.includes(field as BlogField) &&
      !(field in fieldErrors)
    ) {
      fieldErrors[field as BlogField] = issue.message;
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
  let candidate = base || "post";
  let suffix = 2;

  for (;;) {
    const existing = await prisma.blogPost.findFirst({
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

function toRow(post: {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  coverImage: string | null;
  status: string;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}): BlogRow {
  return {
    id: post.id,
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    content: post.content,
    coverImage: post.coverImage,
    status: (post.status === "Published" ? "Published" : "Draft") as BlogStatus,
    publishedAt: post.publishedAt?.toISOString() ?? null,
    createdAt: post.createdAt.toISOString(),
    updatedAt: post.updatedAt.toISOString(),
  };
}

export async function getBlogPosts(): Promise<BlogRow[]> {
  await requireAdmin();

  const posts = await prisma.blogPost.findMany({
    orderBy: { createdAt: "desc" },
  });

  return posts.map(toRow);
}

/**
 * Admin read for the edit page (/dashboard/blog/[id]/edit): a single
 * post by id, or null when it doesn't exist. Addressed by id rather
 * than slug so renaming the slug in the editor can't break the link.
 */
export async function getBlogPostById(
  id: string,
): Promise<BlogRow | null> {
  await requireAdmin();

  if (typeof id !== "string" || id.trim() === "") return null;

  const post = await prisma.blogPost.findUnique({
    where: { id: id.trim() },
  });

  return post ? toRow(post) : null;
}

export async function createBlogPost(input: unknown): Promise<BlogResult> {
  await requireAdmin();

  const parsed = parseInput(input);
  if (!parsed.success) return parsed.result;

  try {
    const slug = await uniqueSlug(
      parsed.data.slug ?? slugify(parsed.data.title),
    );
    const status: BlogStatus = parsed.data.status ?? "Draft";

    await prisma.blogPost.create({
      data: {
        title: parsed.data.title,
        slug,
        excerpt: parsed.data.excerpt ?? null,
        content: parsed.data.content,
        coverImage: parsed.data.coverImage ?? null,
        status,
        publishedAt: status === "Published" ? new Date() : null,
      },
      select: { id: true },
    });

    return { success: true, message: "Blog post created." };
  } catch (error) {
    logBlogFailure(error);
    return failure(GENERIC_ERROR_MESSAGE);
  }
}

export async function updateBlogPost(
  id: string,
  input: unknown,
): Promise<BlogResult> {
  await requireAdmin();

  if (typeof id !== "string" || id.trim() === "") {
    return failure(GENERIC_ERROR_MESSAGE);
  }

  const parsed = parseInput(input);
  if (!parsed.success) return parsed.result;

  try {
    const existing = await prisma.blogPost.findUnique({
      where: { id },
      select: { id: true, publishedAt: true },
    });

    if (!existing) {
      return failure("That post no longer exists.");
    }

    const slug = await uniqueSlug(
      parsed.data.slug ?? slugify(parsed.data.title),
      id,
    );
    const status: BlogStatus = parsed.data.status ?? "Draft";

    await prisma.blogPost.update({
      where: { id },
      data: {
        title: parsed.data.title,
        slug,
        excerpt: parsed.data.excerpt ?? null,
        content: parsed.data.content,
        coverImage: parsed.data.coverImage ?? null,
        status,
        // Stamp the publish date the first time the post goes live.
        publishedAt:
          status === "Published" && !existing.publishedAt
            ? new Date()
            : existing.publishedAt,
      },
      select: { id: true },
    });

    return { success: true, message: "Blog post updated." };
  } catch (error) {
    logBlogFailure(error);
    return failure(GENERIC_ERROR_MESSAGE);
  }
}

export async function deleteBlogPost(id: string): Promise<BlogResult> {
  await requireAdmin();

  if (typeof id !== "string" || id.trim() === "") {
    return failure(GENERIC_ERROR_MESSAGE);
  }

  try {
    await prisma.blogPost.delete({
      where: { id },
      select: { id: true },
    });

    return { success: true, message: "Blog post deleted." };
  } catch (error) {
    logBlogFailure(error);
    return failure(GENERIC_ERROR_MESSAGE);
  }
}

/**
 * Public read for /blog: published posts only, newest published first.
 * Consumed via `usePublicBlogPosts` (TanStack).
 */
export async function getPublicBlogPosts(): Promise<PublicBlogRow[]> {
  const posts = await prisma.blogPost.findMany({
    where: { status: "Published" },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    select: {
      id: true,
      title: true,
      slug: true,
      excerpt: true,
      coverImage: true,
      status: true,
      publishedAt: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return posts.map((post) => ({
    id: post.id,
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    coverImage: post.coverImage,
    status: (post.status === "Published" ? "Published" : "Draft") as BlogStatus,
    publishedAt: post.publishedAt?.toISOString() ?? null,
    createdAt: post.createdAt.toISOString(),
    updatedAt: post.updatedAt.toISOString(),
  }));
}

/**
 * Public read for one article page: a single published post by slug,
 * or null when it doesn't exist (or is still a draft).
 */
export async function getPublicBlogPost(
  slug: string,
): Promise<BlogRow | null> {
  if (typeof slug !== "string" || slug.trim() === "") return null;

  const post = await prisma.blogPost.findFirst({
    where: { slug: slug.trim(), status: "Published" },
  });

  return post ? toRow(post) : null;
}
