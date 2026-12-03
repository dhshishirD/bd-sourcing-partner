import Image from 'next/image';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { Container, Section, SectionHeading } from '@/components/ui/container';
import { ButtonLink } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { IndustryIcon } from '@/components/ui/industry-icon';
import { FactoryCard } from '@/components/factories/factory-card';
import { FaqAccordion } from '@/components/marketing/faq-accordion';
import { WhatsAppLink } from '@/components/layout/whatsapp-link';
import { JsonLd } from '@/components/seo/json-ld';
import { buildFaqPageJsonLd } from '@/lib/seo/json-ld';
import {
  getActiveIndustries,
  getFeaturedFactories,
  getPublishedFaqs,
} from '@/lib/data/public';
import { siteConfig } from '@/config/site';

const howItWorksSteps = [
  {
    step: '01',
    title: 'Submit Your RFQ',
    description:
      'Share product specs, target quantity, certifications, reference files, and destination port through our structured 4-step inquiry form.',
  },
  {
    step: '02',
    title: 'On-Ground Matching',
    description:
      'Our Gazipur & Dhaka team reviews technical feasibility and matches your brief only to physically inspected, export-ready factories.',
  },
  {
    step: '03',
    title: 'Review Vetted Quotes & Samples',
    description:
      'Compare transparent FOB pricing, MOQs, and lead times through the platform, and approve physical pre-production samples before bulk orders.',
  },
  {
    step: '04',
    title: 'Production QC & Shipment',
    description:
      'Optional in-line checks and pre-shipment AQL inspections ensure your goods match approved specs before leaving Chattogram or Dhaka.',
  },
];

const visitProofCards = [
  {
    src: '/images/visit-factory-floor.jpg',
    alt: 'Compliant garment manufacturing floor in Gazipur inspected for workspace organization and machinery capacity',
    caption: 'Production Floor Audit · Gazipur Industrial Belt',
    detail: 'Line capacity, machinery, safety exits & active export runs verified in person.',
  },
  {
    src: '/images/visit-qc-inspection.jpg',
    alt: 'Quality control inspector measuring fabric GSM and stitch specifications on a sample table',
    caption: 'Sample Room & Quality Inspection · Dhaka / Savar',
    detail: 'GSM weight, seam tolerances, wash tests & packing specs checked against tech packs.',
  },
  {
    src: '/images/visit-samples-desk.jpg',
    alt: 'Verified Bangladesh export samples including organic cotton knitwear, vegetable-tanned leather, jute, and porcelain ceramics',
    caption: 'Multi-Sector Export Samples · Consolidated Dispatch',
    detail: 'Apparel, leather goods, jute & ceramics vetted across our 12 sourcing categories.',
  },
];

const auditChecklist = [
  'Active Bangladesh Trade Licence & export eligibility verified',
  'Physical visit to production floor, cutting/packing lines & sample room',
  'Original compliance certificates sighted (LEED, BSCI, SEDEX, WRAP, ISO, GMP, LWG)',
  'Realistic MOQ & monthly capacity confirmed directly with factory management',
  'Platform-mediated introductions to prevent unverified brokering',
];

