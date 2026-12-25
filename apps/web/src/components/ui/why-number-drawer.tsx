'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';

import { Button } from './button';
import { Drawer } from './drawer';

export function WhyNumberDrawer({ numberLabel, children }: { numberLabel: string; children: React.ReactNode }) {
  const t = useTranslations('components');
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(true)} aria-label={`${t('whyNumber')} ${numberLabel}`}>{numberLabel}</Button>
      <Drawer open={open} onOpenChange={setOpen} title={t('whyNumber')}>
        {children}
      </Drawer>
    </>
  );
}
