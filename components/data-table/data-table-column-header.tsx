"use client";

import * as React from "react";
import { type Column, type RowData } from "@tanstack/react-table";
import { cn } from "cn";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import { type DataTableFeatures } from "./data-table-features";

export interface DataTableColumnHeaderProps<TData extends RowData, TValue>
  extends React.HTMLAttributes<HTMLDivElement> {
  column: Column<DataTableFeatures, TData, TValue>;
  title: string;
}

/**
 * Sortable / decorative column header used by the shared data table.
 *
 * Renders a ghost `Button` that toggles the column sorting via the table's
 * internal state. Shows the sort direction via icon:
 * - sorted desc -> `ArrowDown`
 * - sorted asc -> `ArrowUp`
 * - unsorted  -> `ChevronsUpDown`
 */
export function DataTableColumnHeader<TData extends RowData, TValue>({
  column,
  title,
  className,
}: DataTableColumnHeaderProps<TData, TValue>) {
  const sorted = column.getIsSorted();
  if (!column.getCanSort()) {
    return <div className={cn(className)}>{title}</div>;
  }

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Button
        variant="ghost"
        size="sm"
        className="h-8 justify-start px-2.5"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        aria-label={`Sort by ${title}`}
      >
        <span className="truncate">{title}</span>
        {column.getIsSorted() === "desc" ? (
          <ArrowDown className="size-4" aria-hidden="true" />
        ) : column.getIsSorted() === "asc" ? (
          <ArrowUp className="size-4" aria-hidden="true" />
        ) : (
          <ChevronsUpDown className="size-4" aria-hidden="true" />
        )}
      </Button>
    </div>
  );
}
