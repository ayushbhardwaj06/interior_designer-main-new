"use client";

import { createColumnHelper } from "@tanstack/react-table";

import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import type { DataTableFeatures } from "@/components/data-table/data-table-features";
import type { ContactRow } from "@/schemas/contactSchema";

const columnHelper = createColumnHelper<DataTableFeatures, ContactRow>();

export const columns = columnHelper.columns([
  columnHelper.accessor("name", {
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Name" />
    ),
  }),
  columnHelper.accessor("email", {
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Email" />
    ),
  }),
  columnHelper.accessor("phoneNumber", {
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Phone" />
    ),
  }),
  columnHelper.accessor("message", {
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Message" />
    ),
    cell: ({ row }) => (
      <p className="whitespace-normal text-ink-soft" title={row.original.message}>
        {row.original.message}
      </p>
    ),
  }),
  columnHelper.accessor("location", {
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Location" />
    ),
  }),
  columnHelper.accessor("createdAt", {
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Received" />
    ),
    cell: ({ row }) => (
      <time dateTime={row.original.createdAt} className="text-ink-soft">
        {new Date(row.original.createdAt).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })}
      </time>
    ),
  }),
]);
