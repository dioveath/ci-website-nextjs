'use server';

import { fail, runAction } from '../../lib/server/actions';
import { optionalCaller, requireCaller, type Caller } from '../../lib/server/authz';
import { requireCourse } from '../../lib/server/catalog';
import { getLessonBody, resolvePlayback } from '../../lib/server/content';
import {
  completeLesson as completeLessonFor,
  describeAccess,
  enrollInFreeCourse,
  getEnrollment,
  hasActiveAccess,
  rememberLesson,
  type CompletionResult,
  type Student,
} from '../../lib/server/enrollments';
import { myCourses } from '../../lib/server/learner';
import { reconcilePendingOrders, startCheckout as startCheckoutFor } from '../../lib/server/orders';
import { isPaymentProvider } from '../../lib/server/payments';
import { isWaitlisted, setWaitlisted as setWaitlistedFor } from '../../lib/server/waitlist';
import { isLessonId } from '../../lib/courses/ids';
import { findLesson } from '../../lib/courses/progress';
import type {
  ActionResult,
  CheckoutRedirect,
  CourseAccess,
  CourseId,
  EnrollmentDTO,
  LessonContent,
  LessonId,
  MyCourseView,
  OrderId,
  PaymentProvider,
} from '../../types/courses';

function asStudent(caller: Caller): Student {
  return { uid: caller.uid, name: caller.name, email: caller.email };
}

export async function getCourseAccess(
  idToken: string | null,
  courseId: CourseId
): Promise<ActionResult<CourseAccess>> {
  return runAction('getCourseAccess', async () => {
    const course = await requireCourse(courseId);
    const caller = await optionalCaller(idToken);
    if (!caller) return describeAccess(course, null, null);
    const pendingOrderId = course.price ? await reconcilePendingOrders(caller.uid, course.id) : null;
    const [enrollment, waitlisted] = await Promise.all([getEnrollment(course.id, caller.uid), isWaitlisted(course.id, caller.uid)]);
    return describeAccess(course, enrollment, caller.uid, pendingOrderId, waitlisted);
  });
}

export async function setWaitlisted(idToken: string, input: { courseId: CourseId; waiting: boolean }): Promise<ActionResult<boolean>> {
  return runAction('setWaitlisted', async () => {
    const caller = await requireCaller(idToken);
    const course = await requireCourse(input?.courseId);
    return setWaitlistedFor(course.id, asStudent(caller), input.waiting === true);
  });
}

export async function startCheckout(
  idToken: string,
  input: { courseId: CourseId; provider: PaymentProvider }
): Promise<ActionResult<{ orderId: OrderId; checkout: CheckoutRedirect }>> {
  return runAction('startCheckout', async () => {
    const caller = await requireCaller(idToken);
    if (!isPaymentProvider(input?.provider)) fail('invalid', 'Choose a payment method.');
    const course = await requireCourse(input.courseId);
    return startCheckoutFor(course, asStudent(caller), input.provider);
  });
}

export async function enrollFree(idToken: string, input: { courseId: CourseId }): Promise<ActionResult<EnrollmentDTO>> {
  return runAction('enrollFree', async () => {
    const caller = await requireCaller(idToken);
    const course = await requireCourse(input?.courseId);
    return enrollInFreeCourse(course, asStudent(caller));
  });
}

export async function getLesson(
  idToken: string | null,
  input: { courseId: CourseId; lessonId: LessonId }
): Promise<ActionResult<LessonContent>> {
  return runAction('getLesson', async () => {
    if (!isLessonId(input?.lessonId)) fail('invalid', 'Invalid lesson.');
    const course = await requireCourse(input.courseId);
    const found = findLesson(course, input.lessonId);
    if (!found) fail('not_found', 'This lesson does not exist.');
    const { lesson } = found;

    const caller = await requireCaller(idToken);
    const enrollment = await getEnrollment(course.id, caller.uid);
    const enrolled = hasActiveAccess(enrollment);
    if (!enrolled && !caller.isAdmin) fail('not_enrolled', 'Enroll in this course to open this lesson.');

    if (enrolled && enrollment?.lastLessonId !== lesson.id) {
      await rememberLesson(course.id, caller.uid, lesson.id);
    }

    const body = await getLessonBody(course.id, lesson.id);
    if (lesson.type === 'article') {
      return { id: lesson.id, type: 'article', body };
    }
    return { id: lesson.id, type: 'video', playback: await resolvePlayback(lesson.video), notes: body };
  });
}

export async function completeLesson(
  idToken: string,
  input: { courseId: CourseId; lessonId: LessonId }
): Promise<ActionResult<CompletionResult>> {
  return runAction('completeLesson', async () => {
    const caller = await requireCaller(idToken);
    if (!isLessonId(input?.lessonId)) fail('invalid', 'Invalid lesson.');
    const course = await requireCourse(input.courseId);
    return completeLessonFor(course, asStudent(caller), input.lessonId);
  });
}

export async function getMyCourses(idToken: string): Promise<ActionResult<MyCourseView[]>> {
  return runAction('getMyCourses', async () => {
    const caller = await requireCaller(idToken);
    return myCourses(caller.uid);
  });
}
