'use client';

import { useEffect } from 'react';

import type { LocaleCode } from '@/i18n/locales';

export function LocaleDocumentAttributes({ locale, dir }: { locale: LocaleCode; dir: 'ltr' | 'rtl' }) {
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
    document.documentElement.dataset.dir = dir;
  }, [dir, locale]);

  return null;
}
