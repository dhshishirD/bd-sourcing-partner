import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import type { UserRole } from '@/types/database';
import { isSupabaseConfigured } from './env';

const PROTECTED_PREFIXES: { prefix: string; roles: UserRole[] }[] = [
  { prefix: '/admin', roles: ['admin'] },
  { prefix: '/factory', roles: ['factory', 'admin'] },
  { prefix: '/buyer', roles: ['buyer', 'admin'] },
];

function dashboardForRole(role: UserRole): string {
  if (role === 'admin') return '/admin';
  if (role === 'factory') return '/factory';
  return '/buyer';
}

export async function updateSessionAndGuardRoutes(request: NextRequest) {
  let response = NextResponse.next({ request });

  const pathname = request.nextUrl.pathname;
  const matchedGuard = PROTECTED_PREFIXES.find(
    ({ prefix }) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (!isSupabaseConfigured()) {
    // When Supabase credentials are not configured yet, block protected portals safely
    if (matchedGuard) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('error', 'supabase_not_configured');
      return NextResponse.redirect(loginUrl);
    }
    return response;
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (matchedGuard) {
    if (!user) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('next', pathname);
      return NextResponse.redirect(loginUrl);
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single<{ role: UserRole }>();

    const role = profile?.role;
    if (!role || !matchedGuard.roles.includes(role)) {
      const fallback = role ? dashboardForRole(role) : '/login';
      return NextResponse.redirect(new URL(fallback, request.url));
    }
  }

  return response;
}
