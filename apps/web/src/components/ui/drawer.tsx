'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';

import { Button } from './button';

export function Drawer({ open, onOpenChange, title, children }: { open: boolean; onOpenChange: (open: boolean) => void; title: string; children: React.ReactNode }) {
  const t = useTranslations('common');
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onOpenChange(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onOpenChange, open]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40" role="presentation">
      <button type="button" className="absolute inset-0 size-full cursor-default bg-black/40" aria-label={t('close')} onClick={() => onOpenChange(false)} />
      <aside className="absolute inset-block-0 inset-inline-end-0 w-full max-w-lg overflow-y-auto bg-[var(--surface)] p-6 shadow-[var(--shadow-md)]" role="dialog" aria-modal="true" aria-label={title}>
        <div className="flex items-start justify-between gap-4"><h2 className="text-xl font-semibold">{title}</h2><Button variant="ghost" size="sm" aria-label={t('close')} onClick={() => onOpenChange(false)}>{'×'}</Button></div>
        <div className="mt-6">{children}</div>
      </aside>
    </div>
  );
}
