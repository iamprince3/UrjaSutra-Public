import { useTranslations } from 'next-intl';

import { Card, CardDescription, CardHeader, CardTitle } from './card';

export function StatCard({ value, unit }: { value: string; unit: string }) {
  const t = useTranslations('components');
  return (
    <Card>
      <CardHeader>
        <CardDescription>{t('monthlyCost')}</CardDescription>
        <CardTitle className="text-3xl tabular-nums">{value}</CardTitle>
      </CardHeader>
      <p className="text-sm muted">{unit}</p>
    </Card>
  );
}
