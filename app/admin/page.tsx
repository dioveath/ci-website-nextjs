import Link from 'next/link';
import { Award, Banknote, Clock, Receipt, UserCheck, Users } from 'lucide-react';

import EmptyState from '@/components/console/EmptyState';
import PageHeader from '@/components/console/PageHeader';
import Panel from '@/components/console/Panel';
import RevenueChart from '@/components/console/RevenueChart';
import StatCard, { StatGrid } from '@/components/console/StatCard';
import { Button } from '@/components/ui/button';
import { formatMoney } from '@/lib/courses/format';
import { adminOverview } from '@/lib/server/adminStats';
import { recentOrders } from '@/lib/server/courseAdmin';
import { requireAdminUser } from '@/lib/server/session';
import { ADMIN_HOME } from '@/lib/session/shared';

import OrdersTable from './OrdersTable';

const npr = (amount: number) => formatMoney({ amount, currency: 'NPR' });

export default async function AdminOverviewPage() {
  await requireAdminUser(ADMIN_HOME);
  const [overview, latest] = await Promise.all([adminOverview(), recentOrders(undefined, 8)]);

  return (
    <>
      <PageHeader title="Overview" description="How the courses are selling and who is learning." />

      <StatGrid>
        <StatCard
          label="Revenue"
          value={overview.revenue ? npr(overview.revenue) : 'Rs 0'}
          hint={`${overview.recentRevenue ? npr(overview.recentRevenue) : 'Rs 0'} in the last 30 days`}
          icon={Banknote}
        />
        <StatCard
          label="Paid orders"
          value={overview.paidOrders}
          hint={overview.pendingOrders ? `${overview.pendingOrders} awaiting confirmation` : 'None awaiting confirmation'}
          icon={Receipt}
        />
        <StatCard
          label="Active enrollments"
          value={overview.activeEnrollments}
          hint={`${overview.certificates} ${overview.certificates === 1 ? 'certificate' : 'certificates'} issued`}
          icon={UserCheck}
        />
        <StatCard label="Students" value={overview.students} hint="Accounts that have signed in" icon={Users} />
      </StatGrid>

      {overview.pendingOrders > 0 ? (
        <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3">
          <p className="flex items-center gap-2 text-sm text-card-foreground">
            <Clock className="size-4 shrink-0 text-primary" aria-hidden />
            {overview.pendingOrders === 1
              ? '1 payment is awaiting confirmation from the provider.'
              : `${overview.pendingOrders} payments are awaiting confirmation from the provider.`}
          </p>
          <Button asChild variant="link" size="inline">
            <Link href={`${ADMIN_HOME}/orders?status=pending`}>Review pending orders</Link>
          </Button>
        </div>
      ) : null}

      <Panel title="Revenue, last 30 days" description="Paid orders by the day the payment was confirmed.">
        <RevenueChart days={overview.daily} />
      </Panel>

      {latest.length === 0 ? (
        <EmptyState
          icon={Award}
          title="No orders yet"
          description="Orders appear here as soon as a student starts paying for a course."
        />
      ) : (
        <Panel
          title="Latest orders"
          flush
          action={
            <Button asChild variant="link" size="inline">
              <Link href={`${ADMIN_HOME}/orders`}>View all</Link>
            </Button>
          }
        >
          <OrdersTable orders={latest} />
        </Panel>
      )}
    </>
  );
}
