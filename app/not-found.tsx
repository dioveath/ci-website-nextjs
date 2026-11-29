import type { Metadata } from 'next';
import Link from 'next/link';

import PageShell from '../components/layout/PageShell';
import Section from '../components/layout/Section';
import SectionHeading from '../components/layout/SectionHeading';
import { Button } from '../components/ui/button';

export const metadata: Metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <PageShell>
      <Section space="lg">
        <div className="flex flex-col items-center gap-8">
          <SectionHeading
            level={1}
            align="center"
            title="That page isn't here"
            description="The link may be out of date, or the page may have moved."
          />
          <div className="flex flex-wrap justify-center gap-3">
            <Button asChild size="xl">
              <Link href="/">Back to home</Link>
            </Button>
            <Button asChild size="xl" variant="outline">
              <Link href="/courses">Browse courses</Link>
            </Button>
          </div>
        </div>
      </Section>
    </PageShell>
  );
}
