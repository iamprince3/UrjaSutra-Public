'use client';

import { useEffect, useMemo, useState } from 'react';
import type { ChangeEvent, ReactNode } from 'react';
import { useLocale, useTranslations } from 'next-intl';

import { AppShell } from '@/components/layout/app-shell';
import { TrustStrip } from '@/components/trust/trust-strip';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartCard } from '@/components/ui/chart-card';
import { ConfidenceChip } from '@/components/ui/confidence-chip';
import { DemoBadge } from '@/components/ui/demo-badge';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { ExplainBlock } from '@/components/ui/explain-block';
import { NumberInput } from '@/components/ui/number-input';
import { SkeletonLoader } from '@/components/ui/skeleton-loader';
import { Table } from '@/components/ui/table';
import { TariffStatusBadge } from '@/components/ui/tariff-status-badge';
import { StepProgress } from '@/components/ui/step-progress';
import { Link } from '@/i18n/navigation';
import { formatCurrency, formatDecimal, formatNumber } from '@/i18n/formatters';
import type { LocaleCode } from '@/i18n/locales';
import { getDemo, postDemo, uploadDemo, type Bill, type DashboardMetric, type Opportunity, type SimulationResult, type UploadResult } from '@/lib/demo-api';

type WorkflowKind = 'dashboard' | 'bills' | 'analysis' | 'savings' | 'tariffs' | 'simulator' | 'insights' | 'audit' | 'solarBattery' | 'ev' | 'reports' | 'alerts' | 'chat' | 'settings' | 'upload';
type WorkflowData = Record<string, any>;

type WorkflowConfig = { navKey: string; endpoint?: string };
type Copy = (key: string, values?: any) => string;
const configs: Record<WorkflowKind, WorkflowConfig> = {
  dashboard: { navKey: 'dashboard', endpoint: '/api/v1/demo/dashboard' },
  bills: { navKey: 'bills', endpoint: '/api/v1/demo/bills' },
  analysis: { navKey: 'analysis', endpoint: '/api/v1/demo/analysis' },
  savings: { navKey: 'savings', endpoint: '/api/v1/demo/opportunities' },
  tariffs: { navKey: 'tariffs', endpoint: '/api/v1/demo/tariffs' },
  simulator: { navKey: 'simulator' },
  insights: { navKey: 'insights', endpoint: '/api/v1/demo/opportunities' },
  audit: { navKey: 'audit', endpoint: '/api/v1/demo/audit' },
  solarBattery: { navKey: 'solarBattery', endpoint: '/api/v1/demo/solar-battery' },
  ev: { navKey: 'ev', endpoint: '/api/v1/demo/ev' },
  reports: { navKey: 'reports', endpoint: '/api/v1/demo/reports' },
  alerts: { navKey: 'alerts', endpoint: '/api/v1/demo/alerts' },
  chat: { navKey: 'chat' },
  settings: { navKey: 'settings' },
  upload: { navKey: 'upload' },
};

function PageIntro({ kind, copy }: { kind: WorkflowKind; copy: Copy }) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">{copy(`${kind}.title`)}</h2>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground">{copy(`${kind}.description`)}</p>
      </div>
    </div>
  );
}

function WorkflowFrame({ kind, data, loading, error, children }: { kind: WorkflowKind; data: WorkflowData | null; loading: boolean; error: boolean; children: ReactNode }) {
  const nav = useTranslations('nav');
  const copy = useTranslations('workspace');
  const config = configs[kind];
  return (
    <AppShell title={nav(config.navKey)}>
      <PageIntro kind={kind} copy={copy} />
      {loading ? <div className="grid gap-4 md:grid-cols-3"><SkeletonLoader className="h-32" /><SkeletonLoader className="h-32" /><SkeletonLoader className="h-32" /></div> : null}
      {error ? <ErrorState title={copy('errorTitle')} description={copy('errorDescription')} action={<Button asChild variant="secondary"><Link href="/dashboard">{copy('backToDashboard')}</Link></Button>} /> : null}
      {!loading && !error ? <div className="space-y-6">{children}</div> : null}
      {data ? <div className="mt-6"><TrustStrip /></div> : null}
    </AppShell>
  );
}

