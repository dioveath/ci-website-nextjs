import { ArrowUpRight } from 'lucide-react';

import Section from '../layout/Section';
import SectionHeading from '../layout/SectionHeading';
import StatFigure from '../content/StatFigure';
import { businessPageFallback } from '../../lib/sanity/fallbacks';

export default function Proof({ reply, reach }: Pick<typeof businessPageFallback, 'reply' | 'reach'>) {
  return (
    <>
      <Section className="relative isolate overflow-hidden">
        <SectionHeading align="center" title={reply.title} description={reply.description} className="reveal" />

        <ul className="mt-14 grid gap-6 md:grid-cols-3">
          {reply.stats.map((stat) => (
            <li
              key={stat.value}
              className="reveal relative flex flex-col gap-4 overflow-hidden rounded-3xl bg-card p-7 text-card-foreground shadow-deep ring-1 ring-foreground/10 md:p-8"
            >
              <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-primary to-highlight" />
              <span className="font-heading text-6xl font-semibold tracking-tighter text-foreground">
                <StatFigure value={stat.value} />
              </span>
              <p className="text-lg text-foreground">{stat.label}</p>
              <a
                href={stat.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-auto pt-2 text-sm text-muted-foreground transition-colors hover:text-primary"
              >
                {stat.source} <ArrowUpRight aria-hidden className="inline size-3.5" />
              </a>
            </li>
          ))}
        </ul>
      </Section>

      <Section as="div" space="sm">
        <div className="reveal brand-band relative isolate flex flex-col items-center gap-6 overflow-hidden rounded-4xl px-6 py-16 text-center shadow-deep md:px-12 md:py-24">
          <div aria-hidden className="brand-backdrop absolute inset-0 -z-10" />

          <h2 className="text-3xl font-semibold tracking-tight text-on-brand md:text-4xl">{reach.title}</h2>
          {reach.stats.map((stat) => (
            <figure key={stat.value} className="flex flex-col items-center gap-3">
              <span className="bg-linear-to-b from-on-brand to-on-brand-muted bg-clip-text font-heading text-6xl leading-none font-semibold tracking-tighter text-transparent sm:text-7xl md:text-8xl">
                <StatFigure value={stat.value} />
              </span>
              <figcaption className="flex flex-col items-center gap-1">
                <span className="text-lg text-on-brand">{stat.label}</span>
                <a
                  href={stat.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-on-brand-muted transition-colors hover:text-on-brand"
                >
                  {stat.source} <ArrowUpRight aria-hidden className="inline size-3.5" />
                </a>
              </figcaption>
            </figure>
          ))}
          <p className="max-w-xl text-lg text-on-brand-muted md:text-xl">{reach.description}</p>
        </div>
      </Section>
    </>
  );
}
