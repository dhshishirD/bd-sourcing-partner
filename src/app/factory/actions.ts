'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireRole } from '@/lib/supabase/auth';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { sanitizeFileName } from '@/lib/security/files';
import {
  sendFactoryRegisteredAdminEmail,
  sendQuoteSubmittedAdminEmail,
} from '@/lib/email/templates';
import { siteConfig } from '@/config/site';

const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

const factoryProfileSchema = z.object({
  name: z.string().trim().min(2).max(160),
  description: z.string().trim().min(20).max(4000),
  address: z.string().trim().min(5).max(300),
  city: z.string().trim().min(2).max(80),
  yearEstablished: z.coerce.number().int().min(1950).max(2100).optional().nullable(),
  employees: z.coerce.number().int().min(1).max(200000).optional().nullable(),
  capacity: z.string().trim().max(160).optional().default(''),
  moq: z.coerce.number().int().min(1).max(10_000_000).optional().nullable(),
  leadTimeDays: z.coerce.number().int().min(1).max(365).optional().nullable(),
  contactEmail: z.string().trim().email(),
  contactPhone: z.string().trim().min(6).max(40),
  industryIds: z.array(z.string().uuid()).min(1),
  certifications: z.array(z.string().trim()).default([]),
});

export async function saveFactoryProfileAction(formData: FormData) {
  const { user, profile } = await requireRole(['factory', 'admin'], '/factory');
  const supabase = await createSupabaseServerClient();

  const parseOptInt = (v: FormDataEntryValue | null) => {
    if (!v || String(v).trim() === '') return null;
    const n = Number.parseInt(String(v), 10);
    return Number.isFinite(n) ? n : null;
  };

  const parsed = factoryProfileSchema.safeParse({
    name: formData.get('name'),
    description: formData.get('description'),
    address: formData.get('address'),
    city: formData.get('city'),
    yearEstablished: parseOptInt(formData.get('yearEstablished')),
    employees: parseOptInt(formData.get('employees')),
    capacity: String(formData.get('capacity') || ''),
    moq: parseOptInt(formData.get('moq')),
    leadTimeDays: parseOptInt(formData.get('leadTimeDays')),
    contactEmail: formData.get('contactEmail'),
    contactPhone: formData.get('contactPhone'),
    industryIds: formData.getAll('industryIds').map(String).filter(Boolean),
    certifications: formData.getAll('certifications').map(String).filter(Boolean),
  });

  if (!parsed.success) return;

  const { data: existing } = await supabase
    .from('factories')
    .select('id, slug')
    .eq('owner_id', user.id)
    .maybeSingle<{ id: string; slug: string }>();

  let factoryId = existing?.id;

  if (existing) {
    await supabase
      .from('factories')
      .update({
        name: parsed.data.name,
        description: parsed.data.description,
        address: parsed.data.address,
        city: parsed.data.city,
        year_established: parsed.data.yearEstablished,
        employees: parsed.data.employees,
        capacity: parsed.data.capacity,
        moq: parsed.data.moq,
        lead_time_days: parsed.data.leadTimeDays,
        certifications: parsed.data.certifications,
        contact_email: parsed.data.contactEmail,
        contact_phone: parsed.data.contactPhone,
      })
      .eq('id', existing.id)
      .eq('owner_id', user.id);
  } else {
    const slug = `${slugify(parsed.data.name)}-${Math.random().toString(36).slice(2, 6)}`;
    const { data: created } = await supabase
      .from('factories')
      .insert({
        owner_id: user.id,
        name: parsed.data.name,
        slug,
        description: parsed.data.description,
        address: parsed.data.address,
        city: parsed.data.city,
        year_established: parsed.data.yearEstablished,
        employees: parsed.data.employees,
        capacity: parsed.data.capacity,
        moq: parsed.data.moq,
        lead_time_days: parsed.data.leadTimeDays,
        certifications: parsed.data.certifications,
        contact_email: parsed.data.contactEmail,
        contact_phone: parsed.data.contactPhone,
        status: 'pending',
        is_featured: false,
      })
      .select('id')
      .single<{ id: string }>();

    factoryId = created?.id;

    if (factoryId) {
      await sendFactoryRegisteredAdminEmail({
        factoryName: parsed.data.name,
        ownerName: profile.full_name || 'Factory Owner',
        ownerEmail: parsed.data.contactEmail,
        city: parsed.data.city,
      });
    }
  }

  if (factoryId) {
    await supabase.from('factory_industries').delete().eq('factory_id', factoryId);
    await supabase.from('factory_industries').insert(
      parsed.data.industryIds.map((industryId) => ({
        factory_id: factoryId,
        industry_id: industryId,
      }))
    );
  }

  revalidatePath('/factory');
  revalidatePath('/admin/factories');
}

