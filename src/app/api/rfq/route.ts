import { NextResponse, type NextRequest } from 'next/server';
import { fullRfqSchema } from '@/lib/validations/rfq';
import { sanitizeFileName, validateRfqFiles } from '@/lib/security/files';
import { verifyTurnstileToken } from '@/lib/security/turnstile';
import { checkRateLimit } from '@/lib/security/rate-limit';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { sendNewRfqAdminEmail, sendNewRfqBuyerEmail } from '@/lib/email/templates';
import { FALLBACK_INDUSTRIES } from '@/lib/data/fallback';

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get('cf-connecting-ip') ||
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      'unknown';

    const rate = checkRateLimit(`rfq:${ip}`, 6, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many inquiries submitted recently. Please wait ${rate.retryAfterSeconds} seconds and try again.`,
        },
        { status: 429 }
      );
    }

    const formData = await request.formData();
    const rawPayload = formData.get('payload');
    if (typeof rawPayload !== 'string') {
      return NextResponse.json({ error: 'Invalid RFQ submission payload.' }, { status: 400 });
    }

    let jsonPayload: unknown;
    try {
      jsonPayload = JSON.parse(rawPayload);
    } catch {
      return NextResponse.json({ error: 'Malformed RFQ JSON payload.' }, { status: 400 });
    }

    const parsed = fullRfqSchema.safeParse(jsonPayload);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        fieldErrors[String(issue.path[0] ?? 'form')] = issue.message;
      }
      return NextResponse.json(
        { error: 'Please review the highlighted fields before submitting.', fieldErrors },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // Anti-spam verification (Cloudflare Turnstile)
    const turnstile = await verifyTurnstileToken(data.turnstileToken, ip);
    if (!turnstile.ok) {
      return NextResponse.json({ error: turnstile.error }, { status: 400 });
    }

    // Validate uploaded files (max 5 files, 10MB each, strict MIME + extension allowlist)
    const uploadedFiles = formData
      .getAll('files')
      .filter((item): item is File => item instanceof File && item.size > 0);

    const fileCheck = validateRfqFiles(uploadedFiles);
    if (!fileCheck.valid) {
      return NextResponse.json({ error: fileCheck.error }, { status: 400 });
    }

    // Graceful preview mode if Supabase env is not configured yet
    if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      const previewCode = `RFQ-DEMO-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
      const matchedIndustry = FALLBACK_INDUSTRIES.find((i) => i.slug === data.industrySlug);
      await Promise.allSettled([
        sendNewRfqBuyerEmail({
          buyerEmail: data.buyerEmail,
          buyerName: data.buyerName,
          referenceCode: previewCode,
          title: data.title,
          quantity: data.quantity,
          industryName: matchedIndustry?.name ?? data.industrySlug,
        }),
        sendNewRfqAdminEmail({
          referenceCode: previewCode,
          title: data.title,
          buyerName: data.buyerName,
          buyerCompany: data.buyerCompany,
          buyerCountry: data.buyerCountry,
          buyerEmail: data.buyerEmail,
          quantity: data.quantity,
          industryName: matchedIndustry?.name ?? data.industrySlug,
        }),
      ]);

      return NextResponse.json({
        referenceCode: previewCode,
        filesUploaded: uploadedFiles.length,
        previewMode: true,
      });
    }

    // Check if the buyer is currently signed in
    let buyerId: string | null = null;
    try {
      const serverSupabase = await createSupabaseServerClient();
      const {
        data: { user },
      } = await serverSupabase.auth.getUser();
      buyerId = user?.id ?? null;
    } catch {
      buyerId = null;
    }

    const admin = createSupabaseAdminClient();

    // Resolve industry ID
    const { data: industryRow } = await admin
      .from('industries')
      .select('id, name')
      .eq('slug', data.industrySlug)
      .single<{ id: string; name: string }>();

    const extraFactoryNote = data.preferredFactorySlug
      ? `Buyer requested quote referencing factory slug: ${data.preferredFactorySlug}`
      : null;

    const { data: insertedRfq, error: insertError } = await admin
      .from('rfqs')
      .insert({
        buyer_id: buyerId,
        title: data.title,
        industry_id: industryRow?.id ?? null,
        description: data.description,
        target_price: data.targetPrice,
        currency: data.currency,
        quantity: data.quantity,
        moq_flexibility: data.moqFlexibility,
        private_label: data.privateLabel,
        packaging_requirements: data.packagingRequirements || null,
        certifications_needed: data.certificationsNeeded,
        sample_needed: data.sampleNeeded,
        delivery_country_port: data.deliveryCountryPort,
        required_delivery_timeline: data.requiredDeliveryTimeline,
        buyer_name: data.buyerName,
        buyer_company: data.buyerCompany,
        buyer_country: data.buyerCountry,
        buyer_email: data.buyerEmail,
        buyer_phone: data.buyerPhone,
        buyer_website: data.buyerWebsite || null,
        referral_source: data.referralSource || null,
        consent_accepted: data.consentAccepted,
        admin_notes: extraFactoryNote,
        status: 'new',
      })
      .select('id, reference_code')
      .single<{ id: string; reference_code: string }>();

    if (insertError || !insertedRfq) {
      console.error('[RFQ insert error]', insertError?.message);
      return NextResponse.json(
        { error: 'Unable to submit your RFQ right now. Please try again shortly.' },
        { status: 500 }
      );
    }

    // Upload attachments to private-docs bucket
    let filesUploaded = 0;
    for (const file of uploadedFiles) {
      const cleanName = sanitizeFileName(file.name);
      const storagePath = `rfqs/${insertedRfq.id}/${crypto.randomUUID()}-${cleanName}`;
      const buffer = new Uint8Array(await file.arrayBuffer());

      const { error: uploadError } = await admin.storage
        .from('private-docs')
        .upload(storagePath, buffer, {
          contentType: file.type,
          upsert: false,
        });

      if (!uploadError) {
        await admin.from('rfq_files').insert({
          rfq_id: insertedRfq.id,
          storage_path: storagePath,
          file_name: cleanName,
          mime_type: file.type,
          size_bytes: file.size,
        });
        filesUploaded += 1;
      } else {
        console.error('[RFQ file upload error]', uploadError.message);
      }
    }

    await admin.from('audit_log').insert({
      actor_id: buyerId,
      action: 'rfq.submitted',
      entity_type: 'rfq',
      entity_id: insertedRfq.id,
      metadata: {
        reference_code: insertedRfq.reference_code,
        files_uploaded: filesUploaded,
      },
    });

    // Send confirmation to buyer + alert to admin
    const industryName = industryRow?.name ?? data.industrySlug;
    await Promise.allSettled([
      sendNewRfqBuyerEmail({
        buyerEmail: data.buyerEmail,
        buyerName: data.buyerName,
        referenceCode: insertedRfq.reference_code,
        title: data.title,
        quantity: data.quantity,
        industryName,
      }),
      sendNewRfqAdminEmail({
        referenceCode: insertedRfq.reference_code,
        title: data.title,
        buyerName: data.buyerName,
        buyerCompany: data.buyerCompany,
        buyerCountry: data.buyerCountry,
        buyerEmail: data.buyerEmail,
        quantity: data.quantity,
        industryName,
      }),
    ]);

    return NextResponse.json({
      id: insertedRfq.id,
      referenceCode: insertedRfq.reference_code,
      filesUploaded,
      previewMode: false,
    });
  } catch (err) {
    console.error('[RFQ POST exception]', err);
    return NextResponse.json(
      { error: 'An unexpected error occurred while submitting your RFQ.' },
      { status: 500 }
    );
  }
}
