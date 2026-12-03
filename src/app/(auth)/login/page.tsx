import type { Metadata } from 'next';
import Link from 'next/link';
import { Container, Section } from '@/components/ui/container';
import { Card } from '@/components/ui/card';
import { LoginForm } from '@/components/auth/login-form';
import { siteConfig } from '@/config/site';

export const metadata: Metadata = {
  title: 'Sign In',
  description: `Sign in to your ${siteConfig.name} buyer, factory, or administrator account.`,
  robots: { index: false, follow: false },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;

  return (
    <Section surface="canvas" spacing="default">
      <Container>
        <div className="mx-auto max-w-md">
          <div className="mb-8 text-center">
            <p className="text-xs font-semibold tracking-[0.14em] text-brand-700 uppercase">
              Account Access
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold text-ink">
              Sign in to {siteConfig.name}
            </h1>
            <p className="mt-2 text-sm text-ink-muted">
              Access your RFQ tracker, factory profile, or verification workspace.
            </p>
          </div>

          <Card className="p-7 sm:p-8">
            {params.error === 'supabase_not_configured' && (
              <div className="mb-5 rounded-xl border border-accent-200 bg-accent-50 px-4 py-3 text-xs leading-relaxed text-accent-700">
                Supabase environment variables are not configured yet. Copy{' '}
                <code className="font-mono">.env.example</code> to{' '}
                <code className="font-mono">.env.local</code> and add your Supabase project keys.
              </div>
            )}

            <LoginForm nextPath={params.next} />

            <p className="mt-6 border-t border-border pt-5 text-center text-sm text-ink-muted">
              New to {siteConfig.name}?{' '}
              <Link
                href="/register"
                className="font-medium text-brand-800 hover:text-brand-950"
              >
                Create an account
              </Link>
            </p>
          </Card>
        </div>
      </Container>
    </Section>
  );
}
