import { Badge } from '@/components/ui/badge';
import type { EnrollmentDTO, OrderStatus } from '@/types/courses';

type BadgeVariant = React.ComponentProps<typeof Badge>['variant'];

const ORDER: Record<OrderStatus, { label: string; variant: BadgeVariant }> = {
  paid: { label: 'Paid', variant: 'default' },
  pending: { label: 'Pending', variant: 'highlight' },
  failed: { label: 'Failed', variant: 'destructive' },
  refunded: { label: 'Refunded', variant: 'outline' },
};

const ENROLLMENT: Record<EnrollmentDTO['status'], { label: string; variant: BadgeVariant }> = {
  active: { label: 'Active', variant: 'default' },
  refunded: { label: 'Refunded', variant: 'outline' },
  revoked: { label: 'Revoked', variant: 'destructive' },
};

// The status is always spelled out, never signalled by colour alone.
export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const { label, variant } = ORDER[status];
  return <Badge variant={variant}>{label}</Badge>;
}

export function EnrollmentStatusBadge({ status }: { status: EnrollmentDTO['status'] }) {
  const { label, variant } = ENROLLMENT[status];
  return <Badge variant={variant}>{label}</Badge>;
}

/** How a student came to have access. */
export function enrollmentSourceLabel(source: EnrollmentDTO['source']): string {
  switch (source.type) {
    case 'purchase':
      return 'Purchased';
    case 'free':
      return 'Free course';
    case 'grant':
      return source.reason ? `Granted: ${source.reason}` : 'Granted';
  }
}

const PROVIDER_LABELS: Record<string, string> = { esewa: 'eSewa', khalti: 'Khalti' };

export function providerLabel(provider: string): string {
  return PROVIDER_LABELS[provider] ?? provider;
}
