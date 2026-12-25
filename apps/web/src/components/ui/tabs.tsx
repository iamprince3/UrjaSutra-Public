'use client';

import { useState } from 'react';

import { cn } from '@/lib/utils';

type TabItem = { id: string; label: string; content: React.ReactNode };

export function Tabs({ items, initialTab }: { items: TabItem[]; initialTab?: string }) {
  const [activeTab, setActiveTab] = useState(initialTab ?? items[0]?.id ?? '');
  const active = items.find((item) => item.id === activeTab) ?? items[0];
  return (
    <div>
      <div role="tablist" className="flex flex-wrap gap-1 border-b border-[var(--border)]" aria-label={items.map((item) => item.label).join(', ')}>
        {items.map((item) => <button key={item.id} type="button" role="tab" aria-selected={item.id === active?.id} aria-controls={`panel-${item.id}`} className={cn('border-b-2 px-3 py-2 text-sm font-semibold', item.id === active?.id ? 'border-[var(--green-700)] text-[var(--green-800)]' : 'border-transparent muted')} onClick={() => setActiveTab(item.id)}>{item.label}</button>)}
      </div>
      {active ? <div id={`panel-${active.id}`} role="tabpanel" tabIndex={0} className="pt-4">{active.content}</div> : null}
    </div>
  );
}
