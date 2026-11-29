'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { Award, BellRing, CircleCheck, Infinity as InfinityIcon, Layers, MonitorSmartphone, type LucideIcon } from 'lucide-react';

import useAuth from '@/lib/auth';
import queryClient from '@/lib/queryClient';
import { enrollFree, setWaitlisted, startCheckout } from '@/app/courses/actions';
import { errorMessage, unwrap } from '@/lib/actions/result';
import { followCheckout } from '@/lib/actions/checkout';
import { formatDuration, formatEnrollment, formatMoney } from '@/lib/courses/format';
import { lessonToOpen } from '@/lib/courses/progress';
import { cn } from '@/lib/utils';
import { courseKeys, useCourseAccess } from '@/components/course/queries';
import ProgressBar from '@/components/course/ProgressBar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { CatalogCourse, CourseAccess, PaymentOption, PaymentProvider } from '@/types/courses';

type Banner = 'success' | 'pending' | 'failed';

const BANNERS: Record<Banner, { message: string; tone: string }> = {
  success: { message: 'Payment received. Welcome to the course!', tone: 'bg-primary text-primary-foreground' },
  pending: { message: 'We are confirming your payment. This page updates on its own.', tone: 'bg-muted text-foreground' },
  failed: {
    message: 'The payment did not go through. You have not been charged; please try again.',
    tone: 'bg-destructive text-destructive-foreground',
  },
};

function bannerFor(param: string | null, access: CourseAccess | null): Banner | null {
  if (access?.pendingOrderId) return 'pending';
  if (!param || !access) return null;
  if (access.hasAccess) return param === 'failed' ? null : 'success';
  return 'failed';
}

function inclusions(course: CatalogCourse): Array<{ icon: LucideIcon; label: string }> {
  const duration = formatDuration(course.totalDurationSec);
  return [
    {
      icon: Layers,
      label: [`${course.totalLessons} ${course.totalLessons === 1 ? 'lesson' : 'lessons'}`, duration].filter(Boolean).join(' · '),
    },
    { icon: Award, label: 'Certificate when you finish' },
    { icon: InfinityIcon, label: 'Lifetime access' },
    { icon: MonitorSmartphone, label: 'Learn on a phone or a computer' },
  ];
}

