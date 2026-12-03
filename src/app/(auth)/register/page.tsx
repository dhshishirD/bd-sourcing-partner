import type { Metadata } from 'next';
import Link from 'next/link';
import { Container, Section } from '@/components/ui/container';
import { Card } from '@/components/ui/card';
import { RegisterForm } from '@/components/auth/register-form';
import { siteConfig } from '@/config/site';

export const metadata: Metadata = {
  title: 'Create Account',
  description: `Register as an overseas buyer or a Bangladesh manufacturer on ${siteConfig.name}.`,
  robots: { index: false, follow: false },
};

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const params = await searchParams;
  const defaultRole = params.role === 'factory' ? 'factory' : 'buyer';

  return (
    <Section surface="canvas" spacing="default">
      <Container>
        <div className="mx-auto max-w-xl">
          <div className="mb-8 text-center">
            <p className="text-xs font-semibold tracking-[0.14em] text-brand-700 uppercase">
              Join the Verified Network
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold text-ink">
              Create your account
            </h1>
            <p className="mt-2 text-sm text-ink-muted">
              Register as an international buyer to manage RFQs, or apply as a Bangladesh factory
              for physical verification.
            </p>
          </div>

          <Card className="p-7 sm:p-8">
            <RegisterForm defaultRole={defaultRole} />

            <p className="mt-6 border-t border-border pt-5 text-center text-sm text-ink-muted">
              Already have an account?{' '}
              <Link href="/login" className="font-medium text-brand-800 hover:text-brand-950">
                Sign in
              </Link>
            </p>
          </Card>
        </div>
      </Container>
    </Section>
  );
}
