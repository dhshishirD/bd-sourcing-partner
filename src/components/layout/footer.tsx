import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { MapPin, Mail, Clock, ShieldCheck } from 'lucide-react';
import { siteConfig } from '@/config/site';
import { Container } from '@/components/ui/container';
import { BrandMark } from './brand-mark';
import { WhatsAppLink } from './whatsapp-link';

export async function Footer() {
  const tFooter = await getTranslations('footer');
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-canvas text-ink">
      <Container className="py-16 lg:py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Brand & Bangladesh Presence */}
          <div className="lg:col-span-5">
            <BrandMark />
            <p className="mt-5 max-w-md text-sm leading-relaxed text-ink-muted">
              {tFooter('description')}
            </p>

            <dl className="mt-6 space-y-2.5 text-sm text-ink-muted">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
                <span>{siteConfig.contact.officeAddress}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="transition-colors hover:text-brand-900"
                >
                  {siteConfig.contact.email}
                </a>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
                <span>{siteConfig.contact.businessHours}</span>
              </div>
            </dl>

            <div className="mt-6">
              <WhatsAppLink size="sm" variant="outline" />
            </div>
          </div>

          {/* Platform Links */}
          <div className="lg:col-span-2">
            <h2 className="text-xs font-semibold tracking-[0.12em] text-ink uppercase">
              {tFooter('platformHeading')}
            </h2>
            <ul className="mt-4 space-y-2.5">
              {siteConfig.navigation.footer.platform.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-ink-muted transition-colors hover:text-brand-900"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company & Insights */}
          <div className="lg:col-span-2">
            <h2 className="text-xs font-semibold tracking-[0.12em] text-ink uppercase">
              {tFooter('companyHeading')}
            </h2>
            <ul className="mt-4 space-y-2.5">
              {siteConfig.navigation.footer.services.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-ink-muted transition-colors hover:text-brand-900"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal & Trust */}
          <div className="lg:col-span-3">
            <h2 className="text-xs font-semibold tracking-[0.12em] text-ink uppercase">
              {tFooter('legalHeading')}
            </h2>
            <ul className="mt-4 space-y-2.5">
              {siteConfig.navigation.footer.legal.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-ink-muted transition-colors hover:text-brand-900"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-6 rounded-xl border border-border bg-white p-4">
              <div className="flex items-start gap-2.5">
                <ShieldCheck
                  className="mt-0.5 h-4 w-4 shrink-0 text-brand-700"
                  aria-hidden="true"
                />
                <p className="text-xs leading-relaxed text-ink-muted">
                  {tFooter('privacyNote')}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-3 border-t border-border pt-6 text-xs text-ink-subtle sm:flex-row sm:items-center">
          <p>
            &copy; {year} {siteConfig.legalName}. {tFooter('rights')}
          </p>
          <p>{tFooter('officeLabel')}: {siteConfig.contact.officeLocation}</p>
        </div>
      </Container>
    </footer>
  );
}
