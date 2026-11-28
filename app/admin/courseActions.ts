'use server';

import { requireAdmin } from '../../lib/server/authz';
import { fail, runAction } from '../../lib/server/actions';
import { requireCourse } from '../../lib/server/catalog';
import { endAccess, grantAccess } from '../../lib/server/courseAdmin';
import { isOrderId, settleOrder } from '../../lib/server/orders';
import type { ActionResult, CourseId, EnrollmentDTO, OrderStatus } from '../../types/courses';

/*
 * Admin panel: orders and enrollments. Every action re-checks the caller's
 * admin claim (with revocation).
 */

export async function grantCourseAccess(
  idToken: string,
  input: { courseId: CourseId; user: string; reason?: string }
): Promise<ActionResult<EnrollmentDTO>> {
  return runAction('grantCourseAccess', async () => {
    const admin = await requireAdmin(idToken);
    if (typeof input?.user !== 'string' || !input.user.trim()) fail('invalid', 'Enter the student\'s email.');
    const course = await requireCourse(input.courseId);
    return grantAccess(course, input.user, admin.uid, input.reason);
  });
}

export async function endCourseAccess(
  idToken: string,
  input: { enrollmentId: string; refunded: boolean; reason: string }
): Promise<ActionResult<EnrollmentDTO>> {
  return runAction('endCourseAccess', async () => {
    const admin = await requireAdmin(idToken);
    if (typeof input?.reason !== 'string' || typeof input.refunded !== 'boolean') fail('invalid', 'Invalid request.');
    return endAccess(input.enrollmentId, admin.uid, input);
  });
}

/** Asks the provider again about a pending order. */
export async function recheckOrder(idToken: string, input: { orderId: string }): Promise<ActionResult<OrderStatus>> {
  return runAction('recheckOrder', async () => {
    await requireAdmin(idToken);
    if (!isOrderId(input?.orderId)) fail('invalid', 'Invalid order.');
    const result = await settleOrder(input.orderId);
    if (!result) fail('not_found', 'Order not found.');
    return result.status;
  });
}
