import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, FileText, Send } from 'lucide-react';
import { requireRole } from '@/lib/supabase/auth';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label, Select, Textarea } from '@/components/ui/form-controls';
import { StatusBadge } from '@/components/portal/status-badge';
import {
  forwardQuoteToBuyerAction,
  matchRfqFactoriesAction,
  sendAdminMessageAction,
  updateRfqAdminAction,
} from '@/app/admin/actions';
import type { Message, Quote, Rfq, RfqFile } from '@/types/database';
import { formatDate, formatNumber } from '@/lib/utils';

export default async function AdminRfqDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole(['admin'], '/admin/rfqs');
  const { id } = await params;
  const admin = createSupabaseAdminClient();

  const { data: rfq } = await admin.from('rfqs').select('*').eq('id', id).single<Rfq>();
  if (!rfq) notFound();

  const [
    { data: files },
    { data: verifiedFactories },
    { data: existingMatches },
    { data: quotes },
    { data: messages },
  ] = await Promise.all([
    admin.from('rfq_files').select('*').eq('rfq_id', rfq.id),
    admin
      .from('factories')
      .select('id, name, city, moq, certifications, contact_email')
      .eq('status', 'verified')
      .order('name', { ascending: true }),
    admin
      .from('rfq_matches')
      .select('id, factory_id, status, matched_at, factories(name, city)')
      .eq('rfq_id', rfq.id),
    admin
      .from('quotes')
      .select('*, factories(name, city)')
      .eq('rfq_id', rfq.id)
      .order('created_at', { ascending: false }),
    admin
      .from('messages')
      .select('*')
      .eq('rfq_id', rfq.id)
      .order('created_at', { ascending: true }),
  ]);

  const matchedFactoryIds = new Set((existingMatches ?? []).map((m) => m.factory_id as string));
  const rfqFiles = (files ?? []) as RfqFile[];
  const rfqMessages = (messages ?? []) as Message[];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/admin/rfqs"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to RFQs
        </Link>
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-semibold text-brand-800">
            {rfq.reference_code}
          </span>
          <StatusBadge status={rfq.status} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Full RFQ Brief, Quotes, Messages */}
        <div className="space-y-6 lg:col-span-8">
          <Card className="p-6">
            <h2 className="font-display text-xl font-semibold text-ink">{rfq.title}</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-muted">
              {rfq.description}
            </p>

            <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-border pt-5 text-xs sm:grid-cols-3">
              <div>
                <dt className="text-ink-subtle">Quantity</dt>
                <dd className="mt-0.5 font-semibold text-ink">{formatNumber(rfq.quantity)} units</dd>
              </div>
              <div>
                <dt className="text-ink-subtle">Target Price</dt>
                <dd className="mt-0.5 font-semibold text-ink">
                  {rfq.target_price !== null ? `${rfq.currency} ${rfq.target_price}` : 'Open'}
                </dd>
              </div>
              <div>
                <dt className="text-ink-subtle">MOQ Flexibility</dt>
                <dd className="mt-0.5 font-semibold text-ink capitalize">
                  {rfq.moq_flexibility.replace(/_/g, ' ')}
                </dd>
              </div>
              <div>
                <dt className="text-ink-subtle">Destination Port</dt>
                <dd className="mt-0.5 font-semibold text-ink">{rfq.delivery_country_port}</dd>
              </div>
              <div>
                <dt className="text-ink-subtle">Timeline</dt>
                <dd className="mt-0.5 font-semibold text-ink">{rfq.required_delivery_timeline}</dd>
              </div>
              <div>
                <dt className="text-ink-subtle">Private Label / Sample</dt>
                <dd className="mt-0.5 font-semibold text-ink">
                  {rfq.private_label ? 'Private Label' : 'OEM'} ·{' '}
                  {rfq.sample_needed ? 'Sample Needed' : 'No Sample'}
                </dd>
              </div>
            </dl>

            {rfq.certifications_needed.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {rfq.certifications_needed.map((cert) => (
                  <Badge key={cert} variant="outline">
                    {cert}
                  </Badge>
                ))}
              </div>
            )}

            {rfqFiles.length > 0 && (
              <div className="mt-5 border-t border-border pt-4">
                <p className="text-xs font-semibold text-ink uppercase">Private Reference Files</p>
                <ul className="mt-2 space-y-1.5">
                  {rfqFiles.map((file) => (
                    <li key={file.id}>
                      <a
                        href={`/api/files/signed-url?path=${encodeURIComponent(file.storage_path)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-xs font-medium text-brand-800 hover:underline"
                      >
                        <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                        {file.file_name} ({(file.size_bytes / 1024).toFixed(0)} KB)
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Card>

          {/* Quotes from Matched Factories */}
          <Card className="p-6">
            <h3 className="font-display text-lg font-semibold text-ink">
              Submitted Factory Quotes ({(quotes ?? []).length})
            </h3>
            {(quotes ?? []).length === 0 ? (
              <p className="mt-2 text-sm text-ink-muted">
                No factory quotes submitted yet. Match verified factories on the right panel to
                request quotations.
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {(quotes ?? []).map((row) => {
                  const q = row as Quote & { factories?: { name?: string; city?: string } | null };
                  return (
                    <div
                      key={q.id}
                      className="rounded-xl border border-border bg-canvas p-4 text-sm"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-semibold text-ink">
                            {q.factories?.name ?? 'Verified Factory'} ({q.factories?.city ?? 'BD'})
                          </p>
                          <p className="mt-0.5 text-xs text-ink-muted">
                            <strong>
                              {q.currency} {Number(q.unit_price).toFixed(2)} / unit
                            </strong>{' '}
                            · MOQ {formatNumber(q.moq)} · Lead time {q.lead_time_days} days
                            {q.valid_until ? ` · Valid until ${formatDate(q.valid_until)}` : ''}
                          </p>
                        </div>
                        <StatusBadge status={q.status} />
                      </div>
                      {q.notes && <p className="mt-2 text-xs text-ink-muted">{q.notes}</p>}

                      {q.status === 'submitted' && (
                        <form action={forwardQuoteToBuyerAction} className="mt-3">
                          <input type="hidden" name="quoteId" value={q.id} />
                          <input type="hidden" name="rfqId" value={rfq.id} />
                          <Button type="submit" variant="primary" size="sm">
                            <Send className="h-3.5 w-3.5" aria-hidden="true" />
                            Forward Quote to Buyer &amp; Email
                          </Button>
                        </form>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          {/* Dual-Channel Messages */}
          <Card className="p-6">
            <h3 className="font-display text-lg font-semibold text-ink">
              Platform Messages (Buyer &amp; Factory Threads)
            </h3>
            <div className="mt-4 max-h-80 space-y-3 overflow-y-auto pr-1">
              {rfqMessages.length === 0 ? (
                <p className="text-sm text-ink-muted">No messages yet on this RFQ.</p>
              ) : (
                rfqMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className="rounded-xl border border-border bg-canvas px-4 py-3 text-xs"
                  >
                    <div className="flex items-center justify-between text-ink-subtle">
                      <span className="font-semibold text-ink uppercase">
                        {msg.sender_role} · {msg.channel.replace('_', ' ↔ ')}
                      </span>
                      <span>{formatDate(msg.created_at)}</span>
                    </div>
                    <p className="mt-1.5 whitespace-pre-line text-sm text-ink-muted">{msg.body}</p>
                  </div>
                ))
              )}
            </div>

            <form action={sendAdminMessageAction} className="mt-4 space-y-3 border-t border-border pt-4">
              <input type="hidden" name="rfqId" value={rfq.id} />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <Label htmlFor="msg-channel">Recipient Channel</Label>
                  <Select id="msg-channel" name="channel" defaultValue="buyer_admin">
                    <option value="buyer_admin">Buyer ↔ Admin Thread</option>
                    <option value="factory_admin">Factory ↔ Admin Thread</option>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="msg-factory">Matched Factory (if factory channel)</Label>
                  <Select id="msg-factory" name="factoryId" defaultValue="">
                    <option value="">Select matched factory</option>
                    {(existingMatches ?? []).map((m) => {
                      const f = m.factories as unknown as { name?: string } | null;
                      return (
                        <option key={m.id} value={m.factory_id}>
                          {f?.name ?? m.factory_id}
                        </option>
                      );
                    })}
                  </Select>
                </div>
              </div>
              <Textarea
                name="body"
                rows={2}
                required
                placeholder="Write a message to the buyer or matched factory..."
                className="min-h-[72px]"
              />
              <Button type="submit" variant="primary" size="sm">
                Send Message
              </Button>
            </form>
          </Card>
        </div>

        {/* Right: Buyer Contact (Admin Only), Status/Notes, 1-Click Factory Matching */}
        <div className="space-y-6 lg:col-span-4">
          <Card className="p-6">
            <h3 className="text-xs font-semibold tracking-wide text-brand-800 uppercase">
              Buyer Contact (Private to Admin)
            </h3>
            <dl className="mt-3 space-y-1.5 text-sm">
              <dd className="font-semibold text-ink">{rfq.buyer_name}</dd>
              <dd className="text-ink-muted">
                {rfq.buyer_company} · {rfq.buyer_country}
              </dd>
              <dd className="text-xs text-brand-800">{rfq.buyer_email}</dd>
              <dd className="text-xs text-ink-muted">{rfq.buyer_phone}</dd>
              {rfq.buyer_website && (
                <dd className="text-xs text-ink-subtle">{rfq.buyer_website}</dd>
              )}
            </dl>
          </Card>

          <Card className="p-6">
            <h3 className="font-display text-base font-semibold text-ink">Status &amp; Notes</h3>
            <form action={updateRfqAdminAction} className="mt-4 space-y-4">
              <input type="hidden" name="rfqId" value={rfq.id} />
              <div>
                <Label htmlFor="rfq-status">RFQ Status</Label>
                <Select id="rfq-status" name="status" defaultValue={rfq.status}>
                  {['new', 'reviewing', 'matched', 'quoted', 'negotiating', 'won', 'lost', 'closed'].map(
                    (st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    )
                  )}
                </Select>
              </div>
              <div>
                <Label htmlFor="rfq-admin-notes">Internal Admin Notes</Label>
                <Textarea
                  id="rfq-admin-notes"
                  name="adminNotes"
                  rows={3}
                  defaultValue={rfq.admin_notes ?? ''}
                />
              </div>
              <Button type="submit" variant="primary" size="sm" className="w-full">
                Save Status &amp; Notes
              </Button>
            </form>
          </Card>

          <Card className="p-6">
            <h3 className="font-display text-base font-semibold text-ink">
              Match Verified Factories
            </h3>
            <p className="mt-1 text-xs text-ink-muted">
              Select one or more verified factories. Matching assigns the brief (without buyer PII)
              and sends an email notification.
            </p>

            <form action={matchRfqFactoriesAction} className="mt-4 space-y-3">
              <input type="hidden" name="rfqId" value={rfq.id} />
              <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
                {(verifiedFactories ?? []).map((f) => {
                  const alreadyMatched = matchedFactoryIds.has(f.id);
                  return (
                    <label
                      key={f.id}
                      className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-border bg-canvas px-3 py-2.5 text-xs"
                    >
                      <input
                        type="checkbox"
                        name="factoryIds"
                        value={f.id}
                        disabled={alreadyMatched}
                        defaultChecked={alreadyMatched}
                        className="mt-0.5 h-4 w-4 accent-brand-900"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium text-ink">{f.name}</span>
                        <span className="text-ink-subtle">
                          {f.city} · MOQ {f.moq ?? 'N/A'}
                          {alreadyMatched ? ' · Already matched' : ''}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
              <Button type="submit" variant="primary" size="sm" className="w-full">
                Match Selected &amp; Email Factories
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
