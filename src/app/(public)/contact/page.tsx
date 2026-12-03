import type { Metadata } from 'next';
import { Clock, Mail, MapPin } from 'lucide-react';
import { Container, Section } from '@/components/ui/container';
import { Card } from '@/components/ui/card';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';
import { WhatsAppLink } from '@/components/layout/whatsapp-link';
import { ContactForm } from '@/components/contact/contact-form';
import { siteConfig } from '@/config/site';

export const metadata: Metadata = {
  title: 'Contact Our Bangladesh Sourcing Desk',
  description: `Contact ${siteConfig.name} in Gazipur & Dhaka via email, web inquiry, or WhatsApp for verified factory sourcing, audits, and QC inspections.`,
  alternates: { canonical: '/contact' },
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ subject?: string }>;
}) {
  const sp = await searchParams;

  return (
    <Section surface="canvas" spacing="compact">
      <Container>
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Contact' }]} />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-[0.14em] text-brand-700 uppercase">
              Direct Communication
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Speak with our Gazipur &amp; Dhaka sourcing team
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-ink-muted sm:text-base">
              Have a question about factory audits, pre-shipment quality control, or sourcing from
              Bangladesh? Send a message or reach us directly on WhatsApp.
            </p>

            <Card className="mt-8 space-y-5 p-6">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold tracking-wide text-ink uppercase">
                    Local Operations
                  </p>
                  <p className="mt-0.5 text-sm text-ink-muted">
                    {siteConfig.contact.officeAddress}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold tracking-wide text-ink uppercase">Email</p>
                  <a
                    href={`mailto:${siteConfig.contact.email}`}
                    className="mt-0.5 block text-sm text-brand-800 hover:underline"
                  >
                    {siteConfig.contact.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold tracking-wide text-ink uppercase">
                    Office Hours
                  </p>
                  <p className="mt-0.5 text-sm text-ink-muted">
                    {siteConfig.contact.businessHours}
                  </p>
                </div>
              </div>

              <div className="border-t border-border pt-4">
                <WhatsAppLink variant="primary" size="md" className="w-full" />
              </div>
            </Card>
          </div>

          <div className="lg:col-span-7">
            <Card className="p-7 sm:p-8">
              <h2 className="font-display text-xl font-semibold text-ink">Send an Inquiry</h2>
              <p className="mt-1.5 mb-6 text-sm text-ink-muted">
                For product quotes with file uploads, use our dedicated{' '}
                <a href="/rfq" className="font-medium text-brand-800 underline">
                  multi-step RFQ form
                </a>
                .
              </p>
              <ContactForm defaultSubject={sp.subject} />
            </Card>
          </div>
        </div>
      </Container>
    </Section>
  );
}
