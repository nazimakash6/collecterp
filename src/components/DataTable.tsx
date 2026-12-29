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
  emptyDescription = 'Adjust your filters or add a new record to get started.',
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
    <div className="bg-card-background border border-border rounded-card surface-hairline overflow-hidden">
      {(title || toolbar || (selectable && selectedKeys.length > 0)) && (
        <div className="px-5 py-4 border-b border-border flex flex-wrap items-center justify-between gap-3">
          <div>
            {title && (
              <h3 className="font-h4 text-[15.5px] leading-[22px] font-bold text-heading">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="text-[12.5px] leading-[18px] text-body mt-0.5">{subtitle}</p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {selectable && selectedKeys.length > 0 && (
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-primary-tint text-primary-text text-[12px] font-semibold tabular-nums">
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
          <thead className="bg-[#F8FAFC] border-b border-border">
            <tr>
              {selectable && (
                <th className="w-10 px-4 py-2.5">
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
                    'px-4 py-2.5 text-[11px] leading-[16px] font-semibold uppercase tracking-[0.06em] text-body whitespace-nowrap',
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

          <tbody className="divide-y divide-border/80">
            {loading ? (
              Array.from({ length: 4 }).map((_, idx) => (
                <tr key={idx} className={compact ? 'h-10' : 'h-12'}>
                  {selectable && (
                    <td className="px-4">
                      <SkeletonBlock className="w-4 h-4" />
                    </td>
                  )}
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3">
                      <SkeletonBlock className="h-3.5 w-3/4" />
                    </td>
                  ))}
                </tr>
              ))
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (selectable ? 1 : 0)} className="p-6">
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
                      compact ? 'h-10' : 'h-[50px]',
                      'transition-colors duration-state-change',
                      isSelected ? 'bg-primary-tint/35' : 'hover:bg-[#F8FAFC]'
                    )}
                  >
                    {selectable && (
                      <td className="px-4">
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
                          'px-4 text-[13.5px] leading-[20px] text-heading',
                          compact ? 'py-2' : 'py-2.5',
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
        <div className="px-5 py-3 border-t border-border bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
          <span className="text-body tabular-nums">
            Showing {pagination.from ?? 1}–{pagination.to ?? rows.length} of {pagination.total}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={pagination.current_page <= 1}
              onClick={() => onPageChange?.(pagination.current_page - 1)}
              className="px-2.5 py-1 rounded border border-border bg-card-background text-heading font-medium disabled:text-muted disabled:cursor-not-allowed hover:bg-secondary-background"
            >
              Previous
            </button>
            <span className="px-2.5 py-1 text-body tabular-nums">
              Page <strong className="text-heading">{pagination.current_page}</strong> of{' '}
              {pagination.last_page}
            </span>
            <button
              type="button"
              disabled={pagination.current_page >= pagination.last_page}
              onClick={() => onPageChange?.(pagination.current_page + 1)}
              className="px-2.5 py-1 rounded border border-border bg-card-background text-heading font-medium disabled:text-muted disabled:cursor-not-allowed hover:bg-secondary-background"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
