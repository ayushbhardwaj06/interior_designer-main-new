"use client";

import { toast } from "sonner";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createBlogPost,
  deleteBlogPost,
  getBlogPostById,
  getBlogPosts,
  getPublicBlogPost,
  getPublicBlogPosts,
  updateBlogPost,
} from "@/actions/blogAction";
import type {
  BlogField,
  BlogInput,
  BlogResult,
  BlogRow,
  BlogSuccess,
  PublicBlogRow,
} from "@/schemas/blogSchema";

const GENERIC_ERROR_MESSAGE =
  "That didn't work. Please check your connection and try again.";

export class BlogError extends Error {
  constructor(
    message: string,
    public readonly fieldErrors: Partial<Record<BlogField, string>> = {},
  ) {
    super(message);
    this.name = "BlogError";
  }
}

/**
 * Blog hooks — dashboard read/write plus the public /blog reads, in one
 * hook file mirroring `hooks/use-product.ts`. Mutations toast and
 * invalidate both the dashboard and public caches, so publishing in the
 * dashboard shows on the website without a hard refresh.
 */

export const blogQueryKey = ["blog-posts"] as const;

export function useBlogPosts() {
  return useQuery<BlogRow[]>({
    queryKey: blogQueryKey,
    queryFn: getBlogPosts,
    staleTime: 10_000,
    retry: 1,
  });
}

export const blogPostQueryKey = (id: string) => ["blog-post", id] as const;

/** Single post by id for the dashboard edit page; null when not found. */
export function useBlogPost(id: string) {
  return useQuery<BlogRow | null>({
    queryKey: blogPostQueryKey(id),
    queryFn: () => getBlogPostById(id),
    staleTime: 10_000,
    retry: 1,
    enabled: id.trim() !== "",
  });
}

async function unwrap(result: Promise<BlogResult>): Promise<BlogSuccess> {
  const resolved = await result;

  if (!resolved.success) {
    throw new BlogError(resolved.message, resolved.fieldErrors ?? {});
  }

  return resolved;
}

export const publicBlogPostsQueryKey = ["public-blog-posts"] as const;
export const publicBlogPostQueryKey = (slug: string) =>
  ["public-blog-post", slug] as const;

export function usePublicBlogPosts() {
  return useQuery<PublicBlogRow[]>({
    queryKey: publicBlogPostsQueryKey,
    queryFn: getPublicBlogPosts,
    staleTime: 60_000,
    retry: 1,
  });
}

export function usePublicBlogPost(slug: string) {
  return useQuery<BlogRow | null>({
    queryKey: publicBlogPostQueryKey(slug),
    queryFn: () => getPublicBlogPost(slug),
    staleTime: 60_000,
    retry: 1,
    enabled: slug.trim() !== "",
  });
}

function invalidateBlog(queryClient: ReturnType<typeof useQueryClient>) {
  void queryClient.invalidateQueries({ queryKey: blogQueryKey });
  void queryClient.invalidateQueries({ queryKey: ["blog-post"] });
  void queryClient.invalidateQueries({ queryKey: publicBlogPostsQueryKey });
  void queryClient.invalidateQueries({ queryKey: ["public-blog-post"] });
}

export function useCreateBlogPost(onCreated?: () => void) {
  const queryClient = useQueryClient();

  return useMutation<BlogSuccess, BlogError, BlogInput>({
    mutationKey: ["create-blog-post"],
    retry: 0,
    mutationFn: (input) => unwrap(createBlogPost(input)),
    onSuccess: (result) => {
      toast.success(result.message);
      invalidateBlog(queryClient);
      onCreated?.();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
}

export function useUpdateBlogPost(onUpdated?: () => void) {
  const queryClient = useQueryClient();

  return useMutation<
    BlogSuccess,
    BlogError,
    { id: string; input: BlogInput }
  >({
    mutationKey: ["update-blog-post"],
    retry: 0,
    mutationFn: ({ id, input }) => unwrap(updateBlogPost(id, input)),
    onSuccess: (result) => {
      toast.success(result.message);
      invalidateBlog(queryClient);
      onUpdated?.();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
}

export function useDeleteBlogPost(onDeleted?: () => void) {
  const queryClient = useQueryClient();

  return useMutation<BlogSuccess, BlogError, string>({
    mutationKey: ["delete-blog-post"],
    retry: 0,
    mutationFn: async (id) => {
      try {
        return await unwrap(deleteBlogPost(id));
      } catch (error) {
        if (error instanceof BlogError) throw error;
        throw new BlogError(GENERIC_ERROR_MESSAGE);
      }
    },
    onSuccess: (result) => {
      toast.success(result.message);
      invalidateBlog(queryClient);
      onDeleted?.();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
}
