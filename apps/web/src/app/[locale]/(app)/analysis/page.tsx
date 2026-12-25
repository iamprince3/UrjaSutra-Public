'use client';

import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { formatCurrency, formatDecimal, formatNumber } from '@/i18n/formatters';
import type { LocaleCode } from '@/i18n/locales';

interface HistoricalPoint {
  id: string;
  period: string;
  amount_inr: number;
  units_kwh: number;
  demand_kw: number;
  power_factor: number;
  cost_per_kwh: number;
  explanation: string;
}

interface AnalyticsData {
  site_id: string | null;
  site_name: string;
  months_requested: number;
  series: HistoricalPoint[];
  summary: {
    average_monthly_cost: number;
    average_monthly_consumption_kwh: number;
    highest_demand_kw: number;
    total_annual_spend_inr: number;
  };
  anomalies: Array<{
    id: string;
    title: string;
    severity: string;
    impact_inr: number;
    description: string;
    investigation_checklist: string[];
  }>;
}

export default function AnalysisPage() {
  const t = useTranslations();
  const locale = useLocale() as LocaleCode;

  const [siteId, setSiteId] = useState<string>('');
  const [months, setMonths] = useState<number>(12);
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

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
    fetchAnalytics(sid, months);
  }, [months]);

  const fetchAnalytics = async (sid: string, m: number) => {
    try {
      setLoading(true);
      const url = sid ? `/api/v1/analytics/${sid}?months=${m}` : `/api/v1/analytics/default?months=${m}`;
      const res = await fetch(url);
      if (res.ok) {
        const result = await res.json();
        setData(result);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Period Filter */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {t('analysis.title')}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {t('analysis.subtitle')}
          </p>
        </div>

        {/* Time Period Buttons */}
        <div className="flex items-center rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
          {[6, 12, 24].map((m) => (
            <button
              key={m}
              onClick={() => setMonths(m)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                months === m
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t(`analysis.periods.${m}m` as any)}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-center text-sm text-slate-500">{t('common.loading')}</div>
      ) : data ? (
        <>
          {/* Data Maturity Notice if few points */}
          {data.series.length < 3 && (
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 text-xs text-blue-800">
              ℹ️ {t('analysis.dataMaturityNote')}
            </div>
          )}

          {/* KPI Summary Cards */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <span className="text-xs font-medium text-slate-500">सरासरी मासिक खर्च</span>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {formatCurrency(data.summary.average_monthly_cost, locale)}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <span className="text-xs font-medium text-slate-500">सरासरी वापर (kWh)</span>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {formatNumber(data.summary.average_monthly_consumption_kwh, locale)}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <span className="text-xs font-medium text-slate-500">कमाल नोंदवलेली मागणी</span>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {formatNumber(data.summary.highest_demand_kw, locale)} kW
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <span className="text-xs font-medium text-slate-500">एकूण वार्षिक खर्च</span>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {formatCurrency(data.summary.total_annual_spend_inr, locale)}
              </p>
            </div>
          </div>

          {/* Historical Series Table */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-1">{t('analysis.consumptionTrend')} & {t('analysis.billTrend')}</h2>
            <p className="text-xs text-slate-500 mb-4">{t('analysis.subtitle')}</p>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <tr>
                    <th className="px-4 py-3">{t('dashboard.currentBill')} ({t('bills.billingPeriod')})</th>
                    <th className="px-4 py-3">{t('dashboard.currentBill')} (₹)</th>
                    <th className="px-4 py-3">{t('dashboard.consumption')} (kWh)</th>
                    <th className="px-4 py-3">{t('dashboard.demand')} (kW)</th>
                    <th className="px-4 py-3">{t('dashboard.powerFactor')}</th>
                    <th className="px-4 py-3">{t('dashboard.costPerKwh')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.series.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50/60 transition">
                      <td className="px-4 py-3 font-semibold text-slate-900">{row.period}</td>
                      <td className="px-4 py-3 font-bold text-slate-900">{formatCurrency(row.amount_inr, locale)}</td>
                      <td className="px-4 py-3 tabular-nums">{formatNumber(row.units_kwh, locale)}</td>
                      <td className="px-4 py-3 tabular-nums">{formatNumber(row.demand_kw, locale)} kW</td>
                      <td className="px-4 py-3 tabular-nums">
                        <span className={`rounded px-1.5 py-0.5 text-xs font-semibold ${
                          row.power_factor < 0.85 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {formatDecimal(row.power_factor, 2, locale)}
                        </span>
                      </td>
                      <td className="px-4 py-3 tabular-nums text-slate-600">
                        {formatCurrency(row.cost_per_kwh, locale)}/kWh
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Anomaly Detection Section */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-1">{t('analysis.anomaliesTitle')}</h2>
            <p className="text-xs text-slate-500 mb-4">{t('dashboard.anomaliesTitle')}</p>

            <div className="grid gap-4 lg:grid-cols-2">
              {data.anomalies?.map((ano) => (
                <div
                  key={ano.id}
                  className="rounded-xl border border-amber-200 bg-amber-50/40 p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="inline-block rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-800">
                        {ano.severity} Severity
                      </span>
                      <h3 className="mt-1 font-bold text-slate-900 text-base">{ano.title}</h3>
                    </div>
                    <span className="text-xs font-bold text-red-600 bg-red-50 border border-red-200 px-2 py-1 rounded">
                      + {formatCurrency(ano.impact_inr, locale)} प्रभाव
                    </span>
                  </div>

                  <p className="text-xs text-slate-700">{ano.description}</p>

                  <div className="rounded-lg bg-white p-3 border border-amber-200/60 text-xs text-slate-600">
                    <span className="font-semibold text-slate-900 block mb-1">
                      {t('analysis.investigationChecklist')}:
                    </span>
                    <ul className="list-disc pl-4 space-y-0.5">
                      {ano.investigation_checklist.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
