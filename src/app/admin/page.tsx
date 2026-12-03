import Link from 'next/link';
import { ArrowRight, Download } from 'lucide-react';
import { requireRole } from '@/lib/supabase/auth';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { Card } from '@/components/ui/card';
import { ButtonLink } from '@/components/ui/button';
import { StatCard } from '@/components/portal/stat-card';
import { StatusBadge } from '@/components/portal/status-badge';
import { formatCurrency, formatDate, formatNumber } from '@/lib/utils';

export default async function AdminOverviewPage() {
  await requireRole(['admin'], '/admin');
  const admin = createSupabaseAdminClient();

  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);

  const [
    { count: newRfqCount },
    { count: pendingFactoryCount },
    { count: openDealCount },
    { data: paidDealsThisMonth },
    { data: recentRfqs },
    { data: pendingFactories },
  ] = await Promise.all([
    admin.from('rfqs').select('*', { count: 'exact', head: true }).eq('status', 'new'),
    admin.from('factories').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
    admin
      .from('deals')
      .select('*', { count: 'exact', head: true })
      .in('status', ['pending', 'signed', 'in_production', 'completed']),
    admin
      .from('deals')
      .select('commission_amount')
      .eq('status', 'paid')
      .gte('paid_at', monthStart.toISOString()),
    admin
      .from('rfqs')
      .select('id, reference_code, title, buyer_company, buyer_country, quantity, status, created_at')
      .order('created_at', { ascending: false })
      .limit(6),
    admin
      .from('factories')
      .select('id, name, city, moq, status, created_at')
      .eq('status', 'pending')
      .order('created_at', { ascending: false })
      .limit(6),
  ]);

  const commissionThisMonth = (paidDealsThisMonth ?? []).reduce(
    (sum, d) => sum + Number(d.commission_amount ?? 0),
    0
  );

  return (
    <div className="space-y-8">
      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="New RFQs"
          value={newRfqCount ?? 0}
          hint="Awaiting review & factory matching"
        />
        <StatCard
          label="Pending Factories"
          value={pendingFactoryCount ?? 0}
          hint="Awaiting audit & approval"
        />
        <StatCard
          label="Open Deals"
          value={openDealCount ?? 0}
          hint="Pending, signed, or in production"
        />
        <StatCard
          label="Commission This Month"
          value={formatCurrency(commissionThisMonth, 'USD')}
          hint="Paid deals in current calendar month"
        />
      </div>

      {/* Quick CSV Exports */}
      <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <h2 className="font-display text-sm font-semibold text-ink">Export Operational Data</h2>
          <p className="text-xs text-ink-muted">
            Download sanitized CSV spreadsheets for accounting, factory follow-ups, or reporting.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href="/api/admin/export?type=rfqs"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border-strong bg-white px-3.5 py-2 text-xs font-medium text-ink hover:bg-subtle"
          >
            <Download className="h-3.5 w-3.5 text-brand-700" aria-hidden="true" />
            Export RFQs CSV
          </a>
          <a
            href="/api/admin/export?type=factories"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border-strong bg-white px-3.5 py-2 text-xs font-medium text-ink hover:bg-subtle"
          >
            <Download className="h-3.5 w-3.5 text-brand-700" aria-hidden="true" />
            Export Factories CSV
          </a>
          <a
            href="/api/admin/export?type=deals"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border-strong bg-white px-3.5 py-2 text-xs font-medium text-ink hover:bg-subtle"
          >
            <Download className="h-3.5 w-3.5 text-brand-700" aria-hidden="true" />
            Export Deals CSV
          </a>
        </div>
      </Card>

      {/* Queues */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-semibold text-ink">Recent RFQs</h2>
            <ButtonLink href="/admin/rfqs" variant="ghost" size="sm">
              View all <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </ButtonLink>
          </div>
          <div className="mt-4 divide-y divide-border">
            {(recentRfqs ?? []).length === 0 ? (
              <p className="py-6 text-sm text-ink-muted">No RFQs submitted yet.</p>
            ) : (
              (recentRfqs ?? []).map((rfq) => (
                <Link
                  key={rfq.id}
                  href={`/admin/rfqs/${rfq.id}`}
                  className="flex items-start justify-between gap-4 py-3.5 transition-colors hover:bg-canvas/70"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-brand-800">{rfq.reference_code}</p>
                    <p className="truncate text-sm font-medium text-ink">{rfq.title}</p>
                    <p className="text-xs text-ink-subtle">
                      {rfq.buyer_company} ({rfq.buyer_country}) · {formatNumber(rfq.quantity)} units
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <StatusBadge status={rfq.status} />
                    <p className="mt-1 text-[11px] text-ink-subtle">{formatDate(rfq.created_at)}</p>
                  </div>
                </Link>
              ))
            )}
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-semibold text-ink">
              Factories Pending Verification
            </h2>
            <ButtonLink href="/admin/factories" variant="ghost" size="sm">
              Manage all <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </ButtonLink>
          </div>
          <div className="mt-4 divide-y divide-border">
            {(pendingFactories ?? []).length === 0 ? (
              <p className="py-6 text-sm text-ink-muted">No pending factory applications.</p>
            ) : (
              (pendingFactories ?? []).map((factory) => (
                <div
                  key={factory.id}
                  className="flex items-center justify-between gap-4 py-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">{factory.name}</p>
                    <p className="text-xs text-ink-subtle">
                      {factory.city} · MOQ {factory.moq ? formatNumber(factory.moq) : 'N/A'} ·{' '}
                      {formatDate(factory.created_at)}
                    </p>
                  </div>
                  <ButtonLink href="/admin/factories" variant="outline" size="sm">
                    Inspect
                  </ButtonLink>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
