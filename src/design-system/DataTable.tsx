import React from 'react';
import clsx from 'clsx';
import { EmptyState, SkeletonBlock } from './Surfaces';

export interface DataColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right' | 'center';
  tabular?: boolean;
  widthClass?: string;
  render: (row: T) => React.ReactNode;
}

export interface PaginationMeta {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  from?: number | null;
  to?: number | null;
}

export interface DataTableProps<T> {
  title?: string;
  subtitle?: string;
  columns: DataColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string | number;
  compact?: boolean;
  loading?: boolean;
  selectable?: boolean;
  selectedKeys?: Array<string | number>;
  onSelectionChange?: (keys: Array<string | number>) => void;
  bulkActions?: React.ReactNode;
  toolbar?: React.ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
  pagination?: PaginationMeta;
  onPageChange?: (page: number) => void;
}

export function DataTable<T>({
  title,
  subtitle,
  columns,
  rows,
  rowKey,
  compact = false,
  loading = false,
  selectable = false,
  selectedKeys = [],
  onSelectionChange,
  bulkActions,
  toolbar,
  emptyTitle = 'No records match the active criteria',
  emptyDescription = 'Adjust your filters or create a new record to get started.',
  pagination,
  onPageChange,
}: DataTableProps<T>) {
  const allKeys = rows.map(rowKey);
  const allSelected = rows.length > 0 && allKeys.every((k) => selectedKeys.includes(k));

  const toggleAll = () => {
    if (!onSelectionChange) return;
    onSelectionChange(allSelected ? [] : allKeys);
  };

  const toggleOne = (key: string | number) => {
    if (!onSelectionChange) return;
    if (selectedKeys.includes(key)) {
      onSelectionChange(selectedKeys.filter((k) => k !== key));
    } else {
      onSelectionChange([...selectedKeys, key]);
    }
  };

  return (
    <div className="bg-card-background border border-border rounded-card overflow-hidden">
      {(title || toolbar || (selectable && selectedKeys.length > 0)) && (
        <div className="p-card-pad border-b border-border flex flex-wrap items-center justify-between gap-unit-3">
          <div>
            {title && <h3 className="font-h3 text-h3 text-heading">{title}</h3>}
            {subtitle && <p className="font-caption text-caption text-body mt-0.5">{subtitle}</p>}
          </div>
          <div className="flex flex-wrap items-center gap-unit-2">
            {selectable && selectedKeys.length > 0 && (
              <div className="inline-flex items-center gap-unit-2 px-unit-3 py-1.5 rounded bg-primary-tint text-primary-text font-caption text-caption font-semibold tabular-nums">
                <span>{selectedKeys.length} selected</span>
                {bulkActions}
              </div>
            )}
            {toolbar}
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[680px]">
          <thead className="bg-secondary-background border-b border-border h-input-height">
            <tr>
              {selectable && (
                <th className="w-10 px-unit-4">
                  <input
                    type="checkbox"
                    aria-label="Select all rows"
                    checked={allSelected}
                    onChange={toggleAll}
                    className="w-4 h-4 rounded-sm border-border text-primary-blue focus:ring-primary-blue"
                  />
                </th>
              )}
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={clsx(
                    'px-unit-4 py-unit-3 font-table text-table-header uppercase text-body whitespace-nowrap',
                    col.align === 'right' && 'text-right',
                    col.align === 'center' && 'text-center',
                    col.widthClass
                  )}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-border">
            {loading ? (
              Array.from({ length: 4 }).map((_, idx) => (
                <tr key={idx} className={compact ? 'h-10' : 'h-[52px]'}>
                  {selectable && (
                    <td className="px-unit-4">
                      <SkeletonBlock className="w-4 h-4" />
                    </td>
                  )}
                  {columns.map((col) => (
                    <td key={col.key} className="px-unit-4 py-unit-3">
                      <SkeletonBlock className="h-3.5 w-3/4" />
                    </td>
                  ))}
                </tr>
              ))
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (selectable ? 1 : 0)} className="p-card-pad">
                  <EmptyState title={emptyTitle} description={emptyDescription} />
                </td>
              </tr>
            ) : (
              rows.map((row) => {
                const key = rowKey(row);
                const isSelected = selectedKeys.includes(key);
                return (
                  <tr
                    key={key}
                    className={clsx(
                      compact ? 'h-10' : 'h-[52px]',
                      'transition-colors duration-state-change',
                      isSelected ? 'bg-primary-tint/40' : 'hover:bg-main-background'
                    )}
                  >
                    {selectable && (
                      <td className="px-unit-4">
                        <input
                          type="checkbox"
                          aria-label={`Select row ${key}`}
                          checked={isSelected}
                          onChange={() => toggleOne(key)}
                          className="w-4 h-4 rounded-sm border-border text-primary-blue focus:ring-primary-blue"
                        />
                      </td>
                    )}
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={clsx(
                          'px-unit-4 font-body text-body text-heading',
                          compact ? 'py-unit-2' : 'py-unit-3',
                          col.align === 'right' && 'text-right tabular-nums',
                          col.align === 'center' && 'text-center',
                          col.tabular && 'tabular-nums'
                        )}
                      >
                        {col.render(row)}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {pagination && pagination.total > 0 && (
        <div className="px-unit-4 py-unit-3 border-t border-border flex flex-wrap items-center justify-between gap-unit-2 font-small text-small">
          <span className="text-body tabular-nums">
            Showing {pagination.from ?? 1}–{pagination.to ?? rows.length} of {pagination.total} records
          </span>
          <div className="flex items-center gap-unit-1">
            <button
              type="button"
              disabled={pagination.current_page <= 1}
              onClick={() => onPageChange?.(pagination.current_page - 1)}
              className="px-unit-3 py-1 rounded border border-border text-heading disabled:text-muted disabled:cursor-not-allowed hover:bg-secondary-background"
            >
              Prev
            </button>
            <span className="px-unit-3 py-1 rounded bg-primary-blue text-on-primary font-semibold tabular-nums">
              {pagination.current_page}
            </span>
            <span className="px-unit-2 text-body tabular-nums">/ {pagination.last_page}</span>
            <button
              type="button"
              disabled={pagination.current_page >= pagination.last_page}
              onClick={() => onPageChange?.(pagination.current_page + 1)}
              className="px-unit-3 py-1 rounded border border-border text-heading disabled:text-muted disabled:cursor-not-allowed hover:bg-secondary-background"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
