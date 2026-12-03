import type { Metadata } from 'next';
import { Container, Section } from '@/components/ui/container';
import { Card } from '@/components/ui/card';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';
import { siteConfig } from '@/config/site';

export const metadata: Metadata = {
  title: 'Commission & Non-Circumvention Policy',
  description: `Commission framework and non-circumvention terms for buyers and verified factories introduced by ${siteConfig.name}.`,
  alternates: { canonical: '/legal/non-circumvention' },
};

export default function NonCircumventionPage() {
  return (
    <Section surface="canvas" spacing="compact">
      <Container>
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Legal', href: '/legal/non-circumvention' },
            { label: 'Commission & Non-Circumvention' },
          ]}
        />

        <Card className="mx-auto max-w-4xl p-7 sm:p-10">
          <div className="mb-6 rounded-xl border border-accent-200 bg-accent-50 px-4 py-3 text-xs leading-relaxed text-accent-700">
            <strong>Placeholder Legal Text:</strong> Have a corporate/trade lawyer in Bangladesh
            review these non-circumvention, commission remittance (Bangladesh Bank AD Bank), and
            jurisdiction clauses before executing live agreements.
          </div>

          <h1 className="font-display text-3xl font-semibold text-ink">
            Commission &amp; Non-Circumvention Policy
          </h1>
          <p className="mt-2 text-xs text-ink-subtle">Effective Date: [Insert Launch Date]</p>

          <div className="mt-8 space-y-6 text-sm leading-relaxed text-ink-muted">
            <section>
              <h2 className="font-display text-lg font-semibold text-ink">
                1. Purpose &amp; Protected Introductions
              </h2>
              <p className="mt-2">
                {siteConfig.legalName} invests significant on-the-ground effort in Gazipur, Dhaka,
                and across Bangladesh to physically verify manufacturers, qualify buyer inquiries,
                and protect both parties from unvetted brokering. Any Buyer and Factory first
                introduced through our platform or sourcing desk constitutes a{' '}
                <strong>Protected Introduction</strong>.
              </p>
            </section>

            <section>
              <h2 className="font-display text-lg font-semibold text-ink">
                2. Non-Circumvention Commitment (24 Months)
              </h2>
              <p className="mt-2">
                For a period of twenty-four (24) months following a Protected Introduction (or the
                most recent commercial order placed through {siteConfig.legalName}, whichever is
                later), neither the Buyer nor the Factory shall bypass, circumvent, or enter into
                direct or indirect commercial transactions with one another—or via affiliates or
                third-party trading entities—to avoid the agreed agency commission.
              </p>
            </section>

            <section>
              <h2 className="font-display text-lg font-semibold text-ink">
                3. Transparent Commission Structure
              </h2>
              <p className="mt-2">
                Standard sourcing commission ranges between <strong>3% and 7% of FOB order value</strong>,
                confirmed in writing prior to purchase order or Letter of Credit (L/C) issuance.
                Standalone services (physical factory audit, sample consolidation, AQL inspection)
                are invoiced separately at fixed rates agreed upfront.
              </p>
            </section>

            <section>
              <h2 className="font-display text-lg font-semibold text-ink">
                4. Confidentiality &amp; Remedy
              </h2>
              <p className="mt-2">
                Pricing sheets, tech packs, factory inspection photos, and commercial terms shared
                on the platform remain confidential. In the event of proven circumvention, the
                circumventing party shall remain liable for the full commission payable on all
                circumvented orders plus reasonable legal recovery costs.
              </p>
            </section>
          </div>
        </Card>
      </Container>
    </Section>
  );
}
