import Image from 'next/image';
import Link from 'next/link';
import { Clock, Layers, Play } from 'lucide-react';

import { Badge } from '../ui/badge';
import { formatDuration } from '../../lib/courses/format';
import type { CatalogCourse, LessonSummary } from '../../types/courses';

export default function HeroPreview({
  course,
  preview
}: {
  course: CatalogCourse;
  preview: LessonSummary | null;
}) {
  const href = preview
    ? `/courses/${course.id}/learn/${preview.id}`
    : `/courses/${course.id}`;
  const duration = formatDuration(course.totalDurationSec);

  return (
    <Link
      href={href}
      aria-label={
        preview
          ? `Watch the free preview lesson "${preview.title}" from ${course.title}`
          : `Open the course ${course.title}`
      }
      className="group relative mx-auto block w-full max-w-lg outline-none lg:max-w-none"
    >
      <div className="overflow-hidden rounded-2xl bg-card text-card-foreground shadow-pop ring-1 ring-on-brand/15 transition-transform duration-300 motion-safe:group-hover:-translate-y-1 group-focus-visible:ring-2 group-focus-visible:ring-highlight">
        <div className="flex items-center gap-3 border-b px-4 py-3">
          <span className="flex gap-1.5">
            <span className="size-2.5 rounded-full bg-border" />
            <span className="size-2.5 rounded-full bg-border" />
            <span className="size-2.5 rounded-full bg-border" />
          </span>
          <span className="truncate text-xs font-medium text-muted-foreground">
            {course.title}
          </span>
          <Badge variant="highlight" className="ml-auto">
            {course.level}
          </Badge>
        </div>

        <div className="relative aspect-video overflow-hidden">
          <Image
            src={course.coverImg}
            alt=""
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            priority
            className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
          />
          <span aria-hidden className="absolute inset-0 bg-linear-to-t from-foreground/60 via-transparent" />
          <span
            aria-hidden
            className="absolute inset-0 m-auto flex size-16 items-center justify-center rounded-full bg-highlight text-highlight-foreground shadow-pop transition-transform duration-300 motion-safe:group-hover:scale-110"
          >
            <Play className="ml-1 size-7 fill-current" />
          </span>
          {preview ? (
            <span className="absolute inset-x-4 bottom-4 flex items-center gap-2 rounded-full bg-background/90 px-4 py-2 text-sm font-medium text-foreground backdrop-blur">
              <span className="size-2 shrink-0 motion-safe:animate-pulse rounded-full bg-highlight" />
              <span className="truncate">Free preview · {preview.title}</span>
            </span>
          ) : null}
        </div>

        <div className="flex items-center gap-4 px-4 py-3 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Layers className="size-4" aria-hidden />
            {course.totalLessons} {course.totalLessons === 1 ? 'lesson' : 'lessons'}
          </span>
          {duration ? (
            <span className="flex items-center gap-1.5">
              <Clock className="size-4" aria-hidden />
              {duration}
            </span>
          ) : null}
          <span className="ml-auto font-medium text-primary">
            {preview ? 'Watch free' : 'View course'}
          </span>
        </div>
      </div>
    </Link>
  );
}
