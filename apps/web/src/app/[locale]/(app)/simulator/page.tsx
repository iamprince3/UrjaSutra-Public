'use client';

import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { formatCurrency, formatDecimal, formatNumber } from '@/i18n/formatters';
import type { LocaleCode } from '@/i18n/locales';
import { api } from '@/lib/api-client';

import { ScrollReveal } from '@/components/motion/scroll-reveal';
import { AnimatedCurrency } from '@/components/motion/animated-number';
import { VerificationSuccessAnimation } from '@/components/motion/lottie-vector';

interface SimulationOutputs {
  base_bill: number;
  scenario_bill: number;
  monthly_savings: number;
  annual_savings: number;
  savings_pct: number;
  demand_charge_saving: number;
  energy_charge_saving: number;
  pf_penalty_saving: number;
  solar_generation_kwh: number;
  solar_bill_offset: number;
  load_shift_benefit: number;
  explanation: string;
  assumptions: string[];
}

export default function SimulatorPage() {
  const t = useTranslations();
  const locale = useLocale() as LocaleCode;

  const [siteId, setSiteId] = useState<string>('');
  const [demandReduction, setDemandReduction] = useState(8);
  const [consumptionReduction, setConsumptionReduction] = useState(5);
  const [targetPF, setTargetPF] = useState(0.98);
  const [solarKw, setSolarKw] = useState(15);
  const [loadShiftPct, setLoadShiftPct] = useState(10);

  const [simResult, setSimResult] = useState<SimulationOutputs | null>(null);
  const [calculating, setCalculating] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [scenarioName, setScenarioName] = useState('Optimized Demand & Solar');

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
    runSimulation(false);
  }, []);

  const runSimulation = async (save = false) => {
    setCalculating(true);
    try {
      const data = await api.runSimulation({
        site_id: siteId || undefined,
        consumption_reduction_pct: Number(consumptionReduction),
        demand_reduction_kw: Number(demandReduction),
        target_power_factor: Number(targetPF),
        solar_capacity_kw: Number(solarKw),
        battery_capacity_kwh: 0,
        load_shift_pct: Number(loadShiftPct),
        save_scenario: save,
        scenario_name: scenarioName,
      });

      if (data) {
        setSimResult(data);
        if (save) {
          setSavedSuccess(true);
          setTimeout(() => setSavedSuccess(false), 4000);
        }
      }
    } catch {
      // ignore
    } finally {
      setCalculating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <ScrollReveal direction="down" duration={350}>
        <div className="pb-2 border-b border-[var(--border)]">
          <h1 className="text-2xl font-bold tracking-tight text-[var(--navy-900)] sm:text-3xl">
            {t('simulator.title')}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {t('simulator.subtitle')}
          </p>
        </div>
      </ScrollReveal>

      {savedSuccess && (
        <ScrollReveal direction="down">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900 shadow-sm flex items-center gap-3">
            <VerificationSuccessAnimation className="size-8 shrink-0" />
            <span className="font-semibold">{t('common.saved')}</span>
          </div>
        </ScrollReveal>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Controls Column */}
        <ScrollReveal direction="left" className="space-y-5 lg:col-span-5">
          <div className="card-interactive rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">{t('simulator.inputsTitle')}</h2>
            <p className="text-xs text-slate-500 mb-6">{t('simulator.inputsSubtitle')}</p>

            <div className="space-y-5">
              {/* Demand Reduction */}
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700">
                  <span>{t('simulator.demandReduction')}</span>
                  <span className="font-bold text-emerald-700 tabular-nums">{demandReduction} kW</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="40"
                  step="1"
                  value={demandReduction}
                  onChange={(e) => setDemandReduction(Number(e.target.value))}
                  className="mt-2 w-full accent-emerald-600 cursor-pointer"
                />
              </div>

              {/* Consumption Reduction */}
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700">
                  <span>{t('simulator.consumptionReduction')}</span>
                  <span className="font-bold text-emerald-700 tabular-nums">{consumptionReduction}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="30"
                  step="1"
                  value={consumptionReduction}
                  onChange={(e) => setConsumptionReduction(Number(e.target.value))}
                  className="mt-2 w-full accent-emerald-600 cursor-pointer"
                />
              </div>

              {/* Power Factor Target */}
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700">
                  <span>{t('simulator.pfImprovement')}</span>
                  <span className="font-bold text-emerald-700 tabular-nums">{formatDecimal(targetPF, 2)} PF</span>
                </div>
                <input
                  type="range"
                  min="0.82"
                  max="1.00"
                  step="0.01"
                  value={targetPF}
                  onChange={(e) => setTargetPF(Number(e.target.value))}
                  className="mt-2 w-full accent-emerald-600 cursor-pointer"
                />
              </div>

              {/* Solar Capacity */}
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700">
                  <span>{t('simulator.solarCapacity')}</span>
                  <span className="font-bold text-emerald-700 tabular-nums">{solarKw} kWp</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="50"
                  step="5"
                  value={solarKw}
                  onChange={(e) => setSolarKw(Number(e.target.value))}
                  className="mt-2 w-full accent-emerald-600 cursor-pointer"
                />
              </div>

              {/* Load Shifting */}
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700">
                  <span>{t('simulator.loadShift')}</span>
                  <span className="font-bold text-emerald-700 tabular-nums">{loadShiftPct}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="40"
                  step="5"
                  value={loadShiftPct}
                  onChange={(e) => setLoadShiftPct(Number(e.target.value))}
                  className="mt-2 w-full accent-emerald-600 cursor-pointer"
                />
              </div>

              <div className="pt-2">
                <button
                  onClick={() => runSimulation(false)}
                  disabled={calculating}
                  className="btn-interactive w-full rounded-xl bg-[var(--green-800)] py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-[var(--green-900)] disabled:opacity-50"
                >
                  {calculating ? t('common.loading') : t('simulator.runButton')}
                </button>
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* Results Column */}
        <ScrollReveal direction="right" className="space-y-5 lg:col-span-7">
          <div className="card-interactive rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">{t('simulator.resultsTitle')}</h2>
            <p className="text-xs text-slate-500 mb-6">{t('simulator.resultsSubtitle')}</p>

            {simResult ? (
              <div className="space-y-6">
                {/* Comparison Banner */}
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                    <span className="text-xs font-medium text-slate-500">{t('simulator.currentBill')}</span>
                    <p className="mt-1 text-2xl font-bold text-slate-800 tabular-nums">
                      {formatCurrency(simResult.base_bill, locale)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                    <span className="text-xs font-medium text-slate-500">{t('simulator.scenarioBill')}</span>
                    <p className="mt-1 text-2xl font-bold text-slate-800 tabular-nums">
                      {formatCurrency(simResult.scenario_bill, locale)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                    <span className="text-xs font-semibold text-emerald-800 uppercase">{t('simulator.monthlySaving')}</span>
                    <p className="mt-1 text-2xl font-extrabold text-emerald-700 tabular-nums">
                      <AnimatedCurrency amount={simResult.monthly_savings} locale={locale} />
                    </p>
                    <span className="text-xs font-medium text-emerald-600">
                      ↓ {formatDecimal(simResult.savings_pct, 1)}%
                    </span>
                  </div>
                </div>

                {/* Annualized & Component Breakdown */}
                <div className="rounded-xl bg-slate-50 p-5 border border-slate-100 space-y-3">
                  <div className="flex justify-between items-center pb-2 border-b border-slate-200/60 text-sm">
                    <span className="font-semibold text-slate-900">{t('simulator.annualSaving')}</span>
                    <span className="text-lg font-bold text-emerald-700 tabular-nums">
                      <AnimatedCurrency amount={simResult.annual_savings} locale={locale} />
                    </span>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2 text-xs text-slate-600">
                    <div className="flex justify-between p-2 rounded bg-white border border-slate-100">
                      <span>Demand Charges Saving</span>
                      <span className="font-semibold text-slate-900 tabular-nums">{formatCurrency(simResult.demand_charge_saving, locale)}</span>
                    </div>
                    <div className="flex justify-between p-2 rounded bg-white border border-slate-100">
                      <span>Energy Charges Saving</span>
                      <span className="font-semibold text-slate-900 tabular-nums">{formatCurrency(simResult.energy_charge_saving, locale)}</span>
                    </div>
                    <div className="flex justify-between p-2 rounded bg-white border border-slate-100">
                      <span>PF Penalty Avoidance</span>
                      <span className="font-semibold text-slate-900 tabular-nums">{formatCurrency(simResult.pf_penalty_saving, locale)}</span>
                    </div>
                    <div className="flex justify-between p-2 rounded bg-white border border-slate-100">
                      <span>Solar Bill Offset</span>
                      <span className="font-semibold text-slate-900 tabular-nums">{formatCurrency(simResult.solar_bill_offset, locale)}</span>
                    </div>
                  </div>
                </div>

                {/* Explanation */}
                <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-700 space-y-2">
                  <p className="font-semibold text-slate-900 leading-relaxed">{simResult.explanation}</p>
                  <div className="text-slate-500">
                    <span className="font-medium text-slate-700">{t('simulator.assumptions')}: </span>
                    {simResult.assumptions?.join(' • ')}
                  </div>
                </div>

                {/* Save Scenario Form */}
                <div className="flex flex-col gap-3 sm:flex-row border-t border-slate-100 pt-4">
                  <input
                    type="text"
                    value={scenarioName}
                    onChange={(e) => setScenarioName(e.target.value)}
                    placeholder="Scenario Name"
                    className="flex-1 rounded-lg border border-slate-300 p-2 text-xs focus:border-emerald-500 focus:outline-none"
                  />
                  <button
                    onClick={() => runSimulation(true)}
                    className="btn-interactive rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-slate-800"
                  >
                    {t('simulator.saveScenario')}
                  </button>
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-sm text-slate-500">{t('common.loading')}</div>
            )}
          </div>
        </ScrollReveal>
      </div>
    </div>
  );
}
