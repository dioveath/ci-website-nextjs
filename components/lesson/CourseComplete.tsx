import Link from 'next/link';
import { Award } from 'lucide-react';

import LearningPath from '@/components/course/LearningPath';
import { Button } from '@/components/ui/button';
import { STUDENT_HOME } from '@/lib/session/shared';
import type { CatalogCourse, CertificateId } from '@/types/courses';

export default function CourseComplete({
  course,
  certificateId,
  nextCourses,
}: {
  course: CatalogCourse;
  certificateId: CertificateId;
  nextCourses: CatalogCourse[];
}) {
  return (
    <section className="flex flex-col gap-6" aria-labelledby="course-complete">
      <div className="brand-band flex flex-col items-start gap-4 rounded-2xl p-6 md:p-8">
        <span className="flex size-12 items-center justify-center rounded-full bg-highlight text-highlight-foreground">
          <Award className="size-6" aria-hidden />
        </span>
        <div className="flex flex-col gap-1">
          <h2 id="course-complete" className="font-heading text-2xl font-semibold text-on-brand md:text-3xl">
            You completed {course.title}
          </h2>
          <p className="text-on-brand-muted">
            Your certificate is ready, with a public link you can share with an employer.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="highlight" size="xl">
            <Link href={`/certificates/${certificateId}`}>View your certificate</Link>
          </Button>
          <Button asChild variant="on-brand" size="xl">
            <Link href={STUDENT_HOME}>Go to your dashboard</Link>
          </Button>
        </div>
      </div>
      <LearningPath before={[]} after={nextCourses} />
    </section>
  );
}
