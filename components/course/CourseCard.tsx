import Image from 'next/image';
import Link from 'next/link';
import { Clock, FileText, Layers, MonitorPlay, Route } from 'lucide-react';

import ProgressBar from './ProgressBar';
import { Badge } from '../ui/badge';
import { Card, CardContent, CardFooter } from '../ui/card';
import { formatDuration, formatMoney } from '../../lib/courses/format';
import { allLessons, previewLesson } from '../../lib/courses/progress';
import { cn } from '../../lib/utils';
import type { CatalogCourse, MyCourseView } from '../../types/courses';

export default function CourseCard({
  course,
  headingLevel = 3,
  featured = false,
  owned,
  buildsOn,
}: {
  course: CatalogCourse;
  headingLevel?: 2 | 3;
  featured?: boolean;
  owned?: MyCourseView;
  buildsOn?: string[];
}) {
  const Heading = `h${headingLevel}` as 'h2' | 'h3';
  const lessons = course.totalLessons;
  const duration = formatDuration(course.totalDurationSec);
  const summary = course.tagline ?? course.description;
  const finished = Boolean(owned?.enrollment.certificateId);
  const lessonPeek = featured ? allLessons(course).slice(0, 3) : [];

  return (
    <Card interactive flushTop className="h-full">
      <Link href={`/courses/${course.id}`} className="flex h-full flex-col gap-4">
        <div className="relative aspect-video w-full overflow-hidden">
          <Image
            src={course.coverImg}
            alt=""
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 motion-safe:group-hover/card:scale-105"
          />
          {lessonPeek.length ? (
            <div className="absolute inset-x-0 bottom-0 hidden translate-y-full flex-col gap-2 bg-card/95 p-4 text-sm backdrop-blur motion-safe:transition-transform duration-300 group-hover/card:translate-y-0 group-focus-within/card:translate-y-0 lg:flex">
              {lessonPeek.map((lesson) => (
                <span key={lesson.id} className="flex items-center gap-2 text-card-foreground">
                  {lesson.type === 'video' ? (
                    <MonitorPlay className="size-4 shrink-0 text-primary" aria-hidden />
                  ) : (
                    <FileText className="size-4 shrink-0 text-primary" aria-hidden />
                  )}
                  <span className="truncate">{lesson.title}</span>
                  {lesson.isPreview ? <Badge variant="highlight">Free</Badge> : null}
                </span>
              ))}
              {lessons > lessonPeek.length ? (
                <span className="text-muted-foreground">+{lessons - lessonPeek.length} more lessons</span>
              ) : null}
            </div>
          ) : null}
        </div>

        <CardContent className="flex-1">
          <div className="flex h-full flex-col items-start gap-2">
            <div className="flex w-full items-center justify-between gap-2">
              <span className="flex flex-wrap items-center gap-2">
                <Badge variant="highlight">{course.level}</Badge>
                {!owned && course.price && previewLesson(course) ? <Badge variant="secondary">Free preview</Badge> : null}
              </span>
              {owned ? (
                <Badge>{finished ? 'Completed' : 'Enrolled'}</Badge>
              ) : (
                <span className="font-semibold text-card-foreground">{formatMoney(course.price)}</span>
              )}
            </div>
            <Heading className={cn('text-lg font-semibold text-card-foreground', featured && 'lg:text-2xl')}>
              {course.title}
            </Heading>
            {summary ? <p className="line-clamp-2 text-sm text-muted-foreground">{summary}</p> : null}

            {buildsOn?.length ? (
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Route className="size-3.5 shrink-0" aria-hidden />
                Builds on {buildsOn.join(' and ')}
              </p>
            ) : null}

            {owned && owned.progress.total > 0 ? (
              <div className="mt-auto w-full pt-2">
                <ProgressBar progress={owned.progress} />
              </div>
            ) : null}
          </div>
        </CardContent>

        <CardFooter variant="meta">
          <span className="flex items-center gap-1.5">
            <Layers className="size-4" aria-hidden />
            {lessons} {lessons === 1 ? 'lesson' : 'lessons'}
          </span>
          {duration ? (
            <span className="flex items-center gap-1.5">
              <Clock className="size-4" aria-hidden />
              {duration}
            </span>
          ) : null}
        </CardFooter>
      </Link>
    </Card>
  );
}
