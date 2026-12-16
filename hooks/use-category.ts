"use client";

import { toast } from "sonner";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createCategory,
  deleteCategory,
  getCategories,
  getPublicCategories,
  updateCategory,
} from "@/actions/categoryAction";
import type {
  CategoryField,
  CategoryInput,
  CategoryResult,
  CategoryRow,
  CategorySuccess,
  PublicCategoryRow,
} from "@/schemas/categorySchema";

const GENERIC_ERROR_MESSAGE =
  "That didn't work. Please check your connection and try again.";

export class CategoryError extends Error {
  constructor(
    message: string,
    public readonly fieldErrors: Partial<Record<CategoryField, string>> = {},
  ) {
    super(message);
    this.name = "CategoryError";
  }
}

/**
 * Category hooks — read + write side of the category feature in one hook
 * file, mirroring `hooks/use-contact.ts`. Mutations toast and invalidate
 * the `["categories"]` cache; screens only render state.
 */

export const categoriesQueryKey = ["categories"] as const;

export function useCategories() {
  return useQuery<CategoryRow[]>({
    queryKey: categoriesQueryKey,
    queryFn: getCategories,
    staleTime: 10_000,
    retry: 1,
  });
}

/**
 * Public categories for the frontend (homepage, /categories, footer).
 * Cached client-side — instant on revisit, refetched when stale/focused,
 * so changes show without a hard page refresh.
 */
export const publicCategoriesQueryKey = ["public-categories"] as const;

export function usePublicCategories() {
  return useQuery<PublicCategoryRow[]>({
    queryKey: publicCategoriesQueryKey,
    queryFn: getPublicCategories,
    staleTime: 60_000,
    retry: 1,
  });
}

async function unwrap(result: Promise<CategoryResult>): Promise<CategorySuccess> {
  const resolved = await result;

  if (!resolved.success) {
    throw new CategoryError(resolved.message, resolved.fieldErrors ?? {});
  }

  return resolved;
}

export function useCreateCategory(onCreated?: () => void) {
  const queryClient = useQueryClient();

  return useMutation<CategorySuccess, CategoryError, CategoryInput>({
    mutationKey: ["create-category"],
    retry: 0,
    mutationFn: (input) => unwrap(createCategory(input)),
    onSuccess: (result) => {
      toast.success(result.message);
      void queryClient.invalidateQueries({ queryKey: categoriesQueryKey });
      void queryClient.invalidateQueries({ queryKey: publicCategoriesQueryKey });
      onCreated?.();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
}

export function useUpdateCategory(onUpdated?: () => void) {
  const queryClient = useQueryClient();

  return useMutation<
    CategorySuccess,
    CategoryError,
    { id: string; input: CategoryInput }
  >({
    mutationKey: ["update-category"],
    retry: 0,
    mutationFn: ({ id, input }) => unwrap(updateCategory(id, input)),
    onSuccess: (result) => {
      toast.success(result.message);
      void queryClient.invalidateQueries({ queryKey: categoriesQueryKey });
      void queryClient.invalidateQueries({ queryKey: publicCategoriesQueryKey });
      onUpdated?.();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
}

export function useDeleteCategory(onDeleted?: () => void) {
  const queryClient = useQueryClient();

  return useMutation<CategorySuccess, CategoryError, string>({
    mutationKey: ["delete-category"],
    retry: 0,
    mutationFn: async (id) => {
      try {
        return await unwrap(deleteCategory(id));
      } catch (error) {
        if (error instanceof CategoryError) throw error;
        throw new CategoryError(GENERIC_ERROR_MESSAGE);
      }
    },
    onSuccess: (result) => {
      toast.success(result.message);
      void queryClient.invalidateQueries({ queryKey: categoriesQueryKey });
      void queryClient.invalidateQueries({ queryKey: publicCategoriesQueryKey });
      onDeleted?.();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
}
