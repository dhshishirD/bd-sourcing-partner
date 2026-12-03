import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Search } from 'lucide-react';
import { Container, Section } from '@/components/ui/container';
import { Card } from '@/components/ui/card';
import { Button, ButtonLink } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/form-controls';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';
import { ProductCard } from '@/components/products/product-card';
import { getActiveIndustries, getPublicProducts } from '@/lib/data/public';

export const metadata: Metadata = {
  title: 'Export Product Samples & Capabilities',
  description:
    'Browse verified export product samples manufactured in Bangladesh — organic knitwear, denim, leather goods, eco jute bags, and more. Request a quote directly.',
  alternates: { canonical: '/products' },
};

export default async function ProductsGalleryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; industry?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number.parseInt(sp.page ?? '1', 10) || 1);

  const [industries, { products, total, pageSize }] = await Promise.all([
    getActiveIndustries(),
    getPublicProducts({ q: sp.q, industry: sp.industry, page, pageSize: 12 }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <Section surface="canvas" spacing="compact">
      <Container>
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Products & Samples' }]} />

        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.14em] text-brand-700 uppercase">
              Sample Catalog
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Export product samples from verified factories
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
              Explore benchmark capabilities, MOQs, and indicative FOB ranges. Every sample can be
              customized for private label or OEM production.
            </p>
          </div>
          <ButtonLink href="/rfq" variant="primary" size="md" className="self-start">
            Request Custom Product
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </ButtonLink>
        </div>

        <form
          action="/products"
          method="GET"
          className="mt-8 grid grid-cols-1 gap-3 rounded-2xl border border-border bg-white p-4 sm:grid-cols-12"
        >
          <div className="relative sm:col-span-6">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-subtle"
              aria-hidden="true"
            />
            <Input
              name="q"
              type="search"
              defaultValue={sp.q ?? ''}
              placeholder="Search hoodies, denim, leather bags, jute totes..."
              className="pl-10"
              aria-label="Search product samples"
            />
          </div>
          <div className="sm:col-span-4">
            <Select name="industry" defaultValue={sp.industry ?? ''} aria-label="Filter by industry">
              <option value="">All industries</option>
              {industries.map((ind) => (
                <option key={ind.id} value={ind.slug}>
                  {ind.name}
                </option>
              ))}
            </Select>
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" variant="primary" className="w-full">
              Filter
            </Button>
          </div>
        </form>

        {products.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <Card className="mt-8 p-10 text-center">
            <h2 className="font-display text-xl font-semibold text-ink">No matching samples</h2>
            <p className="mt-2 text-sm text-ink-muted">
              Most overseas orders are custom OEM/private-label. Submit your tech pack or target
              specs in an RFQ and we will source matching factories.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <ButtonLink href="/products" variant="outline">
                Reset filter
              </ButtonLink>
              <ButtonLink href="/rfq" variant="primary">
                Submit an RFQ
              </ButtonLink>
            </div>
          </Card>
        )}

        {totalPages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-3 text-sm">
            {page > 1 && (
              <Link
                href={`/products?page=${page - 1}`}
                className="rounded-lg border border-border-strong bg-white px-4 py-2 font-medium text-ink hover:bg-subtle"
              >
                Previous
              </Link>
            )}
            <span className="text-ink-muted">
              Page {page} of {totalPages}
            </span>
            {page < totalPages && (
              <Link
                href={`/products?page=${page + 1}`}
                className="rounded-lg border border-border-strong bg-white px-4 py-2 font-medium text-ink hover:bg-subtle"
              >
                Next
              </Link>
            )}
          </div>
        )}
      </Container>
    </Section>
  );
}
