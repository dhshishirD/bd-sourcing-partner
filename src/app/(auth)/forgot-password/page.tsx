import type { Metadata } from 'next';
import Link from 'next/link';
import { Container, Section } from '@/components/ui/container';
import { Card } from '@/components/ui/card';
import { ForgotPasswordForm } from '@/components/auth/forgot-password-form';

export const metadata: Metadata = {
  title: 'Reset Password',
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  return (
    <Section surface="canvas" spacing="default">
      <Container>
        <div className="mx-auto max-w-md">
          <div className="mb-8 text-center">
            <p className="text-xs font-semibold tracking-[0.14em] text-brand-700 uppercase">
              Account Recovery
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold text-ink">
              Reset your password
            </h1>
            <p className="mt-2 text-sm text-ink-muted">
              Enter your registered work email and we will send a password recovery link.
            </p>
          </div>

          <Card className="p-7 sm:p-8">
            <ForgotPasswordForm />

            <p className="mt-6 border-t border-border pt-5 text-center text-sm text-ink-muted">
              Remembered your password?{' '}
              <Link href="/login" className="font-medium text-brand-800 hover:text-brand-950">
                Return to sign in
              </Link>
            </p>
          </Card>
        </div>
      </Container>
    </Section>
  );
}