function DashboardView({ data }: { data: WorkflowData }) {
  const copy = useTranslations('workspace');
  const locale = useLocale() as LocaleCode;
  const metrics = (data?.metrics || []) as DashboardMetric[];
  const bills = (data?.trend || []) as Bill[];
  const rows = bills.slice(0, 6).map((bill) => ({
    id: bill.id,
    period: bill.period,
    amount: formatCurrency(bill.amount_inr, locale),
    consumption: bill.units_kwh != null ? `${formatNumber(bill.units_kwh, locale)} kWh` : '—',
    demand: bill.max_demand_kva != null ? `${formatNumber(bill.max_demand_kva, locale)} kVA` : '—',
    pf: formatDecimal(bill.power_factor, 2)
  }));
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{metrics.map((metric) => <Card key={metric.id}><CardHeader><CardDescription>{copy(metric.label_key.replace('dashboard.', 'dashboard.'))}</CardDescription><CardTitle className="text-3xl tabular-nums">{metric.unit === 'INR' ? formatCurrency(metric.value, locale) : formatNumber(metric.value, locale)}</CardTitle></CardHeader><p className="text-sm muted">{metric.unit}</p></Card>)}</div>
      <div className="grid gap-6 xl:grid-cols-2">
        <ChartCard title={copy('dashboard.trendTitle')} summary={copy('dashboard.trendSummary')} table={<Table caption={copy('dashboard.trendTitle')} columns={[{ key: 'period', label: copy('dashboard.period') }, { key: 'amount', label: copy('dashboard.bill') }, { key: 'consumption', label: copy('dashboard.consumption') }, { key: 'demand', label: copy('dashboard.demand') }, { key: 'pf', label: copy('dashboard.pf') }]} rows={rows} />} />
        <Card><CardHeader><CardTitle>{copy('dashboard.breakdownTitle')}</CardTitle><CardDescription>{copy('dashboard.breakdownSummary')}</CardDescription></CardHeader><div className="space-y-3">{((data?.breakdown || []) as Array<{ label_key: string; amount_inr: number }>).map((item) => <div key={item.label_key} className="flex items-center justify-between rounded-[var(--radius-sm)] bg-[var(--surface-muted)] px-3 py-2 text-sm"><span>{copy(item.label_key)}</span><span className="font-semibold tabular-nums">{formatCurrency(item.amount_inr, locale)}</span></div>)}</div></Card>
      </div>
      <ExplainBlock finding={copy('dashboard.finding')} evidence={copy('dashboard.evidence')} calculation={copy('dashboard.calculation')} assumptions={copy('dashboard.assumptions')} confidence={copy('dashboard.confidence')} nextStep={copy('dashboard.nextStep')} />
    </>
  );
}

function BillsView({ data }: { data: WorkflowData }) {
  const copy = useTranslations('workspace');
  const locale = useLocale() as LocaleCode;
  const items = (data?.items || []) as Bill[];
  const rows = items.map((bill) => ({
    id: bill.id,
    period: bill.period,
    amount: formatCurrency(bill.amount_inr, locale),
    units: bill.units_kwh != null ? `${formatNumber(bill.units_kwh, locale)} kWh` : '—',
    demand: bill.max_demand_kva != null ? `${formatNumber(bill.max_demand_kva, locale)} kVA` : '—',
    pf: formatDecimal(bill.power_factor, 2),
    confidence: <ConfidenceChip level={(bill.confidence as 'high' | 'medium' | 'low') || 'medium'} />
  }));
  return <><div className="flex flex-wrap gap-3"><Button asChild><Link href="/upload">{copy('bills.uploadAction')}</Link></Button></div><Card><CardHeader><CardTitle>{copy('bills.historyTitle')}</CardTitle><CardDescription>{copy('bills.historyDescription')}</CardDescription></CardHeader><Table caption={copy('bills.historyTitle')} columns={[{ key: 'period', label: copy('dashboard.period') }, { key: 'amount', label: copy('dashboard.bill') }, { key: 'units', label: copy('dashboard.consumption') }, { key: 'demand', label: copy('dashboard.demand') }, { key: 'pf', label: copy('dashboard.pf') }, { key: 'confidence', label: copy('bills.confidence') }]} rows={rows} /></Card></>;
}

