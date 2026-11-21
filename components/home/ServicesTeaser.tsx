import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

import Section from '../layout/Section';
import SectionHeading from '../layout/SectionHeading';
import ServiceCard from '../services/ServiceCard';
import { serviceIcon } from '../services/serviceIcon';
import { Button } from '../ui/button';
import { cn } from '../../lib/utils';

interface Service {
  title: string;
  description: string;
}

/*
 * Where each tile sits on a wide screen. Four columns, two rows: the first
 * and last tiles are double width, so six services fill the grid exactly and
 * the eye gets a rhythm instead of six identical boxes.
 *
 * Whole class names, not a computed `col-span-${n}`, so Tailwind can see them.
 */
const SPANS = [
  'lg:col-span-2',
  'lg:col-span-1',
  'lg:col-span-1',
  'lg:col-span-1',
  'lg:col-span-1',
  'lg:col-span-2'
];

export default function ServicesTeaser({ services }: { services: Service[] }) {
  if (!services.length) return null;

  const shown = services.slice(0, SPANS.length);
  // The wide tiles only make sense when the grid is full. With fewer
  // services, fall back to an even grid rather than leave a ragged row.
  const bento = shown.length === SPANS.length;

  return (
    <Section>
      <div className="reveal flex flex-wrap items-end justify-between gap-4">
        <SectionHeading
          eyebrow="What we do"
          title="More than courses"
          description="Training, certification prep, repairs and consulting, all from the same team."
        />
        <Button asChild variant="outline" size="lg">
          <Link href="/services">
            All services
            <ArrowRight />
          </Link>
        </Button>
      </div>

      <ul
        className={cn(
          'mt-10 grid gap-6 sm:grid-cols-2',
          bento ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
        )}
      >
        {shown.map((service, index) => (
          <li key={service.title} className={cn('reveal', bento && SPANS[index])}>
            <ServiceCard title={service.title} icon={serviceIcon(service.title)}>
              {service.description}
            </ServiceCard>
          </li>
        ))}
      </ul>
    </Section>
  );
}
