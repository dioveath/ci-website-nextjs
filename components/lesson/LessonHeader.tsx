import Link from 'next/link';
import { ArrowLeft, ListVideo } from 'lucide-react';

import ProgressBar from '@/components/course/ProgressBar';
import ThemeToggle from '@/components/theme/ThemeToggle';
import { Button } from '@/components/ui/button';
import type { CatalogCourse, ProgressSummary } from '@/types/courses';

export default function LessonHeader({
  course,
  progress,
  outlineOpen,
  onToggleOutline,
  onOpenOutlineSheet,
}: {
  course: CatalogCourse;
  progress: ProgressSummary | null;
  outlineOpen: boolean;
  onToggleOutline: () => void;
  onOpenOutlineSheet: () => void;
}) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b bg-background px-3 md:px-4">
      <Button asChild variant="ghost" size="lg">
        <Link href={`/courses/${course.id}`}>
          <ArrowLeft data-icon="inline-start" aria-hidden />
          <span className="max-w-40 truncate sm:max-w-xs">{course.title}</span>
        </Link>
      </Button>

      {progress && progress.total > 0 ? (
        <div className="ml-auto flex items-center gap-3">
          <div className="hidden w-40 sm:block">
            <ProgressBar progress={progress} compact />
          </div>
          <p className="text-sm whitespace-nowrap text-muted-foreground tabular-nums">
            {progress.completed} of {progress.total}
          </p>
        </div>
      ) : (
        <span className="ml-auto" />
      )}

      <ThemeToggle />
      <Button
        variant="outline"
        size="lg"
        className="hidden lg:inline-flex"
        aria-pressed={outlineOpen}
        onClick={onToggleOutline}
      >
        <ListVideo data-icon="inline-start" aria-hidden />
        Lessons
      </Button>
      <Button variant="outline" size="lg" className="lg:hidden" onClick={onOpenOutlineSheet}>
        <ListVideo data-icon="inline-start" aria-hidden />
        Lessons
      </Button>
    </header>
  );
}
