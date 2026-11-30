import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';

import Container from '../layout/Container';
import HeroScene from './HeroScene';
import StatFigure from '../content/StatFigure';
import { Button } from '../ui/button';
import { homePageFallback } from '../../lib/sanity/fallbacks';

export default function Hero({
  hero,
  stats
}: {
  hero: typeof homePageFallback.hero;
  stats: typeof homePageFallback.stats;
}) {
  return (
    <section className="brand-band relative isolate flex min-h-svh flex-col overflow-hidden arc-bottom">
      <div aria-hidden className="hero-veil absolute inset-0 -z-10" />
      <HeroScene className="absolute inset-0 -z-10 size-full" />

      <Container className="grid flex-1 content-center items-center gap-12 pt-20 pb-16 md:pt-28 lg:grid-cols-12 lg:gap-10">
        <div className="flex flex-col gap-7 lg:col-span-7">
          <h1 className="max-w-4xl bg-linear-to-br from-on-brand from-40% to-on-brand-muted bg-clip-text pb-2 text-5xl leading-none font-semibold tracking-tighter text-transparent sm:text-6xl lg:text-7xl motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-6 motion-safe:duration-1000">
            {hero.title}
          </h1>

          <p className="max-w-xl text-lg text-on-brand-muted md:text-xl motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 motion-safe:delay-150 motion-safe:duration-1000 motion-safe:fill-mode-both">
            {hero.subtitle}
          </p>

          <div className="flex flex-wrap gap-3 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 motion-safe:delay-300 motion-safe:duration-1000 motion-safe:fill-mode-both">
            <Button asChild size="xl" variant="highlight">
              <Link href={hero.ctaLink || '/login'}>
                {hero.ctaLabel}
                <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="xl" variant="on-brand">
              <Link href="/courses?category=ai">
                <Sparkles />
                Explore AI courses
              </Link>
            </Button>
          </div>
        </div>

        <div className="relative lg:col-span-5 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-6 motion-safe:delay-300 motion-safe:duration-1000 motion-safe:fill-mode-both">
          <div aria-hidden className="absolute -inset-8 -z-10 rounded-4xl bg-highlight/20 blur-3xl" />
          <div className="relative aspect-16/10 overflow-hidden rounded-4xl shadow-deep ring-1 ring-on-brand/20 lg:aspect-4/5 lg:rotate-2">
            <Image src={hero.image} alt="" fill preload sizes="(max-width: 1024px) 100vw, 40vw" className="object-cover" />
          </div>
        </div>
      </Container>

      <Container className="pb-24 md:pb-32">
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-on-brand/10 ring-1 ring-on-brand/15 backdrop-blur-md md:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse gap-1 bg-brand-to/40 px-5 py-5 md:px-7">
              <dt className="text-sm text-on-brand-muted">{stat.label}</dt>
              <dd className="font-heading text-3xl font-semibold tracking-tight text-on-brand md:text-4xl">
                <StatFigure value={stat.value} />
              </dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
