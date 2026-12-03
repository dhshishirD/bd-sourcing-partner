import { ShieldCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/lib/utils';

export function VerifiedBadge({
  verifiedAt,
  compact = false,
}: {
  verifiedAt?: string | null;
  compact?: boolean;
}) {
  const dateLabel = verifiedAt ? formatDate(verifiedAt, 'monthYear') : null;

  return (
    <Badge variant="verified">
      <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-brand-700" aria-hidden="true" />
      <span>
        {compact ? 'Verified' : 'Physically Verified'}
        {dateLabel ? ` · ${dateLabel}` : ''}
      </span>
    </Badge>
  );
}
