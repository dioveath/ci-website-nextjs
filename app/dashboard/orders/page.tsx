import type { Metadata } from 'next';
import Link from 'next/link';
import { Receipt } from 'lucide-react';

import EmptyState from '@/components/console/EmptyState';
import PageHeader from '@/components/console/PageHeader';
import Panel from '@/components/console/Panel';
import { OrderStatusBadge, providerLabel } from '@/components/console/StatusBadge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatMoney } from '@/lib/courses/format';
import { formatDateTime, isoDate } from '@/lib/format/dates';
import { listOrdersFor, reconcilePendingOrders } from '@/lib/server/orders';
import { requireUser } from '@/lib/server/session';
import { STUDENT_HOME } from '@/lib/session/shared';

export const metadata: Metadata = { title: 'Orders' };

export default async function OrdersPage() {
  const session = await requireUser(`${STUDENT_HOME}/orders`);
  // Ask the payment provider about anything still open, so this page never
  // shows "pending" for a payment that has in fact gone through.
  await reconcilePendingOrders(session.uid);
  const orders = await listOrdersFor(session.uid);

  return (
    <>
      <PageHeader title="Orders" description="Every payment you have started, and what became of it." />

      {orders.length === 0 ? (
        <EmptyState icon={Receipt} title="No orders yet" description="When you buy a course, the payment appears here.">
          <Button asChild size="lg">
            <Link href="/courses">Browse courses</Link>
          </Button>
        </EmptyState>
      ) : (
        <Panel
          title="Payment history"
          description="Refunds are returned to the eSewa or Khalti account you paid from."
          flush
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Course</TableHead>
                <TableHead>Paid with</TableHead>
                <TableHead numeric>Amount</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell>
                    <time dateTime={isoDate(order.createdAt)}>{formatDateTime(order.createdAt)}</time>
                  </TableCell>
                  <TableCell wrap>
                    <Link href={`/courses/${order.courseId}`} className="font-medium underline-offset-4 hover:underline">
                      {order.courseTitle}
                    </Link>
                    {order.status === 'failed' && order.failureReason ? (
                      <p className="text-xs text-muted-foreground">{order.failureReason}</p>
                    ) : null}
                  </TableCell>
                  <TableCell>{providerLabel(order.payment.provider)}</TableCell>
                  <TableCell numeric>{formatMoney(order.amount)}</TableCell>
                  <TableCell>
                    <OrderStatusBadge status={order.status} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Panel>
      )}
    </>
  );
}
