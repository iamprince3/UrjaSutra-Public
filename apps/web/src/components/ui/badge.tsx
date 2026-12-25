import type * as React from 'react';

import { cn } from '@/lib/utils';

export function Badge({ className, tone = 'neutral', ...props }: React.ComponentProps<'span'> & { tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'info' }) {
  const tones = {
    neutral: 'bg-[var(--surface-muted)] text-[var(--text-muted)]',
    success: 'bg-[var(--green-100)] text-[var(--green-900)]',
    warning: 'bg-[#fff1df] text-[#7c420f]',
    danger: 'bg-[#fde5e5] text-[#8c2222]',
    info: 'bg-[var(--blue-100)] text-[var(--blue-700)]',
  };
  return <span className={cn('inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold', tones[tone], className)} {...props} />;
}
