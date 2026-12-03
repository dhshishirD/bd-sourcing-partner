import type { Metadata } from 'next';
import Image from 'next/image';
import { ArrowRight, MapPin, ShieldCheck } from 'lucide-react';
import { Container, Section } from '@/components/ui/container';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ButtonLink } from '@/components/ui/button';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';
import { siteConfig } from '@/config/site';

export const metadata: Metadata = {
  title: 'About Us — Gazipur & Dhaka Sourcing Partner',
  description: `Learn about ${siteConfig.name}, our physical factory verification standard across Gazipur, Dhaka, Savar, and Narayanganj, and our transparent B2B agency model.`,
  alternates: { canonical: '/about' },
};

const clusters = [
  {
    name: 'Gazipur (Tongi, Konabari, Kaliakoir)',
    focus: 'Vertically integrated knitwear, sweaters, denim, pharmaceuticals, ceramics & footwear.',
  },
  {
    name: 'Savar & Ashulia',
    focus: 'Compliant woven garment factories, Hemayetpur Leather Estate & Savar API Park.',
  },
  {
    name: 'Narayanganj (Fatullah, Rupganj)',
    focus: 'Flexible low-MOQ knitwear units, yarn dyeing, and export jute mills.',
  },
  {
    name: 'Dhaka City & Uttara',
    focus: 'Export merchandising, sample consolidation, buyer visits & international airport hub.',
  },
];

export default function AboutPage() {
  return (
    <>
      <Section surface="white" spacing="compact" className="border-b border-border/70">
        <Container>
          <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'About Us' }]} />

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <Badge variant="verified" className="mb-4">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Based in Gazipur &amp; Dhaka, Bangladesh
              </Badge>
              <h1 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                Built to bring physical accountability to Bangladesh B2B sourcing
              </h1>
              <p className="mt-5 text-base leading-relaxed text-ink-muted">
                {siteConfig.name} is an independent sourcing agency and verified manufacturer
                network headquartered near Bangladesh’s core industrial belt in Gazipur and Dhaka.
              </p>
              <p className="mt-4 text-base leading-relaxed text-ink-muted">
                Overseas brands love Bangladesh’s manufacturing depth and cost competitiveness, yet
                many struggle to distinguish real export factories from unvetted middlemen. We bridge
                that gap personally—visiting factory floors, auditing paperwork, photographing real
                lines, and staying accountable through sampling and pre-shipment quality control.
              </p>
            </div>

            <div className="lg:col-span-5">
              <Card className="overflow-hidden">
                <div className="relative aspect-[4/3] w-full bg-subtle">
                  <Image
                    src="/images/visit-qc-inspection.jpg"
                    alt="On-site quality control and sample inspection in Bangladesh"
                    fill
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover"
                  />
                </div>
                <div className="p-5">
                  <p className="text-xs font-semibold tracking-wide text-brand-800 uppercase">
                    Founder-Led Verification
                  </p>
                  <p className="mt-1 text-sm text-ink-muted">
                    No pay-to-play badges. Every factory must pass our local inspection before
                    receiving buyer inquiries.
                  </p>
                </div>
              </Card>
            </div>
          </div>
        </Container>
      </Section>

      <Section surface="canvas" spacing="compact">
        <Container>
          <h2 className="font-display text-2xl font-semibold text-ink">
            Industrial clusters we cover in person
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-ink-muted sm:text-base">
            Because we operate inside the Dhaka–Gazipur manufacturing corridor, we can reach most
            verified facilities within 45–90 minutes for audits, sample sign-offs, and unannounced
            production inspections.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
            {clusters.map((cluster) => (
              <Card key={cluster.name} className="p-6">
                <div className="flex items-center gap-2 text-sm font-semibold text-brand-900">
                  <MapPin className="h-4 w-4 text-brand-700" aria-hidden="true" />
                  {cluster.name}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">{cluster.focus}</p>
              </Card>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <ButtonLink href="/rfq" variant="primary" size="lg">
              Start an RFQ
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
            <ButtonLink href="/contact" variant="outline" size="lg">
              Contact Our Dhaka Desk
            </ButtonLink>
          </div>
        </Container>
      </Section>
    </>
  );
}
