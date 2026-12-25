import { useTranslations } from 'next-intl';

import { Card, CardDescription, CardHeader, CardTitle } from './card';

export function ExplainBlock({ finding, evidence, calculation, assumptions, confidence, nextStep }: { finding: string; evidence: string; calculation: string; assumptions: string; confidence: string; nextStep: string }) {
  const t = useTranslations('components');
  const rows = [
    [t('finding'), finding],
    [t('evidence'), evidence],
    [t('calculation'), calculation],
    [t('assumptions'), assumptions],
    [t('confidence'), confidence],
    [t('nextStep'), nextStep],
  ];
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('explainTitle')}</CardTitle>
      </CardHeader>
      <dl className="grid gap-3 text-sm sm:grid-cols-2">
        {rows.map(([label, value]) => (
          <div key={label} className="rounded-[var(--radius-sm)] bg-[var(--surface-muted)] p-3">
            <dt className="mb-1 text-xs font-semibold uppercase tracking-wide subtle">{label}</dt>
            <dd className="muted">{value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
