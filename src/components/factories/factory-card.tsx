import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Clock, Layers, MapPin } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { VerifiedBadge } from './verified-badge';
import type { PublicFactoryWithRelations } from '@/lib/data/fallback';
import { formatNumber } from '@/lib/utils';

export function FactoryCard({ factory }: { factory: PublicFactoryWithRelations }) {
  const visibleCerts = factory.certifications.slice(0, 4);
  const extraCerts = factory.certifications.length - visibleCerts.length;

  return (
    <Card interactive className="flex h-full flex-col overflow-hidden">
      <Link
        href={`/factories/${factory.slug}`}
        className="group relative block aspect-[16/10] w-full overflow-hidden border-b border-border bg-subtle"
      >
        {factory.coverImage ? (
          <Image
            src={factory.coverImage}
            alt={`${factory.name} manufacturing facility in ${factory.city}, Bangladesh`}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-brand-50 text-xs font-medium text-brand-800">
            Verified Bangladesh Facility · {factory.city}
          </div>
        )}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <VerifiedBadge verifiedAt={factory.verified_at} compact />
          {factory.is_demo && <Badge variant="accent">DEMO</Badge>}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center gap-1.5 text-xs font-medium text-ink-subtle">
          <MapPin className="h-3.5 w-3.5 text-brand-700" aria-hidden="true" />
          <span>{factory.city}, Bangladesh</span>
          {factory.year_established && (
            <>
              <span aria-hidden="true">·</span>
              <span>Est. {factory.year_established}</span>
            </>
          )}
        </div>

        <h3 className="mt-2 font-display text-lg font-semibold leading-snug text-ink">
          <Link
            href={`/factories/${factory.slug}`}
            className="transition-colors hover:text-brand-800"
          >
            {factory.name}
          </Link>
        </h3>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-muted">
          {factory.description}
        </p>

        {/* Key Specs */}
        <dl className="mt-5 grid grid-cols-2 gap-3 border-y border-border/80 py-3.5 text-xs">
          <div>
            <dt className="flex items-center gap-1 text-ink-subtle">
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              MOQ
            </dt>
            <dd className="mt-0.5 font-semibold text-ink">
              {factory.moq ? `${formatNumber(factory.moq)} units` : 'On request'}
            </dd>
          </div>
          <div>
            <dt className="flex items-center gap-1 text-ink-subtle">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              Lead Time
            </dt>
            <dd className="mt-0.5 font-semibold text-ink">
              {factory.lead_time_days ? `${factory.lead_time_days} days` : 'On request'}
            </dd>
          </div>
        </dl>

        {/* Certifications */}
        {visibleCerts.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {visibleCerts.map((cert) => (
              <Badge key={cert} variant="outline">
                {cert}
              </Badge>
            ))}
            {extraCerts > 0 && <Badge variant="neutral">+{extraCerts}</Badge>}
          </div>
        )}

        <div className="mt-auto flex items-center justify-between pt-5">
          <span className="truncate text-xs text-ink-subtle">
            {factory.industries[0]?.name ?? 'Export Manufacturer'}
          </span>
          <Link
            href={`/factories/${factory.slug}`}
            className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-brand-800 transition-colors hover:text-brand-950"
          >
            View profile
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </Card>
  );
}
