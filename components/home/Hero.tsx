import Link from 'next/link';
import { ArrowRight, Play } from 'lucide-react';

import Container from '../layout/Container';
import HeroPreview from './HeroPreview';
import Section from '../layout/Section';
import { Button } from '../ui/button';
import { homePageFallback } from '../../lib/sanity/fallbacks';
import { firstPreviewLesson } from '../../lib/courses/progress';
import type { CatalogCourse } from '../../types';

type Hero = typeof homePageFallback.hero;
type Stat = (typeof homePageFallback.stats)[number];

export default function Hero({
  hero = homePageFallback.hero,
  stats = homePageFallback.stats,
  course
}: {
  hero?: Hero;
  stats?: Stat[];
  course?: CatalogCourse;
}) {
  const preview = course ? firstPreviewLesson(course) : null;

  return (
    <>
      <Section
        tone="brand"
        space="lg"
        as="div"
        className="relative isolate overflow-hidden"
      >
        <div aria-hidden className="brand-backdrop absolute inset-0 -z-10" />

        <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-12">
          <div className="flex flex-col items-start gap-6">
            <h1 className="text-4xl font-semibold tracking-tight text-on-brand sm:text-5xl xl:text-6xl">
              {hero.title}
            </h1>

            <p className="max-w-xl text-base text-on-brand-muted md:text-lg">
              {hero.subtitle}
            </p>

            <div className="flex flex-wrap gap-3">
              <Button asChild size="xl" variant="highlight">
                <Link href={hero.ctaLink || '/login'}>
                  {hero.ctaLabel}
                  <ArrowRight />
                </Link>
              </Button>
              {course && preview ? (
                <Button asChild size="xl" variant="on-brand">
                  <Link href={`/courses/${course.id}/learn/${preview.id}`}>
                    <Play />
                    Watch a free lesson
                  </Link>
                </Button>
              ) : (
                <Button asChild size="xl" variant="on-brand">
                  <Link href="/courses">Browse courses</Link>
                </Button>
              )}
            </div>
          </div>

          {course ? (
            <div className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-6 motion-safe:duration-700">
              <HeroPreview course={course} preview={preview} />
            </div>
          ) : null}
        </div>
      </Section>

      {stats.length ? (
        <Container className="relative z-10 -mt-12">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-8 rounded-2xl bg-card p-6 text-card-foreground shadow-pop ring-1 ring-foreground/10 md:grid-cols-4 md:p-8">
            {stats.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse gap-1">
                <dt className="text-sm text-muted-foreground">{stat.label}</dt>
                <dd className="font-heading text-3xl font-semibold tracking-tight text-primary md:text-4xl">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </Container>
      ) : null}
    </>
  );
}
