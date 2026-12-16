"use client";

import { useState } from "react";
import { createColumnHelper } from "@tanstack/react-table";
import { PiEye, PiTrash, PiX } from "react-icons/pi";

import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import type { DataTableFeatures } from "@/components/data-table/data-table-features";
import { useDeleteEnquiry } from "@/hooks/use-enquiry";
import type { EnquiryRow } from "@/schemas/enquirySchema";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const columnHelper = createColumnHelper<DataTableFeatures, EnquiryRow>();

const receivedFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function EnquiryRowActions({ enquiry }: { enquiry: EnquiryRow }) {
  const [confirming, setConfirming] = useState(false);
  const [viewing, setViewing] = useState(false);
  const deleteMutation = useDeleteEnquiry(() => setConfirming(false));

  if (confirming) {
    return (
      <div className="flex items-center justify-end gap-1.5">
        <Button
          variant="destructive"
          size="sm"
          disabled={deleteMutation.isPending}
          onClick={() => deleteMutation.mutate(enquiry.id)}
        >
          Confirm delete
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Cancel delete"
          onClick={() => setConfirming(false)}
        >
          <PiX aria-hidden="true" />
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="flex items-center justify-end gap-1">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={`View enquiry from ${enquiry.name}`}
          onClick={() => setViewing(true)}
        >
          <PiEye aria-hidden="true" />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={`Delete enquiry from ${enquiry.name}`}
          className="text-destructive hover:text-destructive"
          onClick={() => setConfirming(true)}
        >
          <PiTrash aria-hidden="true" />
        </Button>
      </div>

      <Dialog open={viewing} onOpenChange={setViewing}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-xl tracking-[-0.01em] text-ink">
              {enquiry.subjectTitle}
            </DialogTitle>
            <DialogDescription>
              {enquiry.subjectType}
              {enquiry.categoryName ? ` · ${enquiry.categoryName}` : ""} —
              received {receivedFormatter.format(new Date(enquiry.createdAt))}
            </DialogDescription>
          </DialogHeader>

          <dl className="grid gap-4 py-2 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-[0.6875rem] uppercase tracking-[0.16em] text-muted-foreground">
                Name
              </dt>
              <dd className="mt-1 text-ink">{enquiry.name}</dd>
            </div>
            <div>
              <dt className="text-[0.6875rem] uppercase tracking-[0.16em] text-muted-foreground">
                Phone
              </dt>
              <dd className="mt-1">
                <a
                  href={`tel:${enquiry.phoneNumber}`}
                  className="tabular-nums text-ink underline-offset-2 hover:underline"
                >
                  {enquiry.phoneNumber}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-[0.6875rem] uppercase tracking-[0.16em] text-muted-foreground">
                Location
              </dt>
              <dd className="mt-1 text-ink">{enquiry.location}</dd>
            </div>
            <div>
              <dt className="text-[0.6875rem] uppercase tracking-[0.16em] text-muted-foreground">
                Enquired on
              </dt>
              <dd className="mt-1 text-ink">
                {receivedFormatter.format(new Date(enquiry.createdAt))}
              </dd>
            </div>
          </dl>

          <DialogFooter showCloseButton />
        </DialogContent>
      </Dialog>
    </>
  );
}

export const columns = columnHelper.columns([
  columnHelper.accessor("name", {
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Name" />
    ),
    cell: ({ row }) => (
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className="flex size-7 shrink-0 items-center justify-center rounded-full bg-sage/20 text-[0.65rem] font-semibold text-sage-deep"
        >
          {initials(row.original.name)}
        </span>
        <span className="font-medium text-ink">{row.original.name}</span>
      </div>
    ),
  }),

  columnHelper.accessor("subjectTitle", {
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Enquiry for" />
    ),
    cell: ({ row }) => (
      <span className="flex items-center gap-2">
        <span className="font-medium whitespace-nowrap text-ink">
          {row.original.subjectTitle}
        </span>
        <Badge
          variant={row.original.subjectType === "Product" ? "default" : "secondary"}
          className="shrink-0"
        >
          {row.original.subjectType}
        </Badge>
      </span>
    ),
  }),

  columnHelper.accessor("categoryName", {
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Category" />
    ),
    cell: ({ row }) =>
      row.original.categoryName ? (
        <span className="whitespace-nowrap text-ink-soft">
          {row.original.categoryName}
        </span>
      ) : (
        <span className="text-muted-foreground">—</span>
      ),
  }),

  columnHelper.accessor("phoneNumber", {
    header: "Phone",
    enableSorting: false,
    cell: ({ row }) => (
      <a
        href={`tel:${row.original.phoneNumber}`}
        className="tabular-nums whitespace-nowrap text-ink-soft underline-offset-2 hover:text-ink hover:underline"
      >
        {row.original.phoneNumber}
      </a>
    ),
  }),

  columnHelper.accessor("location", {
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Location" />
    ),
    cell: ({ row }) => (
      <span className="block max-w-[12rem] truncate text-ink-soft">
        {row.original.location}
      </span>
    ),
  }),

  columnHelper.accessor("createdAt", {
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Received" />
    ),
    enableGlobalFilter: false,
    sortFn: "datetime",
    cell: ({ row }) => (
      <time
        dateTime={row.original.createdAt}
        className="whitespace-nowrap text-ink-soft"
      >
        {receivedFormatter.format(new Date(row.original.createdAt))}
      </time>
    ),
  }),

  columnHelper.display({
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    enableHiding: false,
    enableSorting: false,
    cell: ({ row }) => <EnquiryRowActions enquiry={row.original} />,
  }),
]);
