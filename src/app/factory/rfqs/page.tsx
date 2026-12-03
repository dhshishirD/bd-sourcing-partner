import { FileText } from 'lucide-react';
import { requireRole } from '@/lib/supabase/auth';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { siteConfig } from '@/config/site';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button, ButtonLink } from '@/components/ui/button';
import { Input, Label, Select, Textarea } from '@/components/ui/form-controls';
import { StatusBadge } from '@/components/portal/status-badge';
import { sendFactoryMessageAction, submitQuoteAction } from '@/app/factory/actions';
import type { FactoryAssignedRfq, Message, Quote, RfqFile } from '@/types/database';
import { formatDate, formatNumber } from '@/lib/utils';

export default async function FactoryRfqsPage() {
  const { user } = await requireRole(['factory', 'admin'], '/factory/rfqs');
  const supabase = await createSupabaseServerClient();

  const { data: factory } = await supabase
    .from('factories')
    .select('id, name, status')
    .eq('owner_id', user.id)
    .maybeSingle<{ id: string; name: string; status: string }>();

  if (!factory) {
    return (
      <Card className="p-8 text-center">
        <h2 className="font-display text-lg font-semibold text-ink">
          No factory profile found
        </h2>
        <p className="mt-2 text-sm text-ink-muted">
          Complete your factory onboarding first to become eligible for matched buyer RFQs.
        </p>
        <div className="mt-5">
          <ButtonLink href="/factory" variant="primary">
            Complete Factory Profile
          </ButtonLink>
        </div>
      </Card>
    );
  }

  // Query privacy-safe view (never returns buyer email, phone, company, or admin notes)
  const [{ data: assignedRows }, { data: quoteRows }, { data: messageRows }] = await Promise.all([
    supabase
      .from('factory_assigned_rfqs')
      .select('*')
      .eq('factory_id', factory.id)
      .order('matched_at', { ascending: false }),
    supabase
      .from('quotes')
      .select('*')
      .eq('factory_id', factory.id)
      .order('created_at', { ascending: false }),
    supabase
      .from('messages')
      .select('*')
      .eq('factory_id', factory.id)
      .eq('channel', 'factory_admin')
      .order('created_at', { ascending: true }),
  ]);

  const assignedRfqs = (assignedRows ?? []) as FactoryAssignedRfq[];
  const rfqIds = assignedRfqs.map((r) => r.rfq_id);

  const { data: fileRows } =
    rfqIds.length > 0
      ? await supabase.from('rfq_files').select('*').in('rfq_id', rfqIds)
      : { data: [] };

  const filesByRfq = new Map<string, RfqFile[]>();
  for (const f of (fileRows ?? []) as RfqFile[]) {
    const list = filesByRfq.get(f.rfq_id) ?? [];
    list.push(f);
    filesByRfq.set(f.rfq_id, list);
  }

  const quotesByRfq = new Map<string, Quote[]>();
  for (const q of (quoteRows ?? []) as Quote[]) {
    const list = quotesByRfq.get(q.rfq_id) ?? [];
    list.push(q);
    quotesByRfq.set(q.rfq_id, list);
  }

  const messagesByRfq = new Map<string, Message[]>();
  for (const m of (messageRows ?? []) as Message[]) {
    const list = messagesByRfq.get(m.rfq_id) ?? [];
    list.push(m);
    messagesByRfq.set(m.rfq_id, list);
  }

  if (assignedRfqs.length === 0) {
    return (
      <Card className="p-8 text-center">
        <h2 className="font-display text-lg font-semibold text-ink">No assigned RFQs yet</h2>
        <p className="mx-auto mt-2 max-w-lg text-sm text-ink-muted">
          Once our sourcing desk verifies your facility and matches an overseas inquiry to your
          capabilities, it will appear here with full technical specs for quotation.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {assignedRfqs.map((rfq) => {
        const files = filesByRfq.get(rfq.rfq_id) ?? [];
        const quotes = quotesByRfq.get(rfq.rfq_id) ?? [];
        const messages = messagesByRfq.get(rfq.rfq_id) ?? [];

        return (
          <Card key={rfq.match_id} className="p-6 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-brand-800">
                    {rfq.reference_code}
                  </span>
                  <StatusBadge status={rfq.match_status} />
                  <Badge variant="outline">Destination: {rfq.buyer_country}</Badge>
                </div>
                <h2 className="mt-2 font-display text-xl font-semibold text-ink">{rfq.title}</h2>
                <p className="mt-1 text-xs text-ink-subtle">
                  Assigned {formatDate(rfq.matched_at)} · Qty {formatNumber(rfq.quantity)} units ·
                  Port: {rfq.delivery_country_port} · Timeline: {rfq.required_delivery_timeline}
                </p>
              </div>
            </div>

            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-ink-muted">
              {rfq.description}
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              {rfq.target_price !== null && (
                <Badge variant="outline">
                  Target: {rfq.currency} {rfq.target_price}
                </Badge>
              )}
              <Badge variant="outline">{rfq.private_label ? 'Private Label' : 'OEM'}</Badge>
              <Badge variant="outline">{rfq.sample_needed ? 'Sample Needed' : 'No Sample'}</Badge>
              {rfq.certifications_needed.map((cert) => (
                <Badge key={cert} variant="verified">
                  {cert}
                </Badge>
              ))}
            </div>

            {files.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-3">
                {files.map((file) => (
                  <a
                    key={file.id}
                    href={`/api/files/signed-url?path=${encodeURIComponent(file.storage_path)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-canvas px-3 py-1.5 text-xs font-medium text-brand-800 hover:bg-brand-50"
                  >
                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                    {file.file_name}
                  </a>
                ))}
              </div>
            )}

            {/* Existing Quotes */}
            {quotes.length > 0 && (
              <div className="mt-6 rounded-xl border border-brand-200 bg-brand-50/50 p-4">
                <p className="text-xs font-semibold tracking-wide text-brand-900 uppercase">
                  Your Submitted Quotations
                </p>
                <div className="mt-2 space-y-2">
                  {quotes.map((q) => (
                    <div
                      key={q.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-3.5 py-2.5 text-xs"
                    >
                      <span>
                        <strong>
                          {q.currency} {Number(q.unit_price).toFixed(2)} / unit
                        </strong>{' '}
                        · MOQ {formatNumber(q.moq)} · Lead time {q.lead_time_days} days
                      </span>
                      <StatusBadge status={q.status} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Submit Quote Form */}
            <form
              action={submitQuoteAction}
              className="mt-6 space-y-4 rounded-xl border border-border bg-canvas p-5"
            >
              <input type="hidden" name="rfqId" value={rfq.rfq_id} />
              <h3 className="font-display text-sm font-semibold text-ink">
                Submit FOB Quotation to Admin
              </h3>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                <div>
                  <Label htmlFor={`price-${rfq.rfq_id}`} required>
                    Unit Price
                  </Label>
                  <Input
                    id={`price-${rfq.rfq_id}`}
                    name="unitPrice"
                    type="number"
                    step="0.01"
                    min={0}
                    required
                    placeholder="7.40"
                  />
                </div>
                <div>
                  <Label htmlFor={`cur-${rfq.rfq_id}`}>Currency</Label>
                  <Select id={`cur-${rfq.rfq_id}`} name="currency" defaultValue={rfq.currency || 'USD'}>
                    {siteConfig.currencies.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <Label htmlFor={`moq-${rfq.rfq_id}`} required>
                    MOQ
                  </Label>
                  <Input
                    id={`moq-${rfq.rfq_id}`}
                    name="moq"
                    type="number"
                    min={1}
                    required
                    defaultValue={rfq.quantity}
                  />
                </div>
                <div>
                  <Label htmlFor={`lead-${rfq.rfq_id}`} required>
                    Lead Time (days)
                  </Label>
                  <Input
                    id={`lead-${rfq.rfq_id}`}
                    name="leadTimeDays"
                    type="number"
                    min={1}
                    required
                    placeholder="55"
                  />
                </div>
                <div>
                  <Label htmlFor={`valid-${rfq.rfq_id}`}>Valid Until</Label>
                  <Input id={`valid-${rfq.rfq_id}`} name="validUntil" type="date" />
                </div>
              </div>

              <Textarea
                name="notes"
                rows={2}
                placeholder="Fabric/material breakdown, sample cost & timeline, payment terms (L/C / T/T)..."
                className="min-h-[68px]"
              />
              <Button type="submit" variant="primary" size="sm">
                Submit Quote for Admin Review
              </Button>
            </form>

            {/* Message Admin */}
            <div className="mt-6 border-t border-border pt-5">
              <h3 className="text-xs font-semibold tracking-wide text-ink uppercase">
                Questions for Sourcing Admin
              </h3>
              {messages.length > 0 && (
                <div className="mt-3 space-y-2">
                  {messages.map((m) => (
                    <div
                      key={m.id}
                      className="rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-xs"
                    >
                      <span className="font-semibold text-ink uppercase">{m.sender_role}</span> ·{' '}
                      <span className="text-ink-subtle">{formatDate(m.created_at)}</span>
                      <p className="mt-1 text-sm text-ink-muted">{m.body}</p>
                    </div>
                  ))}
                </div>
              )}

              <form action={sendFactoryMessageAction} className="mt-3 flex flex-col gap-2 sm:flex-row">
                <input type="hidden" name="rfqId" value={rfq.rfq_id} />
                <Input
                  name="body"
                  required
                  placeholder="Ask our admin desk for clarification on specs or sample dispatch..."
                  className="flex-1"
                />
                <Button type="submit" variant="outline" size="md">
                  Message Admin
                </Button>
              </form>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
