import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { Container, Section } from '@/components/ui/container';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ButtonLink } from '@/components/ui/button';
import { IndustryIcon } from '@/components/ui/industry-icon';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';
import { FactoryCard } from '@/components/factories/factory-card';
import { ProductCard } from '@/components/products/product-card';
import {
  getIndustryBySlug,
  getPublicProducts,
  searchPublicFactories,
} from '@/lib/data/public';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const industry = await getIndustryBySlug(slug);
  if (!industry) return { title: 'Industry Not Found' };

  return {
    title: `${industry.name} Manufacturers & Sourcing in Bangladesh`,
    description: industry.short_description,
    alternates: { canonical: `/industries/${industry.slug}` },
  };
}

export default async function IndustryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const industry = await getIndustryBySlug(slug);
  if (!industry) notFound();

  const [{ factories }, { products }] = await Promise.all([
    searchPublicFactories({ industry: industry.slug, pageSize: 6 }),
    getPublicProducts({ industry: industry.slug, pageSize: 6 }),
  ]);

  return (
    <>
      <Section surface="white" spacing="compact" className="border-b border-border/70">
        <Container>
          <Breadcrumbs
            items={[
              { label: 'Home', href: '/' },
              { label: 'Industries', href: '/industries' },
              { label: industry.name },
            ]}
          />

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <div className="mb-4 inline-flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-brand-200 bg-brand-50 text-brand-800">
                  <IndustryIcon name={industry.icon_name} className="h-5 w-5" />
                </span>
                <Badge variant="verified">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Verified Bangladesh Sourcing Sector
                </Badge>
              </div>
              <h1 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                {industry.name} Manufacturing in Bangladesh
              </h1>
              <p className="mt-4 text-base leading-relaxed text-ink-muted sm:text-lg">
                {industry.short_description}
              </p>
            </div>

            <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
              <ButtonLink
                href={`/rfq?industry=${encodeURIComponent(industry.slug)}`}
                variant="primary"
                size="lg"
              >
                Submit {industry.name} RFQ
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
            </div>
          </div>

          {industry.seo_content && (
            <Card className="mt-8 bg-canvas p-6 sm:p-7">
              <h2 className="font-display text-base font-semibold text-ink">
                Sourcing Overview &amp; Export Capabilities
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-ink-muted sm:text-[15px]">
                {industry.seo_content}
              </p>
            </Card>
          )}
        </Container>
      </Section>

      {/* Verified Factories in this Industry */}
      <Section surface="canvas" spacing="compact">
        <Container>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-2xl font-semibold text-ink">
                Verified {industry.name} Factories
              </h2>
              <p className="mt-1.5 text-sm text-ink-muted">
                Physically inspected export factories ready to quote via our sourcing platform.
              </p>
            </div>
            <ButtonLink
              href={`/factories?industry=${encodeURIComponent(industry.slug)}`}
              variant="outline"
              size="sm"
            >
              Filter in directory
            </ButtonLink>
          </div>

          {factories.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {factories.map((factory) => (
                <FactoryCard key={factory.id} factory={factory} />
              ))}
            </div>
          ) : (
            <Card className="mt-8 p-8 text-center">
              <p className="font-display text-lg font-semibold text-ink">
                On-demand supplier matching available for {industry.name}
              </p>
              <p className="mx-auto mt-2 max-w-xl text-sm text-ink-muted">
                Not all of our vetted partner factories are listed publicly. Submit your RFQ and our
                Gazipur/Dhaka team will shortlist verified {industry.name.toLowerCase()} facilities
                directly for your specifications.
              </p>
              <div className="mt-6">
                <ButtonLink
                  href={`/rfq?industry=${encodeURIComponent(industry.slug)}`}
                  variant="primary"
                >
                  Request Custom Shortlist
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </ButtonLink>
              </div>
            </Card>
          )}

          {products.length > 0 && (
            <div className="mt-16">
              <h2 className="font-display text-2xl font-semibold text-ink">
                Sample Products in {industry.name}
              </h2>
              <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          )}
        </Container>
      </Section>
    </>
  );
}
