'use client';

import { useTranslations } from 'next-intl';

export function Toast({ open, message, onDismiss, tone = 'info' }: { open: boolean; message: string; onDismiss: () => void; tone?: 'info' | 'success' | 'warning' | 'danger' }) {
  const t = useTranslations('common');
  if (!open) return null;
  return <div className={`fixed inset-inline-end-4 bottom-4 z-50 max-w-sm rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-md)] ${tone === 'danger' ? 'border-[var(--danger)]' : ''}`} role="status" aria-live="polite"><div className="flex items-start gap-3"><p className="text-sm">{message}</p><button type="button" className="text-lg leading-none muted" aria-label={t('close')} onClick={onDismiss}>{'×'}</button></div></div>;
}
