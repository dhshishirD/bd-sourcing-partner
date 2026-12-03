import { Badge, type BadgeVariant } from '@/components/ui/badge';

const statusVariantMap: Record<string, BadgeVariant> = {
  verified: 'verified',
  published: 'verified',
  won: 'verified',
  paid: 'verified',
  accepted: 'verified',
  completed: 'verified',
  signed: 'verified',
  forwarded_to_buyer: 'verified',

  pending: 'accent',
  new: 'accent',
  reviewing: 'accent',
  submitted: 'accent',
  sent: 'accent',
  negotiating: 'accent',
  in_production: 'accent',
  draft: 'neutral',

  matched: 'outline',
  quoted: 'outline',
  viewed: 'outline',
  closed: 'neutral',
  archived: 'neutral',

  rejected: 'danger',
  suspended: 'danger',
  lost: 'danger',
  cancelled: 'danger',
  declined: 'danger',
};

export function StatusBadge({ status }: { status: string }) {
  const variant = statusVariantMap[status] ?? 'neutral';
  const label = status.replace(/_/g, ' ');
  return <Badge variant={variant} className="capitalize">{label}</Badge>;
}
