import Link from 'next/link';
import { requireRole } from '@/lib/supabase/auth';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { Card } from '@/components/ui/card';
import { Button, ButtonLink } from '@/components/ui/button';
import { StatusBadge } from '@/components/portal/status-badge';
import { requestSampleForQuoteAction } from '@/app/buyer/actions';
import type { PublicFactory, Quote, Rfq } from '@/types/database';
import { formatDate, formatNumber } from '@/lib/utils';

export default async function BuyerQuotesPage() {
  const { user } = await requireRole(['buyer', 'admin'], '/buyer/quotes');
  const supabase = await createSupabaseServerClient();

  const { data: rfqRows } = await supabase
    .from('rfqs')
    .select('id, reference_code, title')
    .eq('buyer_id', user.id);

  const rfqs = (rfqRows ?? []) as Pick<Rfq, 'id' | 'reference_code' | 'title'>[];
  const rfqMap = new Map(rfqs.map((r) => [r.id, r]));
  const rfqIds = rfqs.map((r) => r.id);

  if (rfqIds.length === 0) {
    return (
      <Card className="p-8 text-center">
        <h2 className="font-display text-lg font-semibold text-ink">No quotes received yet</h2>
        <p className="mt-2 text-sm text-ink-muted">
          Once you submit an RFQ and our team reviews factory quotations, vetted quotes will appear
          here.
        </p>
        <div className="mt-5">
          <ButtonLink href="/rfq" variant="primary">
            Submit an RFQ
          </ButtonLink>
        </div>
      </Card>
    );
  }

  const { data: quoteRows } = await supabase
    .from('quotes')
    .select('*')
    .in('rfq_id', rfqIds)
    .in('status', ['forwarded_to_buyer', 'accepted', 'rejected'])
    .order('forwarded_at', { ascending: false, nullsFirst: false });

  const quotes = (quoteRows ?? []) as Quote[];
  const factoryIds = [...new Set(quotes.map((q) => q.factory_id))];

  const { data: factoryRows } =
    factoryIds.length > 0
      ? await supabase
          .from('public_factories')
          .select('id, name, slug, city, verified_at')
          .in('id', factoryIds)
      : { data: [] };

  const factoryMap = new Map(
    (factoryRows ?? []).map((f) => [
      f.id as string,
      f as Pick<PublicFactory, 'id' | 'name' | 'slug' | 'city' | 'verified_at'>,
    ])
  );

  if (quotes.length === 0) {
    return (
      <Card className="p-8 text-center">
        <h2 className="font-display text-lg font-semibold text-ink">
          Quotations are being prepared
        </h2>
        <p className="mx-auto mt-2 max-w-lg text-sm text-ink-muted">
          Our Gazipur &amp; Dhaka desk is reviewing quotes from matched verified factories. We will
          email you as soon as vetted options are forwarded here.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      {quotes.map((quote) => {
        const rfq = rfqMap.get(quote.rfq_id);
        const factory = factoryMap.get(quote.factory_id);
        const priceLabel = `${quote.currency} ${Number(quote.unit_price).toFixed(2)} / unit`;

        return (
          <Card key={quote.id} className="p-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <p className="font-mono text-xs font-semibold text-brand-800">
                  {rfq?.reference_code} · {rfq?.title}
                </p>
                <h2 className="mt-1.5 font-display text-lg font-semibold text-ink">
                  {factory ? (
                    <Link href={`/factories/${factory.slug}`} className="hover:text-brand-800">
                      {factory.name}
                    </Link>
                  ) : (
                    'Verified Bangladesh Manufacturer'
                  )}
                </h2>
                {factory && (
                  <p className="text-xs text-ink-subtle">
                    {factory.city}, Bangladesh · Physically Verified
                  </p>
                )}
              </div>
              <StatusBadge status={quote.status} />
            </div>

            <dl className="mt-5 grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
              <div>
                <dt className="text-xs text-ink-subtle">Quoted FOB Price</dt>
                <dd className="mt-0.5 font-display text-lg font-semibold text-brand-900">
                  {priceLabel}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-subtle">MOQ</dt>
                <dd className="mt-0.5 font-semibold text-ink">{formatNumber(quote.moq)} units</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-subtle">Lead Time</dt>
                <dd className="mt-0.5 font-semibold text-ink">{quote.lead_time_days} days</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-subtle">Valid Until</dt>
                <dd className="mt-0.5 font-semibold text-ink">
                  {quote.valid_until ? formatDate(quote.valid_until) : 'Standard 30 days'}
                </dd>
              </div>
            </dl>

            {quote.notes && (
              <p className="mt-4 rounded-xl border border-border bg-canvas p-4 text-xs leading-relaxed text-ink-muted">
                {quote.notes}
              </p>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <form action={requestSampleForQuoteAction}>
                <input type="hidden" name="rfqId" value={quote.rfq_id} />
                <input
                  type="hidden"
                  name="factoryName"
                  value={factory?.name ?? 'Verified Manufacturer'}
                />
                <input type="hidden" name="unitPrice" value={priceLabel} />
                <Button type="submit" variant="primary" size="sm">
                  Request Sample / Proceed with Quote
                </Button>
              </form>
              {factory && (
                <ButtonLink href={`/factories/${factory.slug}`} variant="outline" size="sm">
                  View Factory Profile
                </ButtonLink>
              )}
            </div>
          </Card>
        );
      })}
    </div>
  );
}
