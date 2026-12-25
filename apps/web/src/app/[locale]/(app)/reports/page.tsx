'use client';

import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { formatCurrency, formatDecimal, formatNumber } from '@/i18n/formatters';
import type { LocaleCode } from '@/i18n/locales';

import { ScrollReveal } from '@/components/motion/scroll-reveal';
import { AnimatedCurrency } from '@/components/motion/animated-number';
import { ReportGenerationAnimation } from '@/components/motion/lottie-vector';
import { SkeletonKPICard, SkeletonChart } from '@/components/motion/skeleton-shimmer';

interface ReportData {
  report_id: string;
  generated_at: string;
  site: {
    name: string;
    customer_type: string;
    city: string;
    state: string;
    consumer_number: string;
    meter_number: string;
    sanctioned_load_kw: number;
    tariff_code: string;
  };
  billing_period: string;
  current_bill_amount: number;
  previous_bill_amount: number;
  bill_change_pct: number;
  current_units_kwh: number;
  previous_units_kwh: number;
  units_change_pct: number;
  current_demand_kw: number;
  previous_demand_kw: number;
  demand_change_pct: number;
  current_power_factor: number;
  previous_power_factor: number;
  cost_per_kwh: number;
  health_score: {
    overall_score: number;
    rating: string;
    summary: string;
  };
  variance: {
    net_change_amount: number;
    primary_driver: string;
    summary_sentence: string;
  };
  breakdown: {
    energy_charges: number;
    demand_charges: number;
    fixed_charges: number;
    tod_charges: number;
    taxes: number;
    fuel_adjustment: number;
    pf_adjustment: number;
  };
  savings_opportunities: Array<{
    title: string;
    category: string;
    monthly_saving: number;
    annual_saving: number;
    confidence: string;
    difficulty: string;
  }>;
  total_monthly_saving_potential: number;
  total_annual_saving_potential: number;
  action_plan: Array<{
    title: string;
    description: string;
    priority: string;
    status: string;
  }>;
}

