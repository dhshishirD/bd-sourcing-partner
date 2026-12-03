import Link from 'next/link';
import { siteConfig } from '@/config/site';
import { cn } from '@/lib/utils';

export function BrandMark({
  inverted = false,
  className,
}: {
  inverted?: boolean;
  className?: string;
}) {
  return (
    <Link
      href="/"
      className={cn(
        'group inline-flex items-center gap-2.5 focus-visible:rounded-lg',
        className
      )}
      aria-label={`${siteConfig.name} — Home`}
    >
      <span
        className={cn(
          'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors',
          inverted
            ? 'border-white/20 bg-white/10 text-white'
            : 'border-brand-900 bg-brand-900 text-white group-hover:bg-brand-800'
        )}
        aria-hidden="true"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M4 19V7.5L12 4L20 7.5V19"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M9 13.5L11.2 15.7L15.5 11.2"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M3 19H21"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            'font-display text-[15px] font-semibold tracking-tight sm:text-base',
            inverted ? 'text-white' : 'text-ink'
          )}
        >
          {siteConfig.name}
        </span>
        <span
          className={cn(
            'mt-0.5 text-[11px] font-medium tracking-wide',
            inverted ? 'text-white/65' : 'text-ink-subtle'
          )}
        >
          Gazipur &amp; Dhaka · Bangladesh
        </span>
      </span>
    </Link>
  );
}
