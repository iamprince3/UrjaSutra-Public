import { useTranslations } from 'next-intl';

import { Link } from '@/i18n/navigation';

import { LanguageSwitcher } from '../ui/language-switcher';
import { ThemeSwitcher } from '../ui/theme-switcher';

export function SiteHeader() {
  const t = useTranslations();
  return (
    <header className="border-b border-[var(--border)] bg-[var(--surface)]">
      <div className="container flex min-h-16 items-center justify-between gap-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-bold tracking-tight text-[var(--green-900)]">
          <span className="grid size-9 place-items-center rounded-[var(--radius-sm)] bg-[var(--green-700)] text-white" aria-hidden="true">{'U'}</span>
          <span>{t('common.brand')}</span>
        </Link>
        <nav className="hidden items-center gap-5 text-sm md:flex" aria-label={t('nav.home')}>
          <Link href="/" className="muted hover:text-[var(--text)]">{t('nav.home')}</Link>
          <Link href="/dashboard" className="font-semibold text-[var(--green-800)] hover:underline">{t('nav.dashboard')}</Link>
          <Link href="/auth" className="muted hover:text-[var(--text)]">{t('auth.loginTab')}</Link>
        </nav>
        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <ThemeSwitcher />
        </div>
      </div>
    </header>
  );
}
