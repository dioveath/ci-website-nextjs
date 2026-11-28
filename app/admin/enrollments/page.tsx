import type { Metadata } from 'next';
import { UserCheck } from 'lucide-react';

import EmptyState from '@/components/console/EmptyState';
import PageHeader from '@/components/console/PageHeader';
import Panel from '@/components/console/Panel';
import QueryFilter from '@/components/console/QueryFilter';
import { EnrollmentStatusBadge, enrollmentSourceLabel } from '@/components/console/StatusBadge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatDate, isoDate } from '@/lib/format/dates';
import { summarizeProgress } from '@/lib/courses/progress';
import { allCourses } from '@/lib/server/catalog';
import { enrollmentsForCourse } from '@/lib/server/courseAdmin';
import { requireAdminUser } from '@/lib/server/session';
import { ADMIN_HOME } from '@/lib/session/shared';
import type { CatalogCourse, EnrollmentDTO } from '@/types/courses';

import EndAccessDialog from './EndAccessDialog';
import GrantAccessDialog from './GrantAccessDialog';

export const metadata: Metadata = { title: 'Enrollments' };

function progressLabel(enrollment: EnrollmentDTO, course: CatalogCourse | undefined): string {
  if (enrollment.certificateId) return 'Completed';
  // Count against the live curriculum, so lessons removed since do not inflate it.
  const summary = course ? summarizeProgress(course, enrollment.progress) : null;
  if (summary && summary.total > 0) return `${summary.completed} of ${summary.total} lessons`;
  const done = Object.keys(enrollment.progress).length;
  return `${done} ${done === 1 ? 'lesson' : 'lessons'}`;
}

export default async function AdminEnrollmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ course?: string | string[] }>;
}) {
  await requireAdminUser(`${ADMIN_HOME}/enrollments`);
  const { course: raw } = await searchParams;

  const courses = await allCourses();
  const byId = new Map(courses.map((course) => [course.id, course]));
  // An unknown course in the URL is ignored rather than turned into an error.
  const selected = typeof raw === 'string' ? byId.get(raw) : undefined;
  const enrollments = await enrollmentsForCourse(selected?.id);
  const options = courses.map((course) => ({ id: course.id, title: course.title }));

  return (
    <>
      <PageHeader
        title="Enrollments"
        description="Who has access to which course. Grant access by hand, or end it."
      >
        <QueryFilter
          param="course"
          label="Filter by course"
          allLabel="Recent, all courses"
          options={options.map((course) => ({ value: course.id, label: course.title }))}
        />
        <GrantAccessDialog key={selected?.id ?? 'all'} courses={options} defaultCourseId={selected?.id} />
      </PageHeader>

      {enrollments.length === 0 ? (
        <EmptyState
          icon={UserCheck}
          title={selected ? `Nobody is enrolled in ${selected.title} yet` : 'No enrollments yet'}
          description="Students appear here when they buy a course, enroll in a free one, or are granted access."
        />
      ) : (
        <Panel
          title={selected ? selected.title : 'Recent enrollments'}
          description={
            selected
              ? `${enrollments.length} ${enrollments.length === 1 ? 'enrollment' : 'enrollments'}, newest first.`
              : 'The 200 most recent across every course.'
          }
          flush
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Course</TableHead>
                <TableHead>Enrolled</TableHead>
                <TableHead>How</TableHead>
                <TableHead>Progress</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {enrollments.map((enrollment) => (
                <TableRow key={enrollment.id}>
                  <TableCell wrap>
                    <span className="font-medium">{enrollment.student.name}</span>
                    {enrollment.student.email ? (
                      <p className="text-xs text-muted-foreground">{enrollment.student.email}</p>
                    ) : null}
                  </TableCell>
                  <TableCell wrap>{enrollment.courseTitle}</TableCell>
                  <TableCell>
                    <time dateTime={isoDate(enrollment.enrolledAt)}>{formatDate(enrollment.enrolledAt)}</time>
                  </TableCell>
                  <TableCell wrap>{enrollmentSourceLabel(enrollment.source)}</TableCell>
                  <TableCell>{progressLabel(enrollment, byId.get(enrollment.courseId))}</TableCell>
                  <TableCell>
                    <EnrollmentStatusBadge status={enrollment.status} />
                    {enrollment.status !== 'active' && enrollment.endReason ? (
                      <p className="text-xs text-muted-foreground">{enrollment.endReason}</p>
                    ) : null}
                  </TableCell>
                  <TableCell>
                    {enrollment.status === 'active' ? (
                      <EndAccessDialog
                        enrollmentId={enrollment.id}
                        student={enrollment.student.email ?? enrollment.student.name}
                        courseTitle={enrollment.courseTitle}
                        purchased={enrollment.source.type === 'purchase'}
                      />
                    ) : null}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Panel>
      )}
    </>
  );
}
