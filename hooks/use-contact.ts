"use client";

import { contactPost, getContacts } from "@/actions/contactAction";
import type {
  ContactField,
  ContactInput,
  ContactRow,
  ContactSuccess,
} from "@/schemas/contactSchema";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

const GENERIC_ERROR_MESSAGE =
  "We couldn't send your message. Please check your connection and try again.";

const EMPTY_FIELD_ERRORS: Partial<Record<ContactField, string>> = {};

export class ContactError extends Error {
  constructor(
    message: string,
    public readonly fieldErrors: Partial<Record<ContactField, string>> = {},
  ) {
    super(message);
    this.name = "ContactError";
  }
}

/** Never surface an empty/undefined server message to the user. */
function normalizeMessage(message: unknown): string {
  if (typeof message !== "string") return GENERIC_ERROR_MESSAGE;

  const trimmed = message.trim();
  return trimmed === "" ? GENERIC_ERROR_MESSAGE : trimmed;
}

export const useContact = () => {
  const mutation = useMutation<ContactSuccess, ContactError, ContactInput>({
    mutationKey: ["contact"],
    // Creating a contact is not idempotent: a retry could insert a duplicate.
    retry: 0,
    mutationFn: async (input) => {
      try {
        const result = await contactPost(input);

        if (!result.success) {
          throw new ContactError(
            normalizeMessage(result.message),
            result.fieldErrors ?? {},
          );
        }

        return result;
      } catch (error) {
        if (error instanceof ContactError) throw error;

        // Network failure, serialization error, or an action crash. Keep the
        // internals out of the UI and still return a typed ContactError.
        throw new ContactError(GENERIC_ERROR_MESSAGE);
      }
    },
    // Errors are announced by the hook so screens using it don't have to
    // duplicate error UI; field-level messages still render next to inputs.
    onError: (error) => {
      toast.error(error.message);
    },
  });

  return {
    ...mutation,
    /** Shorthand for form highlighting: empty unless the mutation failed. */
    fieldErrors: mutation.error?.fieldErrors ?? EMPTY_FIELD_ERRORS,
  };
};

/**
 * Client cache for the studio dashboard inbox — the read side of the contact
 * feature, sharing this hook module with the submit mutation.
 */
export function useContacts() {
  return useQuery<ContactRow[]>({
    queryKey: ["contacts"],
    queryFn: () => getContacts(),
    staleTime: 10_000,
    retry: 1,
  });
}
