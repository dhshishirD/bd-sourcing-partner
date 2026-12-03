import * as React from 'react';
import { cn } from '@/lib/utils';

export function Container({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8', className)}
      {...props}
    />
  );
}

export interface SectionProps extends React.HTMLAttributes<HTMLElement> {
  surface?: 'white' | 'canvas' | 'brand';
  spacing?: 'default' | 'compact' | 'generous';
}

const surfaceMap = {
  white: 'bg-white',
  canvas: 'bg-canvas border-y border-border/70',
  brand: 'bg-brand-950 text-white',
};

const spacingMap = {
  compact: 'py-12 sm:py-16',
  default: 'py-16 sm:py-24',
  generous: 'py-20 sm:py-28',
};

export function Section({
  className,
  surface = 'white',
  spacing = 'default',
  ...props
}: SectionProps) {
  return (
    <section
      className={cn(surfaceMap[surface], spacingMap[spacing], className)}
      {...props}
    />
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  className?: string;
}) {
  return (
    <div
      className={cn(
        'max-w-2xl',
        align === 'center' && 'mx-auto text-center',
        className
      )}
    >
      {eyebrow && (
        <p className="mb-3 text-xs font-semibold tracking-[0.14em] text-brand-700 uppercase">
          {eyebrow}
        </p>
      )}
      <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl lg:text-[2.125rem] lg:leading-[1.2]">
        {title}
      </h2>
      {description && (
        <p className="mt-4 text-base leading-relaxed text-ink-muted sm:text-[17px]">
          {description}
        </p>
      )}
    </div>
  );
}
