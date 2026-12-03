import type { Metadata } from 'next';
import { requireRole } from '@/lib/supabase/auth';
import { PortalShell } from '@/components/portal/portal-shell';

export const metadata: Metadata = {
  title: 'Factory Portal',
  robots: { index: false, follow: false },
};

const factoryNav = [
  { label: 'Profile & Verification', href: '/factory', exact: true },
  { label: 'Products & Samples', href: '/factory/products' },
  { label: 'Assigned RFQs & Quotes', href: '/factory/rfqs' },
];

export default async function FactoryPortalLayout({ children }: { children: React.ReactNode }) {
  const { profile } = await requireRole(['factory', 'admin'], '/factory');

  return (
    <PortalShell
      badge="Factory Partner Portal"
      title={profile.company_name || 'Manufacturer Workspace'}
      subtitle="Manage your verified profile, showcase export samples, and quote assigned international RFQs."
      navItems={factoryNav}
    >
      {children}
    </PortalShell>
  );
}
