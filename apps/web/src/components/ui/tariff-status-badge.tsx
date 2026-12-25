import { useTranslations } from 'next-intl';

import { Badge } from './badge';

type TariffStatus = 'verified' | 'unverified' | 'sample' | 'expired';

export function TariffStatusBadge({ status }: { status: TariffStatus }) {
  const t = useTranslations('components');
  const labels = { verified: t('tariffVerified'), unverified: t('tariffUnverified'), sample: t('tariffSample'), expired: t('tariffExpired') };
  const tones = { verified: 'success', unverified: 'warning', sample: 'warning', expired: 'danger' } as const;
  return <Badge tone={tones[status]}>{labels[status]}</Badge>;
}
