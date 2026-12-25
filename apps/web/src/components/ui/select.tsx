import { useTranslations } from 'next-intl';
import type * as React from 'react';

import { cn } from '@/lib/utils';

type SelectOption = { value: string; label: string };

export function Select({ label, options, placeholder, className, ...props }: React.ComponentProps<'select'> & { label: string; options: SelectOption[]; placeholder?: string }) {
  const t = useTranslations('components');
  return (
    <select aria-label={label} className={cn('min-h-10 w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]', className)} {...props}>
      <option value="">{placeholder ?? t('selectPlaceholder')}</option>
      {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
    </select>
  );
}
