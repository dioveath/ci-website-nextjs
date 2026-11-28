import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import LessonPlayer from '@/components/lesson/LessonPlayer';
import { followUps } from '@/lib/courses/paths';
import { findLesson } from '@/lib/courses/progress';
import { getCourseById, getCourses } from '@/lib/sanity/fetchers';

export const revalidate = 60;

type Params = { params: Promise<{ id: string; lessonId: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id, lessonId } = await params;
  const course = await getCourseById(id);
  const lesson = course ? findLesson(course, lessonId)?.lesson : null;
  return {
    title: lesson && course ? `${lesson.title} · ${course.title}` : 'Lesson not found',
    robots: { index: false },
  };
}

export default async function LessonPage({ params }: Params) {
  const { id, lessonId } = await params;
  const [course, catalog] = await Promise.all([getCourseById(id), getCourses()]);
  if (!course || !findLesson(course, lessonId)) notFound();

  return <LessonPlayer key={lessonId} course={course} lessonId={lessonId} nextCourses={followUps(course, catalog)} />;
}
