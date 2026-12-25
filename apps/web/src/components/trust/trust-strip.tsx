import { useTranslations } from 'next-intl';

export function TrustStrip() {
  const t = useTranslations('components');
  const items = [t('source'), t('basis'), t('assumptions'), t('confidence'), t('updated')];
  return (
    <div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-[var(--border)] pt-4 text-xs muted" aria-label={t('trustTitle')}>
      {items.map((item) => <span key={item}>{item}</span>)}
    </div>
  );
}
