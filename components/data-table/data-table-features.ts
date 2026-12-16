import {
  columnFilteringFeature,
  columnVisibilityFeature,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFns,
  filterFn_includesString,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSortingFeature,
  sortFns,
  sortFn_alphanumeric,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
} from "@tanstack/react-table";

/**
 * Feature set backing the shared data table.
 *
 * - `rowSortingFeature` + built-in sort functions for column sorting.
 * - `globalFilteringFeature` (via `columnFilteringFeature`) + the built-in
 *   `includesString` filter for the global search box.
 * - `columnVisibilityFeature` for the "View" column toggle menu.
 * - `rowPaginationFeature` + paginated row model for client-side pagination.
 *
 * Anything not registered here is tree-shaken out of the table bundle.
 */
export const features = tableFeatures({
  columnFilteringFeature,
  columnVisibilityFeature,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSortingFeature,
  filteredRowModel: createFilteredRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortedRowModel: createSortedRowModel(),
  filterFns: { includesString: filterFn_includesString },
  sortFns: {
    alphanumeric: sortFn_alphanumeric,
    datetime: sortFn_datetime,
    text: sortFn_text,
  },
});

/**
 * Feature-set type used to type column definitions against this table.
 * Pass it as the first generic argument to `createColumnHelper` /
 * `ColumnDef` / `Column` / `Table` / `Row`.
 */
export type DataTableFeatures = typeof features;
