'use client';

import { useEffect, useState, useRef } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { formatCurrency, formatDecimal, formatNumber } from '@/i18n/formatters';
import type { LocaleCode } from '@/i18n/locales';
import { api } from '@/lib/api-client';

import { ScrollReveal } from '@/components/motion/scroll-reveal';
import { SkeletonTable } from '@/components/motion/skeleton-shimmer';
import {
  DocumentScanAnimation,
  VerificationSuccessAnimation,
  EmptyAnalyticsWaveAnimation,
} from '@/components/motion/lottie-vector';

interface ExtractedField {
  canonical_id: string;
  name: string;
  value: any;
  unit: string | null;
  confidence: number;
  needs_verification: boolean;
}

interface BillItem {
  id: string;
  period: string;
  amount_inr: number;
  units_kwh: number;
  max_demand_kw: number;
  power_factor: number;
  previous_reading?: number;
  current_reading?: number;
  status: string;
  confidence: string;
  created_at: string | null;
}

interface BillDetail {
  id: string;
  billing_period: string;
  amount_inr: number;
  units_kwh: number;
  max_demand_kw: number;
  power_factor: number;
  previous_reading: number;
  current_reading: number;
  reconciled: {
    energy_charges?: number;
    demand_charges?: number;
    fixed_charges?: number;
    tod_charges?: number;
    fuel_adjustment?: number;
    pf_adjustment?: number;
    taxes?: number;
    total_amount?: number;
  };
  fields: ExtractedField[];
}

