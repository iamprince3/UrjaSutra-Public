import { getRequestConfig } from 'next-intl/server';

import { defaultLocale, isActiveLocale } from './locales';

export default getRequestConfig(async ({ requestLocale }) => {
  const requestedLocale = await requestLocale;
  const locale = requestedLocale && isActiveLocale(requestedLocale) ? requestedLocale : defaultLocale;
  const messages = (await import(`../../messages/${locale}.json`)).default;

  return { locale, messages };
});
