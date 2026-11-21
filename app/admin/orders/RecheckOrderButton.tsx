'use client';

import { RefreshCw } from 'lucide-react';

import { useServerAction } from '@/components/console/useServerAction';
import { Button } from '@/components/ui/button';
import type { OrderId, OrderStatus } from '@/types/courses';

import { recheckOrder } from '../courseActions';

const OUTCOME: Record<OrderStatus, string> = {
  paid: 'Payment confirmed. The student now has access.',
  pending: 'The provider has not confirmed this payment yet.',
  failed: 'The provider reports this payment did not go through.',
  refunded: 'This order has been refunded.',
};

/** Asks eSewa or Khalti again what happened to a pending order. */
export default function RecheckOrderButton({ orderId }: { orderId: OrderId }) {
  const { run, pending } = useServerAction();

  return (
    <Button
      variant="outline"
      size="sm"
      disabled={pending}
      onClick={() => run((token) => recheckOrder(token, { orderId }), { success: (status) => OUTCOME[status] })}
    >
      <RefreshCw data-icon="inline-start" aria-hidden />
      Re-check
    </Button>
  );
}
