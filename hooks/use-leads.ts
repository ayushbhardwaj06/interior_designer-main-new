"use client";

import { toast } from "sonner";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getPipelineLeads, updateLeadStage } from "@/actions/leadAction";
import type {
  LeadRow,
  LeadStage,
  LeadStageUpdateInput,
} from "@/schemas/leadSchema";

export const leadsQueryKey = ["leads"] as const;

/**
 * Leads pipeline hooks. `usePipelineLeads` merges Contacts + Enquiries into
 * one board feed; `useUpdateLeadStage` moves a card between stages
 * (silent on success — the card moves — toasts only on failure).
 */

export function usePipelineLeads() {
  return useQuery<LeadRow[]>({
    queryKey: leadsQueryKey,
    queryFn: getPipelineLeads,
    staleTime: 10_000,
    retry: 1,
  });
}

export function useUpdateLeadStage() {
  const queryClient = useQueryClient();

  return useMutation<
    void,
    Error,
    LeadStageUpdateInput & { previousStage: LeadStage },
    { previous: LeadRow[] | undefined }
  >({
    mutationKey: ["update-lead-stage"],
    retry: 0,
    mutationFn: async ({ previousStage: _previousStage, ...input }) => {
      const result = await updateLeadStage(input);

      if (!result.success) {
        throw new Error(result.message);
      }
    },
    onMutate: async ({ kind, id, stage }) => {
      await queryClient.cancelQueries({ queryKey: leadsQueryKey });

      const previous =
        queryClient.getQueryData<LeadRow[]>(leadsQueryKey);

      queryClient.setQueryData<LeadRow[]>(leadsQueryKey, (current) =>
        (current ?? []).map((lead) =>
          lead.id === id && lead.kind === kind ? { ...lead, stage } : lead,
        ),
      );

      return { previous };
    },
    onError: (error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(leadsQueryKey, context.previous);
      }
      toast.error(error.message);
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: leadsQueryKey });
    },
  });
}
