// Library adapter for @tanstack/react-table: the one file that imports it. It takes rows,
// columns, a sort and a filter text and hands back plain data to draw. The state itself is
// owned by the caller, so nothing from the library leaks into a component.
import {
  columnFilteringFeature,
  createFilteredRowModel,
  createSortedRowModel,
  filterFn_includesString,
  globalFilteringFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import { useMemo } from "react";

export type TableValue = string | number;

export interface TableColumn {
  id: string;
  label: string;
}

export interface TableRow {
  id: string;
  cells: Readonly<Record<string, TableValue>>;
}

/** The one column the rows are ordered by, or null for the order they were given in. */
export type TableSort = { column: string; descending: boolean } | null;

export type SortDirection = "ascending" | "descending" | "none";

export interface TableView {
  headers: readonly { id: string; label: string; direction: SortDirection }[];
  rows: readonly { id: string; cells: readonly { id: string; text: string }[] }[];
  /** How many rows there were before the filter. */
  total: number;
}

const features = tableFeatures({
  columnFilteringFeature,
  globalFilteringFeature,
  rowSortingFeature,
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
  filterFns: { includesString: filterFn_includesString },
  sortFns: { alphanumeric: sortFn_alphanumeric },
});

/** The next sort when a column's header is pressed: ascending, descending, then none. */
export function nextSort(current: TableSort, column: string): TableSort {
  if (current?.column !== column) return { column, descending: false };
  return current.descending ? null : { column, descending: true };
}

/** Rows filtered by a text and ordered by one column, ready to draw. */
export function useTableView({
  columns,
  rows,
  sort,
  filter,
}: {
  columns: readonly TableColumn[];
  rows: readonly TableRow[];
  sort: TableSort;
  filter: string;
}): TableView {
  const columnDefs = useMemo(
    () =>
      columns.map((column) => ({
        id: column.id,
        header: column.label,
        accessorFn: (row: TableRow) => row.cells[column.id] ?? "",
        sortFn: "alphanumeric" as const,
      })),
    [columns],
  );
  const data = useMemo(() => [...rows], [rows]);
  const table = useTable({
    features,
    columns: columnDefs,
    data,
    getRowId: (row) => row.id,
    globalFilterFn: "includesString",
    state: {
      sorting: sort ? [{ id: sort.column, desc: sort.descending }] : [],
      globalFilter: filter,
    },
  });

  const direction = (id: string): SortDirection => {
    if (sort?.column !== id) return "none";
    return sort.descending ? "descending" : "ascending";
  };
  return {
    headers: columns.map((column) => ({ ...column, direction: direction(column.id) })),
    rows: table.getRowModel().rows.map((row) => ({
      id: row.id,
      cells: columns.map((column) => ({
        id: column.id,
        text: String(row.original.cells[column.id] ?? ""),
      })),
    })),
    total: rows.length,
  };
}
