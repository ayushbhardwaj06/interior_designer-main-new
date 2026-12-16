"use client";

import { toast } from "sonner";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createProduct,
  deleteProduct,
  getProducts,
  getPublicProducts,
  updateProduct,
} from "@/actions/productAction";
import type {
  ProductField,
  ProductInput,
  ProductResult,
  ProductRow,
  ProductSuccess,
} from "@/schemas/productSchema";

const GENERIC_ERROR_MESSAGE =
  "That didn't work. Please check your connection and try again.";

export class ProductError extends Error {
  constructor(
    message: string,
    public readonly fieldErrors: Partial<Record<ProductField, string>> = {},
  ) {
    super(message);
    this.name = "ProductError";
  }
}

/**
 * Product hooks — read + write side of the product feature in one hook file,
 * mirroring `hooks/use-category.ts`. Mutations toast and invalidate the
 * `["products"]` cache; screens only render state.
 */

export const productsQueryKey = ["products"] as const;

export function useProducts() {
  return useQuery<ProductRow[]>({
    queryKey: productsQueryKey,
    queryFn: getProducts,
    staleTime: 10_000,
    retry: 1,
  });
}

/**
 * Public products for the frontend (homepage, /products-services).
 * Optionally filtered to one category; each filter has its own cache entry.
 */
export const publicProductsQueryKey = (categoryId?: string) =>
  ["public-products", categoryId ?? "all"] as const;

export function usePublicProducts(categoryId?: string) {
  return useQuery<ProductRow[]>({
    queryKey: publicProductsQueryKey(categoryId),
    queryFn: () => getPublicProducts(categoryId),
    staleTime: 60_000,
    retry: 1,
  });
}

async function unwrap(result: Promise<ProductResult>): Promise<ProductSuccess> {
  const resolved = await result;

  if (!resolved.success) {
    throw new ProductError(resolved.message, resolved.fieldErrors ?? {});
  }

  return resolved;
}

export function useCreateProduct(onCreated?: () => void) {
  const queryClient = useQueryClient();

  return useMutation<ProductSuccess, ProductError, ProductInput>({
    mutationKey: ["create-product"],
    retry: 0,
    mutationFn: (input) => unwrap(createProduct(input)),
    onSuccess: (result) => {
      toast.success(result.message);
      void queryClient.invalidateQueries({ queryKey: productsQueryKey });
      void queryClient.invalidateQueries({ queryKey: ["public-products"] });
      onCreated?.();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
}

export function useUpdateProduct(onUpdated?: () => void) {
  const queryClient = useQueryClient();

  return useMutation<
    ProductSuccess,
    ProductError,
    { id: string; input: ProductInput }
  >({
    mutationKey: ["update-product"],
    retry: 0,
    mutationFn: ({ id, input }) => unwrap(updateProduct(id, input)),
    onSuccess: (result) => {
      toast.success(result.message);
      void queryClient.invalidateQueries({ queryKey: productsQueryKey });
      void queryClient.invalidateQueries({ queryKey: ["public-products"] });
      onUpdated?.();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
}

export function useDeleteProduct(onDeleted?: () => void) {
  const queryClient = useQueryClient();

  return useMutation<ProductSuccess, ProductError, string>({
    mutationKey: ["delete-product"],
    retry: 0,
    mutationFn: async (id) => {
      try {
        return await unwrap(deleteProduct(id));
      } catch (error) {
        if (error instanceof ProductError) throw error;
        throw new ProductError(GENERIC_ERROR_MESSAGE);
      }
    },
    onSuccess: (result) => {
      toast.success(result.message);
      void queryClient.invalidateQueries({ queryKey: productsQueryKey });
      void queryClient.invalidateQueries({ queryKey: ["public-products"] });
      onDeleted?.();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
}
