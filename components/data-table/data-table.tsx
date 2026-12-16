"use client";

import { useTable, type ColumnDef, type RowData } from "@tanstack/react-table";
import { Inbox, RefreshCw, Search, TriangleAlert } from "lucide-react";

import { cn } from "cn";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { features, type DataTableFeatures } from "./data-table-features";

/** Number of skeleton rows rendered while data is loading. */
const SKELETON_ROW_COUNT = 6;

export interface DataTableProps<TData extends RowData> {
  columns: ColumnDef<DataTableFeatures, TData>[];
  data: TData[];
  isLoading?: boolean;
  isError?: boolean;
  error?: Error | null;
  onRetry?: () => void;
  onRefresh?: () => void;
  isFetching?: boolean;
  columnLabels?: Record<string, string>;
  searchPlaceholder?: string;
  emptyMessage?: string;
  className?: string;
}

/**
 * Generic, reusable inbox-style data table built on TanStack Table v9 and the
 * shadcn `<Table />` primitives.
 *
 * Features: sorting, global search, column visibility, client-side
 * pagination, plus loading / error / empty states. Sorting, search and column
 * visibility state live inside the table instance (`useTable` owns the state),
 * so consumers never pass controlled `state` / `onXChange` props.
 */
export function DataTable<TData extends RowData>({
  columns,
  data,
  isLoading = false,
  isError = false,
  error = null,
  onRetry,
  onRefresh,
  isFetching = false,
  columnLabels,
  searchPlaceholder = "Search...",
  emptyMessage = "No results.",
  className,
}: DataTableProps<TData>) {
  const table = useTable({
    features,
    data,
    columns,
  });

  const globalFilter = (table.state.globalFilter as string | undefined) ?? "";
  const visibleColumnCount = table.getVisibleLeafColumns().length;

  const handleGlobalFilterChange = (value: string) => {
    table.setGlobalFilter(value);
    table.setPageIndex(0);
  };

  const columnLabel = (columnId: string) =>
    columnLabels?.[columnId] ?? columnId;

  const isEmpty = !isLoading && !isError && data.length === 0;

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-sm">
          <Search
            className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={globalFilter}
            onChange={(event) => handleGlobalFilterChange(event.target.value)}
            placeholder={searchPlaceholder}
            aria-label="Search"
            className="pl-8"
          />
        </div>

        <div className="flex items-center gap-2">
          <Badge
            variant="secondary"
            className="border border-ink/10 bg-parchment text-ink"
          >
            {data.length}
          </Badge>

          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="outline" size="sm">View</Button>}
            />
            <DropdownMenuContent align="end" className="w-[180px]">
              {table
                .getAllColumns()
                .filter((column) => column.getCanHide())
                .map((column) => (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    checked={column.getIsVisible()}
                    onCheckedChange={(value) =>
                      column.toggleVisibility(!!value)
                    }
                  >
                    {columnLabel(column.id)}
                  </DropdownMenuCheckboxItem>
                ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={isFetching}
          >
            <RefreshCw className="size-4" aria-hidden="true" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-lg border border-ink/10 bg-background">
        <Table className="min-w-[42rem]">
          <TableHeader className="sticky top-0 z-10 bg-background">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id} className="bg-background px-3">
                    {header.isPlaceholder ? null : (
                      <table.FlexRender header={header} />
                    )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: SKELETON_ROW_COUNT }).map((_, rowIndex) => (
                <TableRow key={`skeleton-row-${rowIndex}`}>
                  {Array.from({ length: visibleColumnCount }).map((_, columnIndex) => (
                    <TableCell key={`skeleton-cell-${columnIndex}`}>
                      <Skeleton className="h-4 w-full" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : isError ? (
              <TableRow>
                <TableCell
                  colSpan={visibleColumnCount}
                  className="h-24 text-center align-middle"
                >
                  <div className="flex flex-col items-center gap-2 py-8 text-center">
                    <TriangleAlert
                      className="size-5 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <p className="text-sm text-muted-foreground">
                      {error?.message ??
                        "We couldn't load the data. Please try again."}
                    </p>
                    {onRetry ? (
                      <Button variant="outline" size="sm" onClick={onRetry}>
                        Retry
                      </Button>
                    ) : null}
                  </div>
                </TableCell>
              </TableRow>
            ) : isEmpty ? (
              <TableRow>
                <TableCell
                  colSpan={visibleColumnCount}
                  className="h-24 text-center align-middle"
                >
                  <div className="flex flex-col items-center gap-2 py-8 text-center">
                    <Inbox
                      className="size-5 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <p className="text-sm text-muted-foreground">
                      {emptyMessage}
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      <table.FlexRender cell={cell} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Footer */}
      {table.getPageCount() > 0 ? (
        <div className="flex items-center justify-between border-t border-ink/10 pt-3">
          <p className="text-sm text-muted-foreground">
            Page {table.state.pagination.pageIndex + 1} of{" "}
            {table.getPageCount()}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              Next
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
