'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireRole } from '@/lib/supabase/auth';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { sanitizeFileName } from '@/lib/security/files';
import {
  sendFactoryVerifiedEmail,
  sendQuoteForwardedBuyerEmail,
  sendRfqMatchedFactoryEmail,
} from '@/lib/email/templates';
import type { DealStatus, FactoryStatus, RfqStatus } from '@/types/database';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

// ============================================================================
// 1. FACTORIES VERIFICATION & STATUS
// ============================================================================
const factoryUpdateSchema = z.object({
  factoryId: z.string().uuid(),
  status: z.enum(['pending', 'verified', 'rejected', 'suspended']),
  isFeatured: z.boolean(),
  tradeLicenceChecked: z.boolean(),
  physicalVisitCompleted: z.boolean(),
  visitDate: z.string().optional().nullable(),
  photosTaken: z.boolean(),
  certificatesVerified: z.boolean(),
  verificationNotes: z.string().max(3000).optional().nullable(),
});

export async function updateFactoryVerificationAction(formData: FormData) {
  const { user } = await requireRole(['admin'], '/admin/factories');

  const parsed = factoryUpdateSchema.safeParse({
    factoryId: formData.get('factoryId'),
    status: formData.get('status'),
    isFeatured: formData.get('isFeatured') === 'on',
    tradeLicenceChecked: formData.get('tradeLicenceChecked') === 'on',
    physicalVisitCompleted: formData.get('physicalVisitCompleted') === 'on',
    visitDate: (formData.get('visitDate') as string) || null,
    photosTaken: formData.get('photosTaken') === 'on',
    certificatesVerified: formData.get('certificatesVerified') === 'on',
    verificationNotes: (formData.get('verificationNotes') as string) || null,
  });

  if (!parsed.success) return;

  const admin = createSupabaseAdminClient();
  const { data: existing } = await admin
    .from('factories')
    .select('id, name, slug, status, verified_at, contact_email')
    .eq('id', parsed.data.factoryId)
    .single<{
      id: string;
      name: string;
      slug: string;
      status: FactoryStatus;
      verified_at: string | null;
      contact_email: string | null;
    }>();

  if (!existing) return;

  const becameVerified = existing.status !== 'verified' && parsed.data.status === 'verified';
  const verifiedAt =
    parsed.data.status === 'verified'
      ? existing.verified_at || new Date().toISOString()
      : existing.verified_at;

  await admin
    .from('factories')
    .update({
      status: parsed.data.status,
      is_featured: parsed.data.isFeatured,
      verified_at: verifiedAt,
      verification_notes: parsed.data.verificationNotes,
      verification_checklist: {
        trade_licence_checked: parsed.data.tradeLicenceChecked,
        physical_visit_completed: parsed.data.physicalVisitCompleted,
        visit_date: parsed.data.visitDate || null,
        photos_taken: parsed.data.photosTaken,
        certificates_verified: parsed.data.certificatesVerified,
      },
    })
    .eq('id', parsed.data.factoryId);

  await admin.from('audit_log').insert({
    actor_id: user.id,
    action: 'factory.verification_updated',
    entity_type: 'factory',
    entity_id: parsed.data.factoryId,
    metadata: { status: parsed.data.status, is_featured: parsed.data.isFeatured },
  });

  if (becameVerified && existing.contact_email) {
    await sendFactoryVerifiedEmail({
      factoryEmail: existing.contact_email,
      factoryName: existing.name,
      slug: existing.slug,
    });
  }

  revalidatePath('/admin');
  revalidatePath('/admin/factories');
  revalidatePath('/factories');
  revalidatePath(`/factories/${existing.slug}`);
}

