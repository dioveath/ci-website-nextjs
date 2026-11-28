import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, BadgeCheck, Clock, Layers, Play } from 'lucide-react';

import CheckList from '../course/CheckList';
import Section from '../layout/Section';
import SectionHeading from '../layout/SectionHeading';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { formatDuration } from '../../lib/courses/format';
import { previewLesson } from '../../lib/courses/progress';
import type { CatalogCourse } from '../../types/courses';

const STEPS = ['Sign in with Google', 'Enrol in one tap', 'Learn at your own pace'];

export default function Spotlight({ course }: { course?: CatalogCourse }) {
  if (!course) return null;

  const preview = previewLesson(course);
  const duration = formatDuration(course.totalDurationSec);

  return (
    <Section tone="muted" className="relative isolate overflow-hidden">
      <div className="grid items-center gap-16 lg:grid-cols-2 lg:gap-20">
        <div className="reveal flex flex-col items-start gap-8">
          <SectionHeading
            eyebrow="Start here, free"
            title={`Your first step: ${course.title}`}
            description={course.tagline ?? course.description}
          />
          <CheckList items={course.outcomes} />
          <ol className="flex flex-wrap gap-2">
            {STEPS.map((step, index) => (
              <li
                key={step}
                className="flex items-center gap-2 rounded-full bg-card py-1.5 pr-4 pl-1.5 text-sm font-medium text-card-foreground shadow-card ring-1 ring-foreground/10"
              >
                <span className="flex size-6 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                  {index + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
          <Button asChild size="xl">
            <Link href={`/courses/${course.id}`}>
              Start {course.title}
              <ArrowRight />
            </Link>
          </Button>
        </div>

        <div className="reveal relative mx-auto w-full max-w-xl perspective-distant lg:max-w-none">
          <div aria-hidden className="absolute -inset-8 -z-10 rounded-4xl bg-linear-to-br from-primary/25 via-highlight/15 to-transparent blur-3xl" />
          <Link
            href={preview ? `/courses/${course.id}/learn/${preview.id}` : `/courses/${course.id}`}
            aria-label={preview ? `Watch the free lesson "${preview.title}"` : `Open ${course.title}`}
            className="group block rounded-3xl outline-none transform-3d focus-visible:ring-3 focus-visible:ring-ring/50 motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-out motion-safe:lg:-rotate-y-9 motion-safe:lg:rotate-x-5 motion-safe:lg:hover:rotate-x-0 motion-safe:lg:hover:rotate-y-0"
          >
            <span className="block overflow-hidden rounded-3xl bg-card text-card-foreground shadow-deep ring-1 ring-foreground/10">
              <span className="flex items-center gap-3 border-b px-5 py-3.5">
                <span className="flex gap-1.5">
                  <span className="size-2.5 rounded-full bg-border" />
                  <span className="size-2.5 rounded-full bg-border" />
                  <span className="size-2.5 rounded-full bg-border" />
                </span>
                <span className="truncate text-xs font-medium text-muted-foreground">{course.title}</span>
                <Badge variant="highlight" className="ml-auto">
                  {course.level}
                </Badge>
              </span>
              <span className="relative block aspect-video overflow-hidden">
                <Image
                  src={course.coverImg}
                  alt=""
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover transition-transform duration-700 motion-safe:group-hover:scale-105"
                />
                <span aria-hidden className="absolute inset-0 bg-linear-to-t from-brand-to/70 via-brand-to/10 to-transparent" />
                <span
                  aria-hidden
                  className="absolute inset-0 m-auto flex size-18 items-center justify-center rounded-full bg-highlight text-highlight-foreground shadow-glow transition-transform duration-300 motion-safe:group-hover:scale-110"
                >
                  <Play className="ml-1 size-8 fill-current" />
                </span>
                {preview ? (
                  <span className="absolute inset-x-5 bottom-5 flex items-center gap-2 rounded-full bg-background/90 px-4 py-2 text-sm font-medium text-foreground backdrop-blur">
                    <span className="size-2 shrink-0 rounded-full bg-highlight motion-safe:animate-pulse" />
                    <span className="truncate">Free lesson · {preview.title}</span>
                  </span>
                ) : null}
              </span>
              <span className="flex items-center gap-5 px-5 py-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Layers aria-hidden className="size-4" />
                  {course.totalLessons} lessons
                </span>
                {duration ? (
                  <span className="flex items-center gap-1.5">
                    <Clock aria-hidden className="size-4" />
                    {duration}
                  </span>
                ) : null}
                <span className="ml-auto font-semibold text-primary">Watch free</span>
              </span>
            </span>
          </Link>
          <p className="absolute -bottom-6 -left-2 flex items-center gap-2 rounded-2xl bg-card px-4 py-3 text-sm font-medium text-card-foreground shadow-deep ring-1 ring-foreground/10 motion-safe:animate-in motion-safe:fade-in md:-left-8">
            <BadgeCheck aria-hidden className="size-5 text-primary" />
            Certificate when you finish
          </p>
        </div>
      </div>
    </Section>
  );
}