export default function EnrollCard({
  course,
  paymentOptions,
}: {
  course: CatalogCourse;
  paymentOptions: PaymentOption[];
}) {
  const { user, getIdToken, loginWithGoogle, fetching } = useAuth();
  const { access, signedIn, loading, error } = useCourseAccess(course.id);
  const banner = bannerFor(useSearchParams().get('payment'), access);

  const enroll = useMutation({
    mutationFn: async () => unwrap(await enrollFree((await getIdToken()) ?? '', { courseId: course.id })),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: courseKeys.access(course.id) }),
        queryClient.invalidateQueries({ queryKey: courseKeys.mine }),
      ]),
  });

  const waitlist = useMutation({
    mutationFn: async (waiting: boolean) =>
      unwrap(await setWaitlisted((await getIdToken()) ?? '', { courseId: course.id, waiting })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: courseKeys.access(course.id) }),
  });

  const checkout = useMutation({
    mutationFn: async (provider: PaymentProvider) =>
      unwrap(await startCheckout((await getIdToken()) ?? '', { courseId: course.id, provider })),
    onSuccess: ({ checkout: redirect }) => followCheckout(redirect),
  });

  const paying = checkout.isPending || checkout.isSuccess;
  const actionError = enroll.error ?? waitlist.error ?? checkout.error ?? error;

  let action: React.ReactNode;
  if (loading) {
    action = (
      <Button size="xl" className="w-full" disabled>
        Loading…
      </Button>
    );
  } else if (access?.hasAccess) {
    const target = lessonToOpen(course, access.resumeLessonId);
    const started = (access.progress?.completed ?? 0) > 0;
    action = (
      <>
        {access.progress && access.progress.total > 0 ? <ProgressBar progress={access.progress} /> : null}
        {target ? (
          <Button asChild size="xl" className="w-full">
            <Link href={`/courses/${course.id}/learn/${target.id}`}>{started ? 'Continue learning' : 'Start the course'}</Link>
          </Button>
        ) : (
          <p className="text-sm text-muted-foreground">Lessons are being prepared.</p>
        )}
        {access.enrollment?.certificateId ? (
          <Button asChild variant="outline" size="xl" className="w-full">
            <Link href={`/certificates/${access.enrollment.certificateId}`}>View your certificate</Link>
          </Button>
        ) : null}
      </>
    );
  } else if (!signedIn) {
    action = (
      <Button size="xl" className="w-full" disabled={fetching} onClick={() => loginWithGoogle()}>
        Sign in to enroll
      </Button>
    );
  } else if (!course.enrollmentOpen) {
    action = access?.waitlisted ? (
      <div role="status" className="flex flex-col items-center gap-1 rounded-xl bg-secondary p-4 text-center text-secondary-foreground">
        <p className="flex items-center gap-2 font-semibold">
          <CircleCheck className="size-5" aria-hidden />
          You&apos;re on the list
        </p>
        <p className="text-sm">We&apos;ll email {user?.email ?? 'you'} when seats open.</p>
        <Button variant="link" size="sm" disabled={waitlist.isPending} onClick={() => waitlist.mutate(false)}>
          Leave the list
        </Button>
      </div>
    ) : (
      <Button size="xl" className="w-full" disabled={waitlist.isPending} onClick={() => waitlist.mutate(true)}>
        <BellRing />
        {waitlist.isPending ? 'Adding you…' : 'Notify me when seats open'}
      </Button>
    );
  } else if (!course.price) {
    action = (
      <Button size="xl" className="w-full" disabled={enroll.isPending} onClick={() => enroll.mutate()}>
        {enroll.isPending ? 'Enrolling…' : 'Enroll for free'}
      </Button>
    );
  } else if (access?.pendingOrderId) {
    action = (
      <Button size="xl" className="w-full" disabled>
        Confirming payment…
      </Button>
    );
  } else if (paymentOptions.length === 0) {
    action = (
      <p className="text-sm text-muted-foreground">
        Online payment is not available right now. Please <Link href="/contact" className="text-primary underline-offset-4 hover:underline">contact us</Link> to enroll.
      </p>
    );
  } else {
    action = (
      <div className="flex flex-col gap-2">
        {paymentOptions.map((option) => (
          <Button
            key={option.provider}
            size="xl"
            className="w-full"
            disabled={paying}
            onClick={() => checkout.mutate(option.provider)}
          >
            {paying && checkout.variables === option.provider ? `Opening ${option.label}…` : `Pay with ${option.label}`}
          </Button>
        ))}
      </div>
    );
  }

  return (
    <Card>
      <CardContent>
        <section className="flex flex-col gap-4" aria-label="Enrollment">
          {banner ? (
            <p role="status" className={cn('rounded-md p-3 text-sm', BANNERS[banner].tone)}>
              {BANNERS[banner].message}
            </p>
          ) : null}

          <div className="flex flex-col gap-1">
            <p className="font-heading text-3xl font-semibold text-card-foreground">{formatMoney(course.price)}</p>
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <span aria-hidden className="size-2 rounded-full bg-highlight motion-safe:animate-pulse" />
              {formatEnrollment(course)}
            </p>
          </div>

          {access?.enrollment && !access.hasAccess ? (
            <p className="text-sm text-destructive">
              Your access to this course has ended. Contact us if you think this is a mistake.
            </p>
          ) : null}

          {action}

          {actionError ? (
            <p role="alert" className="text-sm text-destructive">
              {errorMessage(actionError)}
            </p>
          ) : null}

          <ul className="flex flex-col gap-2 border-t pt-4 text-sm text-muted-foreground">
            {inclusions(course).map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2">
                <Icon className="size-4 shrink-0 text-primary" aria-hidden />
                {label}
              </li>
            ))}
          </ul>
        </section>
      </CardContent>
    </Card>
  );
}
