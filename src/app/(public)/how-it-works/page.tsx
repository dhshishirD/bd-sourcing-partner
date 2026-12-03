import type { Metadata } from 'next';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Container, Section } from '@/components/ui/container';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ButtonLink } from '@/components/ui/button';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';

export const metadata: Metadata = {
  title: 'How It Works — Bangladesh Sourcing Process',
  description:
    'Understand our transparent 4-step sourcing process from RFQ submission and on-site factory matching in Gazipur & Dhaka to sample approval and pre-shipment QC.',
  alternates: { canonical: '/how-it-works' },
};

const phases = [
  {
    number: '01',
    title: 'Submit a Structured RFQ',
    timing: 'Day 1',
    summary:
      'Share your product category, target price, quantity, MOQ flexibility, required certifications, tech packs or reference images, and destination port.',
    deliverables: [
      'Automatic RFQ reference code and confirmation email',
      'Private encrypted storage for your tech packs and artwork',
      'Initial feasibility review by our Dhaka/Gazipur sourcing desk',
    ],
  },
  {
    number: '02',
    title: 'Factory Matching & On-Site Verification',
    timing: 'Days 2–4',
    summary:
      'We shortlist 2–4 export-ready factories whose machinery, compliance certifications, and MOQ align with your brief—never broadcasting your email to random brokers.',
    deliverables: [
      'Trade Licence & certification status confirmed',
      'Physical factory audit record (or fresh visit if new factory)',
      'Your contact details remain protected during initial quotation',
    ],
  },
  {
    number: '03',
    title: 'Compare Vetted Quotes & Approve Samples',
    timing: 'Days 5–21',
    summary:
      'Review transparent FOB quotes side by side in your Buyer Portal. Once shortlisted, we coordinate prototype or pre-production samples and consolidated courier dispatch.',
    deliverables: [
      'Clear FOB pricing, MOQ, lead time, and validity dates',
      'Physical sample inspection before international courier dispatch',
      'Clear written Commission & Non-Circumvention terms prior to bulk order',
    ],
  },
  {
    number: '04',
    title: 'Production Follow-Up, AQL Inspection & Shipment',
    timing: 'Bulk Production',
    summary:
      'You settle payment directly with the verified factory via L/C or T/T. Our local team monitors production milestones and conducts optional in-line and final AQL 2.5 inspections.',
    deliverables: [
      'Unannounced in-line checks to prevent unauthorized subcontracting',
      'Photographic Pre-Shipment Quality Inspection report before container loading',
      'Support verifying commercial export packing lists and L/C documents',
    ],
  },
];

export default function HowItWorksPage() {
  return (
    <Section surface="canvas" spacing="compact">
      <Container>
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'How It Works' }]} />

        <div className="max-w-3xl">
          <p className="text-xs font-semibold tracking-[0.14em] text-brand-700 uppercase">
            Sourcing Workflow
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            How we connect overseas buyers with verified Bangladesh factories
          </h1>
          <p className="mt-4 text-base leading-relaxed text-ink-muted">
            Built to remove guesswork, hidden broker markups, and unauthorized subcontracting.
            Every stage is tracked cleanly in your portal and supervised on the ground in Gazipur
            and Dhaka.
          </p>
        </div>

        <div className="mt-10 space-y-5">
          {phases.map((phase) => (
            <Card key={phase.number} className="p-7 sm:p-8">
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <div className="flex items-center gap-3">
                    <span className="font-display text-sm font-semibold tracking-[0.14em] text-brand-700">
                      STEP {phase.number}
                    </span>
                    <Badge variant="outline">{phase.timing}</Badge>
                  </div>
                  <h2 className="mt-3 font-display text-xl font-semibold text-ink">
                    {phase.title}
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">{phase.summary}</p>
                </div>

                <div className="border-t border-border pt-5 lg:col-span-7 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
                  <h3 className="text-xs font-semibold tracking-[0.12em] text-ink uppercase">
                    What happens at this stage
                  </h3>
                  <ul className="mt-4 space-y-3">
                    {phase.deliverables.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-ink-muted">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-brand-700"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <Card className="mt-12 flex flex-col items-start justify-between gap-6 bg-white p-8 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-xl font-semibold text-ink">
              Ready to launch your first sourcing inquiry?
            </h2>
            <p className="mt-1.5 text-sm text-ink-muted">
              Submit an RFQ with no upfront fee, or explore verified manufacturers first.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/rfq" variant="primary">
              Submit an RFQ
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
            <ButtonLink href="/factories" variant="outline">
              Browse Factories
            </ButtonLink>
          </div>
        </Card>
      </Container>
    </Section>
  );
}
