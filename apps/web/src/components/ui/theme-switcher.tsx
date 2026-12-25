'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';

export function ThemeSwitcher() {
  const t = useTranslations('common');
  const [theme, setTheme] = useState('light');

  useEffect(() => {
    document.documentElement.dataset.theme = theme === 'light' ? '' : theme;
  }, [theme]);

  return (
    <label className="flex items-center gap-2 text-sm muted">
      <span className="sr-only">{t('theme')}</span>
      <select className="min-h-10 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-2 text-[var(--text)]" value={theme} onChange={(event) => setTheme(event.target.value)}>
        <option value="light">{t('light')}</option>
        <option value="dark">{t('dark')}</option>
        <option value="high-contrast">{t('highContrast')}</option>
      </select>
    </label>
  );
}
