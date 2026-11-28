import type { Metadata } from 'next';
import { Receipt } from 'lucide-react';

import EmptyState from '@/components/console/EmptyState';
import PageHeader from '@/components/console/PageHeader';
import Panel from '@/components/console/Panel';
import QueryFilter from '@/components/console/QueryFilter';
import { recentOrders } from '@/lib/server/courseAdmin';
import { requireAdminUser } from '@/lib/server/session';
import { ADMIN_HOME } from '@/lib/session/shared';
import type { OrderStatus } from '@/types/courses';

import OrdersTable from '../OrdersTable';

export const metadata: Metadata = { title: 'Orders' };

const STATUSES: Array<{ value: OrderStatus; label: string }> = [
  { value: 'pending', label: 'Pending' },
  { value: 'paid', label: 'Paid' },
  { value: 'failed', label: 'Failed' },
  { value: 'refunded', label: 'Refunded' },
];

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string | string[] }>;
}) {
  await requireAdminUser(`${ADMIN_HOME}/orders`);
  const { status: raw } = await searchParams;
  // An unknown value in the URL is ignored rather than turned into an error.
  const status = STATUSES.find((option) => option.value === raw)?.value;
  const orders = await recentOrders(status);

  return (
    <>
      <PageHeader
        title="Orders"
        description="The 100 most recent payments. A pending order can be re-checked with the payment provider."
      >
        <QueryFilter param="status" label="Filter by status" allLabel="All orders" options={STATUSES} />
      </PageHeader>

      {orders.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title={status ? `No ${status} orders` : 'No orders yet'}
          description={
            status ? 'Nothing recent matches this filter.' : 'Orders appear here as soon as a student starts paying.'
          }
        />
      ) : (
        <Panel
          title={status ? `${STATUSES.find((option) => option.value === status)?.label} orders` : 'All orders'}
          description="Refunds are recorded on the Enrollments page; the money itself is returned from the eSewa or Khalti merchant dashboard."
          flush
        >
          <OrdersTable orders={orders} />
        </Panel>
      )}
    </>
  );
}
