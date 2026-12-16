"use client";

import { createColumnHelper } from "@tanstack/react-table";

import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import type { DataTableFeatures } from "@/components/data-table/data-table-features";
import type { NewsletterRow } from "@/schemas/newsletterSchema";

const columnHelper = createColumnHelper<DataTableFeatures, NewsletterRow>();

export const columns = columnHelper.columns([
  columnHelper.accessor("email", {
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Email" />
    ),
    cell: ({ row }) => (
      <a
        href={`mailto:${row.original.email}`}
        className="text-ink-soft underline-offset-2 hover:text-ink hover:underline"
      >
        {row.original.email}
      </a>
    ),
  }),
  columnHelper.accessor("createdAt", {
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Subscribed" />
    ),
    enableGlobalFilter: false,
    sortFn: "datetime",
    cell: ({ row }) => (
      <time dateTime={row.original.createdAt} className="whitespace-nowrap text-ink-soft">
        {new Date(row.original.createdAt).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })}
      </time>
    ),
  }),
]);
