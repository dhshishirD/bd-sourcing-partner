import { NextResponse, type NextRequest } from 'next/server';
import { getCurrentUserProfile } from '@/lib/supabase/auth';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { isSupabaseConfigured } from '@/lib/supabase/env';

/**
 * Generates a short-lived signed download URL for private-docs files
 * strictly after verifying the caller's role and ownership/match relationship.
 */
export async function GET(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: 'Storage is not configured.' }, { status: 503 });
  }

  const { user, profile } = await getCurrentUserProfile();
  if (!user || !profile) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const path = request.nextUrl.searchParams.get('path');
  if (!path || path.includes('..') || path.startsWith('/')) {
    return NextResponse.json({ error: 'Invalid file path.' }, { status: 400 });
  }

  const admin = createSupabaseAdminClient();
  let authorized = profile.role === 'admin';

  if (!authorized && path.startsWith('rfqs/')) {
    const { data: fileRow } = await admin
      .from('rfq_files')
      .select('rfq_id')
      .eq('storage_path', path)
      .single<{ rfq_id: string }>();

    if (fileRow) {
      if (profile.role === 'buyer') {
        const { data: rfq } = await admin
          .from('rfqs')
          .select('id')
          .eq('id', fileRow.rfq_id)
          .eq('buyer_id', user.id)
          .single();
        authorized = Boolean(rfq);
      } else if (profile.role === 'factory') {
        const { data: match } = await admin
          .from('rfq_matches')
          .select('id, factories!inner(owner_id)')
          .eq('rfq_id', fileRow.rfq_id)
          .eq('factories.owner_id', user.id)
          .limit(1)
          .single();
        authorized = Boolean(match);
      }
    }
  }

  if (!authorized) {
    return NextResponse.json({ error: 'Access denied.' }, { status: 403 });
  }

  const { data: signed, error } = await admin.storage
    .from('private-docs')
    .createSignedUrl(path, 300);

  if (error || !signed?.signedUrl) {
    return NextResponse.json({ error: 'File could not be retrieved.' }, { status: 404 });
  }

  return NextResponse.redirect(signed.signedUrl);
}