function AnalysisView({ data }: { data: WorkflowData }) {
  const copy = useTranslations('workspace');
  const locale = useLocale() as LocaleCode;
  const series = (data?.series || []) as Bill[];
  const rows = series.map((bill) => ({ id: bill.id, period: bill.period, bill: formatCurrency(bill.amount_inr, locale), units: bill.units_kwh != null ? `${formatNumber(bill.units_kwh, locale)} kWh` : '—', demand: bill.max_demand_kva != null ? `${formatNumber(bill.max_demand_kva, locale)} kVA` : '—' }));
  return <><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{Object.entries((data?.trends || {}) as Record<string, number>).map(([key, value]) => <Card key={key}><CardHeader><CardDescription>{copy(`analysis.trend.${key}`)}</CardDescription><CardTitle className="text-2xl tabular-nums">{value !== null && value !== undefined ? (key.includes('percent') ? `${formatDecimal(value, 1)}%` : formatNumber(value, locale)) : '—'}</CardTitle></CardHeader></Card>)}</div><ChartCard title={copy('analysis.trendTitle')} summary={copy('analysis.trendSummary')} table={<Table caption={copy('analysis.trendTitle')} columns={[{ key: 'period', label: copy('dashboard.period') }, { key: 'bill', label: copy('dashboard.bill') }, { key: 'units', label: copy('dashboard.consumption') }, { key: 'demand', label: copy('dashboard.demand') }]} rows={rows} />} /><div className="grid gap-4 lg:grid-cols-2">{((data?.anomalies || []) as Array<{ id: string; severity: string; title_key: string; what_to_check_key: string }>).map((item) => <Card key={item.id}><CardHeader><div className="flex items-center justify-between gap-3"><CardTitle>{copy(item.title_key)}</CardTitle><Badge tone={item.severity === 'medium' ? 'warning' : 'info'}>{copy('analysis.potentialAnomaly')}</Badge></div><CardDescription>{copy(item.what_to_check_key)}</CardDescription></CardHeader></Card>)}</div></>;
}

function OpportunitiesView({ data }: { data: WorkflowData }) {
  const copy = useTranslations('workspace');
  const locale = useLocale() as LocaleCode;
  return <><Card><CardHeader><CardTitle>{copy('savings.rankingTitle')}</CardTitle><CardDescription>{copy('savings.rankingDescription')}</CardDescription></CardHeader></Card><div className="grid gap-5">{((data?.items || []) as Opportunity[]).map((item) => <Card key={item.id}><CardHeader><div className="flex flex-wrap items-start justify-between gap-3"><div><CardTitle>{copy(item.title_key)}</CardTitle><CardDescription>{copy(item.why_key)}</CardDescription></div><ConfidenceChip level={(item.confidence as 'high' | 'medium' | 'low') || 'medium'} /></div></CardHeader><div className="grid gap-3 md:grid-cols-3"><div className="rounded-[var(--radius-sm)] bg-[var(--surface-muted)] p-3"><p className="text-xs subtle">{copy('savings.impact')}</p><p className="mt-1 font-semibold tabular-nums">{item.impact.min === null ? copy('savings.needsInfo') : `${formatCurrency(item.impact.min, locale)} – ${formatCurrency(item.impact.max ?? item.impact.min, locale)}`}</p></div><div className="rounded-[var(--radius-sm)] bg-[var(--surface-muted)] p-3"><p className="text-xs subtle">{copy('savings.verification')}</p><p className="mt-1 text-sm">{item.verification_required ? copy('savings.engineerRequired') : copy('savings.notRequired')}</p></div><div className="rounded-[var(--radius-sm)] bg-[var(--surface-muted)] p-3"><p className="text-xs subtle">{copy('savings.nextStep')}</p><p className="mt-1 text-sm">{copy(item.next_step_key)}</p></div></div><ExplainBlock finding={copy(item.title_key)} evidence={item.evidence?.length ? item.evidence.map((evidence) => `${evidence.field}: ${evidence.value}`).join(', ') : copy('savings.missingEvidence')} calculation={copy('savings.calculation')} assumptions={item.assumptions_keys?.map((key) => copy(key)).join(' ') || ''} confidence={copy(`confidence.${item.confidence}`)} nextStep={copy(item.next_step_key)} /></Card>)}</div></>;
}

