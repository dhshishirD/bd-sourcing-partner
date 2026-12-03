import { Container, Section } from '@/components/ui/container';
import { ButtonLink } from '@/components/ui/button';

export default function NotFound() {
  return (
    <Section surface="white" spacing="generous">
      <Container>
        <div className="mx-auto max-w-lg text-center">
          <p className="text-xs font-semibold tracking-[0.14em] text-brand-700 uppercase">404</p>
          <h1 className="mt-3 font-display text-3xl font-semibold text-ink sm:text-4xl">
            Page not found
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-ink-muted sm:text-base">
            The page you requested could not be found. Browse our verified Bangladesh factory
            directory or submit a sourcing inquiry directly.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <ButtonLink href="/" variant="primary">
              Back to Home
            </ButtonLink>
            <ButtonLink href="/factories" variant="outline">
              Browse Factories
            </ButtonLink>
          </div>
        </div>
      </Container>
    </Section>
  );
}
