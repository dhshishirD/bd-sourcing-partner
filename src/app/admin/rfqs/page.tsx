import Link from 'next/link';
import { Download } from 'lucide-react';
import { requireRole } from '@/lib/supabase/auth';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { StatusBadge } from '@/components/portal/status-badge';
import type { Rfq } from '@/types/database';
import { formatDate, formatNumber } from '@/lib/utils';

const STATUS_TABS = [
  'all',
  'new',
  'reviewing',
  'matched',
  'quoted',
  'negotiating',
  'won',
  'lost',
  'closed',
] as const;

export default async function AdminRfqsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await requireRole(['admin'], '/admin/rfqs');
  const sp = await searchParams;
  const admin = createSupabaseAdminClient();

  let query = admin.from('rfqs').select('*').order('created_at', { ascending: false });
  if (sp.status && STATUS_TABS.includes(sp.status as (typeof STATUS_TABS)[number]) && sp.status !== 'all') {
    query = query.eq('status', sp.status);
  }

  const { data } = await query;
  const rfqs = (data ?? []) as Rfq[];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5">
          {STATUS_TABS.map((st) => {
            const active = (sp.status ?? 'all') === st;
            return (
              <Link
                key={st}
                href={st === 'all' ? '/admin/rfqs' : `/admin/rfqs?status=${st}`}
                className={
                  active
                    ? 'rounded-lg bg-brand-900 px-3 py-1.5 text-xs font-medium text-white capitalize'
                    : 'rounded-lg border border-border bg-white px-3 py-1.5 text-xs font-medium text-ink-muted capitalize hover:bg-subtle'
                }
              >
                {st}
              </Link>
            );
          })}
        </div>

        <a
          href="/api/admin/export?type=rfqs"
          className="inline-flex items-center gap-1.5 rounded-lg border border-border-strong bg-white px-3.5 py-2 text-xs font-medium text-ink hover:bg-subtle"
        >
          <Download className="h-3.5 w-3.5 text-brand-700" aria-hidden="true" />
          Export RFQs CSV
        </a>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-canvas text-xs uppercase text-ink-subtle">
              <tr>
                <th className="px-5 py-3.5 font-medium">Reference / Product</th>
                <th className="px-5 py-3.5 font-medium">Buyer</th>
                <th className="px-5 py-3.5 font-medium">Qty / Target</th>
                <th className="px-5 py-3.5 font-medium">Status</th>
                <th className="px-5 py-3.5 font-medium">Submitted</th>
                <th className="px-5 py-3.5 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border bg-white">
              {rfqs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-ink-muted">
                    No RFQs found for this filter.
                  </td>
                </tr>
              ) : (
                rfqs.map((rfq) => (
                  <tr key={rfq.id} className="hover:bg-canvas/60">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-brand-800">
                          {rfq.reference_code}
                        </span>
                        {rfq.is_demo && <Badge variant="accent">DEMO</Badge>}
                      </div>
                      <p className="mt-0.5 font-medium text-ink">{rfq.title}</p>
                    </td>
                    <td className="px-5 py-4 text-xs">
                      <p className="font-medium text-ink">{rfq.buyer_company}</p>
                      <p className="text-ink-subtle">
                        {rfq.buyer_name} · {rfq.buyer_country}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-xs">
                      <p className="font-medium text-ink">{formatNumber(rfq.quantity)} units</p>
                      <p className="text-ink-subtle">
                        {rfq.target_price !== null
                          ? `${rfq.currency} ${rfq.target_price}`
                          : 'No target price'}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={rfq.status} />
                    </td>
                    <td className="px-5 py-4 text-xs text-ink-subtle">
                      {formatDate(rfq.created_at)}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        href={`/admin/rfqs/${rfq.id}`}
                        className="inline-flex rounded-lg border border-border-strong bg-white px-3 py-1.5 text-xs font-medium text-ink hover:bg-subtle"
                      >
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
