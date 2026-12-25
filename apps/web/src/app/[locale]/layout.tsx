import { notFound } from 'next/navigation';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';

import { LocaleDocumentAttributes } from '@/components/layout/locale-document-attributes';
import { activeLocaleCodes, getLocaleRecord, isActiveLocale, type LocaleCode } from '@/i18n/locales';

export function generateStaticParams() {
  return activeLocaleCodes.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale: rawLocale } = await params;
  if (!isActiveLocale(rawLocale)) notFound();

  const locale = rawLocale as LocaleCode;
  const record = getLocaleRecord(locale);
  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <NextIntlClientProvider messages={messages}>
      <LocaleDocumentAttributes locale={locale} dir={record.dir} />
      <div data-dir={record.dir} data-locale={locale} style={{ fontFamily: record.fontStack }}>
        {children}
      </div>
    </NextIntlClientProvider>
  );
}
