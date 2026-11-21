import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

import Container from '../layout/Container';
import HeroPreview from './HeroPreview';
import Section from '../layout/Section';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { homePageFallback } from '../../lib/sanity/fallbacks';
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
  /** Drawn into the preview window; the first featured course. */
  course?: CatalogCourse;
}) {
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
            <Badge variant="on-brand">Online courses &middot; since 2015</Badge>

            <h1 className="text-4xl font-bold tracking-tight text-on-brand sm:text-5xl xl:text-6xl">
              {hero.title}
            </h1>

            <p className="max-w-xl text-base text-on-brand-muted md:text-lg">
              {hero.subtitle}
            </p>

            <div className="flex flex-wrap gap-3">
              {/*
                The call to action is a link, not a bare <button>. It rendered
                as an inert button for the life of the old page while the CMS
                field that says where it goes sat unused.
              */}
              <Button asChild size="xl" variant="highlight">
                <Link href={hero.ctaLink || '/login'}>
                  {hero.ctaLabel}
                  <ArrowRight />
                </Link>
              </Button>
              <Button asChild size="xl" variant="on-brand">
                <Link href="/courses">Browse courses</Link>
              </Button>
            </div>
          </div>

          {/*
            Only the picture animates in. The heading is the page's largest
            paint, and fading it up from transparent would delay that for
            the sake of an effect.
          */}
          <div className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-6 motion-safe:duration-700">
            <HeroPreview course={course} />
          </div>
        </div>
      </Section>

      {stats.length ? (
        // Pulled up over the band's bottom edge, so the band and the page
        // below it read as layers rather than as two stacked boxes.
        <Container className="relative z-10 -mt-12">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-8 rounded-2xl bg-card p-6 text-card-foreground shadow-pop ring-1 ring-foreground/10 md:grid-cols-4 md:p-8">
            {stats.map((stat) => (
              // flex-col-reverse: the term has to precede the definition in
              // the DOM, while the figure reads better above its label.
              <div key={stat.label} className="flex flex-col-reverse gap-1">
                <dt className="text-sm text-muted-foreground">{stat.label}</dt>
                <dd className="font-heading text-3xl font-bold tracking-tight text-primary md:text-4xl">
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
