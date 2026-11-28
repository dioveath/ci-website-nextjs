import { formatMoney } from '@/lib/courses/format';
import { formatShortDay } from '@/lib/format/dates';
import type { DailyRevenue } from '@/lib/server/adminStats';

/**
 * Revenue per day as a bar chart. Plain elements sized by a custom property:
 * thirty bars do not need a charting library.
 *
 * The bars are decoration for a sighted reader; the same figures are given to
 * assistive technology as a table.
 */
export default function RevenueChart({ days }: { days: DailyRevenue[] }) {
  const peak = Math.max(...days.map((day) => day.amount), 0);
  const first = days[0];
  const last = days[days.length - 1];

  if (peak === 0) {
    return <p className="py-10 text-center text-sm text-muted-foreground">No payments in this period yet.</p>;
  }

  return (
    <figure className="flex flex-col gap-2">
      <div className="flex h-44 items-end gap-1" aria-hidden>
        {days.map((day) => (
          <div
            key={day.day}
            title={`${formatShortDay(day.day)}: ${formatMoney({ amount: day.amount, currency: 'NPR' })}${
              day.orders ? ` (${day.orders} ${day.orders === 1 ? 'order' : 'orders'})` : ''
            }`}
            className="flex h-full flex-1 items-end rounded-sm bg-secondary/60"
          >
            {/* At least a sliver for a day that took something, so it is not mistaken for zero. */}
            <div
              className="h-(--bar) w-full rounded-sm bg-primary"
              style={{ '--bar': day.amount ? `${Math.max(4, (day.amount / peak) * 100)}%` : '0%' } as React.CSSProperties}
            />
          </div>
        ))}
      </div>
      <div className="flex justify-between text-xs text-muted-foreground" aria-hidden>
        <span>{first ? formatShortDay(first.day) : null}</span>
        <span>Peak {formatMoney({ amount: peak, currency: 'NPR' })}</span>
        <span>{last ? formatShortDay(last.day) : null}</span>
      </div>

      <figcaption className="sr-only">
        <table>
          <caption>Revenue per day</caption>
          <thead>
            <tr>
              <th scope="col">Day</th>
              <th scope="col">Revenue</th>
              <th scope="col">Orders</th>
            </tr>
          </thead>
          <tbody>
            {days
              .filter((day) => day.amount > 0)
              .map((day) => (
                <tr key={day.day}>
                  <th scope="row">{formatShortDay(day.day)}</th>
                  <td>{formatMoney({ amount: day.amount, currency: 'NPR' })}</td>
                  <td>{day.orders}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </figcaption>
    </figure>
  );
}
