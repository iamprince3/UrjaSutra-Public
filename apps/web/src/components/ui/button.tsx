import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import type * as React from 'react';

import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-sm)] px-4 py-2 text-sm font-semibold btn-interactive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--green-700)] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 select-none',
  {
    variants: {
      variant: {
        primary: 'bg-[var(--green-700)] text-white hover:bg-[var(--green-800)] hover:shadow-md hover:shadow-emerald-950/10',
        secondary: 'border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--green-700)]/30 hover:bg-[var(--surface-muted)] hover:shadow-xs',
        ghost: 'text-[var(--text-muted)] hover:bg-[var(--green-50)] hover:text-[var(--green-900)]',
        danger: 'bg-[var(--danger)] text-white hover:brightness-95 hover:shadow-xs',
      },
      size: {
        sm: 'min-h-9 px-3 text-xs',
        md: 'min-h-10',
        lg: 'min-h-12 px-5 text-base',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);

export function Button({ className, variant, size, asChild = false, ...props }: React.ComponentProps<'button'> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : 'button';
  return <Comp className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}

export { buttonVariants };
