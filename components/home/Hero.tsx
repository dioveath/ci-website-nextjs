import Link from 'next/link';
import { ArrowRight, Play } from 'lucide-react';

import Container from '../layout/Container';
import HeroScene from './HeroScene';
import StatFigure from './StatFigure';
import { Button } from '../ui/button';
import { homePageFallback } from '../../lib/sanity/fallbacks';
import { previewLesson } from '../../lib/courses/progress';
import type { CatalogCourse } from '../../types/courses';

export default function Hero({
  hero,
  stats,
  course
}: {
  hero: typeof homePageFallback.hero;
  stats: typeof homePageFallback.stats;
  course?: CatalogCourse;
}) {
  const preview = course ? previewLesson(course) : null;

  return (
    <section className="brand-band relative isolate flex min-h-svh flex-col overflow-hidden arc-bottom">
      <div aria-hidden className="hero-veil absolute inset-0 -z-10" />
      <HeroScene className="absolute inset-0 -z-10 size-full" />

      <Container className="flex flex-1 flex-col justify-center gap-7 pt-20 pb-16 md:pt-28">
        <p className="flex w-fit items-center gap-2.5 rounded-full bg-on-brand/10 px-4 py-1.5 text-sm font-medium text-on-brand ring-1 ring-on-brand/20 backdrop-blur-md motion-safe:animate-in motion-safe:fade-in motion-safe:duration-700">
          <span className="relative flex size-2">
            <span className="absolute inset-0 rounded-full bg-highlight motion-safe:animate-ping" />
            <span className="relative size-2 rounded-full bg-highlight" />
          </span>
          Free courses · Self-paced · Since 2015
        </p>

        <h1 className="max-w-4xl bg-linear-to-br from-on-brand from-40% to-on-brand-muted bg-clip-text pb-2 text-5xl leading-none font-semibold tracking-tighter text-transparent sm:text-6xl lg:text-7xl xl:text-8xl motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-6 motion-safe:duration-1000">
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
            <Link href={course && preview ? `/courses/${course.id}/learn/${preview.id}` : '/courses'}>
              <Play />
              Watch a free lesson
            </Link>
          </Button>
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