export default async function HomePage() {
  const [tHome, tCommon, industries, featuredFactories, faqs] = await Promise.all([
    getTranslations('home'),
    getTranslations('common'),
    getActiveIndustries(),
    getFeaturedFactories(3),
    getPublishedFaqs(),
  ]);

  return (
    <>
      <JsonLd data={buildFaqPageJsonLd(faqs.slice(0, 6))} />
      {/* 1. Hero */}
      <Section surface="white" spacing="generous" className="border-b border-border/70">
        <Container>
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <Badge variant="verified" className="mb-6">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {tHome('eyebrow')}
              </Badge>

              <h1 className="font-display text-4xl font-semibold tracking-tight text-ink sm:text-5xl lg:text-[3.35rem] lg:leading-[1.1]">
                {tHome('headline')}
              </h1>

              <p className="mt-6 max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">
                {tHome('subheadline')}
              </p>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <ButtonLink href="/rfq" variant="primary" size="lg">
                  {tCommon('submitRfq')}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </ButtonLink>
                <ButtonLink href="/factories" variant="outline" size="lg">
                  {tCommon('findFactories')}
                </ButtonLink>
                <ButtonLink href="/register?role=factory" variant="ghost" size="lg">
                  <Building2 className="h-4 w-4 text-brand-700" aria-hidden="true" />
                  {tCommon('becomeFactory')}
                </ButtonLink>
              </div>

              <ul className="mt-10 flex flex-wrap gap-x-8 gap-y-3 border-t border-border pt-7 text-sm text-ink-muted">
                {[tHome('trustLine1'), tHome('trustLine2'), tHome('trustLine3')].map((item) => (
                  <li key={item} className="inline-flex items-center gap-2">
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-brand-700"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-5">
              <Card className="overflow-hidden bg-canvas">
                <div className="relative aspect-[4/3] w-full border-b border-border bg-subtle">
                  <Image
                    src="/images/visit-factory-floor.jpg"
                    alt="Physically verified Bangladesh manufacturing facility in Gazipur"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover"
                  />
                  <div className="absolute bottom-3 left-3">
                    <Badge variant="verified" className="bg-white/95 backdrop-blur-xs">
                      <MapPin className="h-3 w-3 text-brand-700" aria-hidden="true" />
                      On-Site Verification · Gazipur &amp; Dhaka
                    </Badge>
                  </div>
                </div>

                <div className="p-6 sm:p-7">
                  <dl className="grid grid-cols-2 gap-4">
                    <div>
                      <dt className="text-xs font-medium text-ink-subtle">Export Sectors</dt>
                      <dd className="mt-0.5 font-display text-lg font-semibold text-ink">
                        12 Industries
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-ink-subtle">Verification Standard</dt>
                      <dd className="mt-0.5 font-display text-lg font-semibold text-ink">
                        100% On-Site
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-ink-subtle">SME-Friendly MOQs</dt>
                      <dd className="mt-0.5 font-display text-lg font-semibold text-ink">
                        From 250–500 pcs
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-ink-subtle">Core Clusters</dt>
                      <dd className="mt-0.5 font-display text-lg font-semibold text-ink">
                        Gazipur · Savar
                      </dd>
                    </div>
                  </dl>
                </div>
              </Card>
            </div>
          </div>
        </Container>
      </Section>

      {/* 2. Industry Grid */}
      <Section surface="canvas">
        <Container>
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Sourcing Categories"
              title="12 verified Bangladesh manufacturing sectors"
              description="From high-compliance knitwear and denim in Gazipur to leather goods, eco-jute, ceramics, and GMP nutraceuticals."
            />
            <ButtonLink href="/industries" variant="outline" size="sm" className="self-start">
              All industries
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {industries.map((industry) => (
              <Link key={industry.id} href={`/industries/${industry.slug}`} className="group block">
                <Card interactive className="flex h-full flex-col p-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-brand-200 bg-brand-50 text-brand-800 transition-colors group-hover:bg-brand-900 group-hover:text-white">
                    <IndustryIcon name={industry.icon_name} className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-base font-semibold text-ink group-hover:text-brand-800">
                    {industry.name}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink-muted">
                    {industry.short_description}
                  </p>
                  <span className="mt-auto inline-flex items-center gap-1 pt-4 text-xs font-medium text-brand-800">
                    Explore sector
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </Card>
              </Link>
            ))}
          </div>
        </Container>
      </Section>

      {/* 3. How It Works (4 Steps) */}
      <Section surface="white">
        <Container>
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="How It Works"
              title="Structured sourcing from brief to shipment"
              description="No cold-emailing unverified directories. One clear workflow backed by real people on the ground in Bangladesh."
            />
            <ButtonLink href="/how-it-works" variant="outline" size="sm" className="self-start">
              Full sourcing process
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {howItWorksSteps.map((item) => (
              <Card key={item.step} className="flex flex-col p-6">
                <span className="font-display text-xs font-semibold tracking-[0.16em] text-brand-700">
                  STEP {item.step}
                </span>
                <h3 className="mt-3 font-display text-lg font-semibold text-ink">{item.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">{item.description}</p>
              </Card>
            ))}
          </div>
        </Container>
      </Section>

      {/* 4. Featured Verified Factories */}
      <Section surface="canvas">
        <Container>
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Verified Directory"
              title="Featured verified manufacturers"
              description="Every listed facility has been physically visited and reviewed. Direct phone and email remain protected until matched via RFQ."
            />
            <ButtonLink href="/factories" variant="outline" size="sm" className="self-start">
              Browse all factories
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredFactories.map((factory) => (
              <FactoryCard key={factory.id} factory={factory} />
            ))}
          </div>
        </Container>
      </Section>

      {/* 5. Trust & On-Site Verification Section */}
      <Section surface="white">
        <Container>
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <SectionHeading
                eyebrow="On-The-Ground Proof"
                title="Personal factory visits in Gazipur, Savar & Dhaka"
                description="Most sourcing failures happen because buyers rely on unverified online brokers. Our founder-led team personally walks every facility before approving it."
              />

              <ul className="mt-8 space-y-3.5">
                {auditChecklist.map((point) => (
                  <li key={point} className="flex items-start gap-3 text-sm text-ink-muted">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-brand-700"
                      aria-hidden="true"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap gap-3">
                <ButtonLink href="/services" variant="primary" size="md">
                  Services &amp; Pricing
                </ButtonLink>
                <ButtonLink href="/about" variant="outline" size="md">
                  About Our Team
                </ButtonLink>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-7">
              {visitProofCards.map((photo, index) => (
                <Card
                  key={photo.caption}
                  className={index === 0 ? 'overflow-hidden sm:col-span-2' : 'overflow-hidden'}
                >
                  <div
                    className={
                      index === 0
                        ? 'relative aspect-[16/9] w-full bg-subtle'
                        : 'relative aspect-[4/3] w-full bg-subtle'
                    }
                  >
                    <Image
                      src={photo.src}
                      alt={photo.alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="p-5">
                    <p className="text-xs font-semibold tracking-wide text-brand-800 uppercase">
                      {photo.caption}
                    </p>
                    <p className="mt-1 text-sm text-ink-muted">{photo.detail}</p>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </Container>
      </Section>

      {/* 6. FAQ */}
      <Section surface="canvas">
        <Container>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <SectionHeading
                eyebrow="Frequently Asked Questions"
                title="Clear answers before you place an inquiry"
                description="Straightforward guidance on MOQs, physical verification, commissions, and payment methods in Bangladesh."
              />
              <div className="mt-6">
                <ButtonLink href="/contact" variant="outline" size="sm">
                  Ask a specific question
                </ButtonLink>
              </div>
            </div>
            <div className="lg:col-span-8">
              <FaqAccordion faqs={faqs.slice(0, 6)} />
            </div>
          </div>
        </Container>
      </Section>

      {/* 7. Bottom Contact & RFQ Conversion Band */}
      <Section surface="brand" spacing="default">
        <Container>
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.14em] text-brand-300 uppercase">
                Start Sourcing with Confidence
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                Ready to receive vetted quotes from Bangladesh manufacturers?
              </h2>
              <p className="mt-4 text-base leading-relaxed text-white/75">
                Submit your RFQ in minutes or speak directly with our {siteConfig.contact.officeLocation}{' '}
                sourcing desk via WhatsApp or email.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <ButtonLink
                href="/rfq"
                variant="accent"
                size="lg"
                className="bg-white text-brand-950 hover:bg-brand-50 border-white"
              >
                Submit an RFQ
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
              <WhatsAppLink
                variant="outline"
                size="lg"
                className="border-white/25 bg-transparent text-white hover:bg-white/10"
              />
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
