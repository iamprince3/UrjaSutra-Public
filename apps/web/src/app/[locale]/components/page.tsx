import { useTranslations } from 'next-intl';

import { SiteFooter } from '@/components/layout/site-footer';
import { SiteHeader } from '@/components/layout/site-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ConfidenceChip } from '@/components/ui/confidence-chip';
import { ExplainBlock } from '@/components/ui/explain-block';
import { Input } from '@/components/ui/input';
import { StatCard } from '@/components/ui/stat-card';
import { StepProgress } from '@/components/ui/step-progress';
import { TrustStrip } from '@/components/trust/trust-strip';
import { Link } from '@/i18n/navigation';

export default function ComponentsPage() {
  const t = useTranslations();
  return (
    <div className="app-shell flex flex-col">
      <a className="skip-link" href="#content">{t('common.learnMore')}</a>
      <SiteHeader />
      <main id="content" className="container flex-1 py-12">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <Badge tone="info">{t('common.phaseLabel', { number: 0 })}</Badge>
            <h1 className="mt-3 text-4xl font-bold tracking-tight">{t('components.title')}</h1>
            <p className="mt-2 max-w-2xl muted">{t('components.description')}</p>
          </div>
          <Button asChild variant="secondary"><Link href="/">{t('common.backToHome')}</Link></Button>
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader><CardTitle>{t('components.buttonTitle')}</CardTitle></CardHeader>
            <div className="flex flex-wrap gap-3">
              <Button>{t('components.primary')}</Button>
              <Button variant="secondary">{t('components.secondary')}</Button>
              <Button variant="ghost">{t('components.ghost')}</Button>
              <Button variant="danger">{t('components.danger')}</Button>
            </div>
          </Card>
          <Card>
            <CardHeader><CardTitle>{t('components.cardTitle')}</CardTitle><CardDescription>{t('components.cardBody')}</CardDescription></CardHeader>
            <div className="flex flex-wrap gap-2"><Badge tone="success">{t('components.verified')}</Badge><Badge tone="warning">{t('components.sample')}</Badge><ConfidenceChip level="high" /><ConfidenceChip level="medium" /><ConfidenceChip level="low" /></div>
          </Card>
          <div>
            <StatCard value="—" unit={t('common.notAvailable')} />
          </div>
          <Card>
            <CardHeader><CardTitle>{t('components.inputTitle')}</CardTitle></CardHeader>
            <Input placeholder={t('components.inputPlaceholder')} aria-label={t('components.inputTitle')} />
          </Card>
          <div className="lg:col-span-2">
            <ExplainBlock finding={t('common.comingLater')} evidence={t('landing.statusBody')} calculation={t('common.notAvailable')} assumptions={t('common.comingLater')} confidence={t('common.phase0Notice')} nextStep={t('common.openGallery')} />
          </div>
          <Card>
            <CardHeader><CardTitle>{t('components.progressTitle')}</CardTitle></CardHeader>
            <StepProgress current={1} />
          </Card>
          <Card>
            <CardHeader><CardTitle>{t('components.trustTitle')}</CardTitle></CardHeader>
            <TrustStrip />
          </Card>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
