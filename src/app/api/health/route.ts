import { NextResponse } from 'next/server';
import { siteConfig } from '@/config/site';
import { isSupabaseConfigured } from '@/lib/supabase/env';

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    service: siteConfig.name,
    supabaseConfigured: isSupabaseConfigured(),
    timestamp: new Date().toISOString(),
  });
}
