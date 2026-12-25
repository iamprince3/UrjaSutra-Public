'use client';

import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { formatCurrency, formatNumber } from '@/i18n/formatters';
import type { LocaleCode } from '@/i18n/locales';
import { api } from '@/lib/api-client';

import { ScrollReveal } from '@/components/motion/scroll-reveal';
import { AnimatedCurrency } from '@/components/motion/animated-number';
import { SavingsDiscoveryAnimation, EmptyAnalyticsWaveAnimation } from '@/components/motion/lottie-vector';
import { SkeletonKPICard, SkeletonChart } from '@/components/motion/skeleton-shimmer';

interface OpportunityItem {
  id: string;
  category: string;
  title: string;
  description: string;
  estimated_monthly_saving: number;
  annual_saving: number;
  current_situation: string;
  proposed_change: string;
  expected_effect: string;
  assumptions: string;
  confidence: string;
  difficulty: string;
  priority: number;
  status: string;
}

interface SavingsData {
  site_id: string | null;
  site_name: string;
  total_potential_monthly_saving: number;
  total_potential_annual_saving: number;
  headline: string;
  subheading: string;
  opportunities: OpportunityItem[];
}

export default function SavingsPage() {
  const t = useTranslations();
  const locale = useLocale() as LocaleCode;

  const [siteId, setSiteId] = useState<string>('');
  const [data, setData] = useState<SavingsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const storedSite = localStorage.getItem('urjasutra_site');
    let sid = '';
    if (storedSite) {
      try {
        const parsed = JSON.parse(storedSite);
        sid = parsed.id || '';
        setSiteId(sid);
      } catch {
        // ignore
      }
    }
    fetchSavings(sid);
  }, []);

  const fetchSavings = async (sid: string) => {
    try {
      setLoading(true);
      const result = await api.getSavings(sid || 'default');
      setData(result);
      // Pre-fill already in-progress opportunities
      const map: Record<string, boolean> = {};
      result.opportunities?.forEach((o: OpportunityItem) => {
        if (o.status === 'in_progress' || o.status === 'completed') {
          map[o.id] = true;
        }
      });
      setAddedIds(map);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  const handleAddToPlan = async (oppId: string) => {
    setAddingId(oppId);
    try {
      await api.addToActionPlan(oppId);
      setAddedIds((prev) => ({ ...prev, [oppId]: true }));
    } catch {
      // ignore
    } finally {
      setAddingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <ScrollReveal direction="down" duration={350}>
        <div className="pb-2 border-b border-[var(--border)]">
          <h1 className="text-2xl font-bold tracking-tight text-[var(--navy-900)] sm:text-3xl">
            {t('savings.title')}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {t('savings.subtitle')}
          </p>
        </div>
      </ScrollReveal>

      {loading ? (
        <div className="space-y-6">
          <SkeletonKPICard />
          <div className="grid gap-5">
            <SkeletonChart height={160} />
            <SkeletonChart height={160} />
          </div>
        </div>
      ) : data ? (
        <>
          {/* Total Savings Banner */}
          <ScrollReveal direction="up" delay={50}>
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#12664f] to-[#0b4f3b] p-6 text-white shadow-md sm:p-8">
              <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex rounded-full bg-white/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider backdrop-blur-xs">
                      {t('savings.totalBannerTitle')}
                    </span>
                    <SavingsDiscoveryAnimation className="size-8 text-emerald-200" />
                  </div>
                  <p className="text-4xl font-extrabold tracking-tight sm:text-5xl tabular-nums">
                    <AnimatedCurrency
                      amount={data.total_potential_monthly_saving}
                      locale={locale}
                      className="text-white"
                    />
                    <span className="text-lg font-normal text-emerald-100 sm:text-xl"> {t('dashboard.perMonth')}</span>
                  </p>
                  <p className="text-sm text-emerald-100 max-w-xl">
                    {t('savings.annualSaving')}:{' '}
                    <span className="font-bold text-white">
                      {formatCurrency(data.total_potential_annual_saving, locale)} / {locale === 'mr' ? 'वर्ष' : locale === 'hi' ? 'वर्ष' : 'year'}
                    </span>
                    . {data.subheading}
                  </p>
                </div>

                <div className="shrink-0">
                  <Link
                    href="/audit"
                    className="btn-interactive inline-flex items-center rounded-xl bg-white px-5 py-3 text-sm font-bold text-emerald-900 shadow-md transition hover:bg-emerald-50"
                  >
                    {t('nav.audit')} →
                  </Link>
                </div>
              </div>
            </div>
          </ScrollReveal>

          {/* Ranked Opportunities List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">{t('savings.rankingTitle')}</h2>
                <p className="text-xs text-slate-500">{t('savings.rankingSubtitle')}</p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                {data.opportunities.length} {t('savings.title')}
              </span>
            </div>

            <div className="grid gap-5">
              {data.opportunities.map((opp, idx) => {
                const isAdded = addedIds[opp.id];
                const isAdding = addingId === opp.id;

                return (
                  <ScrollReveal key={opp.id} staggerIndex={idx} direction="up">
                    <div className="card-interactive rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:border-[var(--green-700)] transition-all">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-800">
                              {idx + 1}
                            </span>
                            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700 uppercase">
                              {opp.category}
                            </span>
                            <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
                              opp.difficulty === 'Easy' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                              opp.difficulty === 'Medium' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                              'bg-blue-50 text-blue-700 border border-blue-200'
                            }`}>
                              {t('savings.difficulty')}: {opp.difficulty}
                            </span>
                            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                              {t('savings.confidence')}: {opp.confidence}
                            </span>
                          </div>
                          <h3 className="text-lg font-bold text-slate-900 mt-2">{opp.title}</h3>
                          <p className="text-sm text-slate-600">{opp.description}</p>
                        </div>

                        <div className="flex flex-col items-start sm:items-end shrink-0">
                          <div className="text-right">
                            <span className="text-xs font-semibold text-slate-500 uppercase">{t('savings.monthlySaving')}</span>
                            <p className="text-2xl font-black text-emerald-700 tabular-nums">
                              {formatCurrency(opp.estimated_monthly_saving, locale)}
                              <span className="text-xs font-medium text-slate-500"> {t('dashboard.perMonth')}</span>
                            </p>
                            <p className="text-xs text-slate-500 tabular-nums">
                              {formatCurrency(opp.annual_saving, locale)} / {locale === 'mr' ? 'वर्ष' : locale === 'hi' ? 'वर्ष' : 'yr'}
                            </p>
                          </div>

                          <div className="mt-3">
                            {isAdded ? (
                              <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 border border-emerald-200">
                                ✓ {t('savings.addedToPlan')}
                              </span>
                            ) : (
                              <button
                                onClick={() => handleAddToPlan(opp.id)}
                                disabled={isAdding}
                                className="btn-interactive rounded-lg bg-[var(--green-800)] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[var(--green-900)] disabled:opacity-50"
                              >
                                {isAdding ? t('common.loading') : `+ ${t('savings.addToPlan')}`}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Detailed Evidence & Rationale Grid */}
                      <div className="mt-5 grid gap-3 sm:grid-cols-3 rounded-xl bg-slate-50 p-4 text-xs text-slate-700 border border-slate-100">
                        <div>
                          <span className="font-semibold text-slate-900 block">{t('savings.currentSituation')}:</span>
                          <p className="mt-1 text-slate-600 leading-relaxed">{opp.current_situation}</p>
                        </div>
                        <div>
                          <span className="font-semibold text-slate-900 block">{t('savings.proposedChange')}:</span>
                          <p className="mt-1 text-slate-600 leading-relaxed">{opp.proposed_change}</p>
                        </div>
                        <div>
                          <span className="font-semibold text-slate-900 block">{t('savings.expectedEffect')}:</span>
                          <p className="mt-1 text-emerald-800 font-medium leading-relaxed">{opp.expected_effect}</p>
                        </div>
                      </div>

                      <div className="mt-3 text-xs text-slate-500">
                        <span className="font-medium text-slate-700">{t('savings.assumptions')}: </span>
                        {opp.assumptions}
                      </div>
                    </div>
                  </ScrollReveal>
                );
              })}
            </div>
          </div>
        </>
      ) : (
        <div className="rounded-xl border border-slate-100 bg-slate-50 py-12 text-center">
          <EmptyAnalyticsWaveAnimation className="mx-auto size-24 mb-3" />
          <p className="text-sm font-medium text-slate-600">{t('common.notAvailable')}</p>
        </div>
      )}
    </div>
  );
}
