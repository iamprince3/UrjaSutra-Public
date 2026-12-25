'use client';

import { useLocale, useTranslations } from 'next-intl';

import { usePathname, useRouter } from '@/i18n/navigation';
import { activeLocaleRecords, type LocaleCode } from '@/i18n/locales';

export function LanguageSwitcher() {
  const t = useTranslations('common');
  const locale = useLocale() as LocaleCode;
  const pathname = usePathname();
  const router = useRouter();

  return (
    <label className="flex items-center gap-2 text-sm muted">
      <span className="sr-only">{t('language')}</span>
      <select className="min-h-10 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-2 text-[var(--text)]" value={locale} onChange={(event) => router.replace(pathname, { locale: event.target.value as LocaleCode })}>
        {activeLocaleRecords.map((record) => <option key={record.code} value={record.code}>{record.nativeName}</option>)}
      </select>
    </label>
  );
}
