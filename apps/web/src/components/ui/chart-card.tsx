'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';

import { Card, CardDescription, CardHeader, CardTitle } from './card';

export function ChartCard({ title, summary, table }: { title: string; summary: string; table: React.ReactNode }) {
  const t = useTranslations('components');
  const [showTable, setShowTable] = useState(false);
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-3"><div><CardTitle>{title}</CardTitle><CardDescription>{summary}</CardDescription></div><button type="button" className="text-sm font-semibold text-[var(--blue-700)] underline" onClick={() => setShowTable((current) => !current)} aria-expanded={showTable}>{showTable ? t('hideTable') : t('viewTable')}</button></div>
      </CardHeader>
      {showTable ? <div>{table}</div> : <div role="img" aria-label={summary} className="grid min-h-32 place-items-center rounded-[var(--radius-sm)] border border-dashed border-[var(--border)] p-6 text-center text-sm muted">{t('chartPlaceholder')}</div>}
    </Card>
  );
}
