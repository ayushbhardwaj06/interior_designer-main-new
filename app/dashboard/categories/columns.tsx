"use client";

import { useState } from "react";
import { createColumnHelper } from "@tanstack/react-table";
import { PiPencilSimple, PiTrash, PiX } from "react-icons/pi";

import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import type { DataTableFeatures } from "@/components/data-table/data-table-features";
import { useDeleteCategory } from "@/hooks/use-category";
import type { CategoryRow } from "@/schemas/categorySchema";
import { Button } from "@/components/ui/button";

const columnHelper = createColumnHelper<DataTableFeatures, CategoryRow>();

const createdFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function CategoryRowActions({
  category,
  onEdit,
}: {
  category: CategoryRow;
  onEdit: (category: CategoryRow) => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const deleteMutation = useDeleteCategory(() => setConfirming(false));

  if (confirming) {
    return (
      <div className="flex items-center justify-end gap-1.5">
        <Button
          variant="destructive"
          size="sm"
          disabled={deleteMutation.isPending}
          onClick={() => deleteMutation.mutate(category.id)}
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
        aria-label={`Edit ${category.name}`}
        onClick={() => onEdit(category)}
      >
        <PiPencilSimple aria-hidden="true" />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={`Delete ${category.name}`}
        className="text-destructive hover:text-destructive"
        onClick={() => setConfirming(true)}
      >
        <PiTrash aria-hidden="true" />
      </Button>
    </div>
  );
}

export function createCategoryColumns(onEdit: (category: CategoryRow) => void) {
  return columnHelper.columns([
    columnHelper.accessor("name", {
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Name" />
      ),
      cell: ({ row }) => {
        const name = row.getValue("name") as string;

        return (
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brass/15 text-[0.65rem] font-semibold text-brass"
            >
              {initials(name)}
            </span>
            <span className="font-medium text-ink">{name}</span>
          </div>
        );
      },
    }),

    columnHelper.accessor("slug", {
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Slug" />
      ),
      cell: ({ row }) => (
        <code className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs text-ink-soft">
          {row.getValue("slug")}
        </code>
      ),
    }),

    columnHelper.accessor("description", {
      header: "Description",
      enableSorting: false,
      cell: ({ row }) => {
        const description = row.getValue("description") as string | null;

        return description ? (
          <p className="line-clamp-2 max-w-[16rem] whitespace-normal text-ink-soft">
            {description}
          </p>
        ) : (
          <span className="text-muted-foreground">—</span>
        );
      },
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
        <CategoryRowActions category={row.original} onEdit={onEdit} />
      ),
    }),
  ]);
}
