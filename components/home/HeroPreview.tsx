import { Check, Layers, MonitorPlay, Play } from 'lucide-react';

import { Badge } from '../ui/badge';
import type { CatalogCourse } from '../../types';

/**
 * The hero's picture: a course lesson, drawn in markup.
 *
 * It replaces a stock illustration of a desktop PC, which said "computer" but
 * nothing about what is being sold. This shows the product instead, and
 * because it is built from the same tokens as the rest of the site it follows
 * the theme and costs no image request.
 *
 * It is an illustration, so the whole thing is hidden from assistive
 * technology, and the lesson rows are deliberately bars rather than invented
 * lesson names. The course title, level and lesson count are the real ones
 * from the first featured course.
 */
export default function HeroPreview({ course }: { course?: CatalogCourse }) {
  const title = course?.title ?? 'Computer Basics';
  const lessons = course?.totalLessons ?? 0;

  return (
    <div aria-hidden className="relative mx-auto w-full max-w-lg lg:max-w-none">
      <div className="overflow-hidden rounded-2xl bg-card text-card-foreground shadow-pop ring-1 ring-on-brand/15">
        {/* Window bar */}
        <div className="flex items-center gap-3 border-b px-4 py-3">
          <span className="flex gap-1.5">
            <span className="size-2.5 rounded-full bg-border" />
            <span className="size-2.5 rounded-full bg-border" />
            <span className="size-2.5 rounded-full bg-border" />
          </span>
          <span className="truncate text-xs font-medium text-muted-foreground">
            {title}
          </span>
          {course?.level ? (
            <Badge variant="highlight" className="ml-auto">
              {course.level}
            </Badge>
          ) : null}
        </div>

        {/* Player */}
        <div className="brand-band relative flex aspect-video items-center justify-center">
          <span className="flex size-16 items-center justify-center rounded-full bg-highlight text-highlight-foreground shadow-pop">
            <Play className="ml-1 size-7 fill-current" />
          </span>
          <span className="absolute inset-x-4 bottom-4 h-1.5 overflow-hidden rounded-full bg-on-brand/25">
            <span className="block h-full w-2/5 rounded-full bg-highlight" />
          </span>
        </div>

        {/* Lesson list: two finished, one in progress, one to come. */}
        <ul className="flex flex-col gap-1 p-3">
          <li className="flex items-center gap-3 rounded-lg px-3 py-2">
            <span className="flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Check className="size-3" />
            </span>
            <span className="h-2 w-2/5 rounded-full bg-border" />
          </li>
          <li className="flex items-center gap-3 rounded-lg px-3 py-2">
            <span className="flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Check className="size-3" />
            </span>
            <span className="h-2 w-3/5 rounded-full bg-border" />
          </li>
          <li className="flex items-center gap-3 rounded-lg bg-secondary px-3 py-2">
            <span className="flex size-5 items-center justify-center rounded-full bg-highlight text-highlight-foreground">
              <Play className="size-2.5 fill-current" />
            </span>
            <span className="h-2 w-1/2 rounded-full bg-secondary-foreground/40" />
          </li>
          <li className="flex items-center gap-3 rounded-lg px-3 py-2">
            <span className="size-5 rounded-full border-2" />
            <span className="h-2 w-1/3 rounded-full bg-border" />
          </li>
        </ul>
      </div>

      {/* Two floating facts, hung off opposite edges of the window. */}
      <div className="absolute top-20 -right-4 hidden items-center gap-2 rounded-xl bg-card px-3 py-2 text-sm font-medium text-card-foreground shadow-pop ring-1 ring-foreground/10 sm:flex">
        <MonitorPlay className="size-4 text-primary" />
        Self-paced
      </div>
      {lessons ? (
        <div className="absolute -bottom-5 -left-3 hidden items-center gap-2 rounded-xl bg-card px-3 py-2 text-sm font-medium text-card-foreground shadow-pop ring-1 ring-foreground/10 sm:flex">
          <Layers className="size-4 text-primary" />
          {lessons} {lessons === 1 ? 'lesson' : 'lessons'}
        </div>
      ) : null}
    </div>
  );
}
