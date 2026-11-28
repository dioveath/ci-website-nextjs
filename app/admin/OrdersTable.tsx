import { OrderStatusBadge, providerLabel } from '@/components/console/StatusBadge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatMoney } from '@/lib/courses/format';
import { formatDateTime, isoDate } from '@/lib/format/dates';
import type { OrderDTO } from '@/types/courses';

import RecheckOrderButton from './orders/RecheckOrderButton';

/** Orders as the admin sees them. Used on the overview and on the orders page. */
export default function OrdersTable({ orders }: { orders: OrderDTO[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Date</TableHead>
          <TableHead>Student</TableHead>
          <TableHead>Course</TableHead>
          <TableHead>Paid with</TableHead>
          <TableHead numeric>Amount</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {orders.map((order) => (
          <TableRow key={order.id}>
            <TableCell>
              <time dateTime={isoDate(order.createdAt)}>{formatDateTime(order.createdAt)}</time>
            </TableCell>
            <TableCell wrap>
              <span className="font-medium">{order.student.name}</span>
              {order.student.email ? <p className="text-xs text-muted-foreground">{order.student.email}</p> : null}
            </TableCell>
            <TableCell wrap>
              {order.courseTitle}
              {order.status === 'failed' && order.failureReason ? (
                <p className="text-xs text-muted-foreground">{order.failureReason}</p>
              ) : null}
            </TableCell>
            <TableCell>{providerLabel(order.payment.provider)}</TableCell>
            <TableCell numeric>{formatMoney(order.amount)}</TableCell>
            <TableCell>
              <OrderStatusBadge status={order.status} />
            </TableCell>
            <TableCell>
              {order.status === 'pending' ? <RecheckOrderButton orderId={order.id} /> : null}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
