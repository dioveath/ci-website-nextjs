import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';

import Section from '../layout/Section';
import SectionHeading from '../layout/SectionHeading';
import StatFigure from '../content/StatFigure';
import { businessPageFallback } from '../../lib/sanity/fallbacks';

export default function Services({ offer, focus, services }: Pick<typeof businessPageFallback, 'offer' | 'focus' | 'services'>) {
  return (
    <Section className="aurora relative isolate overflow-hidden">
      <div className="grid items-center gap-10 lg:grid-cols-12">
        <SectionHeading title={offer.title} description={offer.description} className="reveal lg:col-span-7" />
        <dl className="reveal flex flex-col gap-4 lg:col-span-5">
          {offer.stats.map((stat) => (
            <div
              key={stat.value}
              className="flex flex-col gap-2 rounded-3xl bg-card p-6 text-card-foreground shadow-deep ring-1 ring-highlight/40"
            >
              <dt className="order-2 text-foreground">{stat.label}</dt>
              <dd className="order-1 font-heading text-5xl leading-none font-semibold tracking-tighter text-foreground">
                <StatFigure value={stat.value} />
              </dd>
              <dd className="order-3">
                <a
                  href={stat.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-muted-foreground transition-colors hover:text-primary"
                >
                  {stat.source} <ArrowUpRight aria-hidden className="inline size-3.5" />
                </a>
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <ul className="mt-14 grid gap-6 lg:grid-cols-2">
        {focus.map((service) => (
          <li
            key={service.title}
            className="group reveal brand-band relative isolate flex flex-col gap-8 overflow-hidden rounded-4xl p-8 shadow-deep md:p-10"
          >
            <div aria-hidden className="brand-backdrop absolute inset-0 -z-10" />
            {service.image ? (
              <div className="relative aspect-3/2 overflow-hidden rounded-3xl shadow-deep ring-1 ring-on-brand/15">
                <Image
                  src={service.image}
                  alt=""
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover transition duration-700 motion-safe:group-hover:scale-105"
                />
              </div>
            ) : null}
            <div className="flex flex-col gap-3">
              <h3 className="text-3xl font-semibold tracking-tight text-on-brand md:text-4xl">{service.title}</h3>
              <p className="text-lg text-on-brand-muted">{service.body}</p>
            </div>
            <ol className="relative mt-auto flex flex-col gap-4 before:absolute before:inset-y-3 before:left-3.5 before:w-px before:bg-linear-to-b before:from-highlight before:to-on-brand/20">
              {service.points.map((point, index) => (
                <li key={point} className="relative flex items-center gap-4 text-on-brand">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-highlight font-heading text-xs font-semibold text-highlight-foreground shadow-glow">
                    {index + 1}
                  </span>
                  {point}
                </li>
              ))}
            </ol>
          </li>
        ))}
      </ul>

      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {services.map((service) => (
          <li
            key={service.title}
            className="reveal flex flex-col gap-2 rounded-3xl bg-card/80 p-6 text-card-foreground shadow-card ring-1 ring-foreground/10 backdrop-blur-sm transition duration-300 hover:shadow-deep motion-safe:hover:-translate-y-1"
          >
            <h3 className="font-heading text-lg font-semibold">{service.title}</h3>
            <p className="text-sm text-muted-foreground">{service.body}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