function TariffsView({ data }: { data: WorkflowData }) {
  const copy = useTranslations('workspace');
  const items = (data?.items || []) as Array<Record<string, any>>;
  const rows = items.map((item) => ({ id: item.utility, utility: item.utility, category: item.consumer_category, version: item.version, status: <TariffStatusBadge status="sample" /> }));
  return <><Card className="border-[var(--warning)]"><CardHeader><CardTitle>{copy('tariffs.warningTitle')}</CardTitle><CardDescription>{copy('tariffs.warningDescription')}</CardDescription></CardHeader></Card><Card><CardHeader><CardTitle>{copy('tariffs.registryTitle')}</CardTitle><CardDescription>{copy('tariffs.registryDescription')}</CardDescription></CardHeader><Table caption={copy('tariffs.registryTitle')} columns={[{ key: 'utility', label: copy('tariffs.utility') }, { key: 'category', label: copy('tariffs.category') }, { key: 'version', label: copy('tariffs.version') }, { key: 'status', label: copy('tariffs.status') }]} rows={rows} /></Card></>;
}

function SimulatorView() {
  const copy = useTranslations('workspace');
  const locale = useLocale() as LocaleCode;
  const [inputs, setInputs] = useState({ solar_kw: 0, battery_kwh: 0, ev_kw: 0, load_shift_percent: 0, consumption_reduction_percent: 0 });
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [running, setRunning] = useState(false);
  const run = async () => { setRunning(true); try { setResult(await postDemo<SimulationResult>('/api/v1/demo/simulate', inputs)); } finally { setRunning(false); } };
  const fields = [['solar_kw', 'simulator.solar', 'kW'], ['battery_kwh', 'simulator.battery', 'kWh'], ['ev_kw', 'simulator.ev', 'kW'], ['load_shift_percent', 'simulator.loadShift', '%'], ['consumption_reduction_percent', 'simulator.reduction', '%']] as const;
  return <><div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]"><Card><CardHeader><CardTitle>{copy('simulator.inputsTitle')}</CardTitle><CardDescription>{copy('simulator.inputsDescription')}</CardDescription></CardHeader><div className="space-y-4">{fields.map(([key, label, unit]) => <label key={key} className="block text-sm font-medium">{copy(label)}<span className="mt-1 block"><NumberInput min={0} value={inputs[key]} unit={unit} onChange={(event) => setInputs((current) => ({ ...current, [key]: Number(event.target.value) }))} aria-label={copy(label)} /></span></label>)}<Button type="button" onClick={run} disabled={running}>{running ? copy('running') : copy('simulator.run')}</Button></div></Card><Card><CardHeader><CardTitle>{copy('simulator.resultsTitle')}</CardTitle><CardDescription>{copy('simulator.resultsDescription')}</CardDescription></CardHeader>{result ? <div className="grid gap-3 sm:grid-cols-2">{Object.entries(result.outputs).map(([key, value]) => <div key={key} className="rounded-[var(--radius-sm)] bg-[var(--surface-muted)] p-3"><p className="text-xs subtle">{copy(`simulator.output.${key}`)}</p><p className="mt-1 text-xl font-semibold tabular-nums">{key.includes('bill') || key.includes('impact') ? formatCurrency(value, locale) : formatNumber(value, locale)}</p></div>)}<ExplainBlock finding={copy('simulator.finding')} evidence={copy('simulator.evidence')} calculation={result.calculation_steps.map((key) => copy(key)).join(' ')} assumptions={result.assumptions_keys.map((key) => copy(key)).join(' ')} confidence={copy('confidence.demo')} nextStep={copy('simulator.nextStep')} /></div> : <EmptyState title={copy('simulator.noResultTitle')} description={copy('simulator.noResultDescription')} />}</Card></div></>;
}

