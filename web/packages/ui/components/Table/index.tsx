"use client";

import type { ReactNode } from "react";

export interface TableColumn<T> {
  key: keyof T;
  header: string;
  render?: (item: T) => ReactNode;
  sortable?: boolean;
  width?: string;
}

export type SortDirection = "asc" | "desc";

export interface TableProps<T> {
  columns: TableColumn<T>[];
  data: T[];
  isLoading?: boolean;
  emptyMessage?: string;
  onRowClick?: (item: T) => void;
  sortColumn?: string;
  sortDirection?: SortDirection;
  onSort?: (column: string, direction: SortDirection) => void;
}

function SortArrow({
  column,
  sortColumn,
  sortDirection,
}: {
  column: string;
  sortColumn?: string;
  sortDirection?: SortDirection;
}) {
  if (sortColumn !== column) {
    return (
      <span className="ml-1.5 text-neutral-300 text-xs" aria-hidden="true">
        {"▴▾"}
      </span>
    );
  }
  return (
    <span className="ml-1.5 text-blue-600 text-xs" aria-hidden="true">
      {sortDirection === "asc" ? "▲" : "▼"}
    </span>
  );
}

function SkeletonRows({ columns }: { columns: unknown[] }) {
  return Array.from({ length: 5 }).map((_, rowIdx) => (
    <tr key={rowIdx}>
      {columns.map((_, colIdx) => (
        <td key={colIdx} className="px-4 py-3">
          <div className="h-4 bg-neutral-200 rounded animate-pulse" />
        </td>
      ))}
    </tr>
  ));
}

export function Table<T>({
  columns,
  data,
  isLoading = false,
  emptyMessage = "No data found",
  onRowClick,
  sortColumn,
  sortDirection,
  onSort,
}: TableProps<T>) {
  const c = columns as TableColumn<T>[];

  const handleSort = (column: TableColumn<T>) => {
    if (!column.sortable || !onSort) return;
    const key = String(column.key);
    const nextDir: SortDirection =
      sortColumn === key && sortDirection === "asc" ? "desc" : "asc";
    onSort(key, nextDir);
  };

  return (
    <div className="overflow-x-auto rounded-xl border border-neutral-200 dark:border-neutral-700">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-neutral-50 border-b border-neutral-200 dark:bg-neutral-800 dark:border-neutral-700">
            {c.map((col) => (
              <th
                key={String(col.key)}
                className={[
                  "px-4 py-3 text-left text-xs font-semibold text-neutral-600 uppercase tracking-wider whitespace-nowrap dark:text-neutral-400",
                  col.sortable ? "cursor-pointer select-none hover:text-neutral-900 dark:hover:text-white" : "",
                  col.width ?? "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                style={col.width ? { width: col.width } : undefined}
                onClick={() => handleSort(col)}
              >
                <span className="inline-flex items-center">
                  {col.header}
                  {col.sortable && (
                    <SortArrow
                      column={String(col.key)}
                      sortColumn={sortColumn}
                      sortDirection={sortDirection}
                    />
                  )}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-100 dark:divide-neutral-700">
          {isLoading && <SkeletonRows columns={c} />}
          {!isLoading &&
            data.length > 0 &&
            data.map((item, rowIdx) => {
              const rowKey = (item as Record<string, unknown>).id
                ? String((item as Record<string, unknown>).id)
                : rowIdx;
              return (
                <tr
                  key={rowKey}
                  className={[
                    "bg-white dark:bg-neutral-900",
                    onRowClick ? "cursor-pointer hover:bg-neutral-50 dark:hover:bg-neutral-800" : "",
                  ].join(" ")}
                  onClick={() => onRowClick?.(item)}
                >
                  {c.map((col) => (
                    <td
                      key={String(col.key)}
                      className="px-4 py-3 text-neutral-700 whitespace-nowrap dark:text-neutral-300"
                    >
                      {col.render
                        ? col.render(item)
                        : (item[col.key] as ReactNode)}
                    </td>
                  ))}
                </tr>
              );
            })}
          {!isLoading && data.length === 0 && (
            <tr>
              <td colSpan={c.length} className="px-4 py-12">
                <div className="flex flex-col items-center text-neutral-400 dark:text-neutral-500">
                  <svg
                    className="h-10 w-10 mb-3"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0H4"
                    />
                  </svg>
                  <p className="text-sm font-medium">{emptyMessage}</p>
                </div>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}