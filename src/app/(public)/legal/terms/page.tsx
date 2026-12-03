import type { Metadata } from 'next';
import { Container, Section } from '@/components/ui/container';
import { Card } from '@/components/ui/card';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';
import { siteConfig } from '@/config/site';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: `Terms of Service governing buyer, factory, and visitor use of ${siteConfig.name}.`,
  alternates: { canonical: '/legal/terms' },
};

export default function TermsPage() {
  return (
    <Section surface="canvas" spacing="compact">
      <Container>
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Legal', href: '/legal/terms' },
            { label: 'Terms of Service' },
          ]}
        />

        <Card className="mx-auto max-w-4xl p-7 sm:p-10">
          <div className="mb-6 rounded-xl border border-accent-200 bg-accent-50 px-4 py-3 text-xs leading-relaxed text-accent-700">
            <strong>Placeholder Legal Text:</strong> This template is provided for initial setup and
            must be reviewed and finalized by a qualified commercial lawyer in Bangladesh before
            live launch.
          </div>

          <h1 className="font-display text-3xl font-semibold text-ink">Terms of Service</h1>
          <p className="mt-2 text-xs text-ink-subtle">Effective Date: [Insert Launch Date]</p>

          <div className="mt-8 space-y-6 text-sm leading-relaxed text-ink-muted">
            <section>
              <h2 className="font-display text-lg font-semibold text-ink">1. Platform Role</h2>
              <p className="mt-2">
                {siteConfig.legalName} operates a B2B sourcing agency and Request for Quotation
                (RFQ) facilitation platform connecting overseas commercial buyers with verified
                manufacturers in Bangladesh. We act as an independent sourcing intermediary and do
                not manufacture goods directly or hold buyer production funds on the platform.
              </p>
            </section>

            <section>
              <h2 className="font-display text-lg font-semibold text-ink">
                2. Accounts &amp; Verification
              </h2>
              <p className="mt-2">
                Factory accounts remain in pending status until our verification team completes
                document checks and physical site inspection. Verification confirms conditions
                observed on the inspection date and does not constitute an unlimited commercial
                warranty of future factory performance.
              </p>
            </section>

            <section>
              <h2 className="font-display text-lg font-semibold text-ink">
                3. Commercial Contracts &amp; Payments
              </h2>
              <p className="mt-2">
                All purchase orders, Letters of Credit (L/C), Telegraphic Transfers (T/T), shipping
                Incoterms, and product warranties are executed directly between Buyer and Factory
                pursuant to separate commercial agreements. Agency commissions and standalone
                inspection fees are governed by our Commission &amp; Non-Circumvention Policy and
                signed engagement letters.
              </p>
            </section>

            <section>
              <h2 className="font-display text-lg font-semibold text-ink">
                4. Governing Law &amp; Jurisdiction
              </h2>
              <p className="mt-2">
                These Terms are governed by the laws of the People&apos;s Republic of Bangladesh.
                Disputes shall be resolved first through good-faith mediation and thereafter before
                competent courts or arbitration seated in Dhaka, Bangladesh.
              </p>
            </section>
          </div>
        </Card>
      </Container>
    </Section>
  );
}
