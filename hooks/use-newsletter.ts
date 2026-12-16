"use client";

import { getNewsletters, newsletterSubscribe } from "@/actions/newsletterAction";
import type {
  NewsletterInput,
  NewsletterResult,
  NewsletterRow,
  NewsletterSuccess,
} from "@/schemas/newsletterSchema";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

const GENERIC_ERROR_MESSAGE =
  "We couldn't complete your subscription. Please try again.";

export class NewsletterError extends Error {
  constructor(
    message: string,
    public readonly fieldErrors: { email?: string } = {},
  ) {
    super(message);
    this.name = "NewsletterError";
  }
}

/**
 * Newsletter signup mutation — the write side of the newsletter feature,
 * mirroring the shape of `useContact` on the contact form.
 */
export const useNewsletter = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation<NewsletterSuccess, NewsletterError, NewsletterInput>({
    mutationKey: ["newsletter"],
    mutationFn: async (input) => {
      const result: NewsletterResult = await newsletterSubscribe(input);

      if (!result.success) {
        throw new NewsletterError(
          result.message,
          result.fieldErrors ?? {},
        );
      }

      return result;
    },
    onSuccess: (result) => {
      toast.success(result.message);
      // A new subscriber should show up straight away in the dashboard list.
      void queryClient.invalidateQueries({ queryKey: ["newsletters"] });
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  return {
    ...mutation,
    /** True once the server acknowledged the subscription. */
    isSubscribed: mutation.isSuccess,
    /** Field-level error (email) if the server rejected the value. */
    fieldErrors: mutation.isError ? mutation.error.fieldErrors : {},
  };
};

/**
 * Client cache for the dashboard subscriber list — the read side of the
 * newsletter feature, sharing this hook module with the subscribe mutation
 * (mirrors `useContacts` in `hooks/use-contact.ts`).
 */
export function useNewsletters() {
  return useQuery<NewsletterRow[]>({
    queryKey: ["newsletters"],
    queryFn: () => getNewsletters(),
    staleTime: 10_000,
    retry: 1,
  });
}
