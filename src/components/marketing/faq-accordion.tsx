import { ChevronDown } from 'lucide-react';
import type { Faq } from '@/types/database';

export function FaqAccordion({ faqs }: { faqs: Faq[] }) {
  return (
    <div className="divide-y divide-border rounded-2xl border border-border bg-white">
      {faqs.map((faq) => (
        <details key={faq.id} className="group px-6 py-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-base font-medium text-ink transition-colors hover:text-brand-800 [&::-webkit-details-marker]:hidden">
            <span>{faq.question}</span>
            <ChevronDown
              className="h-4 w-4 shrink-0 text-ink-subtle transition-transform duration-200 group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <p className="mt-3.5 pr-8 text-sm leading-relaxed text-ink-muted">{faq.answer}</p>
        </details>
      ))}
    </div>
  );
}
