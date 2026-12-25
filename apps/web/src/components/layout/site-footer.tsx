import { useTranslations } from 'next-intl';

export function SiteFooter() {
  const t = useTranslations();
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--surface)]">
      <div className="container flex flex-col gap-2 py-8 text-sm md:flex-row md:items-center md:justify-between">
        <span className="font-semibold text-[var(--navy-900)]">{t('common.brand')}</span>
        <span className="muted text-xs">{t('common.copyright')}</span>
      </div>
    </footer>
  );
}
