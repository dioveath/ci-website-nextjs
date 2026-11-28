'use client';

import ReactPlayer from 'react-player';

import type { VideoPlayback } from '@/types/courses';

export default function LessonVideo({
  playback,
  autoPlay = false,
  onEnded,
}: {
  playback: VideoPlayback;
  autoPlay?: boolean;
  onEnded?: () => void;
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="aspect-video w-full overflow-hidden rounded-xl bg-muted">
        <ReactPlayer
          key={playback.url}
          src={playback.url}
          controls
          playing={autoPlay}
          width="100%"
          height="100%"
          onEnded={onEnded}
        />
      </div>
      {playback.isPlaceholder ? (
        <p className="text-sm text-muted-foreground">
          The video for this lesson is being produced. A placeholder plays in the meantime.
        </p>
      ) : null}
    </div>
  );
}
