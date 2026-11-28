import 'server-only';

import type { Timestamp } from 'firebase-admin/firestore';

import { adminDb } from './firebaseAdmin';
import { allCourses } from './catalog';
import { ENROLLMENTS } from './enrollments';
import { ORDERS } from './orders';
import { dayKey } from '../format/dates';
import type { CatalogCourse, CourseId } from '../../types/courses';

/*
 * Figures for the admin dashboard. Callers must already be verified admins
 * (requireAdminUser in lib/server/session.ts).
 *
 * Counts use Firestore count() queries with a single equality filter, which
 * need no composite index. Revenue is summed here from a projection of the
 * paid orders rather than with a filtered sum() aggregation, which would need
 * an index the project does not define.
 */

const CERTIFICATES = 'certificates';
const USERS = 'ci_users';
const DAY_MS = 24 * 60 * 60 * 1000;
/** A ceiling on how many paid orders one page view reads. */
const PAID_ORDER_WINDOW = 5000;

interface PaidOrder {
  courseId: CourseId;
  /** Paisa. */
  amount: number;
  paidAt: number;
}

async function count(collection: string, field?: string, value?: string): Promise<number> {
  const base = adminDb().collection(collection);
  const query = field ? base.where(field, '==', value) : base;
  return (await query.count().get()).data().count;
}

async function paidOrders(): Promise<PaidOrder[]> {
  const snapshot = await adminDb()
    .collection(ORDERS)
    .where('status', '==', 'paid')
    .select('courseId', 'amount', 'paidAt', 'createdAt')
    .limit(PAID_ORDER_WINDOW)
    .get();
  return snapshot.docs.map((doc) => {
    const data = doc.data() as {
      courseId: CourseId;
      amount?: { amount?: number };
      paidAt?: Timestamp;
      createdAt?: Timestamp;
    };
    return {
      courseId: data.courseId,
      amount: data.amount?.amount ?? 0,
      paidAt: (data.paidAt ?? data.createdAt)?.toMillis() ?? 0,
    };
  });
}

export interface DailyRevenue {
  /** "2026-11-21", in Nepal time. */
  day: string;
  /** Paisa. */
  amount: number;
  orders: number;
}

/** One entry per day for the `days` days ending today, oldest first. */
export function revenueByDay(orders: Array<Pick<PaidOrder, 'amount' | 'paidAt'>>, days: number, now = Date.now()): DailyRevenue[] {
  const buckets = new Map<string, DailyRevenue>();
  for (let back = days - 1; back >= 0; back--) {
    const day = dayKey(now - back * DAY_MS);
    buckets.set(day, { day, amount: 0, orders: 0 });
  }
  for (const order of orders) {
    const bucket = buckets.get(dayKey(order.paidAt));
    if (!bucket) continue;
    bucket.amount += order.amount;
    bucket.orders += 1;
  }
  return [...buckets.values()];
}

export interface AdminOverview {
  /** Paisa, across every paid order. Refunded orders are not counted. */
  revenue: number;
  paidOrders: number;
  pendingOrders: number;
  activeEnrollments: number;
  certificates: number;
  students: number;
  /** The last 30 days. */
  daily: DailyRevenue[];
  /** Paisa taken in the last 30 days. */
  recentRevenue: number;
}

export async function adminOverview(now = Date.now()): Promise<AdminOverview> {
  const [paid, pendingOrders, activeEnrollments, certificates, students] = await Promise.all([
    paidOrders(),
    count(ORDERS, 'status', 'pending'),
    count(ENROLLMENTS, 'status', 'active'),
    count(CERTIFICATES),
    count(USERS),
  ]);
  const daily = revenueByDay(paid, 30, now);

  return {
    revenue: paid.reduce((sum, order) => sum + order.amount, 0),
    paidOrders: paid.length,
    pendingOrders,
    activeEnrollments,
    certificates,
    students,
    daily,
    recentRevenue: daily.reduce((sum, day) => sum + day.amount, 0),
  };
}

export interface CourseSales {
  course: CatalogCourse;
  /** Enrollments in any state: everyone who has ever had access. */
  enrollments: number;
  paidOrders: number;
  /** Paisa. */
  revenue: number;
}

/** Every course in the catalog, including unlisted ones, with what it has sold. */
export async function courseSales(): Promise<CourseSales[]> {
  const [courses, paid] = await Promise.all([allCourses(), paidOrders()]);

  const sales = new Map<CourseId, { paidOrders: number; revenue: number }>();
  for (const order of paid) {
    const entry = sales.get(order.courseId) ?? { paidOrders: 0, revenue: 0 };
    entry.paidOrders += 1;
    entry.revenue += order.amount;
    sales.set(order.courseId, entry);
  }

  const enrollments = await Promise.all(courses.map((course) => count(ENROLLMENTS, 'courseId', course.id)));

  return courses.map((course, index) => ({
    course,
    enrollments: enrollments[index],
    paidOrders: sales.get(course.id)?.paidOrders ?? 0,
    revenue: sales.get(course.id)?.revenue ?? 0,
  }));
}
