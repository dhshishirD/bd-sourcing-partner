import type { Metadata } from 'next';
import { requireRole } from '@/lib/supabase/auth';
import { PortalShell } from '@/components/portal/portal-shell';

export const metadata: Metadata = {
  title: 'Buyer Portal',
  robots: { index: false, follow: false },
};

const buyerNav = [
  { label: 'My RFQs & Messages', href: '/buyer', exact: true },
  { label: 'Received Quotes', href: '/buyer/quotes' },
  { label: 'Saved Factories', href: '/buyer/saved' },
];

export default async function BuyerPortalLayout({ children }: { children: React.ReactNode }) {
  const { profile } = await requireRole(['buyer', 'admin'], '/buyer');

  return (
    <PortalShell
      badge="Buyer Sourcing Portal"
      title={profile.company_name || profile.full_name || 'Buyer Workspace'}
      subtitle="Track your RFQs, compare vetted Bangladesh factory quotes, message your sourcing desk, and review saved manufacturers."
      navItems={buyerNav}
    >
      {children}
    </PortalShell>
  );
}
