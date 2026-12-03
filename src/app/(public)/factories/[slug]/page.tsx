import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Layers,
  Lock,
  MapPin,
  Users,
} from 'lucide-react';
import { Container, Section } from '@/components/ui/container';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button, ButtonLink } from '@/components/ui/button';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';
import { VerifiedBadge } from '@/components/factories/verified-badge';
import { getPublicFactoryBySlug } from '@/lib/data/public';
import { getCurrentUserProfile } from '@/lib/supabase/auth';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { toggleSavedFactoryAction } from '@/app/buyer/actions';
import { formatDate, formatNumber } from '@/lib/utils';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const result = await getPublicFactoryBySlug(slug);
  if (!result) return { title: 'Factory Not Found' };

  return {
    title: `${result.factory.name} — Verified Manufacturer in ${result.factory.city}`,
    description: result.factory.description.slice(0, 155),
    alternates: { canonical: `/factories/${result.factory.slug}` },
  };
}

export default async function FactoryProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const result = await getPublicFactoryBySlug(slug);
  if (!result) notFound();

  const { factory, photos, products } = result;
  const v = factory.verification_summary;

  let canSave = false;
  let isSaved = false;
  if (isSupabaseConfigured()) {
    const { user, profile } = await getCurrentUserProfile();
    if (user && (profile?.role === 'buyer' || profile?.role === 'admin')) {
      canSave = true;
      const supabase = await createSupabaseServerClient();
      const { data: saved } = await supabase
        .from('saved_factories')
        .select('factory_id')
        .eq('buyer_id', user.id)
        .eq('factory_id', factory.id)
        .maybeSingle();
      isSaved = Boolean(saved);
    }
  }

  return (
    <Section surface="canvas" spacing="compact">
      <Container>
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Verified Factories', href: '/factories' },
            { label: factory.name },
          ]}
        />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Main Column */}
          <div className="space-y-6 lg:col-span-8">
            <Card className="overflow-hidden">
              {photos.length > 0 ? (
                <div className="grid grid-cols-1 gap-1 border-b border-border bg-subtle sm:grid-cols-2">
                  {photos.slice(0, 4).map((photo, idx) => (
                    <div
                      key={photo.id}
                      className={
                        photos.length === 1 || idx === 0
                          ? 'relative aspect-[16/9] sm:col-span-2'
                          : 'relative aspect-[4/3]'
                      }
                    >
                      <Image
                        src={photo.storage_path}
                        alt={photo.caption || `${factory.name} facility photo`}
                        fill
                        priority={idx === 0}
                        sizes="(max-width: 1024px) 100vw, 66vw"
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex aspect-[16/7] items-center justify-center border-b border-border bg-brand-50 text-sm font-medium text-brand-800">
                  Verified Manufacturing Facility · {factory.city}, Bangladesh
                </div>
              )}

              <div className="p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-2">
                  <VerifiedBadge verifiedAt={factory.verified_at} />
                  {factory.is_demo && <Badge variant="accent">DEMO LISTING</Badge>}
                  {factory.industries.map((ind) => (
                    <Link key={ind.id} href={`/industries/${ind.slug}`}>
                      <Badge variant="outline" className="hover:border-brand-400">
                        {ind.name}
                      </Badge>
                    </Link>
                  ))}
                </div>

                <h1 className="mt-4 font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                  {factory.name}
                </h1>

                <p className="mt-2 flex items-center gap-1.5 text-sm text-ink-muted">
                  <MapPin className="h-4 w-4 text-brand-700" aria-hidden="true" />
                  <span>{factory.city}, Bangladesh</span>
                  {factory.verified_at && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>Verified on {formatDate(factory.verified_at)}</span>
                    </>
                  )}
                </p>

                <p className="mt-5 text-sm leading-relaxed text-ink-muted sm:text-[15px]">
                  {factory.description}
                </p>

                {/* Core Production Metrics */}
                <dl className="mt-8 grid grid-cols-2 gap-4 border-t border-border pt-6 sm:grid-cols-3">
                  <div className="rounded-xl border border-border/80 bg-canvas p-4">
                    <dt className="flex items-center gap-1.5 text-xs text-ink-subtle">
                      <Layers className="h-3.5 w-3.5 text-brand-700" aria-hidden="true" />
                      Minimum Order (MOQ)
                    </dt>
                    <dd className="mt-1 font-display text-base font-semibold text-ink">
                      {factory.moq ? `${formatNumber(factory.moq)} units` : 'On request'}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-border/80 bg-canvas p-4">
                    <dt className="flex items-center gap-1.5 text-xs text-ink-subtle">
                      <Clock className="h-3.5 w-3.5 text-brand-700" aria-hidden="true" />
                      Avg. Lead Time
                    </dt>
                    <dd className="mt-1 font-display text-base font-semibold text-ink">
                      {factory.lead_time_days ? `${factory.lead_time_days} days` : 'On request'}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-border/80 bg-canvas p-4">
                    <dt className="flex items-center gap-1.5 text-xs text-ink-subtle">
                      <Building2 className="h-3.5 w-3.5 text-brand-700" aria-hidden="true" />
                      Monthly Capacity
                    </dt>
                    <dd className="mt-1 font-display text-base font-semibold text-ink">
                      {factory.capacity || 'Available on RFQ'}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-border/80 bg-canvas p-4">
                    <dt className="flex items-center gap-1.5 text-xs text-ink-subtle">
                      <Users className="h-3.5 w-3.5 text-brand-700" aria-hidden="true" />
                      Workforce
                    </dt>
                    <dd className="mt-1 font-display text-base font-semibold text-ink">
                      {factory.employees ? `${formatNumber(factory.employees)} staff` : 'Verified'}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-border/80 bg-canvas p-4">
                    <dt className="flex items-center gap-1.5 text-xs text-ink-subtle">
                      <Calendar className="h-3.5 w-3.5 text-brand-700" aria-hidden="true" />
                      Established
                    </dt>
                    <dd className="mt-1 font-display text-base font-semibold text-ink">
                      {factory.year_established ?? 'Verified'}
                    </dd>
                  </div>
                </dl>

                {/* Certifications */}
                {factory.certifications.length > 0 && (
                  <div className="mt-7 border-t border-border pt-6">
                    <h2 className="text-xs font-semibold tracking-[0.12em] text-ink uppercase">
                      Verified Certifications &amp; Compliance
                    </h2>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {factory.certifications.map((cert) => (
                        <Badge key={cert} variant="verified">
                          {cert}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </Card>

            {/* On-Site Verification Record */}
            <Card className="p-6 sm:p-7">
              <h2 className="font-display text-lg font-semibold text-ink">
                On-Site Verification Record
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                Completed by our local verification team in Bangladesh prior to listing approval.
              </p>
              <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[
                  { label: 'Active Trade Licence sighted', ok: v.trade_licence_checked },
                  {
                    label: v.visit_date
                      ? `Physical site visit completed (${formatDate(v.visit_date)})`
                      : 'Physical site visit completed',
                    ok: v.physical_visit_completed,
                  },
                  { label: 'Facility & production photos recorded', ok: v.photos_taken },
                  { label: 'Compliance certificates reviewed', ok: v.certificates_verified },
                ].map((item) => (
                  <li
                    key={item.label}
                    className="flex items-center gap-2.5 rounded-xl border border-border bg-canvas px-4 py-3 text-sm text-ink"
                  >
                    <CheckCircle2
                      className={
                        item.ok
                          ? 'h-4 w-4 shrink-0 text-brand-700'
                          : 'h-4 w-4 shrink-0 text-border-strong'
                      }
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </li>
                ))}
              </ul>
            </Card>

            {/* Product Gallery */}
            {products.length > 0 && (
              <div>
                <h2 className="font-display text-xl font-semibold text-ink">
                  Products &amp; Export Samples
                </h2>
                <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {products.map((product) => (
                    <Card key={product.id} interactive className="flex flex-col p-5">
                      <h3 className="font-display text-base font-semibold text-ink">
                        <Link
                          href={`/products/${product.slug}`}
                          className="hover:text-brand-800"
                        >
                          {product.title}
                        </Link>
                      </h3>
                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink-muted">
                        {product.description}
                      </p>
                      <div className="mt-4 flex items-center justify-between border-t border-border/80 pt-3 text-xs">
                        <span className="font-medium text-ink">
                          MOQ: {product.moq ? formatNumber(product.moq) : 'Flexible'}
                        </span>
                        <span className="text-ink-subtle">{product.price_range || 'On RFQ'}</span>
                      </div>
                      <div className="mt-4">
                        <ButtonLink
                          href={`/rfq?factory=${encodeURIComponent(factory.slug)}&product=${encodeURIComponent(product.slug)}`}
                          variant="outline"
                          size="sm"
                          className="w-full"
                        >
                          Request quote for sample
                        </ButtonLink>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sticky Sidebar CTA (No phone/email exposed!) */}
          <aside className="lg:sticky lg:top-24 lg:col-span-4">
            <Card className="p-6 sm:p-7">
              <VerifiedBadge verifiedAt={factory.verified_at} />
              <h2 className="mt-4 font-display text-xl font-semibold text-ink">
                Request a quote from this factory
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                Submit your product brief through our platform. Our sourcing desk will verify line
                availability and deliver a structured FOB quotation.
              </p>

              <div className="mt-6 space-y-3">
                <ButtonLink
                  href={`/rfq?factory=${encodeURIComponent(factory.slug)}`}
                  variant="primary"
                  size="lg"
                  className="w-full"
                >
                  Request Quote
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </ButtonLink>
                {canSave && (
                  <form action={toggleSavedFactoryAction}>
                    <input type="hidden" name="factoryId" value={factory.id} />
                    <input type="hidden" name="factorySlug" value={factory.slug} />
                    <Button type="submit" variant="secondary" size="md" className="w-full">
                      {isSaved ? (
                        <>
                          <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
                          Saved to Shortlist
                        </>
                      ) : (
                        <>
                          <Bookmark className="h-4 w-4" aria-hidden="true" />
                          Save Factory
                        </>
                      )}
                    </Button>
                  </form>
                )}
                <ButtonLink href="/services" variant="outline" size="md" className="w-full">
                  Book On-Site Audit / QC
                </ButtonLink>
              </div>

              <div className="mt-6 rounded-xl border border-border bg-canvas p-4">
                <div className="flex items-start gap-2.5">
                  <Lock className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
                  <p className="text-xs leading-relaxed text-ink-muted">
                    <strong className="font-semibold text-ink">Protected Contact Policy:</strong>{' '}
                    Direct factory phone numbers and email addresses are hidden from public pages.
                    Buyers connect safely through our verified sourcing workflow.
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
