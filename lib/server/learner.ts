import 'server-only';

import { coursesById } from './catalog';
import { hasActiveAccess, listEnrollmentsFor, toEnrollmentDTO } from './enrollments';
import { reconcilePendingOrders } from './orders';
import { resumeLessonId, summarizeProgress } from '../courses/progress';
import type { MyCourseView, Uid } from '../../types/courses';

/*
 * What a student sees of their own learning. Callers must already know who
 * the student is (requireUser in lib/server/session.ts).
 */

/** The student's courses with active access, most recently enrolled first. */
export async function myCourses(uid: Uid): Promise<MyCourseView[]> {
  // Settle any open checkout first, so a student who paid and closed the tab
  // sees the course as soon as they open their dashboard.
  await reconcilePendingOrders(uid);

  const enrollments = (await listEnrollmentsFor(uid)).filter(({ enrollment }) => hasActiveAccess(enrollment));
  const courses = await coursesById(enrollments.map(({ enrollment }) => enrollment.courseId));

  return enrollments.map(({ id, enrollment }) => {
    const course = courses.get(enrollment.courseId) ?? null;
    return {
      course,
      enrollment: toEnrollmentDTO(id, enrollment),
      progress: course ? summarizeProgress(course, enrollment.progress) : { completed: 0, total: 0, percent: 0 },
      resumeLessonId: course ? resumeLessonId(course, enrollment.progress, enrollment.lastLessonId) : null,
    };
  });
}

/**
 * The course to put in front of a returning student: the one they touched
 * most recently that still has lessons left.
 */
export function courseToResume(courses: MyCourseView[]): MyCourseView | null {
  const unfinished = courses.filter((item) => item.course && item.resumeLessonId && item.progress.percent < 100);
  if (unfinished.length === 0) return null;
  const lastActivity = (item: MyCourseView) =>
    Math.max(
      item.enrollment.enrolledAt,
      ...Object.values(item.enrollment.progress).map((lesson) => lesson?.completedAt ?? 0)
    );
  return unfinished.reduce((best, item) => (lastActivity(item) > lastActivity(best) ? item : best));
}
