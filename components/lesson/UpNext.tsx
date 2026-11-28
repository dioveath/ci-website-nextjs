'use client';

import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import type { LessonSummary } from '@/types/courses';

const COUNTDOWN_SECONDS = 5;

export default function UpNext({
  lesson,
  onContinue,
  onCancel,
}: {
  lesson: LessonSummary;
  onContinue: () => void;
  onCancel: () => void;
}) {
  const [remaining, setRemaining] = useState(COUNTDOWN_SECONDS);

  useEffect(() => {
    if (remaining === 0) {
      onContinue();
      return undefined;
    }
    const timer = setTimeout(() => setRemaining((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [remaining, onContinue]);

  return (
    <div
      role="status"
      className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-card p-4 text-card-foreground ring-1 ring-foreground/10"
    >
      <div className="min-w-0">
        <p className="text-sm text-muted-foreground">Up next in {remaining}s</p>
        <p className="truncate font-heading text-base font-semibold">{lesson.title}</p>
      </div>
      <div className="flex gap-2">
        <Button variant="outline" size="lg" onClick={onCancel}>
          Stay here
        </Button>
        <Button size="lg" onClick={onContinue}>
          Play now
        </Button>
      </div>
    </div>
  );
}
