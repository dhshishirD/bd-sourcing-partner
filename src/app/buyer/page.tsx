import Link from 'next/link';
import { ArrowRight, FileText } from 'lucide-react';
import { requireRole } from '@/lib/supabase/auth';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { Card } from '@/components/ui/card';
import { Button, ButtonLink } from '@/components/ui/button';
import { Input } from '@/components/ui/form-controls';
import { StatusBadge } from '@/components/portal/status-badge';
import { RfqTimeline } from '@/components/buyer/rfq-timeline';
import { sendBuyerMessageAction } from '@/app/buyer/actions';
import type { Message, Quote, Rfq, RfqFile } from '@/types/database';
import { formatDate, formatNumber } from '@/lib/utils';

export default async function BuyerPortalPage() {
  const { user } = await requireRole(['buyer', 'admin'], '/buyer');
  const supabase = await createSupabaseServerClient();

  const { data: rfqRows } = await supabase
    .from('rfqs')
    .select('*')
    .eq('buyer_id', user.id)
    .order('created_at', { ascending: false });

  const rfqs = (rfqRows ?? []) as Rfq[];
  const rfqIds = rfqs.map((r) => r.id);

  if (rfqs.length === 0) {
    return (
      <Card className="p-10 text-center">
        <h2 className="font-display text-xl font-semibold text-ink">
          You have not submitted an RFQ yet
        </h2>
        <p className="mx-auto mt-2 max-w-lg text-sm text-ink-muted">
          Submit your product brief, target quantity, and certifications to receive quotes from
          physically verified factories in Gazipur, Dhaka, Savar, and Narayanganj.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/rfq" variant="primary">
            Submit Your First RFQ
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </ButtonLink>
          <ButtonLink href="/factories" variant="outline">
            Browse Verified Factories
          </ButtonLink>
        </div>
      </Card>
    );
  }

  const [{ data: fileRows }, { data: quoteRows }, { data: messageRows }] = await Promise.all([
    supabase.from('rfq_files').select('*').in('rfq_id', rfqIds),
    supabase
      .from('quotes')
      .select('*')
      .in('rfq_id', rfqIds)
      .in('status', ['forwarded_to_buyer', 'accepted', 'rejected']),
    supabase
      .from('messages')
      .select('*')
      .in('rfq_id', rfqIds)
      .eq('channel', 'buyer_admin')
      .order('created_at', { ascending: true }),
  ]);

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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-ink-muted">
          Tracking <strong className="font-semibold text-ink">{rfqs.length}</strong> sourcing{' '}
          {rfqs.length === 1 ? 'inquiry' : 'inquiries'}
        </p>
        <ButtonLink href="/rfq" variant="primary" size="sm">
          New RFQ
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </ButtonLink>
      </div>

      {rfqs.map((rfq) => {
        const files = filesByRfq.get(rfq.id) ?? [];
        const quotes = quotesByRfq.get(rfq.id) ?? [];
        const messages = messagesByRfq.get(rfq.id) ?? [];

        return (
          <Card key={rfq.id} className="p-6 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-brand-800">
                    {rfq.reference_code}
                  </span>
                  <StatusBadge status={rfq.status} />
                </div>
                <h2 className="mt-2 font-display text-xl font-semibold text-ink">{rfq.title}</h2>
                <p className="mt-1 text-xs text-ink-subtle">
                  Submitted {formatDate(rfq.created_at)} · Qty {formatNumber(rfq.quantity)} units ·
                  Port: {rfq.delivery_country_port}
                </p>
              </div>
              {quotes.length > 0 && (
                <Link
                  href="/buyer/quotes"
                  className="rounded-lg bg-brand-50 px-3.5 py-2 text-xs font-semibold text-brand-900 hover:bg-brand-100"
                >
                  {quotes.length} Vetted Quote{quotes.length === 1 ? '' : 's'} Ready →
                </Link>
              )}
            </div>

            <div className="mt-5">
              <RfqTimeline status={rfq.status} />
            </div>

            <p className="mt-4 text-sm leading-relaxed text-ink-muted">{rfq.description}</p>

            {files.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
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

            {/* Buyer <-> Admin Message Thread */}
            <div className="mt-6 border-t border-border pt-5">
              <h3 className="text-xs font-semibold tracking-wide text-ink uppercase">
                Messages with Your Sourcing Desk
              </h3>
              {messages.length > 0 && (
                <div className="mt-3 space-y-2">
                  {messages.map((m) => (
                    <div
                      key={m.id}
                      className="rounded-lg border border-border bg-canvas px-4 py-2.5 text-xs"
                    >
                      <span className="font-semibold text-ink uppercase">
                        {m.sender_role === 'admin' ? 'Sourcing Desk' : 'You'}
                      </span>{' '}
                      · <span className="text-ink-subtle">{formatDate(m.created_at)}</span>
                      <p className="mt-1 whitespace-pre-line text-sm text-ink-muted">{m.body}</p>
                    </div>
                  ))}
                </div>
              )}

              <form action={sendBuyerMessageAction} className="mt-3 flex flex-col gap-2 sm:flex-row">
                <input type="hidden" name="rfqId" value={rfq.id} />
                <Input
                  name="body"
                  required
                  placeholder="Write a message to our Gazipur/Dhaka sourcing team..."
                  className="flex-1"
                />
                <Button type="submit" variant="outline" size="md">
                  Send Message
                </Button>
              </form>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
