import { Check } from 'lucide-react';
import type { RfqStatus } from '@/types/database';
import { cn } from '@/lib/utils';

const TIMELINE_STEPS: { key: RfqStatus; label: string }[] = [
  { key: 'new', label: 'Submitted' },
  { key: 'reviewing', label: 'Reviewing' },
  { key: 'matched', label: 'Matched' },
  { key: 'quoted', label: 'Quoted' },
  { key: 'negotiating', label: 'Negotiating' },
  { key: 'won', label: 'Order Confirmed' },
];

export function RfqTimeline({ status }: { status: RfqStatus }) {
  if (status === 'lost' || status === 'closed') {
    return (
      <div className="rounded-xl border border-border bg-canvas px-4 py-3 text-xs text-ink-muted">
        Inquiry status: <strong className="font-semibold text-ink capitalize">{status}</strong>
      </div>
    );
  }

  const activeIndex = Math.max(
    0,
    TIMELINE_STEPS.findIndex((step) => step.key === status)
  );

  return (
    <ol
      aria-label="RFQ progress timeline"
      className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6"
    >
      {TIMELINE_STEPS.map((step, index) => {
        const done = index < activeIndex;
        const current = index === activeIndex;
        return (
          <li
            key={step.key}
            className={cn(
              'flex items-center gap-2 rounded-lg border px-2.5 py-2 text-xs',
              current && 'border-brand-900 bg-brand-50/80 font-semibold text-brand-950',
              done && 'border-brand-200 bg-white text-brand-800',
              !done && !current && 'border-border bg-canvas text-ink-subtle'
            )}
          >
            <span
              className={cn(
                'flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold',
                current && 'bg-brand-900 text-white',
                done && 'bg-brand-100 text-brand-800',
                !done && !current && 'bg-subtle text-ink-subtle'
              )}
            >
              {done ? <Check className="h-3 w-3" aria-hidden="true" /> : index + 1}
            </span>
            <span className="truncate">{step.label}</span>
          </li>
        );
      })}
    </ol>
  );
}