function UploadView() {
  const copy = useTranslations('workspace');
  const [result, setResult] = useState<UploadResult | null>(null);
  const [running, setRunning] = useState(false);
  const onChange = async (event: ChangeEvent<HTMLInputElement>) => { const file = event.target.files?.[0]; if (!file) return; setRunning(true); try { setResult(await uploadDemo(file)); } finally { setRunning(false); } };
  return <><Card><CardHeader><CardTitle>{copy('upload.title')}</CardTitle><CardDescription>{copy('upload.description')}</CardDescription></CardHeader><label className="flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-[var(--radius-md)] border-2 border-dashed border-[var(--border)] bg-[var(--surface-muted)] p-6 text-center"><span className="font-semibold">{copy('upload.chooseFile')}</span><span className="mt-2 text-sm muted">{copy('upload.fileLimits')}</span><input className="sr-only" type="file" accept="application/pdf,image/jpeg,image/png" onChange={onChange} aria-label={copy('upload.chooseFile')} /></label></Card>{running ? <Card><StepProgress current={3} /><p className="mt-3 text-sm muted">{copy('upload.running')}</p></Card> : null}{result ? <Card><CardHeader><CardTitle>{copy('upload.resultsTitle')}</CardTitle><CardDescription>{copy('upload.resultsDescription')}</CardDescription></CardHeader><StepProgress current={3} /><div className="mt-5 grid gap-3 sm:grid-cols-2">{result.fields.map((field) => <div key={field.canonical_id} className="rounded-[var(--radius-sm)] bg-[var(--surface-muted)] p-3"><div className="flex items-center justify-between gap-2"><span className="text-sm font-semibold">{copy(`field.${field.canonical_id}`)}</span><ConfidenceChip level={field.confidence >= 0.9 ? 'high' : field.confidence >= 0.7 ? 'medium' : 'low'} /></div><p className="mt-2 text-xl tabular-nums">{field.value} {field.unit}</p>{field.needs_verification ? <p className="mt-1 text-xs text-[var(--warning)]">{copy('upload.verifyField')}</p> : null}</div>)}</div><TrustStrip /></Card> : null}</>;
}

function ChatView() {
  const copy = useTranslations('workspace');
  const locale = useLocale() as LocaleCode;
  const [message, setMessage] = useState('');
  const [answer, setAnswer] = useState<WorkflowData | null>(null);
  const [running, setRunning] = useState(false);
  const send = async () => { if (!message.trim()) return; setRunning(true); try { setAnswer(await postDemo<WorkflowData>('/api/v1/demo/chat', { message, locale })); } finally { setRunning(false); } };
  return <><Card><CardHeader><CardTitle>{copy('chat.title')}</CardTitle><CardDescription>{copy('chat.description')}</CardDescription></CardHeader><div className="flex flex-col gap-3 sm:flex-row"><textarea className="min-h-24 flex-1 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] p-3 text-sm" value={message} onChange={(event) => setMessage(event.target.value)} placeholder={copy('chat.placeholder')} aria-label={copy('chat.placeholder')} /><Button type="button" onClick={send} disabled={running}>{running ? copy('running') : copy('chat.send')}</Button></div></Card>{answer ? <Card><CardHeader><CardTitle>{copy('chat.responseTitle')}</CardTitle><CardDescription>{copy(answer.answer_key, { amount: formatNumber(answer.grounding?.numbers?.[0], locale), units: formatNumber(answer.grounding?.numbers?.[1], locale), pf: answer.grounding?.numbers?.[2] != null ? formatDecimal(answer.grounding.numbers[2], 2) : '—' })}</CardDescription></CardHeader><div className="flex flex-wrap gap-2"><Badge tone="success">{copy('chat.grounded')}</Badge>{(answer.tool_calls as Array<{ tool: string }> || []).map((call) => <Badge key={call.tool} tone="neutral">{call.tool}</Badge>)}</div><p className="mt-4 text-sm muted">{copy('chat.numberNote')}</p></Card> : null}</>;
}

