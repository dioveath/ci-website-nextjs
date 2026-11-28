import 'server-only';

import type { QueryDocumentSnapshot, Timestamp } from 'firebase-admin/firestore';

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
 * need no composite index. Paid orders are streamed from one projected query
 * into totals and daily/course buckets. There is no result cap, and memory
 * usage grows with the number of courses, not the number of orders. This
 * also preserves the createdAt fallback for older orders without paidAt.
 */

const CERTIFICATES = 'certificates';
const USERS = 'ci_users';
const DAY_MS = 24 * 60 * 60 * 1000;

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

async function* paidOrders(): AsyncGenerator<PaidOrder> {
  // Firestore emits document snapshots in object mode; its Node stream type
  // otherwise describes the iterator's chunks as strings or buffers.
  const stream = adminDb()
    .collection(ORDERS)
    .where('status', '==', 'paid')
    .select('courseId', 'amount', 'paidAt', 'createdAt')
    .stream() as unknown as AsyncIterable<QueryDocumentSnapshot>;
  for await (const doc of stream) {
    const data = doc.data() as {
      courseId: CourseId;
      amount?: { amount?: number };
      paidAt?: Timestamp;
      createdAt?: Timestamp;
    };
    yield {
      courseId: data.courseId,
      amount: data.amount?.amount ?? 0,
      paidAt: (data.paidAt ?? data.createdAt)?.toMillis() ?? 0,
    };
  }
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

async function paidOrderStats(now = Date.now()) {
  const daily = revenueByDay([], 30, now);
  const days = new Map(daily.map((day) => [day.day, day]));
  const courses = new Map<CourseId, { paidOrders: number; revenue: number }>();
  let revenue = 0;
  let totalOrders = 0;

  for await (const order of paidOrders()) {
    revenue += order.amount;
    totalOrders++;

    const day = days.get(dayKey(order.paidAt));
    if (day) {
      day.amount += order.amount;
      day.orders++;
    }

    const course = courses.get(order.courseId) ?? { paidOrders: 0, revenue: 0 };
    course.paidOrders++;
    course.revenue += order.amount;
    courses.set(order.courseId, course);
  }

  return { revenue, paidOrders: totalOrders, daily, courses };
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
    paidOrderStats(now),
    count(ORDERS, 'status', 'pending'),
    count(ENROLLMENTS, 'status', 'active'),
    count(CERTIFICATES),
    count(USERS),
  ]);
  const { daily } = paid;

  return {
    revenue: paid.revenue,
    paidOrders: paid.paidOrders,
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
  const [courses, paid] = await Promise.all([allCourses(), paidOrderStats()]);

  const enrollments = await Promise.all(courses.map((course) => count(ENROLLMENTS, 'courseId', course.id)));

  return courses.map((course, index) => ({
    course,
    enrollments: enrollments[index],
    paidOrders: paid.courses.get(course.id)?.paidOrders ?? 0,
    revenue: paid.courses.get(course.id)?.revenue ?? 0,
  }));
}