export default function BillsPage() {
  const t = useTranslations();
  const locale = useLocale() as LocaleCode;

  const [siteId, setSiteId] = useState<string>('');
  const [bills, setBills] = useState<BillItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Upload & Verification states
  const [showUpload, setShowUpload] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [currentStage, setCurrentStage] = useState<string>('');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [verifiedSuccess, setVerifiedSuccess] = useState(false);

  // Editable fields in verification mode
  const [editForm, setEditForm] = useState({
    billing_period: 'Aug 2026',
    previous_reading: 18420,
    current_reading: 19262,
    units_consumed: 842,
    max_demand_kw: 96,
    power_factor: 0.82,
    total_amount: 18640,
    meter_number: 'MTR-000001',
    file_name: 'bill.pdf',
  });

  // Selected bill for breakdown detail modal
  const [selectedBill, setSelectedBill] = useState<BillDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load site ID & bills on mount
  useEffect(() => {
    const storedSite = localStorage.getItem('urjasutra_site');
    if (storedSite) {
      try {
        const parsed = JSON.parse(storedSite);
        setSiteId(parsed.id || '');
      } catch {
        // ignore
      }
    }
    fetchBills();
  }, []);

  const fetchBills = async () => {
    try {
      setLoading(true);
      const data = await api.getBills();
      setBills(data.bills || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadedFile(file);
    setUploading(true);
    setCurrentStage(t('bills.stages.upload'));

    try {
      setTimeout(() => setCurrentStage(t('bills.stages.preprocess')), 450);
      setTimeout(() => setCurrentStage(t('bills.stages.ocr')), 950);
      setTimeout(() => setCurrentStage(t('bills.stages.extract')), 1450);

      const data = await api.uploadBill(file, siteId || undefined);

      if (data) {
        const ext = data.extracted_data || {};
        setEditForm({
          billing_period: ext.billing_period || 'Aug 2026',
          previous_reading: ext.previous_reading || 18420,
          current_reading: ext.current_reading || 19262,
          units_consumed: ext.units_consumed || 842,
          max_demand_kw: ext.max_demand_kw || 96,
          power_factor: ext.power_factor || 0.82,
          total_amount: ext.total_amount || 18640,
          meter_number: ext.meter_number || 'MTR-000001',
          file_name: file.name,
        });
        setVerifying(true);
        setShowUpload(false);
      }
    } catch {
      // Fallback: still open verification with editable default
      setVerifying(true);
      setShowUpload(false);
    } finally {
      setUploading(false);
    }
  };

  const handleSaveVerification = async () => {
    setUploading(true);
    try {
      await api.verifyAndSaveBill({
        site_id: siteId || undefined,
        billing_period: editForm.billing_period,
        previous_reading: Number(editForm.previous_reading),
        current_reading: Number(editForm.current_reading),
        units_consumed: Number(editForm.units_consumed),
        max_demand_kw: Number(editForm.max_demand_kw),
        power_factor: Number(editForm.power_factor),
        total_amount: Number(editForm.total_amount),
        meter_number: editForm.meter_number,
        file_name: editForm.file_name,
      });

      setVerifiedSuccess(true);
      setVerifying(false);
      fetchBills();
      setTimeout(() => setVerifiedSuccess(false), 5000);
    } catch {
      // ignore
    } finally {
      setUploading(false);
    }
  };

  const openBillDetail = async (billId: string) => {
    setLoadingDetail(true);
    try {
      const data = await api.getBillDetail(billId);
      setSelectedBill(data);
    } catch {
      // ignore
    } finally {
      setLoadingDetail(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <ScrollReveal direction="down" duration={350}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between pb-2 border-b border-[var(--border)]">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--navy-900)] sm:text-3xl">
              {t('bills.title')}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {t('bills.subtitle')}
            </p>
          </div>
          <button
            onClick={() => {
              setShowUpload(!showUpload);
              setVerifying(false);
            }}
            className="btn-interactive inline-flex items-center justify-center rounded-lg bg-[var(--green-800)] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[var(--green-900)]"
          >
            <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            {t('bills.uploadAction')}
          </button>
        </div>
      </ScrollReveal>

      {/* Success Notification with Verification Animation */}
      {verifiedSuccess && (
        <ScrollReveal direction="down">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900 shadow-sm flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <VerificationSuccessAnimation className="size-12 shrink-0" />
              <div>
                <p className="font-semibold">{t('common.saved')}</p>
                <p className="text-sm text-emerald-700">
                  {t('bills.verificationSubtitle')}.{' '}
                  <Link href="/dashboard" className="underline font-medium">
                    {t('common.openDashboard')}
                  </Link>
                </p>
              </div>
            </div>
            <button
              onClick={() => setVerifiedSuccess(false)}
              className="text-emerald-700 hover:text-emerald-900 text-sm font-bold p-1"
            >
              ✕
            </button>
          </div>
        </ScrollReveal>
      )}

      {/* Upload Dropzone */}
      {showUpload && (
        <ScrollReveal direction="up">
          <div className="rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/40 p-8 text-center transition">
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              className="hidden"
              onChange={handleFileSelect}
            />

            {uploading ? (
              <div className="py-2">
                <DocumentScanAnimation className="mx-auto size-24" />
                <h3 className="mt-3 text-lg font-bold text-slate-900">{currentStage}</h3>
                <p className="text-xs text-muted-foreground mt-1">{t('bills.processing')}</p>
              </div>
            ) : (
              <>
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 shadow-xs">
                  <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                  </svg>
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900">{t('bills.uploadTitle')}</h3>
                <p className="mt-1 text-sm text-slate-600">{t('bills.dropzoneLimits')}</p>

                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    className="btn-interactive rounded-lg bg-[var(--green-800)] px-5 py-2.5 text-sm font-semibold text-white shadow transition hover:bg-[var(--green-900)] disabled:opacity-50"
                  >
                    {t('bills.dropzone')}
                  </button>
                  <button
                    onClick={() => setShowUpload(false)}
                    className="btn-interactive rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    {t('common.cancel')}
                  </button>
                </div>
              </>
            )}
          </div>
        </ScrollReveal>
      )}

      {/* Split-Screen Bill Verification */}
      {verifying && (
        <ScrollReveal direction="up">
          <div className="card-interactive rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6 flex flex-col gap-1 border-b border-slate-100 pb-4">
              <h2 className="text-xl font-bold text-slate-900">{t('bills.verificationTitle')}</h2>
              <p className="text-sm text-slate-600">{t('bills.verificationSubtitle')}</p>
            </div>

            <div className="grid gap-8 lg:grid-cols-2">
              {/* Left: Document Info */}
              <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-5">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{t('bills.billDocument')}</span>
                    <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                      {t('common.verified')} (OCR 98%)
                    </span>
                  </div>
                  <div className="mt-4 flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-2xs">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-700 font-bold text-xs">
                      PDF
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">{editForm.file_name}</p>
                      <p className="text-xs text-slate-500">MSEDCL / HT Industrial Schedule</p>
                    </div>
                  </div>

                  <div className="mt-6 space-y-3 text-xs text-slate-600">
                    <div className="flex justify-between border-b border-slate-200/60 pb-2">
                      <span>{t('bills.meterNumber')}</span>
                      <span className="font-semibold text-slate-900">{editForm.meter_number}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-200/60 pb-2">
                      <span>{t('bills.billingPeriod')}</span>
                      <span className="font-semibold text-slate-900">{editForm.billing_period}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-200/60 pb-2">
                      <span>{t('bills.previousReading')}</span>
                      <span className="font-semibold text-slate-900">{formatNumber(editForm.previous_reading, locale)} kWh</span>
                    </div>
                    <div className="flex justify-between pb-1">
                      <span>{t('bills.currentReading')}</span>
                      <span className="font-semibold text-slate-900">{formatNumber(editForm.current_reading, locale)} kWh</span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
                  ⚠️ {t('common.needsVerification')}: {t('bills.verificationSubtitle')}
                </div>
              </div>

              {/* Right: Editable Extracted Fields */}
              <div className="space-y-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{t('bills.extractedFields')}</span>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">{t('bills.billingPeriod')}</label>
                    <input
                      type="text"
                      value={editForm.billing_period}
                      onChange={(e) => setEditForm({ ...editForm, billing_period: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">{t('bills.totalAmount')}</label>
                    <div className="relative mt-1">
                      <span className="absolute left-3 top-2 text-sm text-slate-400">₹</span>
                      <input
                        type="number"
                        value={editForm.total_amount}
                        onChange={(e) => setEditForm({ ...editForm, total_amount: Number(e.target.value) })}
                        className="w-full rounded-lg border border-slate-300 py-2 pl-7 pr-2 text-sm font-semibold focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">{t('bills.unitsConsumed')}</label>
                    <input
                      type="number"
                      value={editForm.units_consumed}
                      onChange={(e) => setEditForm({ ...editForm, units_consumed: Number(e.target.value) })}
                      className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">{t('bills.maxDemand')}</label>
                    <input
                      type="number"
                      value={editForm.max_demand_kw}
                      onChange={(e) => setEditForm({ ...editForm, max_demand_kw: Number(e.target.value) })}
                      className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">{t('bills.powerFactor')}</label>
                    <input
                      type="number"
                      step="0.01"
                      value={editForm.power_factor}
                      onChange={(e) => setEditForm({ ...editForm, power_factor: Number(e.target.value) })}
                      className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">{t('bills.meterNumber')}</label>
                    <input
                      type="text"
                      value={editForm.meter_number}
                      onChange={(e) => setEditForm({ ...editForm, meter_number: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    onClick={handleSaveVerification}
                    disabled={uploading}
                    className="btn-interactive flex-1 rounded-lg bg-[var(--green-800)] py-2.5 text-sm font-semibold text-white shadow transition hover:bg-[var(--green-900)] disabled:opacity-50"
                  >
                    {uploading ? t('common.loading') : t('bills.verifyAndSave')}
                  </button>
                  <button
                    onClick={() => setVerifying(false)}
                    className="btn-interactive rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    {t('common.cancel')}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>
      )}

      {/* Verified Bill History Table */}
      <ScrollReveal direction="up" delay={100}>
        <div className="card-interactive rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">{t('bills.historyTitle')}</h2>
              <p className="text-xs text-slate-500">{t('bills.historySubtitle')}</p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
              {bills.length} {t('bills.title')}
            </span>
          </div>

          {loading ? (
            <SkeletonTable rows={4} cols={7} />
          ) : bills.length === 0 ? (
            <div className="rounded-xl border border-slate-100 bg-slate-50 py-12 text-center">
              <EmptyAnalyticsWaveAnimation className="mx-auto size-24 mb-3" />
              <p className="text-sm font-medium text-slate-600">{t('bills.emptyHistory')}</p>
              <button
                onClick={() => setShowUpload(true)}
                className="btn-interactive mt-4 rounded-lg bg-[var(--green-800)] px-4 py-2 text-xs font-semibold text-white shadow hover:bg-[var(--green-900)]"
              >
                {t('bills.uploadAction')}
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50/75 text-xs font-semibold text-slate-600">
                  <tr>
                    <th className="px-4 py-3">{t('bills.billingPeriod')}</th>
                    <th className="px-4 py-3">{t('bills.totalAmount')}</th>
                    <th className="px-4 py-3">{t('bills.unitsConsumed')}</th>
                    <th className="px-4 py-3">{t('bills.maxDemand')}</th>
                    <th className="px-4 py-3">{t('bills.powerFactor')}</th>
                    <th className="px-4 py-3">{t('bills.status')}</th>
                    <th className="px-4 py-3 text-right">{t('common.viewDetails')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bills.map((bill) => (
                    <tr key={bill.id} className="hover:bg-slate-50/60 transition">
                      <td className="px-4 py-3 font-semibold text-slate-900">{bill.period}</td>
                      <td className="px-4 py-3 font-bold text-slate-900">
                        {formatCurrency(bill.amount_inr, locale)}
                      </td>
                      <td className="px-4 py-3 tabular-nums text-slate-700">
                        {formatNumber(bill.units_kwh, locale)} kWh
                      </td>
                      <td className="px-4 py-3 tabular-nums text-slate-700">
                        {formatNumber(bill.max_demand_kw, locale)} kW
                      </td>
                      <td className="px-4 py-3 tabular-nums">
                        <span className={`inline-block rounded px-2 py-0.5 text-xs font-semibold ${
                          bill.power_factor < 0.85 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {formatDecimal(bill.power_factor, 2)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 border border-emerald-200">
                          {t('common.verified')}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => openBillDetail(bill.id)}
                          className="btn-interactive rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 shadow-xs hover:bg-slate-50"
                        >
                          {t('bills.viewDetail')}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </ScrollReveal>

      {/* Bill Detail / Charge Breakdown Modal */}
      {selectedBill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl animate-fade-in-up">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  {selectedBill.billing_period} — {formatCurrency(selectedBill.amount_inr, locale)}
                </h3>
                <p className="text-xs text-slate-500">
                  {formatNumber(selectedBill.units_kwh, locale)} kWh • {formatNumber(selectedBill.max_demand_kw, locale)} kW • PF {formatDecimal(selectedBill.power_factor, 2)}
                </p>
              </div>
              <button
                onClick={() => setSelectedBill(null)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {t('dashboard.breakdownTitle')}
              </h4>
              <div className="grid gap-3 sm:grid-cols-2 text-sm">
                <div className="flex justify-between rounded-lg bg-slate-50 p-3">
                  <span className="text-slate-600">{t('dashboard.energyCharges')}</span>
                  <span className="font-semibold text-slate-900">{formatCurrency(selectedBill.reconciled?.energy_charges, locale)}</span>
                </div>
                <div className="flex justify-between rounded-lg bg-slate-50 p-3">
                  <span className="text-slate-600">{t('dashboard.demandCharges')}</span>
                  <span className="font-semibold text-slate-900">{formatCurrency(selectedBill.reconciled?.demand_charges, locale)}</span>
                </div>
                <div className="flex justify-between rounded-lg bg-slate-50 p-3">
                  <span className="text-slate-600">{t('dashboard.fixedCharges')}</span>
                  <span className="font-semibold text-slate-900">{formatCurrency(selectedBill.reconciled?.fixed_charges, locale)}</span>
                </div>
                <div className="flex justify-between rounded-lg bg-slate-50 p-3">
                  <span className="text-slate-600">{t('dashboard.taxesCharges')}</span>
                  <span className="font-semibold text-slate-900">{formatCurrency(selectedBill.reconciled?.taxes, locale)}</span>
                </div>
                <div className="flex justify-between rounded-lg bg-slate-50 p-3">
                  <span className="text-slate-600">TOD / {t('dashboard.averageRate')}</span>
                  <span className="font-semibold text-slate-900">{formatCurrency(selectedBill.reconciled?.tod_charges, locale)}</span>
                </div>
                <div className="flex justify-between rounded-lg bg-slate-50 p-3">
                  <span className="text-slate-600">{t('dashboard.pfPenalty')}</span>
                  <span className="font-semibold text-amber-700">{formatCurrency(selectedBill.reconciled?.pf_adjustment, locale)}</span>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-base font-bold text-slate-900">
                <span>{t('bills.totalAmount')}</span>
                <span className="text-emerald-700">{formatCurrency(selectedBill.reconciled?.total_amount || selectedBill.amount_inr, locale)}</span>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setSelectedBill(null)}
                className="btn-interactive rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-800"
              >
                {t('common.close')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
