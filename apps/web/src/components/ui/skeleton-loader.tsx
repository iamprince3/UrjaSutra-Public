import { useTranslations } from 'next-intl';

export function SkeletonLoader({ className = '' }: { className?: string }) {
  const t = useTranslations('components');
  return <div className={`h-5 animate-pulse rounded-[var(--radius-sm)] bg-[var(--surface-muted)] ${className}`} role="status" aria-label={t('loading')} />;
}
