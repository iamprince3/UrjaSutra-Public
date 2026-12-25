'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';

import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useRouter } from '@/i18n/navigation';
import { api } from '@/lib/api-client';

export default function OnboardingPage() {
  const t = useTranslations('onboarding');
  const router = useRouter();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [customerType, setCustomerType] = useState('Commercial');
  const [siteName, setSiteName] = useState('My Energy Site');
  const [state, setState] = useState('Maharashtra');
  const [city, setCity] = useState('Mumbai');
  const [utility, setUtility] = useState('MSEDCL (महावितरण)');
  const [consumerNumber, setConsumerNumber] = useState('');
  const [meterNumber, setMeterNumber] = useState('');
  const [sanctionedLoad, setSanctionedLoad] = useState('50');
  const [loading, setLoading] = useState(false);

  const customerTypes = [
    { key: 'Home', label: t('types.Home'), icon: '🏠' },
    { key: 'Shop', label: t('types.Shop'), icon: '🛍️' },
    { key: 'Office', label: t('types.Office'), icon: '🏢' },
    { key: 'Commercial', label: t('types.Commercial'), icon: '🏬' },
    { key: 'Factory', label: t('types.Factory'), icon: '🏭' },
    { key: 'Hospital', label: t('types.Hospital'), icon: '🏥' },
    { key: 'Hostel', label: t('types.Hostel'), icon: '🏨' },
    { key: 'Institution', label: t('types.Institution'), icon: '🏛️' },
    { key: 'Other', label: t('types.Other'), icon: '⚡' },
  ];

  const handleFinish = async (skipConnection = false) => {
    setLoading(true);
    try {
      await api.createSite({
        name: siteName,
        customer_type: customerType,
        state,
        city,
        utility,
        consumer_number: skipConnection ? 'PENDING' : consumerNumber || 'PENDING',
        meter_number: meterNumber,
        sanctioned_load_kw: parseFloat(sanctionedLoad) || 50.0,
      });
      router.push('/dashboard');
    } catch {
      // safe fallback directly to dashboard
      router.push('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="container min-h-screen grid place-items-center py-12 px-4 bg-[var(--page-bg)]">
      <Card className="w-full max-w-2xl shadow-xl border-[var(--border)] bg-[var(--surface)]">
        <div className="p-6 border-b border-[var(--border)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded bg-[var(--green-700)] text-white text-sm font-extrabold">
              U
            </span>
            <span className="font-bold text-[var(--navy-900)]">UrjaSutra</span>
          </div>
          {/* Progress Indicators */}
          <div className="flex items-center gap-2 text-xs font-semibold">
            <span className={`px-2.5 py-1 rounded-full ${step >= 1 ? 'bg-[var(--green-700)] text-white' : 'bg-gray-200 text-gray-600'}`}>1</span>
            <span className={`px-2.5 py-1 rounded-full ${step >= 2 ? 'bg-[var(--green-700)] text-white' : 'bg-gray-200 text-gray-600'}`}>2</span>
            <span className={`px-2.5 py-1 rounded-full ${step >= 3 ? 'bg-[var(--green-700)] text-white' : 'bg-gray-200 text-gray-600'}`}>3</span>
          </div>
        </div>

        <CardHeader className="pt-6">
          <CardTitle className="text-2xl font-bold text-[var(--navy-900)]">
            {step === 1 && t('step1_title')}
            {step === 2 && t('step2_title')}
            {step === 3 && t('step3_title')}
          </CardTitle>
          <CardDescription className="text-sm text-muted-foreground">
            {t('subtitle')}
          </CardDescription>
        </CardHeader>

        <div className="p-6 pt-0 space-y-6">
          {/* Step 1: Customer Type */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {customerTypes.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setCustomerType(item.key)}
                    className={`p-4 rounded-lg border text-left flex flex-col items-start gap-2 transition-all cursor-pointer ${
                      customerType === item.key
                        ? 'border-[var(--green-700)] bg-[var(--green-50)] shadow-sm'
                        : 'border-[var(--border)] bg-[var(--surface-muted)] hover:border-[var(--green-500)]'
                    }`}
                  >
                    <span className="text-2xl">{item.icon}</span>
                    <span className="text-xs font-bold text-[var(--navy-900)]">{item.label}</span>
                  </button>
                ))}
              </div>
              <div className="flex justify-end pt-4">
                <Button onClick={() => setStep(2)} className="font-semibold px-6">
                  {t('continueButton')} →
                </Button>
              </div>
            </div>
          )}

          {/* Step 2: Site Details */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[var(--navy-900)] mb-1">
                  {t('siteName')}
                </label>
                <Input
                  type="text"
                  value={siteName}
                  onChange={(e) => setSiteName(e.target.value)}
                  placeholder={t('siteNamePlaceholder')}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[var(--navy-900)] mb-1">
                    {t('state')}
                  </label>
                  <Input
                    type="text"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--navy-900)] mb-1">
                    {t('city')}
                  </label>
                  <Input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--navy-900)] mb-1">
                  {t('utility')}
                </label>
                <Input
                  type="text"
                  value={utility}
                  onChange={(e) => setUtility(e.target.value)}
                  required
                />
              </div>

              <div className="flex justify-between items-center pt-4">
                <Button variant="ghost" onClick={() => setStep(1)}>
                  ← मागे जा
                </Button>
                <Button onClick={() => setStep(3)} className="font-semibold px-6">
                  {t('continueButton')} →
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Connection Details */}
          {step === 3 && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[var(--navy-900)] mb-1">
                  {t('consumerNumber')}
                </label>
                <Input
                  type="text"
                  value={consumerNumber}
                  onChange={(e) => setConsumerNumber(e.target.value)}
                  placeholder={t('consumerNumberPlaceholder')}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[var(--navy-900)] mb-1">
                    {t('meterNumber')}
                  </label>
                  <Input
                    type="text"
                    value={meterNumber}
                    onChange={(e) => setMeterNumber(e.target.value)}
                    placeholder={t('meterNumberPlaceholder')}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--navy-900)] mb-1">
                    {t('sanctionedLoad')}
                  </label>
                  <Input
                    type="number"
                    value={sanctionedLoad}
                    onChange={(e) => setSanctionedLoad(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-6 border-t border-[var(--border)]">
                <button
                  type="button"
                  onClick={() => handleFinish(true)}
                  className="text-xs text-muted-foreground hover:underline cursor-pointer order-2 sm:order-1"
                >
                  {t('addLater')}
                </button>
                <div className="flex gap-2 order-1 sm:order-2 w-full sm:w-auto justify-end">
                  <Button variant="ghost" onClick={() => setStep(2)}>
                    ← मागे जा
                  </Button>
                  <Button disabled={loading} onClick={() => handleFinish(false)} className="font-semibold px-6">
                    {loading ? '...' : t('continueButton')}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </Card>
    </main>
  );
}
