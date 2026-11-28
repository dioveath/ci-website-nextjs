'use client';

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';

import useAuth from '@/lib/auth';
import { unwrap } from '@/lib/actions/result';
import { getCourseAccess, getLesson, getMyCourses } from '@/app/courses/actions';
import type { CourseId, LessonId, MyCourseView } from '@/types/courses';

const viewer = (uid: string | undefined) => uid ?? 'anonymous';

export const courseKeys = {
  access: (courseId: CourseId) => ['course_access', courseId] as const,
  mine: ['my_courses'] as const,
  lesson: (courseId: CourseId, lessonId: LessonId) => ['lesson', courseId, lessonId] as const,
};

export function useCourseAccess(courseId: CourseId) {
  const { user, loading: authLoading, getIdToken } = useAuth();
  const query = useQuery({
    queryKey: [...courseKeys.access(courseId), viewer(user?.uid)],
    queryFn: async () => unwrap(await getCourseAccess(await getIdToken(), courseId)),
    enabled: !authLoading && !!user,
    refetchOnMount: 'always',
    refetchInterval: (current) => (current.state.data?.pendingOrderId ? 5000 : false),
  });

  const access = query.data ?? null;
  const completed = useMemo(
    () => new Set<LessonId>(Object.keys(access?.enrollment?.progress ?? {})),
    [access?.enrollment?.progress]
  );

  return {
    access,
    completed,
    signedIn: !!user,
    loading: authLoading || (!!user && query.isPending),
    error: query.error,
  };
}

export function useMyCourses(): Map<CourseId, MyCourseView> {
  const { user, loading: authLoading, getIdToken } = useAuth();
  const { data } = useQuery({
    queryKey: [...courseKeys.mine, viewer(user?.uid)],
    queryFn: async () => unwrap(await getMyCourses((await getIdToken()) ?? '')),
    enabled: !authLoading && !!user,
  });
  return useMemo(() => new Map((data ?? []).map((item) => [item.enrollment.courseId, item])), [data]);
}

export function useLessonContent(courseId: CourseId, lessonId: LessonId, enabled = true) {
  const { user, loading: authLoading, getIdToken } = useAuth();
  return useQuery({
    queryKey: [...courseKeys.lesson(courseId, lessonId), viewer(user?.uid)],
    queryFn: async () => unwrap(await getLesson(await getIdToken(), { courseId, lessonId })),
    enabled: enabled && !authLoading,
    retry: false,
    refetchOnMount: 'always',
  });
}
