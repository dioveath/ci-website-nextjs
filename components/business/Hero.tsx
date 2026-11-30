import type { CSSProperties } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, CalendarClock } from 'lucide-react';

import Container from '../layout/Container';
import HeroScene from '../home/HeroScene';
import StatFigure from '../content/StatFigure';
import { Button } from '../ui/button';
import { businessPageFallback } from '../../lib/sanity/fallbacks';

export default function Hero({ page }: { page: typeof businessPageFallback }) {
  const { hero, promise, capacity, figures } = page;
  const sources = [...new Map(figures.map((figure) => [figure.source, figure])).values()];

  return (
    <section className="brand-band relative isolate overflow-hidden arc-bottom">
      <div aria-hidden className="hero-veil absolute inset-0 -z-10" />
      <HeroScene className="absolute inset-0 -z-10 size-full" />

      <Container className="grid items-center gap-14 pt-28 pb-24 md:pt-36 md:pb-32 lg:grid-cols-12 lg:gap-10">
        <div className="flex flex-col gap-7 lg:col-span-7">
          <h1 className="bg-linear-to-br from-on-brand from-40% to-on-brand-muted bg-clip-text pb-1 text-4xl leading-tight font-semibold tracking-tighter text-transparent sm:text-5xl xl:text-6xl motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-6 motion-safe:duration-1000">
            {hero.title}
          </h1>

          <p className="max-w-xl text-lg text-on-brand-muted md:text-xl motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 motion-safe:delay-150 motion-safe:duration-1000 motion-safe:fill-mode-both">
            {hero.subtitle}
          </p>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-4 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 motion-safe:delay-300 motion-safe:duration-1000 motion-safe:fill-mode-both">
            <Button asChild size="xl" variant="highlight">
              <Link href={hero.ctaLink}>
                {hero.ctaLabel}
                <ArrowRight />
              </Link>
            </Button>
            <p className="max-w-64 font-medium text-on-brand">{promise}</p>
          </div>

          <p className="flex items-center gap-2 text-sm text-on-brand-muted">
            <CalendarClock aria-hidden className="size-4 shrink-0 text-highlight" />
            {capacity}
          </p>
        </div>

        <div className="flex flex-col lg:col-span-5 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-6 motion-safe:delay-300 motion-safe:duration-1000 motion-safe:fill-mode-both">
          {hero.image ? (
            <div className="relative ml-auto aspect-4/5 w-4/5 overflow-hidden rounded-4xl shadow-deep ring-1 ring-on-brand/20">
              <Image src={hero.image} alt="" fill preload sizes="(max-width: 1024px) 80vw, 33vw" className="object-cover" />
            </div>
          ) : null}
          <figure className="relative mr-auto not-first:-mt-44 w-11/12 rounded-3xl bg-brand-to/70 p-6 shadow-deep ring-1 ring-on-brand/15 backdrop-blur-xl md:p-8">
            <dl className="flex flex-col gap-7">
              {figures.map((figure) => (
                <div key={figure.label} className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
                  <dt className="flex-1 text-on-brand-muted">{figure.label}</dt>
                  <dd className="font-heading text-3xl leading-none font-semibold tracking-tight text-on-brand md:text-4xl">
                    <StatFigure value={figure.value} />
                  </dd>
                  <dd aria-hidden className="h-2 basis-full overflow-hidden rounded-full bg-on-brand/15">
                    <div className="grow h-full w-(--fill) rounded-full bg-highlight shadow-glow" style={{ '--fill': figure.value } as CSSProperties} />
                  </dd>
                </div>
              ))}
            </dl>
            <figcaption className="mt-7 border-t border-on-brand/15 pt-4 text-xs leading-relaxed text-on-brand-muted">
              {sources.map((figure, index) => (
                <span key={figure.source}>
                  {index ? ' · ' : 'Sources: '}
                  <a href={figure.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:text-on-brand hover:underline">
                    {figure.source}
                  </a>
                </span>
              ))}
            </figcaption>
          </figure>
        </div>
      </Container>
    </section>
  );
}
