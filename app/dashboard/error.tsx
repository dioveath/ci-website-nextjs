'use client';

import { useEffect } from 'react';
import { TriangleAlert } from 'lucide-react';

import EmptyState from '@/components/console/EmptyState';
import { Button } from '@/components/ui/button';

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <EmptyState
      icon={TriangleAlert}
      title="This page didn't load"
      description="It's usually temporary. Try again, and contact us if it keeps happening."
    >
      <Button size="lg" onClick={() => retry()}>
        Try again
      </Button>
    </EmptyState>
  );
}
