"use client";

import { DataTable } from "@/components/data-table/data-table";
import type { NewsletterRow } from "@/schemas/newsletterSchema";
import { columns } from "./columns";
import { useNewsletters } from "@/hooks/use-newsletter";

const COLUMN_LABELS: Record<string, string> = {
  email: "Email",
  createdAt: "Subscribed",
};

export function NewsletterTable() {
  const {
    data,
    isLoading,
    isError,
    isFetching,
    error,
    refetch,
  } = useNewsletters();

  const handleRetry = () => {
    void refetch();
  };

  const handleRefresh = () => {
    void refetch();
  };

  return (
    <DataTable<NewsletterRow>
      columns={columns}
      data={data ?? []}
      isLoading={isLoading}
      isError={isError}
      error={error}
      onRetry={handleRetry}
      onRefresh={handleRefresh}
      isFetching={isFetching}
      columnLabels={COLUMN_LABELS}
      searchPlaceholder="Search subscribers…"
      emptyMessage="No subscribers yet. New sign-ups will appear here."
    />
  );
}
