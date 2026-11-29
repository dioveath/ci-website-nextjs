import type { PortableTextBlock } from '@portabletext/types';

export type Uid = string;
export type CourseId = string;
export type LessonId = string;
export type OrderId = string;
export type EnrollmentId = `${CourseId}_${Uid}`;
export type CertificateId = string;
type EpochMs = number;

interface FirestoreTime {
  toMillis(): number;
}

export type CourseLevel = 'Beginner' | 'Intermediate' | 'Advanced';
export const COURSE_LEVELS: readonly CourseLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

type LessonType = 'video' | 'article';

export interface Money {
  amount: number;
  currency: 'NPR';
}

export type VideoSource =
  | { provider: 'placeholder' }
  | { provider: 'cloudflare'; videoUid: string };

export interface LessonSummary {
  id: LessonId;
  title: string;
  type: LessonType;
  durationSec: number | null;
  video: VideoSource | null;
}

export interface CourseSection {
  key: string;
  title: string;
  lessons: LessonSummary[];
}

export interface CourseCategory {
  id: string;
  title: string;
  description: string | null;
  order: number;
}

export interface Instructor {
  name: string;
  role: string | null;
  photo: string | null;
  bio: string | null;
}

export interface Faq {
  question: string;
  answer: string;
}

export interface CatalogCourse {
  id: CourseId;
  slug: string | null;
  title: string;
  level: CourseLevel;
  coverImg: string;
  tagline: string | null;
  description: string | null;
  outcomes: string[];
  audience: string[];
  category: CourseCategory | null;
  instructor: Instructor | null;
  faqs: Faq[];
  sections: CourseSection[];
  totalLessons: number;
  totalDurationSec: number;
  price: Money | null;
  prerequisiteIds: CourseId[];
  listed: boolean;
  enrollmentOpen: boolean;
}

export interface VideoPlayback {
  url: string;
  expiresAt: EpochMs | null;
  isPlaceholder: boolean;
}

export type LessonContent =
  | { id: LessonId; type: 'video'; playback: VideoPlayback; notes: PortableTextBlock[] | null }
  | { id: LessonId; type: 'article'; body: PortableTextBlock[] | null };

export type PaymentProvider = 'esewa' | 'khalti';
export const PAYMENT_PROVIDERS: readonly PaymentProvider[] = ['khalti', 'esewa'];

export type ProviderRef =
  | { provider: 'esewa'; transactionCode?: string }
  | { provider: 'khalti'; pidx?: string; transactionId?: string };

export type OrderStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export interface OrderDoc {
  uid: Uid;
  courseId: CourseId;
  courseTitle: string;
  student: { name: string; email: string | null };
  amount: Money;
  status: OrderStatus;
  payment: ProviderRef;
  createdAt: FirestoreTime;
  paidAt?: FirestoreTime;
  failedAt?: FirestoreTime;
  failureReason?: string;
  refundedAt?: FirestoreTime;
}

export type CheckoutRedirect =
  | { kind: 'redirect'; url: string }
  | { kind: 'form-post'; url: string; fields: Record<string, string> };

export type VerifiedPayment =
  | { status: 'paid'; ref: ProviderRef }
  | { status: 'pending'; started: boolean }
  | { status: 'failed'; reason: string };

export interface PaymentOption {
  provider: PaymentProvider;
  label: string;
}

type EnrollmentStatus = 'active' | 'refunded' | 'revoked';

export type EnrollmentSource =
  | { type: 'purchase'; orderId: OrderId }
  | { type: 'free' }
  | { type: 'grant'; grantedBy: Uid; reason?: string };

interface LessonProgress {
  completedAt: FirestoreTime;
}

export interface EnrollmentDoc {
  uid: Uid;
  courseId: CourseId;
  courseTitle: string;
  student: { name: string; email: string | null };
  source: EnrollmentSource;
  status: EnrollmentStatus;
  enrolledAt: FirestoreTime;
  expiresAt?: FirestoreTime;
  progress: Partial<Record<LessonId, LessonProgress>>;
  lastLessonId?: LessonId;
  completedAt?: FirestoreTime;
  certificateId?: CertificateId;
  endedAt?: FirestoreTime;
  endedBy?: Uid;
  endReason?: string;
}

export interface CertificateDoc {
  uid: Uid;
  courseId: CourseId;
  studentName: string;
  courseTitle: string;
  issuedAt: FirestoreTime;
}

export type Serialized<T> = {
  [K in keyof T]: T[K] extends FirestoreTime
    ? EpochMs
    : T[K] extends FirestoreTime | undefined
      ? EpochMs | undefined
      : T[K] extends Partial<Record<string, LessonProgress>>
        ? Partial<Record<string, { completedAt: EpochMs }>>
        : T[K];
};

export type OrderDTO = Serialized<OrderDoc> & { id: OrderId };
export type EnrollmentDTO = Serialized<EnrollmentDoc> & { id: EnrollmentId };
export type CertificateDTO = Serialized<CertificateDoc> & { id: CertificateId };

export interface ProgressSummary {
  completed: number;
  total: number;
  percent: number;
}

export interface CourseAccess {
  enrollment: EnrollmentDTO | null;
  pendingOrderId: OrderId | null;
  hasAccess: boolean;
  progress: ProgressSummary | null;
  resumeLessonId: LessonId | null;
  waitlisted: boolean;
}

export interface MyCourseView {
  course: CatalogCourse | null;
  enrollment: EnrollmentDTO;
  progress: ProgressSummary;
  resumeLessonId: LessonId | null;
}

export interface AdminUserRow {
  uid: Uid;
  name: string;
  email: string | null;
  photoURL: string | null;
  isAdmin: boolean;
  createdAt: EpochMs | null;
}

export type ActionError =
  | 'unauthenticated'
  | 'forbidden'
  | 'not_found'
  | 'invalid'
  | 'not_enrolled'
  | 'already_enrolled'
  | 'enrollment_closed'
  | 'payment_required'
  | 'payment_unavailable'
  | 'payment_failed'
  | 'unavailable'
  | 'internal';

export type ActionResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; error: ActionError; message: string };
