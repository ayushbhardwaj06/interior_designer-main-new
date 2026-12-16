"use client";

import { DataTable } from "@/components/data-table/data-table";
import { useEnquiries } from "@/hooks/use-enquiry";
import type { EnquiryRow } from "@/schemas/enquirySchema";
import { columns } from "./columns";

const COLUMN_LABELS: Record<string, string> = {
  name: "Name",
  subjectTitle: "Enquiry for",
  categoryName: "Category",
  phoneNumber: "Phone",
  location: "Location",
  createdAt: "Received",
};

export function EnquiriesTable() {
  const { data, isPending, isError, isFetching, error, refetch } =
    useEnquiries();

  return (
    <DataTable<EnquiryRow>
      columns={columns}
      data={data ?? []}
      isLoading={isPending}
      isError={isError}
      error={error}
      onRetry={() => refetch()}
      onRefresh={() => refetch()}
      isFetching={isFetching}
      columnLabels={COLUMN_LABELS}
      searchPlaceholder="Search name, product, category…"
      emptyMessage="No enquiries yet. Product and category enquiries will appear here."
    />
  );
}
