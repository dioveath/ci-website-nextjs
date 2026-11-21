import type { Metadata } from 'next';
import Link from 'next/link';
import { BookOpen } from 'lucide-react';

import CourseProgressCard, { CourseGrid } from '@/components/console/CourseProgressCard';
import EmptyState from '@/components/console/EmptyState';
import PageHeader from '@/components/console/PageHeader';
import { Button } from '@/components/ui/button';
import { myCourses } from '@/lib/server/learner';
import { requireUser } from '@/lib/server/session';
import { STUDENT_HOME } from '@/lib/session/shared';

export const metadata: Metadata = { title: 'My courses' };

export default async function MyCoursesPage() {
  const session = await requireUser(`${STUDENT_HOME}/courses`);
  const courses = await myCourses(session.uid);

  return (
    <>
      <PageHeader title="My courses" description="Every course you have access to, with how far you have got.">
        <Button asChild variant="outline" size="lg">
          <Link href="/courses">Browse courses</Link>
        </Button>
      </PageHeader>

      {courses.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No courses yet"
          description="Enroll in a course and it will appear here, ready to start."
        >
          <Button asChild size="lg">
            <Link href="/courses">Browse courses</Link>
          </Button>
        </EmptyState>
      ) : (
        <CourseGrid>
          {courses.map((item) => (
            <CourseProgressCard key={item.enrollment.id} item={item} />
          ))}
        </CourseGrid>
      )}
    </>
  );
}
