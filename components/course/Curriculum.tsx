'use client';

import Link from 'next/link';
import { ChevronDown, CircleCheck, CirclePlay, FileText, Lock } from 'lucide-react';

import { useCourseAccess } from '@/components/course/queries';
import { formatDuration } from '@/lib/courses/format';
import { cn } from '@/lib/utils';
import type { CatalogCourse, CourseSection, LessonId, LessonSummary } from '@/types/courses';

function sectionSummary(section: CourseSection): string {
  const count = section.lessons.length;
  const duration = formatDuration(section.lessons.reduce((sum, lesson) => sum + (lesson.durationSec ?? 0), 0));
  return [`${count} ${count === 1 ? 'lesson' : 'lessons'}`, duration].filter(Boolean).join(' · ');
}

function LessonRow({
  courseId,
  lesson,
  open,
  done,
  current,
  showPreviewTag,
  compact,
}: {
  courseId: string;
  lesson: LessonSummary;
  open: boolean;
  done: boolean;
  current: boolean;
  showPreviewTag: boolean;
  compact: boolean;
}) {
  const Icon = done ? CircleCheck : lesson.type === 'article' ? FileText : CirclePlay;
  const row = (
    <span
      className={cn(
        'flex items-center gap-3 px-4 py-3 text-sm transition-colors',
        current && 'bg-accent text-accent-foreground',
        open ? 'hover:bg-accent hover:text-accent-foreground' : 'text-muted-foreground'
      )}
    >
      <Icon className={cn('size-4 shrink-0', done ? 'text-primary' : 'text-muted-foreground')} aria-hidden />
      <span className="grow">
        {lesson.title}
        {done ? <span className="sr-only"> (completed)</span> : null}
      </span>
      {showPreviewTag ? (
        <span className="shrink-0 text-xs font-semibold tracking-wide text-primary uppercase">Preview</span>
      ) : null}
      {!compact && lesson.durationSec ? (
        <span className="shrink-0 tabular-nums text-muted-foreground">{formatDuration(lesson.durationSec)}</span>
      ) : null}
      {open ? null : <Lock className="size-4 shrink-0" aria-label="Locked" />}
    </span>
  );

  return (
    <li>
      {open ? (
        <Link href={`/courses/${courseId}/learn/${lesson.id}`} aria-current={current ? 'page' : undefined}>
          {row}
        </Link>
      ) : (
        row
      )}
    </li>
  );
}

export default function Curriculum({
  course,
  currentLessonId,
  compact = false,
}: {
  course: CatalogCourse;
  currentLessonId?: LessonId;
  compact?: boolean;
}) {
  const { access, completed } = useCourseAccess(course.id);
  const hasAccess = access?.hasAccess ?? false;
  const sections = course.sections.filter((section) => section.lessons.length > 0);

  if (sections.length === 0) {
    return <p className="text-muted-foreground">Lessons are being prepared. Check back soon.</p>;
  }

  return (
    <ol className="flex flex-col gap-3">
      {sections.map((section, index) => {
        const holdsCurrent = section.lessons.some((lesson) => lesson.id === currentLessonId);
        return (
          <li key={section.key}>
            <details
              open={currentLessonId ? holdsCurrent : index === 0}
              className="group overflow-hidden rounded-xl bg-card text-card-foreground ring-1 ring-foreground/10"
            >
              <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
                <span className="grow">
                  <span className={cn('block font-semibold', compact ? 'text-sm' : 'text-base')}>
                    {index + 1}. {section.title}
                  </span>
                  <span className="block text-xs text-muted-foreground">{sectionSummary(section)}</span>
                </span>
                <ChevronDown
                  className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180"
                  aria-hidden
                />
              </summary>
              <ul className="divide-y divide-border border-t">
                {section.lessons.map((lesson) => (
                  <LessonRow
                    key={lesson.id}
                    courseId={course.id}
                    lesson={lesson}
                    open={hasAccess || lesson.isPreview}
                    done={completed.has(lesson.id)}
                    current={lesson.id === currentLessonId}
                    showPreviewTag={lesson.isPreview && !hasAccess}
                    compact={compact}
                  />
                ))}
              </ul>
            </details>
          </li>
        );
      })}
    </ol>
  );
}
