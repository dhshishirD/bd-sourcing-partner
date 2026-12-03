import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { ArrowRight, LogOut } from 'lucide-react';
import { siteConfig } from '@/config/site';
import { Container } from '@/components/ui/container';
import { Button, ButtonLink } from '@/components/ui/button';
import { getCurrentUserProfile, getDashboardPathForRole } from '@/lib/supabase/auth';
import { signOutAction } from '@/app/(auth)/actions';
import { BrandMark } from './brand-mark';
import { MobileNav, type NavItem } from './mobile-nav';

function getPortalLabel(role: 'buyer' | 'factory' | 'admin'): string {
  if (role === 'admin') return 'Admin';
  if (role === 'factory') return 'Factory Portal';
  return 'Buyer Portal';
}

export async function Header() {
  const [tNav, tCommon, { profile }] = await Promise.all([
    getTranslations('nav'),
    getTranslations('common'),
    getCurrentUserProfile(),
  ]);

  const navItems: NavItem[] = siteConfig.navigation.primary.map((item) => ({
    label: tNav(item.key),
    href: item.href,
  }));

  const portalHref = profile ? getDashboardPathForRole(profile.role) : null;
  const portalLabel = profile ? getPortalLabel(profile.role) : null;

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-white/95 backdrop-blur-md">
      <Container>
        <div className="flex h-[72px] items-center justify-between gap-6">
          <BrandMark />

          <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-lg px-3.5 py-2 text-sm font-medium text-ink-muted transition-colors hover:bg-subtle hover:text-ink"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-2.5 lg:flex">
            {portalHref && portalLabel ? (
              <>
                <ButtonLink href={portalHref} variant="outline" size="sm">
                  {portalLabel}
                </ButtonLink>
                <form action={signOutAction}>
                  <Button type="submit" variant="ghost" size="sm" aria-label="Sign out">
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                    Sign Out
                  </Button>
                </form>
              </>
            ) : (
              <ButtonLink href="/login" variant="ghost" size="sm">
                {tCommon('signIn')}
              </ButtonLink>
            )}
            <ButtonLink href="/rfq" variant="primary" size="sm">
              {tCommon('submitRfq')}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </ButtonLink>
          </div>

          <MobileNav
            items={navItems}
            signInLabel={tCommon('signIn')}
            submitRfqLabel={tCommon('submitRfq')}
            openLabel={tNav('openMenu')}
            closeLabel={tNav('closeMenu')}
            portalHref={portalHref}
            portalLabel={portalLabel}
          />
        </div>
      </Container>
    </header>
  );
}
