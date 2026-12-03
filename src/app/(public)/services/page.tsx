import type { Metadata } from 'next';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Container, Section } from '@/components/ui/container';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ButtonLink } from '@/components/ui/button';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';

export const metadata: Metadata = {
  title: 'Services & Pricing — Sourcing, Factory Audits & QC Inspection',
  description:
    'Transparent B2B sourcing services in Bangladesh: end-to-end agency sourcing, physical factory verification visits, sample consolidation, and AQL quality control inspections.',
  alternates: { canonical: '/services' },
};

const servicePackages = [
  {
    tag: 'Most Popular',
    title: 'End-to-End Sourcing & Order Management',
    pricing: '3% – 7% FOB Commission',
    billingNote: 'Free RFQ matching · Commission applies only on confirmed orders',
    description:
      'Complete buying-agency support from factory shortlisting and FOB negotiation through sample sign-off and shipment readiness.',
    included: [
      'Matching with 2–4 physically verified export factories',
      'Structured FOB quotation comparison & MOQ negotiation',
      'Pre-production (PP) sample coordination & review',
      'Written non-circumvention & transparent commission terms',
      'Commercial L/C & export packing document check',
    ],
    ctaHref: '/rfq',
    ctaLabel: 'Submit an RFQ',
  },
  {
    tag: 'Standalone Audit',
    title: 'Physical Factory Verification Visit',
    pricing: '$295 / factory',
    billingNote: 'Gazipur, Dhaka, Savar & Narayanganj (Chattogram travel quoted separately)',
    description:
      'Already found a Bangladesh supplier yourself? Send our local auditor on site before wiring a deposit or opening an L/C.',
    included: [
      'In-person visit to factory address & production lines',
      'Verification of active Trade Licence & export credentials',
      'Sighting of claimed compliance certificates (BSCI, LEED, ISO, GMP)',
      'Timestamped photo & video walk-through of machinery & floor',
      'Written Risk & Capability Report within 48 hours',
    ],
    ctaHref: '/contact?subject=Factory%20Verification%20Visit',
    ctaLabel: 'Book Factory Visit',
  },
  {
    tag: 'Pre-Bulk Check',
    title: 'Sample Sourcing & Consolidation',
    pricing: '$195 + courier cost',
    billingNote: 'Up to 3 factories consolidated into one DHL / FedEx shipment',
    description:
      'Save international shipping fees and avoid poor-quality samples by having our Dhaka team collect, measure, and consolidate samples first.',
    included: [
      'Local collection from Gazipur, Savar & Narayanganj sample rooms',
      'Measurement, fabric GSM & workmanship check before dispatch',
      'High-resolution review photos sent prior to courier booking',
      'Consolidated international DHL/FedEx dispatch at actual cost',
    ],
    ctaHref: '/contact?subject=Sample%20Consolidation',
    ctaLabel: 'Request Sample Service',
  },
  {
    tag: 'Quality Control',
    title: 'In-Line & Pre-Shipment AQL Inspection',
    pricing: '$320 / inspection day',
    billingNote: 'ANSI/ASQ Z1.4 (AQL 2.5 Major / 4.0 Minor) standard',
    description:
      'Protect your order before balance payment or container loading with independent factory-floor quality control.',
    included: [
      'Random carton pull according to AQL sampling standard',
      'Measurement spec check, stitching, labeling & barcode audit',
      'Packaging drop-test, carton moisture & assortment verification',
      'Pass / Hold / Fail photographic QC report delivered same evening',
    ],
    ctaHref: '/contact?subject=Pre-Shipment%20QC%20Inspection',
    ctaLabel: 'Schedule QC Inspection',
  },
];

export default function ServicesPage() {
  return (
    <Section surface="canvas" spacing="compact">
      <Container>
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Services & Pricing' }]} />

        <div className="max-w-3xl">
          <p className="text-xs font-semibold tracking-[0.14em] text-brand-700 uppercase">
            Transparent Engagement Models
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Sourcing, factory verification &amp; quality control in Bangladesh
          </h1>
          <p className="mt-4 text-base leading-relaxed text-ink-muted">
            Work with us as your full-service sourcing partner on a clear FOB commission, or book
            standalone on-ground verification and QC inspections in Gazipur and Dhaka.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {servicePackages.map((pkg) => (
            <Card key={pkg.title} className="flex flex-col p-7 sm:p-8">
              <div className="flex items-center justify-between gap-3">
                <Badge variant="verified">{pkg.tag}</Badge>
              </div>
              <h2 className="mt-4 font-display text-xl font-semibold text-ink">{pkg.title}</h2>
              <p className="mt-2 font-display text-2xl font-semibold text-brand-900">
                {pkg.pricing}
              </p>
              <p className="mt-1 text-xs text-ink-subtle">{pkg.billingNote}</p>
              <p className="mt-4 text-sm leading-relaxed text-ink-muted">{pkg.description}</p>

              <ul className="mt-6 space-y-2.5 border-t border-border pt-5">
                {pkg.included.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-ink-muted">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-brand-700"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-auto pt-7">
                <ButtonLink href={pkg.ctaHref} variant="primary" size="md" className="w-full">
                  {pkg.ctaLabel}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </ButtonLink>
              </div>
            </Card>
          ))}
        </div>

        <Card className="mt-10 bg-white p-6 sm:p-7">
          <p className="text-xs leading-relaxed text-ink-muted">
            <strong className="font-semibold text-ink">Payment Note:</strong> We do not hold or
            process bulk production payments on the website. Buyers settle manufacturing invoices
            directly with verified factories via Letter of Credit (L/C) or Telegraphic Transfer
            (T/T) under agreed commercial contracts. Indicative fixed service rates above may vary
            for multi-day or outside-Dhaka travel and are confirmed in writing before booking.
          </p>
        </Card>
      </Container>
    </Section>
  );
}
