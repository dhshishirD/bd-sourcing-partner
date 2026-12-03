'use server';

import { revalidatePath } from 'next/cache';
import { requireRole } from '@/lib/supabase/auth';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function sendBuyerMessageAction(formData: FormData) {
  const { user } = await requireRole(['buyer', 'admin'], '/buyer');
  const rfqId = String(formData.get('rfqId') || '');
  const body = String(formData.get('body') || '').trim();
  if (!rfqId || !body) return;

  const supabase = await createSupabaseServerClient();
  await supabase.from('messages').insert({
    rfq_id: rfqId,
    factory_id: null,
    sender_id: user.id,
    sender_role: 'buyer',
    channel: 'buyer_admin',
    body,
  });

  revalidatePath('/buyer');
  revalidatePath(`/admin/rfqs/${rfqId}`);
}

export async function requestSampleForQuoteAction(formData: FormData) {
  const { user } = await requireRole(['buyer', 'admin'], '/buyer/quotes');
  const rfqId = String(formData.get('rfqId') || '');
  const factoryName = String(formData.get('factoryName') || 'the quoted factory');
  const unitPrice = String(formData.get('unitPrice') || '');
  if (!rfqId) return;

  const supabase = await createSupabaseServerClient();
  await supabase.from('messages').insert({
    rfq_id: rfqId,
    factory_id: null,
    sender_id: user.id,
    sender_role: 'buyer',
    channel: 'buyer_admin',
    body: `I would like to proceed / request a sample based on the forwarded quote from ${factoryName} (${unitPrice}). Please advise next steps and sample timeline.`,
  });

  revalidatePath('/buyer');
  revalidatePath('/buyer/quotes');
  revalidatePath(`/admin/rfqs/${rfqId}`);
}

export async function toggleSavedFactoryAction(formData: FormData) {
  const { user } = await requireRole(['buyer', 'admin'], '/buyer/saved');
  const factoryId = String(formData.get('factoryId') || '');
  const factorySlug = String(formData.get('factorySlug') || '');
  if (!factoryId) return;

  const supabase = await createSupabaseServerClient();
  const { data: existing } = await supabase
    .from('saved_factories')
    .select('factory_id')
    .eq('buyer_id', user.id)
    .eq('factory_id', factoryId)
    .maybeSingle();

  if (existing) {
    await supabase
      .from('saved_factories')
      .delete()
      .eq('buyer_id', user.id)
      .eq('factory_id', factoryId);
  } else {
    await supabase.from('saved_factories').insert({
      buyer_id: user.id,
      factory_id: factoryId,
    });
  }

  revalidatePath('/buyer/saved');
  if (factorySlug) {
    revalidatePath(`/factories/${factorySlug}`);
  }
}
