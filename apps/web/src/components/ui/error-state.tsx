import type * as React from 'react';

import { Card, CardDescription, CardHeader, CardTitle } from './card';

export function ErrorState({ title, description, action }: { title: string; description: string; action?: React.ReactNode }) {
  return <Card className="border-[var(--danger)]"><CardHeader><CardTitle className="text-[var(--danger)]">{title}</CardTitle><CardDescription>{description}</CardDescription></CardHeader>{action ? <div>{action}</div> : null}</Card>;
}
