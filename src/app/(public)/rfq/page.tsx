import type { Metadata } from 'next';
import { CheckCircle2, Lock, ShieldCheck } from 'lucide-react';
import { Container, Section } from '@/components/ui/container';
import { Card } from '@/components/ui/card';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';
import { RfqWizard, type RfqWizardDefaults } from '@/components/rfq/rfq-wizard';
import { getActiveIndustries, getPublicProductBySlug } from '@/lib/data/public';
import { getCurrentUserProfile } from '@/lib/supabase/auth';

export const metadata: Metadata = {
  title: 'Submit an RFQ — Request Quotes from Verified Bangladesh Factories',
  description:
    'Submit your B2B product specifications, quantity, and compliance needs to receive vetted quotes from physically verified factories in Bangladesh.',
  alternates: { canonical: '/rfq' },
};

export default async function RfqPage({
  searchParams,
}: {
  searchParams: Promise<{ industry?: string; factory?: string; product?: string }>;
}) {
  const sp = await searchParams;
  const [industries, { user, profile }, linkedProduct] = await Promise.all([
    getActiveIndustries(),
    getCurrentUserProfile(),
    sp.product ? getPublicProductBySlug(sp.product) : Promise.resolve(null),
  ]);

  const defaults: RfqWizardDefaults = {
    industrySlug: sp.industry || linkedProduct?.industry?.slug || industries[0]?.slug,
    preferredFactorySlug: sp.factory || linkedProduct?.factory?.slug || '',
    title: linkedProduct ? linkedProduct.title.replace(/^\[DEMO\]\s*/i, '') : '',
    description: linkedProduct
      ? `Reference sample: ${linkedProduct.title}\n${linkedProduct.description}\n\nPlease advise updated FOB pricing, sample timeline, and production lead time.`
      : '',
    buyerName: profile?.full_name || '',
    buyerCompany: profile?.company_name || '',
    buyerCountry: profile?.country || '',
    buyerEmail: user?.email || '',
    buyerPhone: profile?.phone || '',
  };

  return (
    <Section surface="canvas" spacing="compact">
      <Container>
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Submit an RFQ' }]} />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-8">
            <div className="mb-7">
              <p className="text-xs font-semibold tracking-[0.14em] text-brand-700 uppercase">
                Request for Quotation
              </p>
              <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                Tell us what you want to manufacture in Bangladesh
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
                No upfront fee to submit an inquiry. We review every brief personally and match you
                only to verified factories suited to your volume and certifications.
              </p>
            </div>

            <RfqWizard industries={industries} defaults={defaults} />
          </div>

          <aside className="space-y-5 lg:sticky lg:top-24 lg:col-span-4">
            <Card className="p-6">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-brand-800 uppercase">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                What happens next
              </div>
              <ul className="mt-4 space-y-3 text-sm text-ink-muted">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
                  <span>Personal review by our Gazipur &amp; Dhaka desk within 1–2 business days</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
                  <span>Matched to 2–4 physically inspected factories matching your MOQ</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
                  <span>Structured FOB quotes forwarded directly to your Buyer Portal</span>
                </li>
              </ul>
            </Card>

            <Card className="p-6">
              <div className="flex items-start gap-2.5">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
                <div>
                  <h2 className="font-display text-sm font-semibold text-ink">
                    Confidential Spec Handling
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                    Tech packs and reference files are uploaded into private storage. Your direct
                    contact email and phone are never exposed to factories during initial quoting.
                  </p>
                </div>
              </div>
            </Card>
          </aside>
        </div>
      </Container>
    </Section>
  );
}