export async function uploadFactoryPhotoAction(formData: FormData) {
  const { user } = await requireRole(['factory', 'admin'], '/factory');
  const supabase = await createSupabaseServerClient();

  const file = formData.get('photo');
  const caption = String(formData.get('caption') || '').trim();
  const photoType = String(formData.get('photoType') || 'facility');

  if (
    !(file instanceof File) ||
    file.size === 0 ||
    file.size > MAX_IMAGE_SIZE ||
    !ALLOWED_IMAGE_MIMES.has(file.type)
  ) {
    return;
  }

  const { data: factory } = await supabase
    .from('factories')
    .select('id')
    .eq('owner_id', user.id)
    .single<{ id: string }>();

  if (!factory) return;

  const cleanName = sanitizeFileName(file.name);
  const path = `${user.id}/factory-${factory.id}/${crypto.randomUUID()}-${cleanName}`;
  const bytes = new Uint8Array(await file.arrayBuffer());

  const { error: uploadError } = await supabase.storage
    .from('public-media')
    .upload(path, bytes, { contentType: file.type, upsert: false });

  if (uploadError) return;

  const { data: publicUrl } = supabase.storage.from('public-media').getPublicUrl(path);

  await supabase.from('factory_photos').insert({
    factory_id: factory.id,
    storage_path: publicUrl.publicUrl,
    caption: caption || null,
    photo_type: ['facility', 'production', 'certificate'].includes(photoType)
      ? photoType
      : 'facility',
  });

  revalidatePath('/factory');
}

export async function deleteFactoryPhotoAction(formData: FormData) {
  const { user } = await requireRole(['factory', 'admin'], '/factory');
  const photoId = String(formData.get('photoId') || '');
  if (!photoId) return;

  const supabase = await createSupabaseServerClient();
  const { data: factory } = await supabase
    .from('factories')
    .select('id')
    .eq('owner_id', user.id)
    .single<{ id: string }>();

  if (!factory) return;
  await supabase.from('factory_photos').delete().eq('id', photoId).eq('factory_id', factory.id);
  revalidatePath('/factory');
}

const createProductSchema = z.object({
  title: z.string().trim().min(3).max(160),
  industryId: z.string().uuid().optional().nullable(),
  description: z.string().trim().min(10).max(3000),
  moq: z.coerce.number().int().positive().optional().nullable(),
  priceRange: z.string().trim().max(80).optional().default(''),
});

export async function createProductAction(formData: FormData) {
  const { user } = await requireRole(['factory', 'admin'], '/factory/products');
  const supabase = await createSupabaseServerClient();

  const { data: factory } = await supabase
    .from('factories')
    .select('id')
    .eq('owner_id', user.id)
    .single<{ id: string }>();
  if (!factory) return;

  const rawMoq = formData.get('moq');
  const parsed = createProductSchema.safeParse({
    title: formData.get('title'),
    industryId: String(formData.get('industryId') || '') || null,
    description: formData.get('description'),
    moq: rawMoq && String(rawMoq).trim() !== '' ? Number.parseInt(String(rawMoq), 10) : null,
    priceRange: String(formData.get('priceRange') || ''),
  });

  if (!parsed.success) return;

  const images: string[] = [];
  const imageFile = formData.get('image');
  if (
    imageFile instanceof File &&
    imageFile.size > 0 &&
    imageFile.size <= MAX_IMAGE_SIZE &&
    ALLOWED_IMAGE_MIMES.has(imageFile.type)
  ) {
    const cleanName = sanitizeFileName(imageFile.name);
    const path = `${user.id}/products/${crypto.randomUUID()}-${cleanName}`;
    const bytes = new Uint8Array(await imageFile.arrayBuffer());
    const { error: uploadError } = await supabase.storage
      .from('public-media')
      .upload(path, bytes, { contentType: imageFile.type });
    if (!uploadError) {
      const { data: pub } = supabase.storage.from('public-media').getPublicUrl(path);
      images.push(pub.publicUrl);
    }
  }

  const slug = `${slugify(parsed.data.title)}-${Math.random().toString(36).slice(2, 6)}`;
  await supabase.from('products').insert({
    factory_id: factory.id,
    industry_id: parsed.data.industryId,
    title: parsed.data.title,
    slug,
    description: parsed.data.description,
    images,
    moq: parsed.data.moq,
    price_range: parsed.data.priceRange || null,
    status: 'published',
  });

  revalidatePath('/factory/products');
  revalidatePath('/products');
}

