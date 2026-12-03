import type { Metadata } from 'next';
import { Container, Section } from '@/components/ui/container';
import { Card } from '@/components/ui/card';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';
import { siteConfig } from '@/config/site';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: `How ${siteConfig.name} collects, protects, and uses B2B buyer and factory information.`,
  alternates: { canonical: '/legal/privacy' },
};

export default function PrivacyPage() {
  return (
    <Section surface="canvas" spacing="compact">
      <Container>
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Legal', href: '/legal/privacy' },
            { label: 'Privacy Policy' },
          ]}
        />

        <Card className="mx-auto max-w-4xl p-7 sm:p-10">
          <div className="mb-6 rounded-xl border border-accent-200 bg-accent-50 px-4 py-3 text-xs leading-relaxed text-accent-700">
            <strong>Placeholder Legal Text:</strong> Review this privacy policy with legal counsel
            (including GDPR/UK GDPR compliance for EU/UK buyers) prior to commercial launch.
          </div>

          <h1 className="font-display text-3xl font-semibold text-ink">Privacy Policy</h1>
          <p className="mt-2 text-xs text-ink-subtle">Last Updated: [Insert Launch Date]</p>

          <div className="mt-8 space-y-6 text-sm leading-relaxed text-ink-muted">
            <section>
              <h2 className="font-display text-lg font-semibold text-ink">
                1. Information We Collect
              </h2>
              <p className="mt-2">
                We collect business contact details (name, work email, phone/WhatsApp, company,
                country), RFQ product specifications, uploaded reference documents, and factory
                verification records strictly necessary to facilitate B2B sourcing introductions.
              </p>
            </section>

            <section>
              <h2 className="font-display text-lg font-semibold text-ink">
                2. Contact Protection &amp; Confidential Files
              </h2>
              <p className="mt-2">
                Factory direct phone numbers and email addresses are never published on public
                pages. Buyer contact details are withheld from factories during initial RFQ matching
                so only relevant technical specs are shared. Uploaded RFQ files and signed
                agreements are stored in private, access-controlled storage buckets accessed via
                expiring signed URLs.
              </p>
            </section>

            <section>
              <h2 className="font-display text-lg font-semibold text-ink">
                3. Data Retention &amp; Rights
              </h2>
              <p className="mt-2">
                You may request access, correction, or deletion of your personal business data at
                any time by emailing{' '}
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="font-medium text-brand-800 underline"
                >
                  {siteConfig.contact.email}
                </a>
                .
              </p>
            </section>
          </div>
        </Card>
      </Container>
    </Section>
  );
}
