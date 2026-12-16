"use client";

import { useState } from "react";
import { createColumnHelper } from "@tanstack/react-table";
import { PiPencilSimple, PiTrash, PiX } from "react-icons/pi";

import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import type { DataTableFeatures } from "@/components/data-table/data-table-features";
import { useDeleteProduct } from "@/hooks/use-product";
import type { ProductRow } from "@/schemas/productSchema";
import { Button } from "@/components/ui/button";

const columnHelper = createColumnHelper<DataTableFeatures, ProductRow>();

const createdFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

function ProductRowActions({
  product,
  onEdit,
}: {
  product: ProductRow;
  onEdit: (product: ProductRow) => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const deleteMutation = useDeleteProduct(() => setConfirming(false));

  if (confirming) {
    return (
      <div className="flex items-center justify-end gap-1.5">
        <Button
          variant="destructive"
          size="sm"
          disabled={deleteMutation.isPending}
          onClick={() => deleteMutation.mutate(product.id)}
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
    <div className="flex items-center justify-end gap-1">
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={`Edit ${product.title}`}
        onClick={() => onEdit(product)}
      >
        <PiPencilSimple aria-hidden="true" />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={`Delete ${product.title}`}
        className="text-destructive hover:text-destructive"
        onClick={() => setConfirming(true)}
      >
        <PiTrash aria-hidden="true" />
      </Button>
    </div>
  );
}

export function createProductColumns(onEdit: (product: ProductRow) => void) {
  return columnHelper.columns([
    columnHelper.accessor("title", {
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Product" />
      ),
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={row.original.imageUrl}
            alt=""
            loading="lazy"
            className="size-11 shrink-0 rounded-lg border border-ink/10 object-cover"
          />
          <span className="min-w-0">
            <span className="block truncate font-medium text-ink">
              {row.original.title}
            </span>
            <span className="block truncate font-mono text-xs text-muted-foreground">
              {row.original.slug}
            </span>
          </span>
        </div>
      ),
    }),

    columnHelper.accessor("categoryName", {
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Category" />
      ),
      cell: ({ row }) => (
        <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-1 text-xs font-medium whitespace-nowrap text-ink-soft">
          {row.original.categoryName}
        </span>
      ),
    }),

    columnHelper.accessor("location", {
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Location" />
      ),
      cell: ({ row }) =>
        row.original.location ? (
          <span className="whitespace-nowrap text-ink-soft">
            {row.original.location}
          </span>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    }),

    columnHelper.accessor("description", {
      header: "Description",
      enableSorting: false,
      cell: ({ row }) =>
        row.original.description ? (
          <p className="line-clamp-2 max-w-[16rem] whitespace-normal text-ink-soft">
            {row.original.description}
          </p>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    }),

    columnHelper.accessor("createdAt", {
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Created" />
      ),
      enableGlobalFilter: false,
      sortFn: "datetime",
      cell: ({ row }) => (
        <time
          dateTime={row.original.createdAt}
          className="whitespace-nowrap text-ink-soft"
        >
          {createdFormatter.format(new Date(row.original.createdAt))}
        </time>
      ),
    }),

    columnHelper.display({
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      enableHiding: false,
      enableSorting: false,
      cell: ({ row }) => (
        <ProductRowActions product={row.original} onEdit={onEdit} />
      ),
    }),
  ]);
}