export async function deleteProductAction(formData: FormData) {
  const { user } = await requireRole(['factory', 'admin'], '/factory/products');
  const productId = String(formData.get('productId') || '');
  if (!productId) return;

  const supabase = await createSupabaseServerClient();
  const { data: factory } = await supabase
    .from('factories')
    .select('id')
    .eq('owner_id', user.id)
    .single<{ id: string }>();
  if (!factory) return;

  await supabase.from('products').delete().eq('id', productId).eq('factory_id', factory.id);
  revalidatePath('/factory/products');
  revalidatePath('/products');
}

const submitQuoteSchema = z.object({
  rfqId: z.string().uuid(),
  unitPrice: z.coerce.number().nonnegative(),
  currency: z.enum(siteConfig.currencies).default('USD'),
  moq: z.coerce.number().int().positive(),
  leadTimeDays: z.coerce.number().int().positive().max(365),
  validUntil: z.string().optional().nullable(),
  notes: z.string().trim().max(2500).optional().default(''),
});

export async function submitQuoteAction(formData: FormData) {
  const { user } = await requireRole(['factory', 'admin'], '/factory/rfqs');
  const supabase = await createSupabaseServerClient();

  const parsed = submitQuoteSchema.safeParse({
    rfqId: formData.get('rfqId'),
    unitPrice: formData.get('unitPrice'),
    currency: formData.get('currency') || 'USD',
    moq: formData.get('moq'),
    leadTimeDays: formData.get('leadTimeDays'),
    validUntil: String(formData.get('validUntil') || '') || null,
    notes: String(formData.get('notes') || ''),
  });

  if (!parsed.success) return;

  const { data: factory } = await supabase
    .from('factories')
    .select('id, name')
    .eq('owner_id', user.id)
    .single<{ id: string; name: string }>();

  if (!factory) return;

  const { error } = await supabase.from('quotes').insert({
    rfq_id: parsed.data.rfqId,
    factory_id: factory.id,
    unit_price: parsed.data.unitPrice,
    currency: parsed.data.currency,
    moq: parsed.data.moq,
    lead_time_days: parsed.data.leadTimeDays,
    valid_until: parsed.data.validUntil,
    notes: parsed.data.notes || null,
    status: 'submitted',
  });

  if (error) return;

  await supabase
    .from('rfq_matches')
    .update({ status: 'quoted' })
    .eq('rfq_id', parsed.data.rfqId)
    .eq('factory_id', factory.id);

  // Notify admin about submitted quote
  const admin = createSupabaseAdminClient();
  const { data: rfq } = await admin
    .from('rfqs')
    .select('reference_code, title')
    .eq('id', parsed.data.rfqId)
    .single<{ reference_code: string; title: string }>();

  if (rfq) {
    await sendQuoteSubmittedAdminEmail({
      factoryName: factory.name,
      referenceCode: rfq.reference_code,
      title: rfq.title,
      unitPrice: parsed.data.unitPrice,
      currency: parsed.data.currency,
      moq: parsed.data.moq,
      leadTimeDays: parsed.data.leadTimeDays,
    });
  }

  revalidatePath('/factory/rfqs');
  revalidatePath(`/admin/rfqs/${parsed.data.rfqId}`);
}

export async function sendFactoryMessageAction(formData: FormData) {
  const { user } = await requireRole(['factory', 'admin'], '/factory/rfqs');
  const rfqId = String(formData.get('rfqId') || '');
  const body = String(formData.get('body') || '').trim();
  if (!rfqId || !body) return;

  const supabase = await createSupabaseServerClient();
  const { data: factory } = await supabase
    .from('factories')
    .select('id')
    .eq('owner_id', user.id)
    .single<{ id: string }>();

  if (!factory) return;

  await supabase.from('messages').insert({
    rfq_id: rfqId,
    factory_id: factory.id,
    sender_id: user.id,
    sender_role: 'factory',
    channel: 'factory_admin',
    body,
  });

  revalidatePath('/factory/rfqs');
  revalidatePath(`/admin/rfqs/${rfqId}`);
}
