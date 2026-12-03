import { Download, FileText } from 'lucide-react';
import { requireRole } from '@/lib/supabase/auth';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/form-controls';
import { StatusBadge } from '@/components/portal/status-badge';
import { DealCreateForm } from '@/components/admin/deal-create-form';
import { updateDealStatusAction } from '@/app/admin/actions';
import { formatCurrency, formatDate } from '@/lib/utils';

export default async function AdminDealsPage() {
  await requireRole(['admin'], '/admin/deals');
  const admin = createSupabaseAdminClient();

  const [{ data: deals }, { data: rfqs }, { data: factories }] = await Promise.all([
    admin
      .from('deals')
      .select('*, rfqs(reference_code, title), factories(name)')
      .order('created_at', { ascending: false }),
    admin
      .from('rfqs')
      .select('id, reference_code, title')
      .order('created_at', { ascending: false })
      .limit(50),
    admin
      .from('factories')
      .select('id, name')
      .eq('status', 'verified')
      .order('name', { ascending: true }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-lg font-semibold text-ink">
          Deals &amp; Commission Ledger
        </h2>
        <a
          href="/api/admin/export?type=deals"
          className="inline-flex items-center gap-1.5 rounded-lg border border-border-strong bg-white px-3.5 py-2 text-xs font-medium text-ink hover:bg-subtle"
        >
          <Download className="h-3.5 w-3.5 text-brand-700" aria-hidden="true" />
          Export Deals CSV
        </a>
      </div>

      <Card className="p-6">
        <h3 className="mb-4 font-display text-base font-semibold text-ink">Record a New Deal</h3>
        <DealCreateForm rfqs={rfqs ?? []} factories={factories ?? []} />
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-canvas text-xs uppercase text-ink-subtle">
              <tr>
                <th className="px-5 py-3.5 font-medium">RFQ / Factory</th>
                <th className="px-5 py-3.5 font-medium">Order Value</th>
                <th className="px-5 py-3.5 font-medium">Commission</th>
                <th className="px-5 py-3.5 font-medium">Agreement</th>
                <th className="px-5 py-3.5 font-medium">Status</th>
                <th className="px-5 py-3.5 text-right font-medium">Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border bg-white">
              {(deals ?? []).length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-ink-muted">
                    No deals recorded yet.
                  </td>
                </tr>
              ) : (
                (deals ?? []).map((deal) => {
                  const rfq = deal.rfqs as unknown as { reference_code?: string; title?: string } | null;
                  const factory = deal.factories as unknown as { name?: string } | null;
                  return (
                    <tr key={deal.id}>
                      <td className="px-5 py-4 text-xs">
                        <p className="font-mono font-semibold text-brand-800">
                          {rfq?.reference_code ?? 'RFQ'}
                        </p>
                        <p className="font-medium text-ink">{factory?.name ?? 'Factory'}</p>
                        <p className="text-ink-subtle">{formatDate(deal.created_at)}</p>
                      </td>
                      <td className="px-5 py-4 font-medium text-ink">
                        {formatCurrency(Number(deal.order_value), deal.currency)}
                      </td>
                      <td className="px-5 py-4 text-xs">
                        <p className="font-semibold text-brand-900">
                          {formatCurrency(Number(deal.commission_amount), deal.currency)}
                        </p>
                        <p className="text-ink-subtle">{deal.commission_percent}%</p>
                      </td>
                      <td className="px-5 py-4 text-xs">
                        {deal.signed_agreement_url ? (
                          <a
                            href={`/api/files/signed-url?path=${encodeURIComponent(deal.signed_agreement_url)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-medium text-brand-800 hover:underline"
                          >
                            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                            View PDF
                          </a>
                        ) : (
                          <span className="text-ink-subtle">Not uploaded</span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={deal.status} />
                        {deal.paid_at && (
                          <p className="mt-1 text-[11px] text-ink-subtle">
                            Paid {formatDate(deal.paid_at)}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <form
                          action={updateDealStatusAction}
                          className="inline-flex items-center gap-2"
                        >
                          <input type="hidden" name="dealId" value={deal.id} />
                          <Select
                            name="status"
                            defaultValue={deal.status}
                            className="h-9 w-36 text-xs"
                            aria-label="Deal status"
                          >
                            {['pending', 'signed', 'in_production', 'completed', 'paid', 'cancelled'].map(
                              (st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              )
                            )}
                          </Select>
                          <Button type="submit" variant="outline" size="sm">
                            Save
                          </Button>
                        </form>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
