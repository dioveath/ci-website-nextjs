import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';

import FaqList from '@/components/content/FaqList';
import JsonLd from '@/components/content/JsonLd';
import CheckList from '@/components/course/CheckList';
import CourseHero from '@/components/course/CourseHero';
import CourseHighlights from '@/components/course/CourseHighlights';
import Curriculum from '@/components/course/Curriculum';
import EnrollBar from '@/components/course/EnrollBar';
import EnrollCard from '@/components/course/EnrollCard';
import InstructorCard from '@/components/course/InstructorCard';
import LearningPath from '@/components/course/LearningPath';
import PageShell from '@/components/layout/PageShell';
import Section from '@/components/layout/Section';
import SectionHeading from '@/components/layout/SectionHeading';
import { followUps } from '@/lib/courses/paths';
import { getCourseById, getCourseIds, getCourses } from '@/lib/sanity/fetchers';
import { paymentOptions } from '@/lib/server/payments';
import { SITE_NAME, SITE_URL, absoluteUrl } from '@/lib/site';
import type { CatalogCourse } from '@/types/courses';

export const revalidate = 60;

const ENROLL_ANCHOR = 'enroll';

type Params = { params: Promise<{ id: string }> };

export async function generateStaticParams() {
  const ids = await getCourseIds();
  return ids.map((id) => ({ id }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const course = await getCourseById(id);
  if (!course) return { title: 'Course not found' };

  const description =
    course.tagline ?? course.description ?? `${course.title} at ${SITE_NAME} — ${course.level} level.`;

  return {
    title: course.title,
    description,
    openGraph: {
      type: 'article',
      title: course.title,
      description,
      url: `/courses/${id}`,
      images: [{ url: course.coverImg, alt: course.title }],
    },
  };
}

function courseJsonLd(course: CatalogCourse) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: course.title,
    description: course.tagline ?? course.description ?? course.title,
    url: absoluteUrl(`/courses/${course.id}`),
    educationalLevel: course.level,
    provider: { '@type': 'EducationalOrganization', name: SITE_NAME, sameAs: SITE_URL },
    offers: {
      '@type': 'Offer',
      price: (course.price?.amount ?? 0) / 100,
      priceCurrency: 'NPR',
      category: course.price ? 'Paid' : 'Free',
    },
  };
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-5">
      <h2 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">{title}</h2>
      {children}
    </section>
  );
}

export default async function CoursePage({ params }: Params) {
  const { id } = await params;
  const [course, catalog] = await Promise.all([getCourseById(id), getCourses()]);
  if (!course) notFound();

  const prerequisites = catalog.filter((candidate) => course.prerequisiteIds.includes(candidate.id));

  return (
    <PageShell>
      <JsonLd data={courseJsonLd(course)} />
      <CourseHero course={course} enrollAnchor={ENROLL_ANCHOR} />

      <Section>
        <div className="grid gap-10 lg:grid-cols-3">
          <div className="flex flex-col gap-14 lg:col-span-2">
            {course.outcomes.length ? (
              <Block title="What you will learn">
                <CheckList items={course.outcomes} columns={2} />
              </Block>
            ) : null}

            {course.description ? (
              <Block title="About this course">
                <p className="text-base whitespace-pre-line text-muted-foreground md:text-lg">{course.description}</p>
              </Block>
            ) : null}

            {course.audience.length ? (
              <Block title="Who this course is for">
                <CheckList items={course.audience} />
              </Block>
            ) : null}

            <Block title="Curriculum">
              <Curriculum course={course} />
            </Block>

            {course.instructor ? (
              <Block title="Your instructor">
                <InstructorCard instructor={course.instructor} />
              </Block>
            ) : null}

            <Block title="How it works">
              <CourseHighlights />
            </Block>

            <LearningPath before={prerequisites} after={followUps(course, catalog)} />
          </div>

          <aside
            id={ENROLL_ANCHOR}
            className="order-first scroll-mt-24 lg:sticky lg:top-24 lg:order-last lg:self-start"
          >
            <Suspense>
              <EnrollCard course={course} paymentOptions={paymentOptions()} />
            </Suspense>
          </aside>
        </div>
      </Section>

      {course.faqs.length ? (
        <Section tone="muted" width="narrow">
          <SectionHeading align="center" eyebrow="Questions" title="Before you enroll" className="mb-10" />
          <FaqList faqs={course.faqs} />
        </Section>
      ) : null}

      <EnrollBar course={course} anchor={ENROLL_ANCHOR} />
    </PageShell>
  );
}
