import { NextResponse, type NextRequest } from 'next/server';
import { getCurrentUserProfile } from '@/lib/supabase/auth';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { toCsv } from '@/lib/security/csv';

export async function GET(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: 'Supabase not configured.' }, { status: 503 });
  }

  const { user, profile } = await getCurrentUserProfile();
  if (!user || profile?.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  }

  const type = request.nextUrl.searchParams.get('type');
  const admin = createSupabaseAdminClient();
  const dateStamp = new Date().toISOString().slice(0, 10);

  if (type === 'rfqs') {
    const { data } = await admin
      .from('rfqs')
      .select(
        'reference_code, title, status, quantity, target_price, currency, delivery_country_port, required_delivery_timeline, buyer_name, buyer_company, buyer_country, buyer_email, buyer_phone, created_at'
      )
      .order('created_at', { ascending: false });

    const rows = (data ?? []).map((r) => [
      r.reference_code,
      r.title,
      r.status,
      r.quantity,
      r.target_price,
      r.currency,
      r.delivery_country_port,
      r.required_delivery_timeline,
      r.buyer_name,
      r.buyer_company,
      r.buyer_country,
      r.buyer_email,
      r.buyer_phone,
      r.created_at,
    ]);

    const csv = toCsv(
      [
        'Reference',
        'Title',
        'Status',
        'Quantity',
        'Target Price',
        'Currency',
        'Destination Port',
        'Timeline',
        'Buyer Name',
        'Company',
        'Country',
        'Email',
        'Phone',
        'Created At',
      ],
      rows
    );

    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="rfqs-${dateStamp}.csv"`,
      },
    });
  }

  if (type === 'factories') {
    const { data } = await admin
      .from('factories')
      .select(
        'name, slug, city, status, is_featured, moq, lead_time_days, capacity, employees, certifications, verified_at, contact_email, contact_phone, created_at'
      )
      .order('created_at', { ascending: false });

    const rows = (data ?? []).map((f) => [
      f.name,
      f.slug,
      f.city,
      f.status,
      f.is_featured,
      f.moq,
      f.lead_time_days,
      f.capacity,
      f.employees,
      f.certifications,
      f.verified_at,
      f.contact_email,
      f.contact_phone,
      f.created_at,
    ]);

    const csv = toCsv(
      [
        'Name',
        'Slug',
        'City',
        'Status',
        'Featured',
        'MOQ',
        'Lead Time (Days)',
        'Capacity',
        'Employees',
        'Certifications',
        'Verified At',
        'Contact Email',
        'Contact Phone',
        'Created At',
      ],
      rows
    );

    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="factories-${dateStamp}.csv"`,
      },
    });
  }

  if (type === 'deals') {
    const { data } = await admin
      .from('deals')
      .select(
        'id, status, order_value, currency, commission_percent, commission_amount, paid_at, notes, created_at, rfqs(reference_code, title), factories(name)'
      )
      .order('created_at', { ascending: false });

    const rows = (data ?? []).map((d) => {
      const rfq = d.rfqs as unknown as { reference_code?: string; title?: string } | null;
      const factory = d.factories as unknown as { name?: string } | null;
      return [
        d.id,
        rfq?.reference_code ?? '',
        rfq?.title ?? '',
        factory?.name ?? '',
        d.status,
        d.order_value,
        d.currency,
        d.commission_percent,
        d.commission_amount,
        d.paid_at,
        d.notes,
        d.created_at,
      ];
    });

    const csv = toCsv(
      [
        'Deal ID',
        'RFQ Reference',
        'RFQ Title',
        'Factory',
        'Status',
        'Order Value',
        'Currency',
        'Commission %',
        'Commission Amount',
        'Paid At',
        'Notes',
        'Created At',
      ],
      rows
    );

    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="deals-${dateStamp}.csv"`,
      },
    });
  }

  return NextResponse.json({ error: 'Invalid export type. Use rfqs, factories, or deals.' }, { status: 400 });
}
