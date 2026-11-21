import Image from 'next/image';
import Link from 'next/link';
import { Award, PlayCircle } from 'lucide-react';

import ProgressBar from '@/components/course/ProgressBar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { findLesson } from '@/lib/courses/progress';
import type { MyCourseView } from '@/types/courses';

/** One of the student's courses: where they are in it and the way back in. */
export default function CourseProgressCard({ item }: { item: MyCourseView }) {
  const { course, enrollment, progress, resumeLessonId } = item;
  const title = course?.title ?? enrollment.courseTitle;
  const resume = course && resumeLessonId ? findLesson(course, resumeLessonId)?.lesson : null;
  const finished = Boolean(enrollment.certificateId) || (progress.total > 0 && progress.percent === 100);

  return (
    <Card flushTop className="h-full">
      {course ? (
        <div className="relative aspect-video w-full overflow-hidden">
          <Image alt="" src={course.coverImg} fill sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw" className="object-cover" />
        </div>
      ) : (
        <div className="aspect-video w-full bg-muted" aria-hidden />
      )}

      <CardContent className="grow">
        <div className="flex h-full flex-col gap-3">
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-heading text-base font-semibold text-card-foreground">{title}</h3>
            {finished ? <Badge variant="highlight">Completed</Badge> : null}
          </div>

          {course ? (
            <>
              {progress.total > 0 ? (
                <ProgressBar progress={progress} />
              ) : (
                // Enrolled before the curriculum was published in the Studio.
                <p className="text-sm text-muted-foreground">Lessons for this course are being prepared.</p>
              )}
              <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
                {resume ? (
                  <Button asChild size="lg">
                    <Link href={`/courses/${course.id}/learn/${resume.id}`}>
                      <PlayCircle data-icon="inline-start" aria-hidden />
                      {finished ? 'Review' : progress.completed > 0 ? 'Continue' : 'Start'}
                    </Link>
                  </Button>
                ) : null}
                {enrollment.certificateId ? (
                  <Button asChild variant="outline" size="lg">
                    <Link href={`/certificates/${enrollment.certificateId}`}>
                      <Award data-icon="inline-start" aria-hidden />
                      Certificate
                    </Link>
                  </Button>
                ) : null}
                <Button asChild variant="ghost" size="lg">
                  <Link href={`/courses/${course.id}`}>Course page</Link>
                </Button>
              </div>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">This course is no longer available.</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export function CourseGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{children}</div>;
}
