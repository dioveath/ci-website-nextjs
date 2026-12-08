import Link from 'next/link';
import { ArrowUpRight, Clock, Layers } from 'lucide-react';

import Section from '../layout/Section';
import SectionHeading from '../layout/SectionHeading';
import { formatDuration } from '../../lib/courses/format';
import { cn } from '../../lib/utils';
import { COURSE_LEVELS, type CatalogCourse, type CourseLevel } from '../../types/courses';

const STAGES: Record<CourseLevel, { body: string; lift: string }> = {
  Beginner: {
    body: 'For people new to computers. No experience needed.',
    lift: 'lg:mt-40'
  },
  Intermediate: {
    body: 'AI and office skills for work, and computer exam preparation.',
    lift: 'lg:mt-20'
  },
  Advanced: {
    body: 'Programming, AI coding agents, websites and apps.',
    lift: 'lg:mt-0'
  }
};

export default function Pathway({ courses }: { courses: CatalogCourse[] }) {
  const stages = COURSE_LEVELS.map((level) => ({
    level,
    courses: courses.filter((course) => course.level === level)
  })).filter((stage) => stage.courses.length);

  if (!stages.length) return null;

  return (
    <Section className="aurora relative isolate overflow-hidden">
      <SectionHeading
        align="center"
        title="Explore AI and computer courses by level"
        description="Start with computer basics or build on your skills with intermediate and advanced courses."
        className="reveal"
      />

      <div className="relative mt-16 lg:mt-24">
        <svg
          aria-hidden
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          fill="none"
          className="absolute inset-x-0 top-0 hidden h-52 w-full lg:block"
        >
          <defs>
            <linearGradient id="pathway-trail" x1="0" x2="1" y1="1" y2="0">
              <stop offset="0" stopColor="currentColor" className="text-primary" />
              <stop offset="1" stopColor="currentColor" className="text-highlight" />
            </linearGradient>
          </defs>
          {[10, 2].map((width) => (
            <path
              key={width}
              d="M2.5 88C16 88 22 50 36.5 50S57 11 71 11"
              pathLength={1}
              stroke="url(#pathway-trail)"
              strokeWidth={width}
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              className={cn('draw', width > 2 && 'opacity-20 blur-sm')}
            />
          ))}
        </svg>

        <ol className="relative grid gap-14 lg:grid-cols-3 lg:gap-8">
          {stages.map((stage, index) => (
            <li key={stage.level} className={cn('reveal flex flex-col gap-5', STAGES[stage.level].lift)}>
              <span className="brand-band flex size-12 items-center justify-center rounded-2xl font-heading text-lg font-semibold shadow-deep ring-4 ring-background">
                0{index + 1}
              </span>
              <div className="flex flex-col gap-1.5">
                <h3 className="text-2xl font-semibold text-foreground">{stage.level}</h3>
                <p className="text-muted-foreground">{STAGES[stage.level].body}</p>
              </div>

              <ul className="flex flex-col gap-3">
                {stage.courses.map((course) => (
                  <li key={course.id}>
                    <Link
                      href={`/courses/${course.id}`}
                      className="group flex flex-col gap-2 rounded-2xl bg-card/80 p-5 text-card-foreground shadow-card ring-1 ring-foreground/10 backdrop-blur-sm transition duration-300 outline-none hover:shadow-deep focus-visible:ring-3 focus-visible:ring-ring/50 motion-safe:hover:-translate-y-1"
                    >
                      <span className="flex items-start justify-between gap-3">
                        <span className="font-heading text-lg font-semibold">{course.title}</span>
                        <ArrowUpRight
                          aria-hidden
                          className="size-5 shrink-0 text-muted-foreground transition duration-300 group-hover:text-primary motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
                        />
                      </span>
                      {course.tagline ? (
                        <span className="line-clamp-2 text-sm text-muted-foreground">{course.tagline}</span>
                      ) : null}
                      <span className="flex items-center gap-4 pt-1 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1.5">
                          <Layers aria-hidden className="size-3.5" />
                          {course.totalLessons} lessons
                        </span>
                        {course.totalDurationSec ? (
                          <span className="flex items-center gap-1.5">
                            <Clock aria-hidden className="size-3.5" />
                            {formatDuration(course.totalDurationSec)}
                          </span>
                        ) : null}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}
