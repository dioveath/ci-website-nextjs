import type { Metadata } from 'next';
import { Suspense } from 'react';

import PageShell from '@/components/layout/PageShell';
import Section from '@/components/layout/Section';
import SectionHeading from '@/components/layout/SectionHeading';
import { getCourses } from '@/lib/sanity/fetchers';

import CourseCatalog from './CourseCatalog';

export const metadata: Metadata = {
  title: 'Courses',
  description: 'Self-paced online computer courses from Charicha Institute, from beginner to advanced.',
};

export const revalidate = 60;

export default async function CoursesPage() {
  const courses = await getCourses();

  return (
    <PageShell>
      <Section tone="brand" space="sm" as="div">
        <SectionHeading
          level={1}
          tone="brand"
          eyebrow="Courses"
          title="Find the course for your goal"
          description="Each path starts where you are and builds one course at a time. Pick a goal, a level, or search for a skill."
        />
      </Section>

      <Section>
        <Suspense>
          <CourseCatalog courses={courses} />
        </Suspense>
      </Section>
    </PageShell>
  );
}
