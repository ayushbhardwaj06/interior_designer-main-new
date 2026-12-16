"use client";

import { toast } from "sonner";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createEnquiry,
  deleteEnquiry,
  getEnquiries,
} from "@/actions/enquiryAction";
import type {
  EnquiryField,
  EnquiryInput,
  EnquiryResult,
  EnquiryRow,
  EnquirySuccess,
} from "@/schemas/enquirySchema";

const GENERIC_ERROR_MESSAGE =
  "That didn't work. Please check your connection and try again.";

export class EnquiryError extends Error {
  constructor(
    message: string,
    public readonly fieldErrors: Partial<Record<EnquiryField, string>> = {},
  ) {
    super(message);
    this.name = "EnquiryError";
  }
}

/**
 * Enquiry hooks — public product/category enquiries plus the dashboard
 * inbox, in one hook file like the other features. Mutations toast and
 * invalidate the `["enquiries"]` cache; screens only render state.
 */

export const enquiriesQueryKey = ["enquiries"] as const;

async function unwrap(result: Promise<EnquiryResult>): Promise<EnquirySuccess> {
  const resolved = await result;

  if (!resolved.success) {
    throw new EnquiryError(resolved.message, resolved.fieldErrors ?? {});
  }

  return resolved;
}

/** Submit a product/category enquiry (name, phone, location + subject). */
export function useCreateEnquiry(onCreated?: () => void) {
  const queryClient = useQueryClient();

  return useMutation<EnquirySuccess, EnquiryError, EnquiryInput>({
    mutationKey: ["create-enquiry"],
    retry: 0,
    mutationFn: (input) => unwrap(createEnquiry(input)),
    onSuccess: (result) => {
      toast.success(result.message);
      void queryClient.invalidateQueries({ queryKey: enquiriesQueryKey });
      onCreated?.();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
}

/** Dashboard inbox feed. */
export function useEnquiries() {
  return useQuery<EnquiryRow[]>({
    queryKey: enquiriesQueryKey,
    queryFn: getEnquiries,
    staleTime: 10_000,
    retry: 1,
  });
}

export function useDeleteEnquiry(onDeleted?: () => void) {
  const queryClient = useQueryClient();

  return useMutation<EnquirySuccess, EnquiryError, string>({
    mutationKey: ["delete-enquiry"],
    retry: 0,
    mutationFn: async (id) => {
      try {
        return await unwrap(deleteEnquiry(id));
      } catch (error) {
        if (error instanceof EnquiryError) throw error;
        throw new EnquiryError(GENERIC_ERROR_MESSAGE);
      }
    },
    onSuccess: (result) => {
      toast.success(result.message);
      void queryClient.invalidateQueries({ queryKey: enquiriesQueryKey });
      onDeleted?.();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
}
