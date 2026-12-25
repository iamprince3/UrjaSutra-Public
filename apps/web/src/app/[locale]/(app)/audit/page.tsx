'use client';

import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { formatCurrency } from '@/i18n/formatters';
import type { LocaleCode } from '@/i18n/locales';

interface ActionItemData {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: string;
  status: 'not_started' | 'in_progress' | 'completed' | 'dismissed';
  before_metric: string | null;
  after_metric: string | null;
  observed_saving_inr: number;
  created_at: string | null;
}

interface ActionPlanData {
  site_id: string | null;
  site_name: string;
  actions: ActionItemData[];
  total_observed_savings: number;
  track_results: Array<{
    recommendation: string;
    before_value: string;
    after_value: string;
    observed_saving: number;
    verdict: string;
  }>;
}

export default function AuditPage() {
  const t = useTranslations();
  const locale = useLocale() as LocaleCode;

  const [siteId, setSiteId] = useState<string>('');
  const [data, setData] = useState<ActionPlanData | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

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
    fetchActionPlan(sid);
  }, []);

  const fetchActionPlan = async (sid: string) => {
    try {
      setLoading(true);
      const url = sid ? `/api/v1/actions/${sid}` : '/api/v1/actions/default';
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

  const handleStatusChange = async (actionId: string, newStatus: string) => {
    setUpdatingId(actionId);
    try {
      const res = await fetch(`/api/v1/actions/${actionId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        if (data) {
          setData({
            ...data,
            actions: data.actions.map((a) =>
              a.id === actionId ? { ...a, status: newStatus as any } : a
            ),
          });
        }
      }
    } catch {
      // ignore
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {t('audit.title')}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {t('audit.subtitle')}
        </p>
      </div>

      {loading ? (
        <div className="py-16 text-center text-sm text-slate-500">{t('common.loading')}</div>
      ) : data ? (
        <>
          {/* Observed Savings Banner */}
          <div className="rounded-2xl bg-slate-900 p-6 text-white shadow-md sm:p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <span className="inline-block rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300 uppercase tracking-wider">
                  {t('audit.observedSaving')}
                </span>
                <p className="mt-2 text-4xl font-extrabold text-white sm:text-5xl">
                  {formatCurrency(data.total_observed_savings, locale)}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  अंमलात आणलेल्या उपायांमुळे प्रत्यक्ष बिलांतून कमी झालेला खर्च.
                </p>
              </div>

              <Link
                href="/savings"
                className="inline-flex items-center rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow hover:bg-emerald-500 transition"
              >
                + {t('savings.title')}
              </Link>
            </div>
          </div>

          {/* Action Items List */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">{t('audit.actionsTitle')}</h2>
                <p className="text-xs text-slate-500">प्रत्येक उपायाची स्थिती बदला आणि परिणाम नोंदवा</p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                {data.actions.length} {t('nav.audit')}
              </span>
            </div>

            {data.actions.length === 0 ? (
              <div className="rounded-xl border border-slate-100 bg-slate-50 py-12 text-center">
                <p className="text-sm font-semibold text-slate-700">{t('audit.emptyTitle')}</p>
                <p className="mt-1 text-xs text-slate-500">{t('audit.emptySubtitle')}</p>
                <Link
                  href="/savings"
                  className="mt-4 inline-block rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow hover:bg-emerald-700"
                >
                  {t('savings.title')}
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {data.actions.map((act) => (
                  <div key={act.id} className="py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">{act.title}</span>
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 uppercase">
                          {act.category}
                        </span>
                        <span className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                          act.priority === 'High' ? 'bg-red-50 text-red-700' : 'bg-slate-100 text-slate-700'
                        }`}>
                          {act.priority} Priority
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">{act.description}</p>
                      {act.before_metric && act.after_metric && (
                        <p className="text-[11px] text-emerald-800 font-medium">
                          {act.before_metric} → {act.after_metric}
                        </p>
                      )}
                    </div>

                    <div className="shrink-0 flex items-center gap-2">
                      <select
                        value={act.status}
                        onChange={(e) => handleStatusChange(act.id, e.target.value)}
                        disabled={updatingId === act.id}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-semibold focus:outline-none ${
                          act.status === 'completed'
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                            : act.status === 'in_progress'
                            ? 'border-blue-300 bg-blue-50 text-blue-800'
                            : act.status === 'dismissed'
                            ? 'border-slate-200 bg-slate-100 text-slate-500'
                            : 'border-slate-300 bg-white text-slate-700'
                        }`}
                      >
                        <option value="not_started">{t('audit.status.not_started')}</option>
                        <option value="in_progress">{t('audit.status.in_progress')}</option>
                        <option value="completed">{t('audit.status.completed')}</option>
                        <option value="dismissed">{t('audit.status.dismissed')}</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Before & After Case Studies */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-1">{t('audit.beforeAfterTitle')}</h2>
            <p className="text-xs text-slate-500 mb-4">प्रत्यक्ष मोजलेले परिणाम आणि बिलातील फरक</p>

            <div className="grid gap-4 sm:grid-cols-2">
              {data.track_results?.map((tr, idx) => (
                <div key={idx} className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-4 space-y-3">
                  <p className="font-bold text-slate-900 text-xs">{tr.recommendation}</p>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded bg-white p-2 border border-slate-100">
                      <span className="text-slate-500 block">{t('audit.before')}</span>
                      <span className="font-bold text-slate-800">{tr.before_value}</span>
                    </div>
                    <div className="rounded bg-white p-2 border border-slate-100">
                      <span className="text-slate-500 block">{t('audit.after')}</span>
                      <span className="font-bold text-emerald-700">{tr.after_value}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs font-semibold text-emerald-900 pt-1">
                    <span>{t('audit.observedSaving')}:</span>
                    <span className="text-base font-extrabold text-emerald-700">
                      {formatCurrency(tr.observed_saving, locale)} / महिना
                    </span>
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
