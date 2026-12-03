import * as React from 'react';
import { cn } from '@/lib/utils';

export type BadgeVariant = 'verified' | 'neutral' | 'accent' | 'outline' | 'danger';

const variantStyles: Record<BadgeVariant, string> = {
  verified: 'bg-brand-50 text-brand-800 border-brand-200',
  neutral: 'bg-subtle text-ink-muted border-border',
  accent: 'bg-accent-50 text-accent-700 border-accent-200',
  outline: 'bg-white text-ink-muted border-border-strong',
  danger: 'bg-red-50 text-red-700 border-red-200',
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({ className, variant = 'neutral', ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-tight',
        variantStyles[variant],
        className
      )}
      {...props}
    />
  );
}
