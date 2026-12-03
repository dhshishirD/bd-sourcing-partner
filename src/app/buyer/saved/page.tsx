import Link from 'next/link';
import { BookmarkX, MapPin } from 'lucide-react';
import { requireRole } from '@/lib/supabase/auth';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { Card } from '@/components/ui/card';
import { Button, ButtonLink } from '@/components/ui/button';
import { VerifiedBadge } from '@/components/factories/verified-badge';
import { toggleSavedFactoryAction } from '@/app/buyer/actions';
import type { PublicFactory } from '@/types/database';
import { formatNumber } from '@/lib/utils';

export default async function BuyerSavedFactoriesPage() {
  const { user } = await requireRole(['buyer', 'admin'], '/buyer/saved');
  const supabase = await createSupabaseServerClient();

  const { data: savedRows } = await supabase
    .from('saved_factories')
    .select('factory_id')
    .eq('buyer_id', user.id)
    .order('created_at', { ascending: false });

  const ids = (savedRows ?? []).map((r) => r.factory_id as string);
  const { data: factoryRows } =
    ids.length > 0
      ? await supabase.from('public_factories').select('*').in('id', ids)
      : { data: [] };

  const factories = (factoryRows ?? []) as PublicFactory[];

  if (factories.length === 0) {
    return (
      <Card className="p-10 text-center">
        <h2 className="font-display text-xl font-semibold text-ink">No saved factories yet</h2>
        <p className="mx-auto mt-2 max-w-lg text-sm text-ink-muted">
          Bookmark verified manufacturers while browsing the directory to compare capabilities and
          request quotes later.
        </p>
        <div className="mt-6">
          <ButtonLink href="/factories" variant="primary">
            Explore Verified Factories
          </ButtonLink>
        </div>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
      {factories.map((factory) => (
        <Card key={factory.id} className="flex flex-col p-6">
          <VerifiedBadge verifiedAt={factory.verified_at} compact />
          <h2 className="mt-3 font-display text-lg font-semibold text-ink">
            <Link href={`/factories/${factory.slug}`} className="hover:text-brand-800">
              {factory.name}
            </Link>
          </h2>
          <p className="mt-1 flex items-center gap-1 text-xs text-ink-subtle">
            <MapPin className="h-3.5 w-3.5 text-brand-700" aria-hidden="true" />
            {factory.city}, Bangladesh
          </p>
          <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-ink-muted">
            {factory.description}
          </p>
          <p className="mt-4 text-xs text-ink-subtle">
            MOQ: {factory.moq ? formatNumber(factory.moq) : 'Flexible'} · Lead time:{' '}
            {factory.lead_time_days ? `${factory.lead_time_days} days` : 'On request'}
          </p>

          <div className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-4">
            <ButtonLink
              href={`/rfq?factory=${encodeURIComponent(factory.slug)}`}
              variant="primary"
              size="sm"
            >
              Request Quote
            </ButtonLink>
            <form action={toggleSavedFactoryAction}>
              <input type="hidden" name="factoryId" value={factory.id} />
              <input type="hidden" name="factorySlug" value={factory.slug} />
              <Button type="submit" variant="ghost" size="sm" className="text-ink-subtle">
                <BookmarkX className="h-4 w-4" aria-hidden="true" />
                Remove
              </Button>
            </form>
          </div>
        </Card>
      ))}
    </div>
  );
}
