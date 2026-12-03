import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Container, Section } from '@/components/ui/container';
import { Card } from '@/components/ui/card';
import { ButtonLink } from '@/components/ui/button';
import { IndustryIcon } from '@/components/ui/industry-icon';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';
import { getActiveIndustries } from '@/lib/data/public';

export const metadata: Metadata = {
  title: 'Bangladesh Manufacturing Industries',
  description:
    'Explore 12 verified export manufacturing industries in Bangladesh — from garments, knitwear, and home textiles to leather goods, jute, ceramics, and nutraceuticals.',
  alternates: { canonical: '/industries' },
};

export default async function IndustriesPage() {
  const industries = await getActiveIndustries();

  return (
    <Section surface="canvas" spacing="compact">
      <Container>
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Industries' }]} />

        <div className="max-w-3xl">
          <p className="text-xs font-semibold tracking-[0.14em] text-brand-700 uppercase">
            Export Manufacturing Sectors
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Industries we verify and source across Bangladesh
          </h1>
          <p className="mt-4 text-base leading-relaxed text-ink-muted">
            Select an industry below to explore manufacturing capabilities, local clusters around
            Gazipur and Dhaka, verified factories, and submit a tailored RFQ.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {industries.map((industry) => (
            <Link key={industry.id} href={`/industries/${industry.slug}`} className="group block">
              <Card interactive className="flex h-full flex-col p-7">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-brand-200 bg-brand-50 text-brand-800 transition-colors group-hover:bg-brand-900 group-hover:text-white">
                  <IndustryIcon name={industry.icon_name} className="h-5 w-5" />
                </div>
                <h2 className="mt-5 font-display text-xl font-semibold text-ink group-hover:text-brand-800">
                  {industry.name}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
                  {industry.short_description}
                </p>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-medium text-brand-800">
                  View verified suppliers
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </Card>
            </Link>
          ))}
        </div>

        <Card className="mt-14 flex flex-col items-start justify-between gap-6 bg-white p-8 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-xl font-semibold text-ink">
              Sourcing a custom or cross-category product?
            </h2>
            <p className="mt-1.5 text-sm text-ink-muted">
              Send us your specifications and our Dhaka/Gazipur desk will identify verified export
              manufacturers for your exact requirements.
            </p>
          </div>
          <ButtonLink href="/rfq" variant="primary" size="md">
            Submit an RFQ
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </ButtonLink>
        </Card>
      </Container>
    </Section>
  );
}
