import type { Metadata } from 'next';
import { requireRole } from '@/lib/supabase/auth';
import { PortalShell } from '@/components/portal/portal-shell';

export const metadata: Metadata = {
  title: 'Admin Dashboard',
  robots: { index: false, follow: false },
};

const adminNav = [
  { label: 'Overview', href: '/admin', exact: true },
  { label: 'Factories', href: '/admin/factories' },
  { label: 'RFQs', href: '/admin/rfqs' },
  { label: 'Deals', href: '/admin/deals' },
  { label: 'Content', href: '/admin/content' },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { profile } = await requireRole(['admin'], '/admin');

  return (
    <PortalShell
      badge="Admin Operations"
      title="Platform Control Desk"
      subtitle={`Signed in as ${profile.full_name || 'Administrator'} · Full verification, matching & commission management`}
      navItems={adminNav}
    >
      {children}
    </PortalShell>
  );
}
