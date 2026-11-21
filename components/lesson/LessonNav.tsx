import Link from 'next/link';
import { ArrowLeft, ArrowRight, CircleCheck } from 'lucide-react';

import { Button } from '@/components/ui/button';
import type { CourseId, LessonSummary } from '@/types/courses';

export default function LessonNav({
  courseId,
  previous,
  next,
  canComplete,
  done,
  saving,
  onComplete,
}: {
  courseId: CourseId;
  previous: LessonSummary | null;
  next: LessonSummary | null;
  canComplete: boolean;
  done: boolean;
  saving: boolean;
  onComplete: () => void;
}) {
  const href = (lesson: LessonSummary) => `/courses/${courseId}/learn/${lesson.id}`;

  return (
    <nav className="flex flex-wrap items-center justify-between gap-3 border-t pt-6" aria-label="Lessons">
      {previous ? (
        <Button asChild variant="outline" size="xl">
          <Link href={href(previous)}>
            <ArrowLeft data-icon="inline-start" aria-hidden />
            Previous
          </Link>
        </Button>
      ) : (
        <span />
      )}

      <div className="flex flex-wrap items-center gap-3">
        {done ? (
          <span className="flex items-center gap-2 text-sm font-medium text-primary">
            <CircleCheck className="size-5" aria-hidden />
            Completed
          </span>
        ) : null}

        {canComplete && !done ? (
          <Button size="xl" disabled={saving} onClick={onComplete}>
            {saving ? 'Saving…' : next ? 'Complete and continue' : 'Complete the course'}
            {next ? <ArrowRight data-icon="inline-end" aria-hidden /> : null}
          </Button>
        ) : next ? (
          <Button asChild size="xl">
            <Link href={href(next)}>
              Next lesson
              <ArrowRight data-icon="inline-end" aria-hidden />
            </Link>
          </Button>
        ) : (
          <Button asChild variant="outline" size="xl">
            <Link href={`/courses/${courseId}`}>Back to the course</Link>
          </Button>
        )}
      </div>
    </nav>
  );
}
