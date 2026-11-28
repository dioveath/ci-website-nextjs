'use client'; // Error boundaries must be Client Components.

import { useEffect } from 'react';
import { TriangleAlert } from 'lucide-react';

import EmptyState from '@/components/console/EmptyState';
import { Button } from '@/components/ui/button';

/** A page failed to load its data. The sidebar stays, so the visitor is not stranded. */
export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <EmptyState
      icon={TriangleAlert}
      title="We could not load this page"
      description="It is probably temporary. Try again, and let us know if it keeps happening."
    >
      <Button size="lg" onClick={() => retry()}>
        Try again
      </Button>
    </EmptyState>
  );
}
