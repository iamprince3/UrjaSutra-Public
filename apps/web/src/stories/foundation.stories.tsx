import type { Meta, StoryObj } from '@storybook/react';
import { NextIntlClientProvider } from 'next-intl';

import messages from '../../messages/en.json';
import { TrustStrip } from '@/components/trust/trust-strip';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartCard } from '@/components/ui/chart-card';
import { ConfidenceChip } from '@/components/ui/confidence-chip';
import { DemoBadge } from '@/components/ui/demo-badge';
import { Dialog } from '@/components/ui/dialog';
import { Drawer } from '@/components/ui/drawer';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { ExplainBlock } from '@/components/ui/explain-block';
import { Input } from '@/components/ui/input';
import { LanguageSwitcher } from '@/components/ui/language-switcher';
import { NumberInput } from '@/components/ui/number-input';
import { Select } from '@/components/ui/select';
import { SkeletonLoader } from '@/components/ui/skeleton-loader';
import { StatCard } from '@/components/ui/stat-card';
import { StepProgress } from '@/components/ui/step-progress';
import { Table } from '@/components/ui/table';
import { Tabs } from '@/components/ui/tabs';
import { TariffStatusBadge } from '@/components/ui/tariff-status-badge';
import { ThemeSwitcher } from '@/components/ui/theme-switcher';
import { Toast } from '@/components/ui/toast';
import { WhyNumberDrawer } from '@/components/ui/why-number-drawer';

function FoundationGallery({ theme = 'light', dir = 'ltr' }: { theme?: 'light' | 'dark' | 'high-contrast'; dir?: 'ltr' | 'rtl' }) {
  return (
    <NextIntlClientProvider locale="en" messages={messages}>
      <div dir={dir} data-theme={theme === 'light' ? undefined : theme} className="min-h-screen bg-[var(--page-bg)] p-6 text-[var(--text)]">
        <div className="mx-auto grid max-w-6xl gap-6">
          <Card>
            <CardHeader><CardTitle>UrjaSutra integrated release</CardTitle><CardDescription>Component and accessibility preview for the deterministic demo.</CardDescription></CardHeader>
            <div className="flex flex-wrap items-center gap-3"><Button>Primary</Button><Button variant="secondary">Secondary</Button><Button variant="ghost">Ghost</Button><Button variant="danger">Danger</Button><LanguageSwitcher /><ThemeSwitcher /></div>
          </Card>
          <div className="grid gap-6 md:grid-cols-2"><Card><CardHeader><CardTitle>Status</CardTitle></CardHeader><div className="flex flex-wrap gap-2"><Badge tone="success">Verified</Badge><Badge tone="warning">Sample</Badge><ConfidenceChip level="high" /><ConfidenceChip level="medium" /><ConfidenceChip level="low" /><TariffStatusBadge status="sample" /><DemoBadge /></div></Card><Card><CardHeader><CardTitle>Inputs</CardTitle></CardHeader><div className="grid gap-3"><Input aria-label="Text input" placeholder="Enter a value" /><NumberInput aria-label="Energy value" unit="kWh" /><Select label="Category" options={[{ value: 'one', label: 'One' }, { value: 'two', label: 'Two' }]} /></div></Card></div>
          <div className="grid gap-6 md:grid-cols-2"><StatCard value="—" unit="Not available in this demo" /><StepProgress current={1} /></div>
          <ExplainBlock finding="Integrated demo output" evidence="Component props and translated labels" calculation="No live-provider calculation in this gallery" assumptions="Demo data and mock adapters only" confidence="Demo boundary" nextStep="Connect verified providers before production" />
          <ChartCard title="Chart card" summary="No live chart data is claimed in this gallery." table={<Table caption="Example table" columns={[{ key: 'field', label: 'Field' }, { key: 'value', label: 'Value' }]} rows={[{ id: 'one', field: 'Status', value: 'Demo' }]} />} />
          <Tabs items={[{ id: 'first', label: 'First tab', content: <p>Tab content supplied by the caller.</p> }, { id: 'second', label: 'Second tab', content: <p>Second tab content.</p> }]} />
          <div className="grid gap-6 md:grid-cols-2"><EmptyState title="Empty state" description="No data exists yet." /><ErrorState title="Error state" description="A safe, actionable error message." /></div>
          <div className="grid gap-6 md:grid-cols-2"><Drawer open title="Drawer" onOpenChange={() => undefined}><p>Drawer content.</p></Drawer><Dialog open title="Dialog" onOpenChange={() => undefined}><p>Dialog content.</p></Dialog></div>
          <div className="grid gap-6 md:grid-cols-2"><Toast open message="Toast message" onDismiss={() => undefined} /><WhyNumberDrawer numberLabel="—"><p>Calculation details will be available with a deterministic engine.</p></WhyNumberDrawer></div>
          <SkeletonLoader className="w-48" /><TrustStrip />
        </div>
      </div>
    </NextIntlClientProvider>
  );
}

const meta = { title: 'UrjaSutra/Foundation', component: FoundationGallery, parameters: { layout: 'fullscreen' } } satisfies Meta<typeof FoundationGallery>;
export default meta;
type Story = StoryObj<typeof meta>;

export const LightLTR: Story = { args: { theme: 'light', dir: 'ltr' } };
export const DarkLTR: Story = { args: { theme: 'dark', dir: 'ltr' } };
export const HighContrastLTR: Story = { args: { theme: 'high-contrast', dir: 'ltr' } };
export const LightRTL: Story = { args: { theme: 'light', dir: 'rtl' } };
export const DarkRTL: Story = { args: { theme: 'dark', dir: 'rtl' } };
export const HighContrastRTL: Story = { args: { theme: 'high-contrast', dir: 'rtl' } };
