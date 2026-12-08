'use client';

import { useEffect } from 'react';

import PageFrame from '../components/layout/PageFrame';
import Section from '../components/layout/Section';
import SectionHeading from '../components/layout/SectionHeading';
import { Button } from '../components/ui/button';

export default function Error({
  error,
  retry
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <PageFrame>
      <Section space="lg">
        <div className="flex flex-col items-center gap-8">
          <SectionHeading
            level={1}
            align="center"
            title="This page didn't load"
            description="It's usually temporary. Try again, and contact us if it keeps happening."
          />
          <Button size="xl" onClick={() => retry()}>
            Try again
          </Button>
        </div>
      </Section>
    </PageFrame>
  );
}
