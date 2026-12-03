import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Container, Section } from '@/components/ui/container';
import { Card } from '@/components/ui/card';
import { ButtonLink } from '@/components/ui/button';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';
import { FactoryCard } from '@/components/factories/factory-card';
import { FactoryFilters } from '@/components/factories/factory-filters';
import {
  getActiveIndustries,
  searchPublicFactories,
  type MoqRangeKey,
} from '@/lib/data/public';

export const metadata: Metadata = {
  title: 'Verified Bangladesh Factory Directory',
  description:
    'Search physically verified factories in Gazipur, Dhaka, Savar, and Narayanganj by industry, MOQ range, and international compliance certifications.',
  alternates: { canonical: '/factories' },
};

function buildPageHref(
  params: Record<string, string | undefined>,
  targetPage: number
): string {
  const sp = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) sp.set(key, value);
  }
  sp.set('page', String(targetPage));
  return `/factories?${sp.toString()}`;
}

export default async function FactoriesDirectoryPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    industry?: string;
    city?: string;
    moq?: string;
    certification?: string;
    verified?: string;
    page?: string;
  }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number.parseInt(sp.page ?? '1', 10) || 1);
  const moq = (sp.moq as MoqRangeKey | undefined) || 'all';
  const verifiedOnly = sp.verified !== '0';

  const [industries, result] = await Promise.all([
    getActiveIndustries(),
    searchPublicFactories({
      q: sp.q,
      industry: sp.industry,
      city: sp.city,
      moq,
      certification: sp.certification,
      verifiedOnly,
      page,
      pageSize: 9,
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(result.total / result.pageSize));

  return (
    <Section surface="canvas" spacing="compact">
      <Container>
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Verified Factories' }]} />

        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.14em] text-brand-700 uppercase">
              Verified Supplier Directory
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Verified manufacturers in Bangladesh
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
              Filter physically visited factories by industry, hub, minimum order quantity, and
              compliance certifications. Direct contact details are handled securely via RFQ.
            </p>
          </div>
          <ButtonLink href="/rfq" variant="primary" size="md" className="self-start">
            Submit an RFQ
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </ButtonLink>
        </div>

        <div className="mt-8">
          <FactoryFilters
            industries={industries}
            filters={{
              q: sp.q,
              industry: sp.industry,
              city: sp.city,
              moq,
              certification: sp.certification,
              verifiedOnly,
            }}
          />
        </div>

        <div className="mt-6 flex items-center justify-between text-sm text-ink-muted">
          <p>
            Showing <strong className="font-semibold text-ink">{result.factories.length}</strong> of{' '}
            <strong className="font-semibold text-ink">{result.total}</strong> verified{' '}
            {result.total === 1 ? 'factory' : 'factories'}
          </p>
          {result.isFallbackData && (
            <span className="text-xs text-accent-700">
              Previewing DEMO listings until Supabase is connected
            </span>
          )}
        </div>

        {result.factories.length > 0 ? (
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {result.factories.map((factory) => (
              <FactoryCard key={factory.id} factory={factory} />
            ))}
          </div>
        ) : (
          <Card className="mt-6 p-10 text-center">
            <h2 className="font-display text-xl font-semibold text-ink">
              No factories match those exact filters
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-ink-muted">
              Try broadening your MOQ or certification filter, or submit an RFQ directly so our
              Gazipur/Dhaka sourcing team can match your specifications offline.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <ButtonLink href="/factories" variant="outline">
                Clear all filters
              </ButtonLink>
              <ButtonLink href="/rfq" variant="primary">
                Submit Custom RFQ
              </ButtonLink>
            </div>
          </Card>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <nav
            aria-label="Factory directory pagination"
            className="mt-10 flex items-center justify-center gap-2"
          >
            {page > 1 && (
              <Link
                href={buildPageHref(sp, page - 1)}
                className="inline-flex h-10 items-center gap-1 rounded-lg border border-border-strong bg-white px-3.5 text-sm font-medium text-ink hover:bg-subtle"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                Previous
              </Link>
            )}
            <span className="px-3 text-sm text-ink-muted">
              Page {page} of {totalPages}
            </span>
            {page < totalPages && (
              <Link
                href={buildPageHref(sp, page + 1)}
                className="inline-flex h-10 items-center gap-1 rounded-lg border border-border-strong bg-white px-3.5 text-sm font-medium text-ink hover:bg-subtle"
              >
                Next
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
          </nav>
        )}
      </Container>
    </Section>
  );
}
