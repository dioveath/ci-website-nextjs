import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

import CourseCard from '../course/CourseCard';
import Section from '../layout/Section';
import SectionHeading from '../layout/SectionHeading';
import { Button } from '../ui/button';
import type { CatalogCourse } from '../../types/courses';

export default function FeaturedCourses({ courses }: { courses: CatalogCourse[] }) {
  if (!courses.length) return null;

  return (
    <Section tone="muted">
      <div className="reveal flex flex-wrap items-end justify-between gap-4">
        <SectionHeading
          eyebrow="Courses"
          title="Start where you are"
          description="Beginner to advanced, in self-paced lessons you can take from anywhere."
        />
        <Button asChild variant="outline" size="lg">
          <Link href="/courses">
            View all
            <ArrowRight />
          </Link>
        </Button>
      </div>

      {/*
        On a phone the cards sit in one swipeable row that snaps card by card,
        bleeding to the screen edge so the next card peeks in and the row
        reads as scrollable. From `sm` up it is the ordinary grid. Each card
        is a link, so keyboard focus scrolls the row on its own.
      */}
      <ul className="-mx-6 mt-10 flex snap-x snap-mandatory gap-6 overflow-x-auto px-6 pb-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
        {courses.slice(0, 3).map((course) => (
          <li key={course.id} className="reveal w-4/5 shrink-0 snap-center sm:w-auto">
            <CourseCard course={course} />
          </li>
        ))}
      </ul>
    </Section>
  );
}
