import { defineRouting } from 'next-intl/routing';

import { activeLocaleCodes, defaultLocale } from './locales';

export const routing = defineRouting({
  locales: activeLocaleCodes,
  defaultLocale,
  localePrefix: 'always',
});
