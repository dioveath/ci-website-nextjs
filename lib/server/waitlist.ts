import 'server-only';

import { FieldValue, Timestamp } from 'firebase-admin/firestore';

import { adminDb } from './firebaseAdmin';
import type { Student } from './enrollments';
import { enrollmentId } from '../courses/ids';
import type { CourseId, Uid } from '../../types/courses';

const WAITLIST = 'waitlist';

export interface WaitlistEntry {
  courseId: CourseId;
  uid: Uid;
  name: string;
  email: string | null;
  joinedAt: number;
}

function entryRef(courseId: CourseId, uid: Uid) {
  return adminDb().collection(WAITLIST).doc(enrollmentId(courseId, uid));
}

export async function isWaitlisted(courseId: CourseId, uid: Uid): Promise<boolean> {
  return (await entryRef(courseId, uid).get()).exists;
}

export async function setWaitlisted(courseId: CourseId, student: Student, waiting: boolean): Promise<boolean> {
  const entry = entryRef(courseId, student.uid);
  await (waiting
    ? entry.set({ courseId, uid: student.uid, name: student.name, email: student.email, joinedAt: FieldValue.serverTimestamp() })
    : entry.delete());
  return waiting;
}

export async function waitlistEntries(): Promise<WaitlistEntry[]> {
  const snapshot = await adminDb().collection(WAITLIST).orderBy('joinedAt', 'desc').get();
  return snapshot.docs.map((doc) => ({
    courseId: doc.get('courseId'),
    uid: doc.get('uid'),
    name: doc.get('name'),
    email: doc.get('email'),
    joinedAt: (doc.get('joinedAt') as Timestamp | null)?.toMillis() ?? Date.now(),
  }));
}
