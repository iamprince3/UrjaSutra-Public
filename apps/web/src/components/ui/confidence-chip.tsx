import { useTranslations } from 'next-intl';

import { Badge } from './badge';

export function ConfidenceChip({ level }: { level: 'high' | 'medium' | 'low' }) {
  const t = useTranslations('components');
  const labels = { high: t('high'), medium: t('medium'), low: t('low') };
  const tones = { high: 'success', medium: 'warning', low: 'danger' } as const;
  return <Badge tone={tones[level]} aria-label={labels[level]}>{labels[level]}</Badge>;
}
