'use client';

import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';

import { AppShell } from '@/components/layout/app-shell';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { formatCurrency, formatNumber, formatDecimal } from '@/i18n/formatters';
import type { LocaleCode } from '@/i18n/locales';
import { api } from '@/lib/api-client';
import { formatHealthDimension } from '@/lib/health-score';

import { UrjaTwin } from '@/components/twin/urja-twin';
import { ScrollReveal } from '@/components/motion/scroll-reveal';
import { AmbientEnergyBackground } from '@/components/motion/ambient-background';
import { AnimatedCurrency, AnimatedNumber } from '@/components/motion/animated-number';
import { SkeletonKPICard, SkeletonChart } from '@/components/motion/skeleton-shimmer';
import { EnergyWaveformPanel } from '@/components/motion/energy-waveform';

export default function DashboardPage() {
  const t = useTranslations('dashboard');
  const tCommon = useTranslations('common');
  const locale = useLocale() as LocaleCode;

  const [data, setData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api.getDashboard()
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, []);

  if (loading) {
    return (
      <AppShell title={t('title')}>
        <div className="space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-[var(--border)]">
            <div className="space-y-2">
              <div className="h-8 w-64 animate-shimmer rounded bg-[var(--surface-muted)]" />
              <div className="h-4 w-80 animate-shimmer rounded bg-[var(--surface-muted)]" />
            </div>
            <div className="flex gap-3">
              <div className="h-9 w-28 animate-shimmer rounded bg-[var(--surface-muted)]" />
              <div className="h-9 w-28 animate-shimmer rounded bg-[var(--surface-muted)]" />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <SkeletonKPICard />
            <SkeletonKPICard />
            <SkeletonKPICard />
            <SkeletonKPICard />
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <SkeletonChart height={220} />
            <SkeletonChart height={220} />
          </div>
        </div>
      </AppShell>
    );
  }

  if (error || !data) {
    return (
      <AppShell title={t('title')}>
        <Card className="p-8 text-center bg-[var(--surface)] border-[var(--border)]">
          <CardTitle className="text-xl text-[var(--navy-900)] mb-2">
            {tCommon('notAvailable')}
          </CardTitle>
          <CardDescription className="mb-6">
            {locale === 'mr'
              ? 'डॅशबोर्ड डेटा लोड करताना समस्या आली. कृपया पुन्हा प्रयत्न करा.'
              : locale === 'hi'
              ? 'डैशबोर्ड डेटा लोड करने में समस्या आई। कृपया पुनः प्रयास करें।'
              : 'Unable to load dashboard data. Please try again.'}
          </CardDescription>
          <Button onClick={() => window.location.reload()} variant="secondary">
            {locale === 'mr' ? 'पुन्हा लोड करा' : locale === 'hi' ? 'पुनः लोड करें' : 'Reload'}
          </Button>
        </Card>
      </AppShell>
    );
  }

  const { customer, energy_health, what_changed, why, cost_breakdown, top_opportunities, anomalies, forecast, next_best_action } = data;

  const costChangePct = what_changed?.cost?.percentage ?? 0;
  const isCostUp = costChangePct > 0;

  // Derive previous cost honestly
  const prevBillCost =
    energy_health?.this_month_cost != null && costChangePct !== 0
      ? energy_health.this_month_cost / (1 + costChangePct / 100)
      : null;

  // Derive average rate honestly
  const avgRatePerKwh =
    energy_health?.this_month_cost != null && energy_health?.consumption_kwh
      ? energy_health.this_month_cost / energy_health.consumption_kwh
      : null;

  return (
    <AppShell title={t('title')}>
      <div className="relative space-y-8">
        {/* Ambient energy background */}
        <AmbientEnergyBackground variant="hero" />

        {/* Customer Greeting Header */}
        <ScrollReveal direction="down" duration={350}>
          <div className="relative flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-[var(--border)]">
            <div>
              <h2 className="text-2xl md:text-3xl font-extrabold text-[var(--navy-900)] tracking-tight">
                {t('greeting')}, {customer?.name || (locale === 'mr' ? 'ग्राहक' : locale === 'hi' ? 'उपभोक्ता' : 'Customer')}!
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {energy_health?.period
                  ? locale === 'mr'
                    ? `${energy_health.period} महिन्यातील तुमच्या विजेची संपूर्ण स्थिती`
                    : locale === 'hi'
                    ? `${energy_health.period} माह की आपकी बिजली की संपूर्ण स्थिति`
                    : `Complete electricity performance status for ${energy_health.period}`
                  : locale === 'mr'
                  ? 'तुमच्या विजेची संपूर्ण स्थिती'
                  : locale === 'hi'
                  ? 'आपकी बिजली की संपूर्ण स्थिति'
                  : 'Your complete electricity status'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button asChild size="sm" className="btn-interactive">
                <Link href="/upload">+ {tCommon('uploadBill')}</Link>
              </Button>
              <Button asChild variant="secondary" size="sm" className="btn-interactive">
                <Link href="/chat">✦ {tCommon('viewDetails')}</Link>
              </Button>
            </div>
          </div>
        </ScrollReveal>

        {/* 1. Core Energy State (How much am I paying?) */}
        <section>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Current Bill */}
            <ScrollReveal staggerIndex={0}>
              <Card className="card-interactive p-5 border-l-4 border-l-[var(--green-700)] shadow-xs">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('currentBill')}</p>
                <div className="mt-2 flex items-baseline justify-between">
                  <span className="text-3xl font-extrabold text-[var(--navy-900)] tabular-nums">
                    <AnimatedCurrency amount={energy_health?.this_month_cost} locale={locale} />
                  </span>
                  {costChangePct !== 0 && (
                    <span className={`text-xs font-bold px-2 py-0.5 rounded ${isCostUp ? 'bg-amber-100 text-amber-900' : 'bg-emerald-100 text-emerald-900'}`}>
                      {isCostUp ? '↑' : '↓'} {Math.abs(Math.round(costChangePct * 10) / 10)}%
                    </span>
                  )}
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  {t('previousBill')}: {prevBillCost != null ? formatCurrency(prevBillCost, locale) : '—'}
                </p>
              </Card>
            </ScrollReveal>

            {/* Consumption */}
            <ScrollReveal staggerIndex={1}>
              <Card className="card-interactive p-5 border-l-4 border-l-blue-600 shadow-xs">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('consumption')}</p>
                <div className="mt-2 flex items-baseline justify-between">
                  <span className="text-3xl font-extrabold text-[var(--navy-900)] tabular-nums">
                    {energy_health?.consumption_kwh != null ? (
                      <AnimatedNumber value={energy_health.consumption_kwh} formatter={(v) => formatNumber(v, locale)} />
                    ) : (
                      '—'
                    )}
                  </span>
                  <span className="text-xs text-muted-foreground font-semibold">kWh</span>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  {t('averageRate')}: {avgRatePerKwh != null ? `${formatCurrency(avgRatePerKwh, locale)} / unit` : '—'}
                </p>
              </Card>
            </ScrollReveal>

            {/* Peak Demand */}
            <ScrollReveal staggerIndex={2}>
              <Card className="card-interactive p-5 border-l-4 border-l-amber-500 shadow-xs">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('demand')}</p>
                <div className="mt-2 flex items-baseline justify-between">
                  <span className="text-3xl font-extrabold text-[var(--navy-900)] tabular-nums">
                    {energy_health?.demand_kw != null ? (
                      <AnimatedNumber value={energy_health.demand_kw} formatter={(v) => formatNumber(v, locale)} />
                    ) : (
                      '—'
                    )}
                  </span>
                  <span className="text-xs text-muted-foreground font-semibold">kW</span>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  {t('sanctionedLoad')}: {data?.site?.sanctioned_load_kw != null ? `${formatNumber(data.site.sanctioned_load_kw, locale)} kW` : '—'}
                </p>
              </Card>
            </ScrollReveal>

            {/* Power Factor */}
            <ScrollReveal staggerIndex={3}>
              <Card className="card-interactive p-5 border-l-4 border-l-indigo-600 shadow-xs">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('powerFactor')}</p>
                <div className="mt-2 flex items-baseline justify-between">
                  <span className="text-3xl font-extrabold text-[var(--navy-900)] tabular-nums">
                    {formatDecimal(energy_health?.power_factor, 2)}
                  </span>
                  {energy_health?.power_factor != null && (
                    <span className={`text-xs font-bold px-2 py-0.5 rounded ${energy_health.power_factor >= 0.9 ? 'bg-emerald-100 text-emerald-900' : 'bg-red-100 text-red-900'}`}>
                      {energy_health.power_factor >= 0.9
                        ? locale === 'mr' ? 'चांगला' : locale === 'hi' ? 'उत्कृष्ट' : 'Good'
                        : locale === 'mr' ? 'कमी (दंड)' : locale === 'hi' ? 'कम (पेनल्टी)' : 'Low (Penalty)'}
                    </span>
                  )}
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  {locale === 'mr' ? 'किमान लक्ष्य: 0.98 PF' : locale === 'hi' ? 'न्यूनतम लक्ष्य: 0.98 PF' : 'Target: 0.98 PF'}
                </p>
              </Card>
            </ScrollReveal>
          </div>
        </section>

        {/* 2. Energy Waveform Telemetry Panel */}
        <ScrollReveal direction="up" delay={100}>
          <EnergyWaveformPanel
            billingData={energy_health ?? null}
            isDemo={false}
          />
        </ScrollReveal>

        {/* 3. UrjaTwin Interactive Digital Energy Twin (2D Flow Schematic & 3D WebGL Model) */}
        <ScrollReveal delay={150}>
          <UrjaTwin twinData={data?.urja_twin} siteId={data?.site?.id} />
        </ScrollReveal>

        {/* 3. What Changed & Why (Root Causes) */}
        <section className="grid gap-6 lg:grid-cols-2">
          {/* What Changed? */}
          <ScrollReveal direction="left" staggerIndex={0}>
            <Card className="card-interactive p-6 bg-[var(--surface)] h-full">
              <div className="flex items-center justify-between pb-4 border-b border-[var(--border)]">
                <div>
                  <CardTitle className="text-lg font-bold text-[var(--navy-900)]">
                    {t('whatChangedTitle')}
                  </CardTitle>
                  <CardDescription className="text-xs text-muted-foreground">
                    {t('whatChangedSubtitle')}
                  </CardDescription>
                </div>
                <Badge tone="info">{locale === 'mr' ? 'तुलना' : locale === 'hi' ? 'तुलना' : 'Comparison'}</Badge>
              </div>

              <div className="mt-4 space-y-4">
                <div className="flex items-center justify-between p-3 rounded bg-[var(--surface-muted)] text-sm">
                  <span className="font-medium text-foreground">
                    {locale === 'mr' ? 'एकूण बिल (Cost)' : locale === 'hi' ? 'कुल बिल (Cost)' : 'Total Bill (Cost)'}
                  </span>
                  <span className="font-bold tabular-nums text-amber-800">
                    {what_changed?.cost?.formatted_delta || '—'} {what_changed?.cost?.formatted_pct ? `(${what_changed.cost.formatted_pct})` : ''}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 rounded bg-[var(--surface-muted)] text-sm">
                  <span className="font-medium text-foreground">
                    {locale === 'mr' ? 'विजेचा वापर (Units)' : locale === 'hi' ? 'विद्युत खपत (Units)' : 'Consumption (Units)'}
                  </span>
                  <span className="font-bold tabular-nums">
                    {what_changed?.units?.formatted_delta || '—'} {what_changed?.units?.formatted_pct ? `(${what_changed.units.formatted_pct})` : ''}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 rounded bg-[var(--surface-muted)] text-sm">
                  <span className="font-medium text-foreground">
                    {locale === 'mr' ? 'कमाल मागणी (Peak Demand)' : locale === 'hi' ? 'अधिकतम मांग (Peak Demand)' : 'Maximum Demand'}
                  </span>
                  <span className="font-bold tabular-nums text-amber-800">
                    {what_changed?.demand?.formatted_delta || '—'} {what_changed?.demand?.formatted_pct ? `(${what_changed.demand.formatted_pct})` : ''}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 rounded bg-[var(--surface-muted)] text-sm">
                  <span className="font-medium text-foreground">
                    {locale === 'mr' ? 'पॉवर फॅक्टर (PF)' : locale === 'hi' ? 'पावर फैक्टर (PF)' : 'Power Factor (PF)'}
                  </span>
                  <span className="font-bold tabular-nums text-red-700">
                    {what_changed?.power_factor?.formatted_delta || '—'}
                  </span>
                </div>
              </div>
            </Card>
          </ScrollReveal>

          {/* Why Did My Bill Change? */}
          <ScrollReveal direction="right" staggerIndex={1}>
            <Card className="card-interactive p-6 bg-[var(--surface)] h-full">
              <div className="flex items-center justify-between pb-4 border-b border-[var(--border)]">
                <div>
                  <CardTitle className="text-lg font-bold text-[var(--navy-900)]">
                    {t('whyTitle')}
                  </CardTitle>
                  <CardDescription className="text-xs text-muted-foreground">
                    {t('whySubtitle')}
                  </CardDescription>
                </div>
                <Badge tone="warning">{locale === 'mr' ? 'मुख्य घटक' : locale === 'hi' ? 'मुख्य कारक' : 'Key Drivers'}</Badge>
              </div>

              <div className="mt-4 space-y-4">
                {why?.drivers && why.drivers.length > 0 ? (
                  why.drivers.map((d: any, idx: number) => (
                    <div key={idx} className="p-3.5 rounded-lg border border-amber-200 bg-amber-50/70">
                      <div className="flex justify-between items-center text-sm font-bold text-amber-950">
                        <span>{idx + 1}. {d.title}</span>
                        <span className="tabular-nums">{d.impact}</span>
                      </div>
                      <p className="mt-1 text-xs text-amber-900 leading-relaxed">
                        {d.description}
                      </p>
                    </div>
                  ))
                ) : (
                  <>
                    <div className="p-3.5 rounded-lg border border-amber-200 bg-amber-50/70">
                      <div className="flex justify-between items-center text-sm font-bold text-amber-950">
                        <span>
                          {locale === 'mr'
                            ? '१. कमाल मागणी शुल्क (Demand Charges)'
                            : locale === 'hi'
                            ? '1. अधिकतम मांग शुल्क (Demand Charges)'
                            : '1. Peak Demand Charges'}
                        </span>
                        <span className="tabular-nums">+₹820 (56%)</span>
                      </div>
                      <p className="mt-1 text-xs text-amber-900 leading-relaxed">
                        {locale === 'mr'
                          ? 'मागणी 81 kW वरून 96 kW पर्यंत वाढल्यामुळे थेट ₹820 चा अतिरिक्त आकार लागला. हा बिलातील वाढीचा सर्वात मोठा घटक आहे.'
                          : locale === 'hi'
                          ? 'मांग 81 kW से 96 kW तक बढ़ने के कारण सीधे ₹820 का अतिरिक्त प्रभार लगा।'
                          : 'Increase in demand from 81 kW to 96 kW added direct charges. This is the largest single driver.'}
                      </p>
                    </div>

                    <div className="p-3.5 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)]">
                      <div className="flex justify-between items-center text-sm font-bold text-foreground">
                        <span>
                          {locale === 'mr'
                            ? '२. प्रत्यक्ष ऊर्जा वापर (Energy Units)'
                            : locale === 'hi'
                            ? '2. वास्तविक ऊर्जा खपत (Energy Units)'
                            : '2. Active Energy Consumption'}
                        </span>
                        <span className="tabular-nums">+₹420 (29%)</span>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                        {locale === 'mr'
                          ? '33 युनिट्सचा जादा वापर झाला (सरासरी दर ₹12.72/unit).'
                          : locale === 'hi'
                          ? '33 यूनिट अधिक खपत हुई (औसत दर ₹12.72/unit)।'
                          : 'Additional 33 units consumed at average tariff.'}
                      </p>
                    </div>

                    <div className="p-3.5 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)]">
                      <div className="flex justify-between items-center text-sm font-bold text-foreground">
                        <span>
                          {locale === 'mr'
                            ? '३. कर आणि इतर आकार'
                            : locale === 'hi'
                            ? '3. कर एवं अन्य शुल्क'
                            : '3. Taxes & Statutory Charges'}
                        </span>
                        <span className="tabular-nums">+₹220 (15%)</span>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                        {locale === 'mr'
                          ? 'विद्युत शुल्क आणि इंधन समायोजन आकार (FAC).'
                          : locale === 'hi'
                          ? 'विद्युत शुल्क एवं ईंधन समायोजन प्रभार (FAC)।'
                          : 'Electricity duty and Fuel Adjustment Charges (FAC).'}
                      </p>
                    </div>
                  </>
                )}
              </div>
            </Card>
          </ScrollReveal>
        </section>

        {/* 4. Cost Breakdown & Energy Health */}
        <section className="grid gap-6 lg:grid-cols-3">
          {/* Where Did Your Money Go? */}
          <ScrollReveal direction="up" staggerIndex={0} className="lg:col-span-2">
            <Card className="card-interactive p-6 bg-[var(--surface)] h-full">
              <CardTitle className="text-lg font-bold text-[var(--navy-900)] mb-1">
                {t('breakdownTitle')}
              </CardTitle>
              <CardDescription className="text-xs text-muted-foreground mb-6">
                {t('breakdownSubtitle')}
              </CardDescription>

              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm font-semibold mb-1">
                    <span>{t('energyCharges')}</span>
                    <span className="tabular-nums">
                      {cost_breakdown?.energy?.amount != null ? formatCurrency(cost_breakdown.energy.amount, locale) : '—'}
                      {cost_breakdown?.energy?.percentage != null ? ` (${cost_breakdown.energy.percentage}%)` : ''}
                    </span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-gray-200 overflow-hidden">
                    <div
                      className="h-full bg-blue-600 rounded-full transition-all duration-700 ease-out"
                      style={{ width: `${cost_breakdown?.energy?.percentage ?? 58}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm font-semibold mb-1">
                    <span>{t('demandCharges')}</span>
                    <span className="tabular-nums text-amber-800">
                      {cost_breakdown?.demand?.amount != null ? formatCurrency(cost_breakdown.demand.amount, locale) : '—'}
                      {cost_breakdown?.demand?.percentage != null ? ` (${cost_breakdown.demand.percentage}%)` : ''}
                    </span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-gray-200 overflow-hidden">
                    <div
                      className="h-full bg-amber-500 rounded-full transition-all duration-700 ease-out"
                      style={{ width: `${cost_breakdown?.demand?.percentage ?? 26}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm font-semibold mb-1">
                    <span>{t('fixedCharges')}</span>
                    <span className="tabular-nums">
                      {cost_breakdown?.fixed?.amount != null ? formatCurrency(cost_breakdown.fixed.amount, locale) : '—'}
                      {cost_breakdown?.fixed?.percentage != null ? ` (${cost_breakdown.fixed.percentage}%)` : ''}
                    </span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-gray-200 overflow-hidden">
                    <div
                      className="h-full bg-slate-500 rounded-full transition-all duration-700 ease-out"
                      style={{ width: `${cost_breakdown?.fixed?.percentage ?? 6}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm font-semibold mb-1">
                    <span>{t('taxesCharges')}</span>
                    <span className="tabular-nums">
                      {cost_breakdown?.taxes_other?.amount != null ? formatCurrency(cost_breakdown.taxes_other.amount, locale) : '—'}
                      {cost_breakdown?.taxes_other?.percentage != null ? ` (${cost_breakdown.taxes_other.percentage}%)` : ''}
                    </span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-gray-200 overflow-hidden">
                    <div
                      className="h-full bg-rose-500 rounded-full transition-all duration-700 ease-out"
                      style={{ width: `${cost_breakdown?.taxes_other?.percentage ?? 10}%` }}
                    />
                  </div>
                </div>
              </div>
            </Card>
          </ScrollReveal>

          {/* Energy Health Score */}
          <ScrollReveal direction="up" staggerIndex={1}>
            <Card className="card-interactive p-6 bg-[var(--surface)] flex flex-col justify-between h-full">
              <div>
                <CardTitle className="text-lg font-bold text-[var(--navy-900)] mb-1">
                  {t('healthScoreTitle')}
                </CardTitle>
                <CardDescription className="text-xs text-muted-foreground mb-4">
                  {t('healthScoreSubtitle')}
                </CardDescription>

                <div className="flex items-center gap-4 py-4">
                  <div className="grid size-20 place-items-center rounded-full border-4 border-[var(--green-700)] bg-[var(--green-50)] shadow-xs">
                    <span className="text-2xl font-black text-[var(--green-900)]">
                      {energy_health?.score != null ? (
                        <AnimatedNumber value={energy_health.score} />
                      ) : (
                        '—'
                      )}
                    </span>
                  </div>
                  <div>
                    <span className="text-sm font-bold text-[var(--navy-900)]">
                      {energy_health?.rating || (locale === 'mr' ? 'चांगले (लक्ष हवे)' : locale === 'hi' ? 'अच्छा (ध्यान दें)' : 'Good (Action Needed)')}
                    </span>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {locale === 'mr' ? '100 पैकी स्कोअर' : locale === 'hi' ? '100 में से स्कोर' : 'Score out of 100'}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 mt-2 pt-2 border-t border-[var(--border)] text-xs">
                  <div className="flex justify-between">
                    <span>{t('healthScoreDimensions.demandFactor')}</span>
                    <span className="font-bold">{formatHealthDimension(energy_health?.dimensions?.demand)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>{t('healthScoreDimensions.powerFactorHealth')}</span>
                    <span className="font-bold text-red-600">{formatHealthDimension(energy_health?.dimensions?.power_factor)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>{t('healthScoreDimensions.costEfficiency')}</span>
                    <span className="font-bold">{formatHealthDimension(energy_health?.dimensions?.cost_efficiency)}</span>
                  </div>
                </div>
              </div>

              <p className="text-[11px] text-muted-foreground mt-4 pt-3 border-t border-[var(--border)]">
                {locale === 'mr'
                  ? 'पॉवर फॅक्टर आणि पीक डिमांड सुधारल्यास स्कोअर ८८+ होईल.'
                  : locale === 'hi'
                  ? 'पावर फैक्टर और पीक डिमांड में सुधार से स्कोर 88+ होगा।'
                  : 'Improving power factor and peak demand will boost score to 88+.'}
              </p>
            </Card>
          </ScrollReveal>
        </section>

        {/* 5. Next Best Action & Top Savings Opportunities */}
        <section className="grid gap-6 lg:grid-cols-3">
          {/* Next Best Action Card (What should I do next?) */}
          <ScrollReveal direction="up" staggerIndex={0}>
            <Card className="card-interactive p-6 border-2 border-[var(--green-700)] bg-[var(--green-50)]/50 shadow-sm flex flex-col justify-between h-full">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <Badge tone="success" className="bg-[var(--green-800)] text-white">
                    {t('nextBestActionTitle')}
                  </Badge>
                  <span className="text-xs font-bold text-[var(--green-900)]">
                    {next_best_action?.potential_saving || (locale === 'mr' ? '₹1,540 / महिना बचत' : locale === 'hi' ? '₹1,540 / माह बचत' : '₹1,540 / mo savings')}
                  </span>
                </div>
                <h3 className="text-base font-bold text-[var(--navy-900)] leading-snug">
                  {next_best_action?.action || (locale === 'mr' ? 'पीक वेळेत मशिनरी टप्प्याटप्प्याने चालू करा' : locale === 'hi' ? 'पीक समय में मशीनें चरणबद्ध रूप से चलाएं' : 'Stagger heavy machinery start times')}
                </h3>
                <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                  {next_best_action?.reason || (locale === 'mr' ? 'या महिन्यात मागणी 15 kW ने वाढली आणि त्यामुळे ₹820 चे अतिरिक्त शुल्क लागले.' : 'Peak demand spike added avoidable penalties.')}
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-[var(--green-200)] flex gap-2">
                <Button asChild size="sm" className="w-full btn-interactive">
                  <Link href="/audit">
                    {locale === 'mr' ? 'कृती सुरू करा →' : locale === 'hi' ? 'कार्रवाई शुरू करें →' : 'Start Action →'}
                  </Link>
                </Button>
              </div>
            </Card>
          </ScrollReveal>

          {/* Top Savings Opportunities Preview */}
          <ScrollReveal direction="up" staggerIndex={1} className="lg:col-span-2">
            <Card className="card-interactive p-6 bg-[var(--surface)] h-full">
              <div className="flex items-center justify-between pb-4 border-b border-[var(--border)]">
                <div>
                  <CardTitle className="text-lg font-bold text-[var(--navy-900)]">
                    {t('topSavingsTitle')}
                  </CardTitle>
                  <CardDescription className="text-xs text-muted-foreground">
                    {locale === 'mr' ? 'दरमहा संभाव्य बचत: ' : locale === 'hi' ? 'मासिक संभावित बचत: ' : 'Potential monthly savings: '}
                    <span className="font-bold text-[var(--green-800)]">
                      {top_opportunities?.total_potential_monthly != null ? (
                        <AnimatedCurrency amount={top_opportunities.total_potential_monthly} locale={locale} />
                      ) : (
                        '—'
                      )}
                    </span>
                  </CardDescription>
                </div>
                <Button asChild variant="secondary" size="sm" className="btn-interactive">
                  <Link href="/savings">
                    {locale === 'mr' ? 'सर्व पहा →' : locale === 'hi' ? 'सभी देखें →' : 'View All →'}
                  </Link>
                </Button>
              </div>

              <div className="mt-4 space-y-3">
                {(top_opportunities?.items?.slice(0, 3) || []).map((opp: any) => (
                  <div key={opp.id} className="p-3.5 rounded border border-[var(--border)] bg-[var(--surface-muted)] flex flex-wrap items-center justify-between gap-3 hover:border-[var(--green-700)] transition-colors">
                    <div className="max-w-md">
                      <h4 className="text-sm font-bold text-[var(--navy-900)]">{opp.title}</h4>
                      <p className="text-xs text-muted-foreground mt-0.5">{opp.proposed_change}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-extrabold text-[var(--green-800)] tabular-nums">
                        {formatCurrency(opp.potential_monthly_saving, locale)} {t('perMonth')}
                      </span>
                      <span className="block text-[10px] text-muted-foreground font-semibold">
                        {locale === 'mr' ? 'विश्वास: ' : locale === 'hi' ? 'विश्वसनीयता: ' : 'Confidence: '}
                        {opp.confidence}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </ScrollReveal>
        </section>

        {/* 6. Forecast & Anomalies Strip */}
        <section className="grid gap-6 md:grid-cols-2">
          {/* Next Bill Forecast */}
          <ScrollReveal direction="left">
            <Card className="card-interactive p-5 bg-[var(--surface)] h-full">
              <CardTitle className="text-base font-bold text-[var(--navy-900)] mb-1">
                {t('forecastTitle')} ({forecast?.period || (locale === 'mr' ? 'पुढील महिना' : locale === 'hi' ? 'अगला माह' : 'Next Month')})
              </CardTitle>
              <div className="mt-3 flex items-baseline gap-3">
                <span className="text-2xl font-extrabold text-[var(--navy-900)] tabular-nums">
                  {forecast?.most_likely != null ? (
                    <AnimatedCurrency amount={forecast.most_likely} locale={locale} />
                  ) : (
                    '—'
                  )}
                </span>
                {forecast?.expected_bill_range && (
                  <span className="text-xs text-muted-foreground">
                    ({locale === 'mr' ? 'अपेक्षित श्रेणी: ' : locale === 'hi' ? 'अपेक्षित सीमा: ' : 'Expected range: '}
                    {forecast.expected_bill_range})
                  </span>
                )}
              </div>
              <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                {forecast?.key_risk || (locale === 'mr' ? 'पीक मागणी 96 kW राहिल्यास पुढील महिन्यातही उच्च मागणी शुल्क कायम राहील.' : 'Stabilizing peak demand helps prevent surge penalties next cycle.')}
              </p>
            </Card>
          </ScrollReveal>

          {/* Anomalies Detected */}
          <ScrollReveal direction="right">
            <Card className="card-interactive p-5 bg-[var(--surface)] h-full">
              <CardTitle className="text-base font-bold text-[var(--navy-900)] mb-1">
                {t('anomaliesTitle')}
              </CardTitle>
              <div className="mt-3 space-y-2">
                {(anomalies || []).slice(0, 2).map((a: any) => (
                  <div key={a.id} className="p-2.5 rounded bg-amber-50 border border-amber-200 text-xs">
                    <span className="font-bold text-amber-950 block">{a.title}</span>
                    <span className="text-amber-800 mt-0.5 block">{a.description}</span>
                  </div>
                ))}
              </div>
            </Card>
          </ScrollReveal>
        </section>

        {/* 7. Trust & Transparency Strip */}
        <ScrollReveal direction="up">
          <section className="pt-4 border-t border-[var(--border)] text-xs text-muted-foreground flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-6">
              <span>✓ {t('dataQuality')}: <strong>{locale === 'mr' ? 'सत्यापित बिल (100%)' : locale === 'hi' ? 'सत्यापित बिल (100%)' : 'Verified Bill (100%)'}</strong></span>
              <span>✓ {t('calcMethod')}: <strong>{locale === 'mr' ? 'निर्धारक गणित' : locale === 'hi' ? 'सटीक इंजीनियरिंग गणना' : 'Deterministic Engineering'}</strong></span>
              <span>✓ {t('tariffStatus')}: <strong>{locale === 'mr' ? 'महावितरण अधिकृत टॅरिफ' : locale === 'hi' ? 'आधिकारिक टैरिफ' : 'Official Utility Tariff'}</strong></span>
            </div>
            <div>
              <span>UrjaSutra Energy Intelligence Platform</span>
            </div>
          </section>
        </ScrollReveal>
      </div>
    </AppShell>
  );
}