function GenericView({ kind, data }: { kind: WorkflowKind; data: WorkflowData }) {
  const copy = useTranslations('workspace');
  const section = kind === 'solarBattery' ? 'solarBattery' : kind;
  const items = data.items as Array<Record<string, any>> | undefined;
  const auditSections = data.sections as string[] | undefined;
  return <>
    <Card>
      <CardHeader><CardTitle>{copy(`${section}.resultTitle`)}</CardTitle><CardDescription>{copy(`${section}.resultDescription`)}</CardDescription></CardHeader>
      {items ? <div className="grid gap-3">{items.map((item, index) => <div key={item.id ?? item.name ?? index} className="rounded-[var(--radius-sm)] bg-[var(--surface-muted)] p-4"><div className="flex flex-wrap items-center justify-between gap-2"><span className="font-semibold">{item.title_key ? copy(item.title_key) : item.type_key ? copy(item.type_key) : item.name ? copy(`adapter.${item.name}`) : copy(`${section}.item`)}</span><Badge tone={item.severity === 'medium' ? 'warning' : 'info'}>{copy(`${section}.status`)}</Badge></div>{item.action_key ? <p className="mt-2 text-sm muted">{copy(item.action_key)}</p> : null}</div>)}</div> : <div className="space-y-3"><p className="text-sm muted">{copy(`${section}.details`)}</p>{auditSections ? <div className="flex flex-wrap gap-2">{auditSections.map((key) => <Badge key={key} tone="neutral">{copy(key)}</Badge>)}</div> : null}</div>}
    </Card>
    <ExplainBlock finding={copy(`${section}.finding`)} evidence={copy(`${section}.evidence`)} calculation={copy(`${section}.calculation`)} assumptions={copy(`${section}.assumptions`)} confidence={copy('confidence.demo')} nextStep={copy(`${section}.nextStep`)} />
  </>;
}

function SettingsView() {
  const copy = useTranslations('workspace');
  const [saved, setSaved] = useState(false);
  return <><Card><CardHeader><CardTitle>{copy('settings.profileTitle')}</CardTitle><CardDescription>{copy('settings.profileDescription')}</CardDescription></CardHeader><div className="grid gap-3 sm:grid-cols-2">{['language', 'region', 'currency', 'numberFormat', 'dateFormat'].map((key) => <div key={key} className="rounded-[var(--radius-sm)] bg-[var(--surface-muted)] p-3"><p className="text-xs subtle">{copy(`settings.${key}`)}</p><p className="mt-1 font-semibold">{copy(`settings.${key}Value`)}</p></div>)}</div><Button type="button" className="mt-5" onClick={() => setSaved(true)}>{saved ? copy('settings.saved') : copy('settings.save')}</Button></Card><Card><CardHeader><CardTitle>{copy('settings.privacyTitle')}</CardTitle><CardDescription>{copy('settings.privacyDescription')}</CardDescription></CardHeader><p className="text-sm muted">{copy('settings.privacyBody')}</p></Card></>;
}

export function WorkflowPage({ kind }: { kind: WorkflowKind }) {
  const [data, setData] = useState<WorkflowData | null>(null);
  const [loading, setLoading] = useState(Boolean(configs[kind].endpoint));
  const [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    const endpoint = configs[kind].endpoint;
    if (!endpoint) { setLoading(false); return () => { active = false; }; }
    setLoading(true);
    getDemo<WorkflowData>(endpoint).then((result) => { if (active) setData(result); }).catch(() => { if (active) setError(true); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [kind]);
  const content = useMemo(() => {
    if (!data) return null;
    if (kind === 'dashboard') return <DashboardView data={data} />;
    if (kind === 'bills') return <BillsView data={data} />;
    if (kind === 'analysis') return <AnalysisView data={data} />;
    if (kind === 'savings' || kind === 'insights') return <OpportunitiesView data={data} />;
    if (kind === 'tariffs') return <TariffsView data={data} />;
    if (kind === 'simulator') return <SimulatorView />;
    if (kind === 'upload') return <UploadView />;
    if (kind === 'chat') return <ChatView />;
    if (kind === 'settings') return <SettingsView />;
    return <GenericView kind={kind} data={data} />;
  }, [data, kind]);
  return <WorkflowFrame kind={kind} data={data} loading={loading} error={error}>{content}</WorkflowFrame>;
}
