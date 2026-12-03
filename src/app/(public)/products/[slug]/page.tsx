import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, MapPin, ShieldCheck } from 'lucide-react';
import { Container, Section } from '@/components/ui/container';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ButtonLink } from '@/components/ui/button';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';
import { JsonLd } from '@/components/seo/json-ld';
import { buildProductJsonLd } from '@/lib/seo/json-ld';
import { getPublicProductBySlug } from '@/lib/data/public';
import { formatNumber } from '@/lib/utils';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getPublicProductBySlug(slug);
  if (!product) return { title: 'Product Not Found' };

  return {
    title: product.title,
    description: product.description.slice(0, 155),
    alternates: { canonical: `/products/${product.slug}` },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getPublicProductBySlug(slug);
  if (!product) notFound();

  const mainImage = product.images[0] ?? null;

  return (
    <Section surface="canvas" spacing="compact">
      <JsonLd data={buildProductJsonLd(product)} />
      <Container>
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Products & Samples', href: '/products' },
            { label: product.title },
          ]}
        />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Card className="overflow-hidden">
              <div className="relative aspect-[4/3] w-full bg-subtle">
                {mainImage ? (
                  <Image
                    src={mainImage}
                    alt={product.title}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-ink-subtle">
                    Export Sample Image Available on Request
                  </div>
                )}
              </div>
            </Card>
          </div>

          <div className="lg:col-span-6">
            <Card className="p-7 sm:p-8">
              <div className="flex flex-wrap gap-2">
                {product.industry && (
                  <Link href={`/industries/${product.industry.slug}`}>
                    <Badge variant="outline">{product.industry.name}</Badge>
                  </Link>
                )}
                {product.is_demo && <Badge variant="accent">DEMO SAMPLE</Badge>}
              </div>

              <h1 className="mt-4 font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                {product.title}
              </h1>

              <p className="mt-4 text-sm leading-relaxed text-ink-muted sm:text-[15px]">
                {product.description}
              </p>

              <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-border py-5">
                <div>
                  <dt className="text-xs text-ink-subtle">Minimum Order Quantity</dt>
                  <dd className="mt-1 font-display text-lg font-semibold text-ink">
                    {product.moq ? `${formatNumber(product.moq)} units` : 'Flexible'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-subtle">Indicative FOB Range</dt>
                  <dd className="mt-1 font-display text-lg font-semibold text-ink">
                    {product.price_range || 'Quoted per spec'}
                  </dd>
                </div>
              </dl>

              {product.factory && (
                <div className="mt-6 rounded-xl border border-border bg-canvas p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-brand-800">
                        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        Verified Manufacturer
                      </p>
                      <Link
                        href={`/factories/${product.factory.slug}`}
                        className="mt-1 block font-display text-base font-semibold text-ink hover:text-brand-800"
                      >
                        {product.factory.name}
                      </Link>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-subtle">
                        <MapPin className="h-3 w-3" aria-hidden="true" />
                        {product.factory.city}, Bangladesh
                      </p>
                    </div>
                    <ButtonLink
                      href={`/factories/${product.factory.slug}`}
                      variant="outline"
                      size="sm"
                    >
                      Factory profile
                    </ButtonLink>
                  </div>
                </div>
              )}

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <ButtonLink
                  href={`/rfq?product=${encodeURIComponent(product.slug)}${product.industry ? `&industry=${encodeURIComponent(product.industry.slug)}` : ''}`}
                  variant="primary"
                  size="lg"
                  className="flex-1"
                >
                  Request Quote for This Product
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </ButtonLink>
              </div>
            </Card>
          </div>
        </div>
      </Container>
    </Section>
  );
}