// ============================================================================
// 2. RFQS: STATUS, NOTES, MATCHING, QUOTES, MESSAGES
// ============================================================================
export async function updateRfqAdminAction(formData: FormData) {
  const { user } = await requireRole(['admin'], '/admin/rfqs');
  const rfqId = String(formData.get('rfqId') || '');
  const status = String(formData.get('status') || '') as RfqStatus;
  const adminNotes = String(formData.get('adminNotes') || '');

  const validStatuses: RfqStatus[] = [
    'new',
    'reviewing',
    'matched',
    'quoted',
    'negotiating',
    'won',
    'lost',
    'closed',
  ];
  if (!rfqId || !validStatuses.includes(status)) return;

  const admin = createSupabaseAdminClient();
  await admin
    .from('rfqs')
    .update({ status, admin_notes: adminNotes || null })
    .eq('id', rfqId);

  await admin.from('audit_log').insert({
    actor_id: user.id,
    action: 'rfq.updated',
    entity_type: 'rfq',
    entity_id: rfqId,
    metadata: { status },
  });

  revalidatePath('/admin');
  revalidatePath('/admin/rfqs');
  revalidatePath(`/admin/rfqs/${rfqId}`);
}

export async function matchRfqFactoriesAction(formData: FormData) {
  const { user } = await requireRole(['admin'], '/admin/rfqs');
  const rfqId = String(formData.get('rfqId') || '');
  const factoryIds = formData
    .getAll('factoryIds')
    .map((v) => String(v))
    .filter(Boolean);

  if (!rfqId || factoryIds.length === 0) return;

  const admin = createSupabaseAdminClient();
  const { data: rfq } = await admin
    .from('rfqs')
    .select('id, reference_code, title, quantity, buyer_country, status')
    .eq('id', rfqId)
    .single<{
      id: string;
      reference_code: string;
      title: string;
      quantity: number;
      buyer_country: string;
      status: RfqStatus;
    }>();

  if (!rfq) return;

  const { data: factories } = await admin
    .from('factories')
    .select('id, name, contact_email')
    .in('id', factoryIds)
    .eq('status', 'verified');

  for (const factory of factories ?? []) {
    const { error } = await admin.from('rfq_matches').insert({
      rfq_id: rfqId,
      factory_id: factory.id,
      status: 'sent',
      matched_by: user.id,
    });

    // Only send notification email for newly created matches (ignore duplicate unique constraint)
    if (!error && factory.contact_email) {
      await sendRfqMatchedFactoryEmail({
        factoryEmail: factory.contact_email,
        factoryName: factory.name,
        referenceCode: rfq.reference_code,
        title: rfq.title,
        quantity: rfq.quantity,
        buyerCountry: rfq.buyer_country,
      });
    }
  }

  if (rfq.status === 'new' || rfq.status === 'reviewing') {
    await admin.from('rfqs').update({ status: 'matched' }).eq('id', rfqId);
  }

  await admin.from('audit_log').insert({
    actor_id: user.id,
    action: 'rfq.matched_factories',
    entity_type: 'rfq',
    entity_id: rfqId,
    metadata: { factory_count: (factories ?? []).length },
  });

  revalidatePath(`/admin/rfqs/${rfqId}`);
  revalidatePath('/admin/rfqs');
  revalidatePath('/factory');
}

export async function forwardQuoteToBuyerAction(formData: FormData) {
  const { user } = await requireRole(['admin'], '/admin/rfqs');
  const quoteId = String(formData.get('quoteId') || '');
  const rfqId = String(formData.get('rfqId') || '');
  if (!quoteId || !rfqId) return;

  const admin = createSupabaseAdminClient();
  const [{ data: quote }, { data: rfq }] = await Promise.all([
    admin
      .from('quotes')
      .select('id, unit_price, currency, moq, lead_time_days, status')
      .eq('id', quoteId)
      .single<{
        id: string;
        unit_price: number;
        currency: string;
        moq: number;
        lead_time_days: number;
        status: string;
      }>(),
    admin
      .from('rfqs')
      .select('id, reference_code, title, buyer_email, buyer_name')
      .eq('id', rfqId)
      .single<{
        id: string;
        reference_code: string;
        title: string;
        buyer_email: string;
        buyer_name: string;
      }>(),
  ]);

  if (!quote || !rfq) return;

  await admin
    .from('quotes')
    .update({ status: 'forwarded_to_buyer', forwarded_at: new Date().toISOString() })
    .eq('id', quoteId);

  await admin.from('rfqs').update({ status: 'quoted' }).eq('id', rfqId);

  await sendQuoteForwardedBuyerEmail({
    buyerEmail: rfq.buyer_email,
    buyerName: rfq.buyer_name,
    referenceCode: rfq.reference_code,
    title: rfq.title,
    unitPrice: Number(quote.unit_price),
    currency: quote.currency,
    moq: quote.moq,
    leadTimeDays: quote.lead_time_days,
  });

  await admin.from('audit_log').insert({
    actor_id: user.id,
    action: 'quote.forwarded_to_buyer',
    entity_type: 'quote',
    entity_id: quoteId,
    metadata: { rfq_id: rfqId },
  });

  revalidatePath(`/admin/rfqs/${rfqId}`);
  revalidatePath('/buyer');
}

