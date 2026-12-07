import { useState, type ReactNode } from "react";
import { Button } from "./Button";
import { cx } from "./cx";
import { Skeleton } from "./Skeleton";

export type SortDirection = "ascending" | "descending";

export interface DataTableColumn<Row> {
  /** Unique key; also the sort key. */
  key: string;
  header: string;
  cell: (row: Row) => ReactNode;
  /** Value used to sort this column. Columns without it are not sortable. */
  sortValue?: (row: Row) => string | number;
  align?: "start" | "end";
}

export interface DataTableSort {
  key: string;
  direction: SortDirection;
}

export interface DataTableProps<Row> {
  /** Describes the table to assistive tech. Visually hidden unless showCaption is set. */
  caption: string;
  showCaption?: boolean;
  columns: ReadonlyArray<DataTableColumn<Row>>;
  rows: ReadonlyArray<Row>;
  getRowId: (row: Row) => string;
  initialSort?: DataTableSort;
  /** Rows per page. Defaults to 10. */
  pageSize?: number;
  loading?: boolean;
  emptyMessage?: ReactNode;
  className?: string;
}

const compare = (a: string | number, b: string | number) =>
  typeof a === "number" && typeof b === "number" ? a - b : String(a).localeCompare(String(b));

/**
 * Sortable, paginated table. Sorting and paging happen on the rows it gets, so
 * the caller filters first and passes the result. Sort state is exposed with
 * aria-sort on the sorted column header.
 */
export function DataTable<Row>({
  caption,
  showCaption,
  columns,
  rows,
  getRowId,
  initialSort,
  pageSize = 10,
  loading,
  emptyMessage = "No results.",
  className,
}: DataTableProps<Row>) {
  const [sort, setSort] = useState<DataTableSort | undefined>(initialSort);
  const [requestedPage, setPage] = useState(1);

  const sortColumn = columns.find((column) => column.key === sort?.key);
  const sorted =
    sort && sortColumn?.sortValue
      ? [...rows].sort((a, b) => {
          const result = compare(sortColumn.sortValue!(a), sortColumn.sortValue!(b));
          return sort.direction === "ascending" ? result : -result;
        })
      : rows;

  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize));
  // Filters can shrink the rows under the current page; clamp instead of showing an empty page.
  const page = Math.min(requestedPage, pageCount);
  const start = (page - 1) * pageSize;
  const visible = sorted.slice(start, start + pageSize);

  const toggleSort = (key: string) => {
    setSort((current) =>
      current?.key === key && current.direction === "ascending"
        ? { key, direction: "descending" }
        : { key, direction: "ascending" },
    );
    setPage(1);
  };

  const alignClass = (column: DataTableColumn<Row>) => (column.align === "end" ? "text-right" : "text-left");

  return (
    <div className={cx("overflow-hidden rounded-lg border border-border bg-surface", className)}>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm text-text">
          <caption className={cx(showCaption ? "px-4 py-3 text-left font-semibold" : "sr-only")}>{caption}</caption>
          <thead className="bg-surface-raised">
            <tr>
              {columns.map((column) => {
                const sorted = sort?.key === column.key ? sort.direction : undefined;
                return (
                  <th
                    key={column.key}
                    scope="col"
                    aria-sort={sorted}
                    className={cx("px-4 py-2 font-medium text-muted", alignClass(column))}
                  >
                    {column.sortValue ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(column.key)}
                        className={cx(
                          "inline-flex items-center gap-1 rounded hover:text-text focus-visible:outline-2 focus-visible:outline-focus",
                          sorted && "text-text",
                        )}
                      >
                        {column.header}
                        <span aria-hidden="true" className="w-3 text-xs">
                          {sorted === "ascending" ? "▲" : sorted === "descending" ? "▼" : "↕"}
                        </span>
                      </button>
                    ) : (
                      column.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody aria-busy={loading || undefined}>
            {loading ? (
              Array.from({ length: Math.min(pageSize, 5) }, (_, index) => (
                <tr key={index} className="border-t border-border">
                  {columns.map((column) => (
                    <td key={column.key} className="px-4 py-3">
                      <Skeleton className="h-4 w-3/4" />
                    </td>
                  ))}
                </tr>
              ))
            ) : visible.length === 0 ? (
              <tr className="border-t border-border">
                <td colSpan={columns.length} className="px-4 py-10 text-center text-muted">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              visible.map((row) => (
                <tr key={getRowId(row)} className="border-t border-border">
                  {columns.map((column) => (
                    <td key={column.key} className={cx("px-4 py-2.5", alignClass(column))}>
                      {column.cell(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-2.5 text-sm">
        <p role="status" className="text-muted">
          {loading
            ? "Loading…"
            : sorted.length === 0
              ? "0 results"
              : `Showing ${start + 1}–${start + visible.length} of ${sorted.length}`}
        </p>
        {!loading && pageCount > 1 && (
          <nav aria-label={`${caption} pagination`} className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={() => setPage(page - 1)} disabled={page === 1}>
              Previous
            </Button>
            <span className="text-muted">
              Page {page} of {pageCount}
            </span>
            <Button variant="secondary" size="sm" onClick={() => setPage(page + 1)} disabled={page === pageCount}>
              Next
            </Button>
          </nav>
        )}
      </div>
    </div>
  );
}
