'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, ArrowRight } from 'lucide-react';
import { Button, ButtonLink } from '@/components/ui/button';
import { signOutAction } from '@/app/(auth)/actions';
import { cn } from '@/lib/utils';

export interface NavItem {
  label: string;
  href: string;
}

export function MobileNav({
  items,
  signInLabel,
  submitRfqLabel,
  openLabel,
  closeLabel,
  portalHref,
  portalLabel,
}: {
  items: NavItem[];
  signInLabel: string;
  submitRfqLabel: string;
  openLabel: string;
  closeLabel: string;
  portalHref?: string | null;
  portalLabel?: string | null;
}) {
  const pathname = usePathname();
  const [openForPath, setOpenForPath] = React.useState<string | null>(null);
  const open = openForPath === pathname;

  const toggleOpen = () => {
    setOpenForPath((current) => (current === pathname ? null : pathname));
  };

  const closeMenu = () => setOpenForPath(null);

  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenForPath(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={toggleOpen}
        aria-expanded={open}
        aria-controls="mobile-navigation-drawer"
        aria-label={open ? closeLabel : openLabel}
        className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border text-ink transition-colors hover:bg-subtle"
      >
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {open && (
        <div
          id="mobile-navigation-drawer"
          className="fixed inset-x-0 top-[72px] z-50 border-b border-border bg-white shadow-lg"
        >
          <nav
            aria-label="Mobile navigation"
            className="mx-auto flex max-w-7xl flex-col px-4 py-5 sm:px-6"
          >
            <ul className="flex flex-col divide-y divide-border/60">
              {items.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== '/' && pathname.startsWith(`${item.href}/`));
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={closeMenu}
                      className={cn(
                        'block py-3.5 text-[15px] font-medium transition-colors',
                        isActive ? 'text-brand-900' : 'text-ink-muted hover:text-ink'
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="mt-5 flex flex-col gap-2.5 border-t border-border pt-5">
              <ButtonLink
                href="/rfq"
                variant="primary"
                size="md"
                className="w-full"
                onClick={closeMenu}
              >
                {submitRfqLabel}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
              {portalHref && portalLabel ? (
                <>
                  <ButtonLink
                    href={portalHref}
                    variant="outline"
                    size="md"
                    className="w-full"
                    onClick={closeMenu}
                  >
                    {portalLabel}
                  </ButtonLink>
                  <form action={signOutAction}>
                    <Button type="submit" variant="ghost" size="md" className="w-full">
                      Sign Out
                    </Button>
                  </form>
                </>
              ) : (
                <ButtonLink
                  href="/login"
                  variant="outline"
                  size="md"
                  className="w-full"
                  onClick={closeMenu}
                >
                  {signInLabel}
                </ButtonLink>
              )}
            </div>
          </nav>
        </div>
      )}
    </div>
  );
}
