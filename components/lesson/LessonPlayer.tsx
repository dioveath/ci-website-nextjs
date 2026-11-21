'use client';

import { useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { Lock, Sparkles } from 'lucide-react';

import PortableBody from '@/components/blog/PortableBody';
import Curriculum from '@/components/course/Curriculum';
import LessonVideo from '@/components/course/LessonVideo';
import { courseKeys, useCourseAccess, useLessonContent } from '@/components/course/queries';
import CourseComplete from '@/components/lesson/CourseComplete';
import EnrollPrompt from '@/components/lesson/EnrollPrompt';
import LessonHeader from '@/components/lesson/LessonHeader';
import LessonNav from '@/components/lesson/LessonNav';
import UpNext from '@/components/lesson/UpNext';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import useAuth from '@/lib/auth';
import queryClient from '@/lib/queryClient';
import { ActionResultError, errorMessage, unwrap } from '@/lib/actions/result';
import { adjacentLessons, findLesson } from '@/lib/courses/progress';
import { completeLesson } from '@/app/courses/actions';
import type { CatalogCourse, CertificateId, LessonId } from '@/types/courses';

const LOCKED_ERRORS = new Set(['not_enrolled', 'unauthenticated']);

export default function LessonPlayer({
  course,
  lessonId,
  nextCourses,
}: {
  course: CatalogCourse;
  lessonId: LessonId;
  nextCourses: CatalogCourse[];
}) {
  const router = useRouter();
  const { user, getIdToken, loginWithGoogle } = useAuth();
  const { access, completed } = useCourseAccess(course.id);
  const content = useLessonContent(course.id, lessonId);

  const [outlineOpen, setOutlineOpen] = useState(true);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [ended, setEnded] = useState(false);
  const [earned, setEarned] = useState<CertificateId | null>(null);

  const { lesson, section } = findLesson(course, lessonId)!;
  const { previous, next } = adjacentLessons(course, lessonId);
  const enrolled = access?.hasAccess ?? false;
  const done = completed.has(lessonId);
  const locked = content.error instanceof ActionResultError && LOCKED_ERRORS.has(content.error.code);
  const certificateId = earned ?? (done && !next ? access?.enrollment?.certificateId ?? null : null);

  const openNext = useCallback(() => {
    if (next) router.push(`/courses/${course.id}/learn/${next.id}`);
  }, [router, course.id, next]);

  const complete = useMutation({
    mutationFn: async () => unwrap(await completeLesson((await getIdToken()) ?? '', { courseId: course.id, lessonId })),
    onSuccess: async (result) => {
      if (result.certificateId) setEarned(result.certificateId);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: courseKeys.access(course.id) }),
        queryClient.invalidateQueries({ queryKey: courseKeys.mine }),
      ]);
    },
  });

  const finishVideo = () => {
    setEnded(true);
    if (enrolled && !done && !complete.isPending) complete.mutate();
  };

  const completeAndContinue = () => complete.mutate(undefined, { onSuccess: openNext });

  const outline = (
    <div className="flex flex-col gap-4">
      <p className="text-sm font-semibold text-foreground">Course content</p>
      <Curriculum course={course} currentLessonId={lessonId} compact />
    </div>
  );

  return (
    <div className="flex h-svh flex-col overflow-hidden bg-background">
      <a
        href="#main"
        className="sr-only rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50"
      >
        Skip to the lesson
      </a>

      <LessonHeader
        course={course}
        progress={enrolled ? access?.progress ?? null : null}
        outlineOpen={outlineOpen}
        onToggleOutline={() => setOutlineOpen((open) => !open)}
        onOpenOutlineSheet={() => setSheetOpen(true)}
      />

      <div className="flex min-h-0 flex-1">
        <main id="main" className="min-w-0 flex-1 overflow-y-auto">
          <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-6 md:px-8 md:py-8">
            {certificateId ? (
              <CourseComplete course={course} certificateId={certificateId} nextCourses={nextCourses} />
            ) : null}

            {content.isPending ? (
              <Skeleton className="aspect-video w-full" />
            ) : locked ? (
              <EnrollPrompt
                course={course}
                icon={Lock}
                title={`This lesson is part of ${course.title}`}
                signedIn={!!user}
                onSignIn={() => loginWithGoogle()}
              />
            ) : content.error ? (
              <p role="alert" className="text-destructive">
                {errorMessage(content.error)}
              </p>
            ) : content.data.type === 'video' ? (
              <LessonVideo playback={content.data.playback} onEnded={finishVideo} />
            ) : null}

            <header className="flex flex-col gap-1">
              <p className="text-sm text-muted-foreground">{section.title}</p>
              <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
                {lesson.title}
              </h1>
            </header>

            {ended && next && (enrolled || next.isPreview) ? (
              <UpNext lesson={next} onContinue={openNext} onCancel={() => setEnded(false)} />
            ) : null}

            {ended && !enrolled && !(next?.isPreview ?? false) ? (
              <EnrollPrompt
                course={course}
                icon={Sparkles}
                title="Enjoyed the preview? Keep going"
                signedIn={!!user}
                onSignIn={() => loginWithGoogle()}
              />
            ) : null}

            {content.data?.type === 'article' ? (
              content.data.body ? (
                <article className="max-w-3xl text-lg text-foreground">
                  <PortableBody value={content.data.body} />
                </article>
              ) : (
                <p className="text-muted-foreground">The written content of this lesson is coming soon.</p>
              )
            ) : null}

            {content.data?.type === 'video' && content.data.notes ? (
              <article className="max-w-3xl text-foreground">
                <PortableBody value={content.data.notes} />
              </article>
            ) : null}

            <LessonNav
              courseId={course.id}
              previous={previous}
              next={next}
              canComplete={enrolled && content.isSuccess}
              done={done}
              saving={complete.isPending}
              onComplete={completeAndContinue}
            />

            {complete.error ? (
              <p role="alert" className="text-destructive">
                {errorMessage(complete.error)}
              </p>
            ) : null}
          </div>
        </main>

        {outlineOpen ? (
          <aside className="hidden w-80 shrink-0 overflow-y-auto border-l bg-muted p-4 lg:block xl:w-96" aria-label="Course content">
            {outline}
          </aside>
        ) : null}
      </div>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="right" className="w-80 overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{course.title}</SheetTitle>
          </SheetHeader>
          <div className="px-4 pb-6">{outline}</div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
