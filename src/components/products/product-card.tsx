import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, MapPin } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ButtonLink } from '@/components/ui/button';
import type { PublicProductWithFactory } from '@/lib/data/fallback';
import { formatNumber } from '@/lib/utils';

export function ProductCard({ product }: { product: PublicProductWithFactory }) {
  const imageUrl = product.images[0] ?? null;

  return (
    <Card interactive className="flex h-full flex-col overflow-hidden">
      <Link
        href={`/products/${product.slug}`}
        className="group relative block aspect-[4/3] w-full overflow-hidden border-b border-border bg-subtle"
      >
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={product.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-canvas px-4 text-center text-xs font-medium text-ink-subtle">
            Export Sample · {product.industry?.name ?? 'Bangladesh'}
          </div>
        )}
        {product.industry && (
          <div className="absolute top-3 left-3">
            <Badge variant="outline" className="bg-white/95 backdrop-blur-xs">
              {product.industry.name}
            </Badge>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-display text-base font-semibold leading-snug text-ink">
          <Link
            href={`/products/${product.slug}`}
            className="transition-colors hover:text-brand-800"
          >
            {product.title}
          </Link>
        </h3>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-muted">
          {product.description}
        </p>

        <dl className="mt-4 grid grid-cols-2 gap-3 border-y border-border/80 py-3 text-xs">
          <div>
            <dt className="text-ink-subtle">MOQ</dt>
            <dd className="mt-0.5 font-semibold text-ink">
              {product.moq ? `${formatNumber(product.moq)} units` : 'Flexible'}
            </dd>
          </div>
          <div>
            <dt className="text-ink-subtle">Indicative FOB</dt>
            <dd className="mt-0.5 font-semibold text-ink">
              {product.price_range || 'Quote on RFQ'}
            </dd>
          </div>
        </dl>

        {product.factory && (
          <p className="mt-3.5 flex items-center gap-1.5 text-xs text-ink-subtle">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-700" aria-hidden="true" />
            <Link
              href={`/factories/${product.factory.slug}`}
              className="truncate hover:text-brand-800"
            >
              {product.factory.name} · {product.factory.city}
            </Link>
          </p>
        )}

        <div className="mt-auto flex items-center gap-2 pt-5">
          <ButtonLink
            href={`/rfq?product=${encodeURIComponent(product.slug)}`}
            variant="primary"
            size="sm"
            className="flex-1"
          >
            Request quote
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </ButtonLink>
          <ButtonLink href={`/products/${product.slug}`} variant="outline" size="sm">
            Details
          </ButtonLink>
        </div>
      </div>
    </Card>
  );
}
