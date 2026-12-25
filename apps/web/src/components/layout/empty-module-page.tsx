import { useTranslations } from 'next-intl';

import { AppShell } from './app-shell';
import { Button } from '../ui/button';
import { EmptyState } from '../ui/empty-state';
import { Link } from '@/i18n/navigation';

type ModuleNamespace = 'dashboard' | 'bills' | 'analysis' | 'savings' | 'tariff' | 'simulator' | 'solar' | 'battery' | 'ev' | 'audit' | 'reports' | 'alerts' | 'chat' | 'settings' | 'insights' | 'upload';

type ModuleTitle = 'dashboard' | 'bills' | 'analysis' | 'savings' | 'tariffs' | 'simulator' | 'solarBattery' | 'ev' | 'audit' | 'reports' | 'alerts' | 'chat' | 'settings' | 'insights' | 'upload';

export function EmptyModulePage({ namespace, titleKey }: { namespace: ModuleNamespace; titleKey: ModuleTitle }) {
  const nav = useTranslations('nav');
  const copy = useTranslations(namespace);
  const common = useTranslations('common');
  return (
    <AppShell title={nav(titleKey)}>
      <div className="mb-6"><p className="text-sm muted">{common('phaseLabel', { number: 0 })}</p><h2 className="mt-2 text-3xl font-bold tracking-tight">{nav(titleKey)}</h2></div>
      <EmptyState title={copy('comingSoon')} description={common('phase0Notice')} action={<Button asChild variant="secondary"><Link href="/components">{common('componentGallery')}</Link></Button>} />
    </AppShell>
  );
}
