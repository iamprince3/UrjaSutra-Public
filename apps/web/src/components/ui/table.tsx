import type * as React from 'react';

import { cn } from '@/lib/utils';

type TableColumn = { key: string; label: string };
type TableRow = Record<string, React.ReactNode> & { id: string };

type TableProps = { caption: string; columns: TableColumn[]; rows: TableRow[]; className?: string };

export function Table({ caption, columns, rows, className }: TableProps) {
  return (
    <div className={cn('overflow-x-auto rounded-[var(--radius-sm)] border border-[var(--border)]', className)}>
      <table className="min-w-full border-collapse text-start text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-[var(--surface-muted)] text-xs uppercase tracking-wide muted"><tr>{columns.map((column) => <th key={column.key} scope="col" className="px-4 py-3 font-semibold">{column.label}</th>)}</tr></thead>
        <tbody className="divide-y divide-[var(--border)]">{rows.map((row) => <tr key={row.id} className="hover:bg-[var(--surface-muted)]">{columns.map((column) => <td key={column.key} className="px-4 py-3 align-top">{row[column.key]}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

export const DataTable = Table;
