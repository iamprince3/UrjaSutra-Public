'use client';

import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter, usePathname } from '@/i18n/navigation';
import type { LocaleCode } from '@/i18n/locales';

export default function SettingsPage() {
  const t = useTranslations();
  const locale = useLocale() as LocaleCode;
  const router = useRouter();
  const pathname = usePathname();

  const [userName, setUserName] = useState('अमित पाटील');
  const [userEmail, setUserEmail] = useState('amit.patil@example.com');
  const [siteName, setSiteName] = useState('पाटील इंजिनिअरिंग वर्क्स');
  const [utility, setUtility] = useState('MSEDCL (महावितरण)');
  const [consumerNo, setConsumerNo] = useState('000000000001');
  const [meterNo, setMeterNo] = useState('MTR-000001');
  const [sanctionedLoad, setSanctionedLoad] = useState('120');
  const [tariff, setTariff] = useState('HT-I Industrial Continuous');

  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem('urjasutra_user');
    if (storedUser) {
      try {
        const u = JSON.parse(storedUser);
        if (u.name) setUserName(u.name);
        if (u.email) setUserEmail(u.email);
      } catch {
        // ignore
      }
    }

    const storedSite = localStorage.getItem('urjasutra_site');
    if (storedSite) {
      try {
        const s = JSON.parse(storedSite);
        if (s.name) setSiteName(s.name);
        if (s.utility) setUtility(s.utility);
        if (s.consumer_number) setConsumerNo(s.consumer_number);
        if (s.meter_number) setMeterNo(s.meter_number);
        if (s.sanctioned_load_kw) setSanctionedLoad(String(s.sanctioned_load_kw));
      } catch {
        // ignore
      }
    }
  }, []);

  const handleLanguageChange = (newLocale: string) => {
    localStorage.setItem('urjasutra_locale', newLocale);
    router.replace(pathname, { locale: newLocale as any });
  };

  const handleSave = () => {
    const updatedUser = { name: userName, email: userEmail };
    localStorage.setItem('urjasutra_user', JSON.stringify(updatedUser));

    const updatedSite = {
      name: siteName,
      utility,
      consumer_number: consumerNo,
      meter_number: meterNo,
      sanctioned_load_kw: Number(sanctionedLoad),
      tariff_code: tariff,
    };
    localStorage.setItem('urjasutra_site', JSON.stringify(updatedSite));

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 4000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {t('settings.title')}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {t('settings.subtitle')}
        </p>
      </div>

      {savedSuccess && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900 shadow-sm">
          ✓ {t('common.saved')}
        </div>
      )}

      {/* Language Preferences Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 mb-1">{t('settings.languagePreference')}</h2>
        <p className="text-xs text-slate-500 mb-4">UrjaSutra तीन भाषांमध्ये उपलब्ध आहे. मराठी ही मुख्य डीफॉल्ट भाषा आहे.</p>

        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { code: 'mr', name: 'मराठी', sub: 'Marathi (Default)' },
            { code: 'hi', name: 'हिन्दी', sub: 'Hindi' },
            { code: 'en', name: 'English', sub: 'English' },
          ].map((lang) => (
            <button
              key={lang.code}
              type="button"
              onClick={() => handleLanguageChange(lang.code)}
              className={`flex flex-col items-start rounded-xl border p-4 text-left transition ${
                locale === lang.code
                  ? 'border-emerald-500 bg-emerald-50/50 ring-2 ring-emerald-500/20'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <span className="font-bold text-slate-900 text-base">{lang.name}</span>
              <span className="text-xs text-slate-500 mt-1">{lang.sub}</span>
              {locale === lang.code && (
                <span className="mt-3 inline-block rounded bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white uppercase tracking-wider">
                  Active
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Site & Connection Details Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">{t('settings.siteDetails')} & {t('settings.connectionDetails')}</h2>
          <p className="text-xs text-slate-500">वीज बिलांच्या पडताळणी व टॅरिफ विश्लेषणासाठी आवश्यक माहिती</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700">{t('onboarding.siteName')}</label>
            <input
              type="text"
              value={siteName}
              onChange={(e) => setSiteName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">{t('onboarding.utility')}</label>
            <input
              type="text"
              value={utility}
              onChange={(e) => setUtility(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">{t('onboarding.consumerNumber')}</label>
            <input
              type="text"
              value={consumerNo}
              onChange={(e) => setConsumerNo(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">{t('onboarding.meterNumber')}</label>
            <input
              type="text"
              value={meterNo}
              onChange={(e) => setMeterNo(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">{t('onboarding.sanctionedLoad')}</label>
            <input
              type="text"
              value={sanctionedLoad}
              onChange={(e) => setSanctionedLoad(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">{t('onboarding.tariffCategory')}</label>
            <input
              type="text"
              value={tariff}
              onChange={(e) => setTariff(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            onClick={handleSave}
            className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow transition hover:bg-emerald-700"
          >
            {t('settings.saveChanges')}
          </button>
        </div>
      </div>
    </div>
  );
}
