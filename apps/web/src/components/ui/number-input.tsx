import type * as React from 'react';

import { cn } from '@/lib/utils';

export function NumberInput({ className, unit, ...props }: React.ComponentProps<'input'> & { unit?: string }) {
  return (
    <div className="relative">
      <input type="number" inputMode="decimal" className={cn('min-h-10 w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]', unit ? 'pe-16' : '', className)} {...props} />
      {unit ? <span className="pointer-events-none absolute inset-inline-end-3 top-1/2 -translate-y-1/2 text-xs muted">{unit}</span> : null}
    </div>
  );
}