export async function sendAdminMessageAction(formData: FormData) {
  const { user } = await requireRole(['admin'], '/admin/rfqs');
  const rfqId = String(formData.get('rfqId') || '');
  const channel = String(formData.get('channel') || '') as 'buyer_admin' | 'factory_admin';
  const factoryId = String(formData.get('factoryId') || '') || null;
  const body = String(formData.get('body') || '').trim();

  if (!rfqId || !body || (channel !== 'buyer_admin' && channel !== 'factory_admin')) return;

  const admin = createSupabaseAdminClient();
  await admin.from('messages').insert({
    rfq_id: rfqId,
    factory_id: channel === 'factory_admin' ? factoryId : null,
    sender_id: user.id,
    sender_role: 'admin',
    channel,
    body,
  });

  revalidatePath(`/admin/rfqs/${rfqId}`);
  revalidatePath('/buyer');
  revalidatePath('/factory');
}

// ============================================================================
// 3. DEALS & COMMISSION TRACKING
// ============================================================================
const createDealSchema = z.object({
  rfqId: z.string().uuid(),
  factoryId: z.string().uuid(),
  orderValue: z.coerce.number().nonnegative(),
  currency: z.string().min(3).max(5).default('USD'),
  commissionPercent: z.coerce.number().min(0).max(100),
  notes: z.string().max(2000).optional(),
});

export async function createDealAction(formData: FormData) {
  const { user } = await requireRole(['admin'], '/admin/deals');

  const parsed = createDealSchema.safeParse({
    rfqId: formData.get('rfqId'),
    factoryId: formData.get('factoryId'),
    orderValue: formData.get('orderValue'),
    currency: formData.get('currency') || 'USD',
    commissionPercent: formData.get('commissionPercent'),
    notes: (formData.get('notes') as string) || undefined,
  });

  if (!parsed.success) return;

  const admin = createSupabaseAdminClient();
  let signedAgreementPath: string | null = null;

  const agreementFile = formData.get('agreementFile');
  if (agreementFile instanceof File && agreementFile.size > 0 && agreementFile.size <= 10 * 1024 * 1024) {
    const cleanName = sanitizeFileName(agreementFile.name);
    const storagePath = `deals/${crypto.randomUUID()}-${cleanName}`;
    const bytes = new Uint8Array(await agreementFile.arrayBuffer());
    const { error: uploadError } = await admin.storage
      .from('private-docs')
      .upload(storagePath, bytes, { contentType: agreementFile.type || 'application/pdf' });
    if (!uploadError) {
      signedAgreementPath = storagePath;
    }
  }

  const { data: deal } = await admin
    .from('deals')
    .insert({
      rfq_id: parsed.data.rfqId,
      factory_id: parsed.data.factoryId,
      order_value: parsed.data.orderValue,
      currency: parsed.data.currency,
      commission_percent: parsed.data.commissionPercent,
      signed_agreement_url: signedAgreementPath,
      status: signedAgreementPath ? 'signed' : 'pending',
      notes: parsed.data.notes ?? null,
    })
    .select('id')
    .single<{ id: string }>();

  await admin.from('rfqs').update({ status: 'won' }).eq('id', parsed.data.rfqId);

  if (deal) {
    await admin.from('audit_log').insert({
      actor_id: user.id,
      action: 'deal.created',
      entity_type: 'deal',
      entity_id: deal.id,
      metadata: { order_value: parsed.data.orderValue, commission_percent: parsed.data.commissionPercent },
    });
  }

  revalidatePath('/admin');
  revalidatePath('/admin/deals');
}

