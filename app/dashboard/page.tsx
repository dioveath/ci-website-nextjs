import Image from 'next/image';
import Link from 'next/link';
import { Award, BookOpen, CheckCircle2, Clock, PlayCircle, TrendingUp } from 'lucide-react';

import CourseProgressCard, { CourseGrid } from '@/components/console/CourseProgressCard';
import EmptyState from '@/components/console/EmptyState';
import PageHeader from '@/components/console/PageHeader';
import Panel from '@/components/console/Panel';
import StatCard, { StatGrid } from '@/components/console/StatCard';
import ProgressBar from '@/components/course/ProgressBar';
import { Button } from '@/components/ui/button';
import { findLesson } from '@/lib/courses/progress';
import { courseToResume, myCourses } from '@/lib/server/learner';
import { listOrdersFor } from '@/lib/server/orders';
import { getAccount } from '@/lib/server/profiles';
import { requireUser } from '@/lib/server/session';
import { STUDENT_HOME } from '@/lib/session/shared';

export default async function DashboardPage() {
  const session = await requireUser(STUDENT_HOME);
  const [account, courses, orders] = await Promise.all([
    getAccount(session),
    myCourses(session.uid),
    listOrdersFor(session.uid),
  ]);

  const lessonsDone = courses.reduce((sum, item) => sum + item.progress.completed, 0);
  const lessonsTotal = courses.reduce((sum, item) => sum + item.progress.total, 0);
  const certificates = courses.filter((item) => item.enrollment.certificateId).length;
  const inProgress = courses.filter((item) => item.course && !item.enrollment.certificateId && item.progress.percent < 100).length;
  const overall = lessonsTotal ? Math.floor((lessonsDone / lessonsTotal) * 100) : 0;
  const awaitingPayment = orders.filter((order) => order.status === 'pending');

  const resume = courseToResume(courses);
  const resumeLesson =
    resume?.course && resume.resumeLessonId ? findLesson(resume.course, resume.resumeLessonId)?.lesson : null;
  const others = courses.filter((item) => item !== resume).slice(0, 3);

  return (
    <>
      <PageHeader
        title={`Welcome back, ${account.firstName || account.displayName}`}
        description="Pick up where you left off, or find something new to learn."
      >
        <Button asChild variant="outline" size="lg">
          <Link href="/courses">Browse courses</Link>
        </Button>
      </PageHeader>

      {awaitingPayment.length > 0 ? (
        <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3">
          <p className="flex items-center gap-2 text-sm text-card-foreground">
            <Clock className="size-4 shrink-0 text-primary" aria-hidden />
            {awaitingPayment.length === 1
              ? `We are still confirming your payment for ${awaitingPayment[0].courseTitle}.`
              : `We are still confirming ${awaitingPayment.length} payments.`}
          </p>
          <Button asChild variant="link" size="inline">
            <Link href={`${STUDENT_HOME}/orders`}>View orders</Link>
          </Button>
        </div>
      ) : null}

      {courses.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="You have not enrolled in a course yet"
          description="Courses you enroll in appear here, with your progress and your certificates."
        >
          <Button asChild size="lg">
            <Link href="/courses">Browse courses</Link>
          </Button>
        </EmptyState>
      ) : (
        <>
          <StatGrid>
            <StatCard label="Courses in progress" value={inProgress} hint={`${courses.length} enrolled in total`} icon={BookOpen} />
            <StatCard
              label="Lessons completed"
              value={lessonsDone}
              hint={lessonsTotal ? `of ${lessonsTotal} across your courses` : 'Lessons are being prepared'}
              icon={CheckCircle2}
            />
            <StatCard label="Overall progress" value={`${overall}%`} hint="Across every course you have" icon={TrendingUp} />
            <StatCard label="Certificates" value={certificates} hint={certificates ? 'Earned so far' : 'Finish a course to earn one'} icon={Award} />
          </StatGrid>

          {resume?.course && resumeLesson ? (
            <Panel title="Continue learning" description="The course you were last working on.">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-lg sm:w-56">
                  <Image alt="" src={resume.course.coverImg} fill sizes="(max-width: 640px) 100vw, 224px" className="object-cover" />
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-3">
                  <div>
                    <h3 className="font-heading text-lg font-semibold text-card-foreground">{resume.course.title}</h3>
                    <p className="text-sm text-muted-foreground">Next lesson: {resumeLesson.title}</p>
                  </div>
                  <ProgressBar progress={resume.progress} />
                  <div>
                    <Button asChild size="lg">
                      <Link href={`/courses/${resume.course.id}/learn/${resumeLesson.id}`}>
                        <PlayCircle data-icon="inline-start" aria-hidden />
                        {resume.progress.completed > 0 ? 'Continue' : 'Start course'}
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            </Panel>
          ) : null}

          {others.length > 0 ? (
            <section className="flex flex-col gap-4" aria-labelledby="your-courses">
              <div className="flex items-center justify-between gap-3">
                <h2 id="your-courses" className="font-heading text-lg font-semibold text-foreground">
                  {resume ? 'Your other courses' : 'Your courses'}
                </h2>
                <Button asChild variant="link" size="inline">
                  <Link href={`${STUDENT_HOME}/courses`}>View all</Link>
                </Button>
              </div>
              <CourseGrid>
                {others.map((item) => (
                  <CourseProgressCard key={item.enrollment.id} item={item} />
                ))}
              </CourseGrid>
            </section>
          ) : null}
        </>
      )}
    </>
  );
}
