'use client';

import Link from 'next/link';

import { useCourseAccess } from '@/components/course/queries';
import { Button } from '@/components/ui/button';
import { formatEnrollment } from '@/lib/courses/format';
import { lessonToOpen } from '@/lib/courses/progress';
import type { CatalogCourse } from '@/types/courses';

export default function EnrollBar({ course, anchor }: { course: CatalogCourse; anchor: string }) {
  const { access } = useCourseAccess(course.id);
  const target = access?.hasAccess ? lessonToOpen(course, access.resumeLessonId) : null;

  return (
    <div className="sticky bottom-0 z-30 flex items-center justify-between gap-4 border-t bg-background/95 px-6 py-3 backdrop-blur-sm lg:hidden">
      <div className="min-w-0">
        <p className="truncate text-sm text-muted-foreground">{course.title}</p>
        <p className="font-heading text-lg font-semibold text-foreground">
          {access?.hasAccess ? 'You are enrolled' : formatEnrollment(course)}
        </p>
      </div>
      <Button asChild size="xl">
        {target ? (
          <Link href={`/courses/${course.id}/learn/${target.id}`}>Continue</Link>
        ) : (
          <a href={`#${anchor}`}>{access?.hasAccess ? 'View course' : 'Enroll'}</a>
        )}
      </Button>
    </div>
  );
}
