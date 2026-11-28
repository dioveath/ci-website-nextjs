import type { ReactNode } from 'react';

import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

/**
 * A titled card: the unit a console page is built from. `flush` is for a
 * table, which scrolls sideways inside the card on a narrow screen.
 */
export default function Panel({
  title,
  description,
  action,
  flush = false,
  children,
}: {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  flush?: boolean;
  children: ReactNode;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>{title}</h2>
        </CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
        {action ? <CardAction>{action}</CardAction> : null}
      </CardHeader>
      {/* px-2 plus the cells' own px-2 lines the table up with the card's padding. */}
      {flush ? (
        // A scrolling region has to be reachable by keyboard to be scrolled by it.
        <div className="overflow-x-auto px-2" role="region" aria-label={title} tabIndex={0}>
          {children}
        </div>
      ) : (
        <CardContent>{children}</CardContent>
      )}
    </Card>
  );
}