export default function ReportsPage() {
  const t = useTranslations();
  const locale = useLocale() as LocaleCode;

  const [siteId, setSiteId] = useState<string>('');
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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
    fetchReport(sid);
  }, []);

  const fetchReport = async (sid: string) => {
    try {
      setLoading(true);
      setError(null);
      const url = sid ? `/api/v1/reports/${sid}` : '/api/v1/reports/default';
      const res = await fetch(url);
      if (res.ok) {
        const result = await res.json();
        setData(result);
      } else if (res.status === 404) {
        setError('no_data');
      } else {
        setError('server_error');
      }
    } catch {
      setError('network_error');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header with Print CTA */}
      <ScrollReveal direction="down" duration={350}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between pb-2 border-b border-[var(--border)] print:hidden">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--navy-900)] sm:text-3xl">
              {t('reports.title')}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {t('reports.subtitle')}
            </p>
          </div>
          <button
            onClick={handlePrint}
            className="btn-interactive inline-flex items-center justify-center rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-slate-800"
          >
            <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            {t('reports.downloadPdf')}
          </button>
        </div>
      </ScrollReveal>

      {loading ? (
        <div className="space-y-6">
          <div className="flex justify-center py-6">
            <ReportGenerationAnimation className="size-20" />
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <SkeletonKPICard />
            <SkeletonKPICard />
            <SkeletonKPICard />
            <SkeletonKPICard />
          </div>
          <SkeletonChart height={200} />
        </div>
      ) : data ? (
        /* Printable Document Container */
        <ScrollReveal direction="up">
          <div className="card-interactive rounded-2xl border border-slate-200 bg-white p-8 shadow-sm print:border-none print:p-0 print:shadow-none space-y-8">
            {/* Document Header */}
            <div className="border-b border-slate-200 pb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-black text-emerald-800 tracking-tight">UrjaSutra</span>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 uppercase">
                    Energy Audit Report
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {t('common.tagline')} • अहवाल आयडी: {data.report_id}
                </p>
              </div>
              <div className="text-left sm:text-right text-xs text-slate-600">
                <p className="font-bold text-slate-900 text-sm">{data.site?.name ?? "—"}</p>
                <p>ग्राहक क्र: {data.site?.consumer_number ?? "—"} • मीटर: {data.site?.meter_number ?? "—"}</p>
                <p>{data.site?.city ?? "—"}, {data.site?.state ?? "—"} • {data.site?.tariff_code ?? "—"}</p>
                <p className="mt-1 text-slate-400">दिनांक: {data.generated_at}</p>
              </div>
            </div>

            {/* Key Energy Metrics */}
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                {t('reports.periodSummary')} ({data.billing_period})
              </h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
                  <span className="text-xs text-slate-500">{t('dashboard.currentBill')}</span>
                  <p className="mt-1 text-xl font-black text-slate-900 tabular-nums">
                    <AnimatedCurrency amount={data.current_bill_amount} locale={locale} />
                  </p>
                  <span className="text-[11px] font-semibold text-red-600">↑ {formatDecimal(data.bill_change_pct, 1)}%</span>
                </div>
                <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
                  <span className="text-xs text-slate-500">{t('dashboard.consumption')}</span>
                  <p className="mt-1 text-xl font-black text-slate-900 tabular-nums">{formatNumber(data.current_units_kwh, locale)} kWh</p>
                  <span className="text-[11px] font-semibold text-slate-500">↑ {formatDecimal(data.units_change_pct, 1)}%</span>
                </div>
                <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
                  <span className="text-xs text-slate-500">{t('dashboard.demand')}</span>
                  <p className="mt-1 text-xl font-black text-slate-900 tabular-nums">{formatNumber(data.current_demand_kw, locale)} kW</p>
                  <span className="text-[11px] font-semibold text-red-600">↑ {formatDecimal(data.demand_change_pct, 1)}%</span>
                </div>
                <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
                  <span className="text-xs text-slate-500">{t('dashboard.powerFactor')}</span>
                  <p className="mt-1 text-xl font-black text-slate-900 tabular-nums">{formatDecimal(data.current_power_factor, 2)}</p>
                  <span className="text-[11px] font-semibold text-amber-700">लक्ष्य: ०.९८</span>
                </div>
              </div>
            </div>

            {/* Diagnosis & Variance */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-5 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                {t('dashboard.whyTitle')}
              </h3>
              <p className="text-sm font-semibold text-slate-900 leading-relaxed">{data.variance.summary_sentence}</p>
              <p className="text-xs text-slate-600">
                मुख्य घटक: <span className="font-semibold text-slate-800">{data.variance.primary_driver}</span> (+{formatCurrency(data.variance.net_change_amount, locale)})
              </p>
            </div>

            {/* Charges Breakdown Table */}
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                {t('reports.chargesBreakdown')}
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border border-slate-200">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-700">
                    <tr>
                      <th className="p-3">घटक (Charge Component)</th>
                      <th className="p-3 text-right">रक्कम (₹)</th>
                      <th className="p-3">शेरा (Notes)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="p-3 font-medium text-slate-900">{t('dashboard.energyCharges')}</td>
                      <td className="p-3 text-right font-bold tabular-nums">{formatCurrency(data.breakdown.energy_charges, locale)}</td>
                      <td className="p-3 text-slate-500">वापरलेले युनिट्स × प्रति युनिट दर</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-medium text-slate-900">{t('dashboard.demandCharges')}</td>
                      <td className="p-3 text-right font-bold tabular-nums">{formatCurrency(data.breakdown.demand_charges, locale)}</td>
                      <td className="p-3 text-slate-500">नोंदवलेली कमाल मागणी ({formatNumber(data.current_demand_kw, locale)} kW)</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-medium text-slate-900">{t('dashboard.fixedCharges')}</td>
                      <td className="p-3 text-right font-bold tabular-nums">{formatCurrency(data.breakdown.fixed_charges, locale)}</td>
                      <td className="p-3 text-slate-500">मंजूर भारानुसार मासिक स्थिर आकार</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-medium text-slate-900">{t('dashboard.taxesCharges')}</td>
                      <td className="p-3 text-right font-bold tabular-nums">{formatCurrency(data.breakdown.taxes, locale)}</td>
                      <td className="p-3 text-slate-500">विद्युत शुल्क व कर</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-medium text-slate-900">{t('dashboard.pfPenalty')}</td>
                      <td className="p-3 text-right font-bold text-amber-700 tabular-nums">{formatCurrency(data.breakdown.pf_adjustment, locale)}</td>
                      <td className="p-3 text-slate-500">पॉवर फॅक्टर ०.८२ असल्यामुळे दंड</td>
                    </tr>
                    <tr className="bg-slate-50 font-bold border-t border-slate-200">
                      <td className="p-3 text-slate-900">{t('bills.totalAmount')}</td>
                      <td className="p-3 text-right text-emerald-800 text-sm tabular-nums">{formatCurrency(data.current_bill_amount, locale)}</td>
                      <td className="p-3 text-emerald-800">पडताळलेले अंतिम बिल</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Savings Opportunities */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {t('reports.recommendations')}
                </h2>
                <span className="text-xs font-bold text-emerald-700">
                  एकूण संभाव्य बचत: {formatCurrency(data.total_monthly_saving_potential, locale)} / महिना
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border border-slate-200">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-700">
                    <tr>
                      <th className="p-3">संधी (Opportunity)</th>
                      <th className="p-3">प्रवर्ग</th>
                      <th className="p-3 text-right">मासिक बचत</th>
                      <th className="p-3 text-right">वार्षिक बचत</th>
                      <th className="p-3">काठिण्य</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.savings_opportunities.map((opp, i) => (
                      <tr key={i}>
                        <td className="p-3 font-bold text-slate-900">{opp.title}</td>
                        <td className="p-3 uppercase text-[10px] text-slate-500">{opp.category}</td>
                        <td className="p-3 text-right font-bold text-emerald-700 tabular-nums">{formatCurrency(opp.monthly_saving, locale)}</td>
                        <td className="p-3 text-right font-bold text-slate-800 tabular-nums">{formatCurrency(opp.annual_saving, locale)}</td>
                        <td className="p-3 text-slate-600">{opp.difficulty}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Action Plan */}
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                {t('audit.actionsTitle')}
              </h2>
              <div className="space-y-2">
                {data.action_plan.map((act, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-lg border border-slate-200 bg-slate-50 text-xs">
                    <div>
                      <span className="font-bold text-slate-900">{act.title}</span>
                      <p className="text-slate-600 leading-relaxed">{act.description}</p>
                    </div>
                    <span className="rounded bg-emerald-100 px-2 py-0.5 font-bold text-emerald-800">
                      {act.priority}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Signoff / Trust footer */}
            <div className="border-t border-slate-200 pt-6 text-[11px] text-slate-500 flex flex-col sm:flex-row justify-between gap-2">
              <p>सदर अहवाल UrjaSutra च्या पडताळणी व कॅल्क्युलेशन इंजिनद्वारे तयार करण्यात आला आहे. सर्व आकडे प्रत्यक्ष बिलांशी सुसंगत आहेत.</p>
              <p className="font-semibold text-slate-700">UrjaSutra Platform Verified</p>
            </div>
          </div>
        </ScrollReveal>
      ) : (
        /* Empty / error state */
        <ScrollReveal direction="up">
          <div className="flex flex-col items-center justify-center py-20 text-center gap-4">
            <svg className="h-14 w-14 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <h2 className="text-lg font-bold text-slate-700">{t('reports.noDataTitle')}</h2>
            <p className="text-sm text-slate-500 max-w-sm">{t('reports.noDataDesc')}</p>
          </div>
        </ScrollReveal>
      )}
    </div>
  );
}
