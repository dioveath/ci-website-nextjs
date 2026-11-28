'use client';

import Image from 'next/image';
import { useState } from 'react';
import { Play } from 'lucide-react';

import LessonVideo from '@/components/course/LessonVideo';
import { useLessonContent } from '@/components/course/queries';
import { Skeleton } from '@/components/ui/skeleton';
import type { CatalogCourse, LessonSummary } from '@/types/courses';

export default function CoursePreview({ course, lesson }: { course: CatalogCourse; lesson: LessonSummary | null }) {
  const [playing, setPlaying] = useState(false);
  const playable = lesson?.type === 'video';
  const content = useLessonContent(course.id, lesson?.id ?? '', playing && playable);

  if (playing && content.data?.type === 'video') {
    return <LessonVideo playback={content.data.playback} autoPlay />;
  }

  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl shadow-pop">
      <Image src={course.coverImg} alt="" fill sizes="(max-width: 1024px) 100vw, 50vw" priority className="object-cover" />
      {playing && content.isPending ? <Skeleton className="absolute inset-0" /> : null}
      {playable && !playing ? (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={`Play the free preview: ${lesson.title}`}
          className="group absolute inset-0 flex cursor-pointer flex-col items-center justify-center gap-3 bg-brand-to/40 text-on-brand transition-colors outline-none hover:bg-brand-to/55 focus-visible:ring-3 focus-visible:ring-on-brand/60"
        >
          <span className="flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-pop transition-transform group-hover:scale-110">
            <Play className="ml-1 size-7 fill-current" aria-hidden />
          </span>
          <span className="text-sm font-semibold">Watch the free preview</span>
        </button>
      ) : null}
      {content.isError ? (
        <p role="alert" className="absolute inset-x-0 bottom-0 bg-brand-to/80 p-3 text-center text-sm text-on-brand">
          The preview could not be loaded. Please try again shortly.
        </p>
      ) : null}
    </div>
  );
}
