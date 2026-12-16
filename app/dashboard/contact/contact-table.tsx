"use client";

import { DataTable } from "@/components/data-table/data-table";
import type { ContactRow } from "@/schemas/contactSchema";
import { columns } from "./columns";
import { useContacts } from "@/hooks/use-contact";

const COLUMN_LABELS: Record<string, string> = {
  name: "Name",
  email: "Email",
  phoneNumber: "Phone",
  message: "Message",
  location: "Location",
  createdAt: "Received",
};

export function ContactTable() {
  const {
    data,
    isLoading,
    isError,
    isFetching,
    error,
    refetch,
  } = useContacts();

  const handleRetry = () => {
    void refetch();
  };

  const handleRefresh = () => {
    void refetch();
  };

  return (
    <DataTable<ContactRow>
      columns={columns}
      data={data ?? []}
      isLoading={isLoading}
      isError={isError}
      error={error}
      onRetry={handleRetry}
      onRefresh={handleRefresh}
      isFetching={isFetching}
      columnLabels={COLUMN_LABELS}
      emptyMessage="No messages yet. New enquiries will appear here."
    />
  );
}