export async function updateDealStatusAction(formData: FormData) {
  const { user } = await requireRole(['admin'], '/admin/deals');
  const dealId = String(formData.get('dealId') || '');
  const status = String(formData.get('status') || '') as DealStatus;
  if (!dealId) return;

  const admin = createSupabaseAdminClient();
  const patch: Record<string, unknown> = { status };
  if (status === 'paid') {
    patch.paid_at = new Date().toISOString();
  }

  await admin.from('deals').update(patch).eq('id', dealId);

  await admin.from('audit_log').insert({
    actor_id: user.id,
    action: 'deal.status_updated',
    entity_type: 'deal',
    entity_id: dealId,
    metadata: { status },
  });

  revalidatePath('/admin');
  revalidatePath('/admin/deals');
}

// ============================================================================
// 4. CONTENT CMS (BLOG POSTS, INDUSTRIES, FAQS)
// ============================================================================
export async function saveBlogPostAction(formData: FormData) {
  const { user } = await requireRole(['admin'], '/admin/content');
  const id = String(formData.get('id') || '') || null;
  const title = String(formData.get('title') || '').trim();
  const slug = String(formData.get('slug') || '').trim() || slugify(title);
  const targetKeyword = String(formData.get('targetKeyword') || '').trim() || null;
  const excerpt = String(formData.get('excerpt') || '').trim();
  const content = String(formData.get('content') || '').trim();
  const status = (String(formData.get('status') || 'draft') === 'published'
    ? 'published'
    : 'draft') as 'draft' | 'published';

  if (!title || !slug) return;

  const admin = createSupabaseAdminClient();
  const payload = {
    title,
    slug,
    target_keyword: targetKeyword,
    excerpt,
    content,
    status,
    published_at: status === 'published' ? new Date().toISOString() : null,
    author_id: user.id,
  };

  if (id) {
    await admin.from('blog_posts').update(payload).eq('id', id);
  } else {
    await admin.from('blog_posts').insert(payload);
  }

  revalidatePath('/admin/content');
  revalidatePath('/blog');
  revalidatePath(`/blog/${slug}`);
}

export async function deleteBlogPostAction(formData: FormData) {
  await requireRole(['admin'], '/admin/content');
  const id = String(formData.get('id') || '');
  if (!id) return;

  const admin = createSupabaseAdminClient();
  await admin.from('blog_posts').delete().eq('id', id);
  revalidatePath('/admin/content');
  revalidatePath('/blog');
}

export async function saveIndustryAction(formData: FormData) {
  await requireRole(['admin'], '/admin/content');
  const id = String(formData.get('id') || '');
  const shortDescription = String(formData.get('shortDescription') || '').trim();
  const seoContent = String(formData.get('seoContent') || '').trim();
  const isActive = formData.get('isActive') === 'on';
  if (!id) return;

  const admin = createSupabaseAdminClient();
  await admin
    .from('industries')
    .update({ short_description: shortDescription, seo_content: seoContent, is_active: isActive })
    .eq('id', id);

  revalidatePath('/admin/content');
  revalidatePath('/industries');
  revalidatePath('/');
}

export async function saveFaqAction(formData: FormData) {
  await requireRole(['admin'], '/admin/content');
  const id = String(formData.get('id') || '') || null;
  const question = String(formData.get('question') || '').trim();
  const answer = String(formData.get('answer') || '').trim();
  const category = String(formData.get('category') || 'General').trim();
  const isPublished = formData.get('isPublished') === 'on';
  if (!question || !answer) return;

  const admin = createSupabaseAdminClient();
  if (id) {
    await admin
      .from('faqs')
      .update({ question, answer, category, is_published: isPublished })
      .eq('id', id);
  } else {
    await admin
      .from('faqs')
      .insert({ question, answer, category, is_published: isPublished });
  }

  revalidatePath('/admin/content');
  revalidatePath('/');
}

export async function deleteFaqAction(formData: FormData) {
  await requireRole(['admin'], '/admin/content');
  const id = String(formData.get('id') || '');
  if (!id) return;

  const admin = createSupabaseAdminClient();
  await admin.from('faqs').delete().eq('id', id);
  revalidatePath('/admin/content');
  revalidatePath('/');
}
