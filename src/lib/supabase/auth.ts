import { redirect } from 'next/navigation';
import type { Profile, UserRole } from '@/types/database';
import { isSupabaseConfigured } from './env';
import { createSupabaseServerClient } from './server';

export function getDashboardPathForRole(role: UserRole): string {
  switch (role) {
    case 'admin':
      return '/admin';
    case 'factory':
      return '/factory';
    case 'buyer':
    default:
      return '/buyer';
  }
}

export async function getCurrentUserProfile(): Promise<{
  user: { id: string; email: string | undefined } | null;
  profile: Profile | null;
}> {
  if (!isSupabaseConfigured()) {
    return { user: null, profile: null };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { user: null, profile: null };
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single<Profile>();

  return {
    user: { id: user.id, email: user.email },
    profile: profile ?? null,
  };
}

export async function requireAuth(nextPath?: string) {
  const { user, profile } = await getCurrentUserProfile();
  if (!user || !profile) {
    const target = nextPath ? `/login?next=${encodeURIComponent(nextPath)}` : '/login';
    redirect(target);
  }
  return { user, profile };
}

export async function requireRole(allowedRoles: UserRole[], nextPath?: string) {
  const { user, profile } = await requireAuth(nextPath);
  if (!allowedRoles.includes(profile.role)) {
    redirect(getDashboardPathForRole(profile.role));
  }
  return { user, profile };
}
