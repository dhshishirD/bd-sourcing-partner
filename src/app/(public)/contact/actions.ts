'use server';

import { headers } from 'next/headers';
import { z } from 'zod';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { checkRateLimit } from '@/lib/security/rate-limit';

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your full name.').max(120),
  company: z.string().trim().max(160).optional(),
  email: z.string().trim().email('Please enter a valid email address.'),
  phone: z.string().trim().max(40).optional(),
  country: z.string().trim().max(80).optional(),
  subject: z.string().trim().min(3, 'Please enter a subject.').max(180),
  message: z.string().trim().min(15, 'Please include at least 15 characters in your message.').max(4000),
});

export interface ContactActionState {
  error?: string;
  success?: string;
  fieldErrors?: Record<string, string>;
}

export async function submitContactAction(
  _prevState: ContactActionState,
  formData: FormData
): Promise<ContactActionState> {
  // Basic honeypot anti-spam trap
  if (formData.get('website_hp')) {
    return { success: 'Thank you. Your inquiry has been received.' };
  }

  const hdrs = await headers();
  const ip =
    hdrs.get('cf-connecting-ip') ||
    hdrs.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown';
  const rate = checkRateLimit(`contact:${ip}`, 5, 15 * 60 * 1000);
  if (!rate.allowed) {
    return {
      error: `Too many messages sent recently. Please wait ${rate.retryAfterSeconds} seconds and try again.`,
    };
  }

  const parsed = contactSchema.safeParse({
    name: formData.get('name'),
    company: formData.get('company') || undefined,
    email: formData.get('email'),
    phone: formData.get('phone') || undefined,
    country: formData.get('country') || undefined,
    subject: formData.get('subject'),
    message: formData.get('message'),
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[String(issue.path[0] ?? 'form')] = issue.message;
    }
    return { fieldErrors };
  }

  if (isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    try {
      const admin = createSupabaseAdminClient();
      const { error } = await admin.from('contact_inquiries').insert({
        name: parsed.data.name,
        company: parsed.data.company ?? null,
        email: parsed.data.email,
        phone: parsed.data.phone ?? null,
        country: parsed.data.country ?? null,
        subject: parsed.data.subject,
        message: parsed.data.message,
      });
      if (error) {
        return { error: 'Could not save your inquiry right now. Please try WhatsApp or email.' };
      }
    } catch {
      return { error: 'Could not save your inquiry right now. Please try WhatsApp or email.' };
    }
  }

  return {
    success:
      'Thank you for reaching out. Our Gazipur & Dhaka sourcing desk will reply within one business day.',
  };
}
