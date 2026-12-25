import type * as React from 'react';

import { Card, CardDescription, CardHeader, CardTitle } from './card';

export function EmptyState({ title, description, action }: { title: string; description: string; action?: React.ReactNode }) {
  return <Card className="border-dashed text-center"><CardHeader><CardTitle>{title}</CardTitle><CardDescription>{description}</CardDescription></CardHeader>{action ? <div>{action}</div> : null}</Card>;
}
