import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

import { Card, CardContent } from '../ui/card';

export default function ServiceCard({
  title,
  children,
  icon: Icon,
  headingLevel = 3,
  className
}: {
  title: ReactNode;
  children?: ReactNode;
  /** Replaces the highlight rule with an icon tile. */
  icon?: LucideIcon;
  headingLevel?: 2 | 3;
  /** Layout only: where the card sits in its grid. */
  className?: string;
}) {
  const Heading = `h${headingLevel}` as 'h2' | 'h3';

  return (
    <Card className={className ?? 'h-full'}>
      <CardContent className="h-full">
        <div className="flex h-full flex-col gap-3">
          {Icon ? (
            <span
              className="flex size-11 items-center justify-center rounded-xl bg-secondary text-secondary-foreground"
              aria-hidden
            >
              <Icon className="size-5" />
            </span>
          ) : (
            <span className="h-1 w-10 rounded-full bg-highlight" aria-hidden />
          )}
          <Heading className="text-lg font-semibold text-card-foreground">
            {title}
          </Heading>
          <p className="text-sm text-muted-foreground">{children}</p>
        </div>
      </CardContent>
    </Card>
  );
}
