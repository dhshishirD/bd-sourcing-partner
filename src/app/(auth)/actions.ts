'use server';

import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { getDashboardPathForRole } from '@/lib/supabase/auth';
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
} from '@/lib/validations/auth';
import { siteConfig } from '@/config/site';
import { sendFactoryRegisteredAdminEmail } from '@/lib/email/templates';
import type { UserRole } from '@/types/database';

export interface AuthActionState {
  error?: string;
  success?: string;
  fieldErrors?: Record<string, string>;
}

function getSafeRedirectPath(nextPath: string | undefined, fallback: string): string {
  if (!nextPath) return fallback;
  if (!nextPath.startsWith('/') || nextPath.startsWith('//')) return fallback;
  return nextPath;
}

export async function loginAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  if (!isSupabaseConfigured()) {
    return {
      error:
        'Supabase is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.',
    };
  }

  const parsed = loginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
    next: formData.get('next') || undefined,
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      fieldErrors[key] = issue.message;
    }
    return { fieldErrors };
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    return { error: 'Invalid email or password. Please check your credentials and try again.' };
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', data.user.id)
    .single<{ role: UserRole }>();

  const defaultDestination = getDashboardPathForRole(profile?.role ?? 'buyer');
  const destination = getSafeRedirectPath(parsed.data.next, defaultDestination);
  redirect(destination);
}

export async function registerAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  if (!isSupabaseConfigured()) {
    return {
      error:
        'Supabase is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.',
    };
  }

  const parsed = registerSchema.safeParse({
    role: formData.get('role'),
    fullName: formData.get('fullName'),
    companyName: formData.get('companyName'),
    country: formData.get('country'),
    phone: formData.get('phone'),
    email: formData.get('email'),
    password: formData.get('password'),
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      fieldErrors[key] = issue.message;
    }
    return { fieldErrors };
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${siteConfig.url}/auth/callback`,
      data: {
        role: parsed.data.role, // Strictly 'buyer' | 'factory'; DB trigger enforces allowlist
        full_name: parsed.data.fullName,
        company_name: parsed.data.companyName,
        country: parsed.data.country,
        phone: parsed.data.phone,
      },
    },
  });

  if (error) {
    return { error: error.message };
  }

  if (parsed.data.role === 'factory') {
    await sendFactoryRegisteredAdminEmail({
      factoryName: parsed.data.companyName,
      ownerName: parsed.data.fullName,
      ownerEmail: parsed.data.email,
    });
  }

  if (data.session) {
    redirect(getDashboardPathForRole(parsed.data.role));
  }

  return {
    success:
      'Account created. Please check your inbox to verify your email address before signing in.',
  };
}

export async function forgotPasswordAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  if (!isSupabaseConfigured()) {
    return {
      error:
        'Supabase is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.',
    };
  }

  const parsed = forgotPasswordSchema.safeParse({
    email: formData.get('email'),
  });

  if (!parsed.success) {
    return {
      fieldErrors: {
        email: parsed.error.issues[0]?.message ?? 'Please enter a valid email address.',
      },
    };
  }

  const supabase = await createSupabaseServerClient();
  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${siteConfig.url}/auth/callback?next=/login`,
  });

  // Always return a generic message to avoid user enumeration
  return {
    success:
      'If an account exists for that email address, a password reset link has been sent.',
  };
}

export async function signOutAction() {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  }
  redirect('/');
}
