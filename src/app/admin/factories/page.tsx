import Link from 'next/link';
import { Download } from 'lucide-react';
import { requireRole } from '@/lib/supabase/auth';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input, Label, Select, Textarea } from '@/components/ui/form-controls';
import { StatusBadge } from '@/components/portal/status-badge';
import { updateFactoryVerificationAction } from '@/app/admin/actions';
import type { FactoryFull, VerificationChecklist } from '@/types/database';
import { formatDate, formatNumber } from '@/lib/utils';

export default async function AdminFactoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await requireRole(['admin'], '/admin/factories');
  const sp = await searchParams;
  const admin = createSupabaseAdminClient();

  let query = admin
    .from('factories')
    .select('*')
    .order('created_at', { ascending: false });

  if (sp.status && ['pending', 'verified', 'rejected', 'suspended'].includes(sp.status)) {
    query = query.eq('status', sp.status);
  }

  const { data } = await query;
  const factories = (data ?? []) as FactoryFull[];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {['all', 'pending', 'verified', 'rejected', 'suspended'].map((st) => {
            const active = (sp.status ?? 'all') === st;
            return (
              <Link
                key={st}
                href={st === 'all' ? '/admin/factories' : `/admin/factories?status=${st}`}
                className={
                  active
                    ? 'rounded-lg bg-brand-900 px-3.5 py-2 text-xs font-medium text-white capitalize'
                    : 'rounded-lg border border-border bg-white px-3.5 py-2 text-xs font-medium text-ink-muted capitalize hover:bg-subtle'
                }
              >
                {st}
              </Link>
            );
          })}
        </div>

        <a
          href="/api/admin/export?type=factories"
          className="inline-flex items-center gap-1.5 rounded-lg border border-border-strong bg-white px-3.5 py-2 text-xs font-medium text-ink hover:bg-subtle"
        >
          <Download className="h-3.5 w-3.5 text-brand-700" aria-hidden="true" />
          Export CSV
        </a>
      </div>

      {factories.length === 0 ? (
        <Card className="p-8 text-center text-sm text-ink-muted">
          No factories found for this filter.
        </Card>
      ) : (
        <div className="space-y-5">
          {factories.map((factory) => {
            const checklist: VerificationChecklist = factory.verification_checklist ?? {
              trade_licence_checked: false,
              physical_visit_completed: false,
              visit_date: null,
              photos_taken: false,
              certificates_verified: false,
            };

            return (
              <Card key={factory.id} className="p-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-lg font-semibold text-ink">
                        {factory.name}
                      </h2>
                      <StatusBadge status={factory.status} />
                      {factory.is_featured && <Badge variant="verified">Featured</Badge>}
                      {factory.is_demo && <Badge variant="accent">DEMO</Badge>}
                    </div>
                    <p className="mt-1 text-xs text-ink-muted">
                      {factory.city} · {factory.address || 'No street address'} · MOQ{' '}
                      {factory.moq ? formatNumber(factory.moq) : 'N/A'} · Lead time{' '}
                      {factory.lead_time_days ?? 'N/A'} days
                    </p>
                    <p className="mt-1 text-xs text-ink-subtle">
                      <strong>Private Contact (Admin Only):</strong>{' '}
                      {factory.contact_email || 'No email'} · {factory.contact_phone || 'No phone'}
                      {factory.verified_at && ` · Verified ${formatDate(factory.verified_at)}`}
                    </p>
                  </div>

                  {factory.status === 'verified' && (
                    <Link
                      href={`/factories/${factory.slug}`}
                      className="text-xs font-medium text-brand-800 underline"
                    >
                      View public profile
                    </Link>
                  )}
                </div>

                <form action={updateFactoryVerificationAction} className="mt-5 space-y-4">
                  <input type="hidden" name="factoryId" value={factory.id} />

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <Label htmlFor={`status-${factory.id}`}>Verification Status</Label>
                      <Select
                        id={`status-${factory.id}`}
                        name="status"
                        defaultValue={factory.status}
                      >
                        <option value="pending">Pending</option>
                        <option value="verified">Verified (Approve &amp; Notify)</option>
                        <option value="rejected">Rejected</option>
                        <option value="suspended">Suspended</option>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor={`visit-${factory.id}`}>Physical Visit Date</Label>
                      <Input
                        id={`visit-${factory.id}`}
                        name="visitDate"
                        type="date"
                        defaultValue={checklist.visit_date ?? ''}
                      />
                    </div>

                    <div className="flex flex-col justify-end gap-2 sm:col-span-2">
                      <div className="grid grid-cols-2 gap-2 text-xs text-ink">
                        <label className="inline-flex cursor-pointer items-center gap-2">
                          <input
                            type="checkbox"
                            name="tradeLicenceChecked"
                            defaultChecked={checklist.trade_licence_checked}
                            className="h-4 w-4 accent-brand-900"
                          />
                          Trade Licence Checked
                        </label>
                        <label className="inline-flex cursor-pointer items-center gap-2">
                          <input
                            type="checkbox"
                            name="physicalVisitCompleted"
                            defaultChecked={checklist.physical_visit_completed}
                            className="h-4 w-4 accent-brand-900"
                          />
                          Physical Visit Done
                        </label>
                        <label className="inline-flex cursor-pointer items-center gap-2">
                          <input
                            type="checkbox"
                            name="photosTaken"
                            defaultChecked={checklist.photos_taken}
                            className="h-4 w-4 accent-brand-900"
                          />
                          Visit Photos Taken
                        </label>
                        <label className="inline-flex cursor-pointer items-center gap-2">
                          <input
                            type="checkbox"
                            name="certificatesVerified"
                            defaultChecked={checklist.certificates_verified}
                            className="h-4 w-4 accent-brand-900"
                          />
                          Certificates Sighted
                        </label>
                      </div>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor={`notes-${factory.id}`}>Internal Verification Notes</Label>
                    <Textarea
                      id={`notes-${factory.id}`}
                      name="verificationNotes"
                      rows={2}
                      defaultValue={factory.verification_notes ?? ''}
                      placeholder="Audit observations, machinery notes, compliance remarks (never shown publicly)..."
                      className="min-h-[68px]"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border/80 pt-4">
                    <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-ink">
                      <input
                        type="checkbox"
                        name="isFeatured"
                        defaultChecked={factory.is_featured}
                        className="h-4 w-4 accent-brand-900"
                      />
                      <span>Feature on homepage &amp; top of directory</span>
                    </label>
                    <Button type="submit" variant="primary" size="sm">
                      Save Verification
                    </Button>
                  </div>
                </form>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
