import Image from 'next/image';
import Link from 'next/link';
import { Award, ChevronRight, Clock, Layers } from 'lucide-react';

import Section from '@/components/layout/Section';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatDuration, formatEnrollment, formatMoney } from '@/lib/courses/format';
import type { CatalogCourse } from '@/types/courses';

export default function CourseHero({ course, enrollAnchor }: { course: CatalogCourse; enrollAnchor: string }) {
  const duration = formatDuration(course.totalDurationSec);
  const facts = [
    { icon: Layers, label: `${course.totalLessons} ${course.totalLessons === 1 ? 'lesson' : 'lessons'}` },
    ...(duration ? [{ icon: Clock, label: `${duration} of content` }] : []),
    { icon: Award, label: 'Certificate included' },
  ];

  return (
    <Section tone="brand" as="div">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div className="flex flex-col items-start gap-5">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1 text-sm text-on-brand-muted">
              <li>
                <Link href="/courses" className="underline-offset-4 hover:text-on-brand hover:underline">
                  Courses
                </Link>
              </li>
              {course.category ? (
                <li className="flex items-center gap-1">
                  <ChevronRight className="size-3.5" aria-hidden />
                  <Link
                    href={`/courses?category=${encodeURIComponent(course.category.id)}`}
                    className="underline-offset-4 hover:text-on-brand hover:underline"
                  >
                    {course.category.title}
                  </Link>
                </li>
              ) : null}
            </ol>
          </nav>

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="on-brand">{course.level}</Badge>
            <Badge variant="on-brand">{formatEnrollment(course)}</Badge>
          </div>

          <h1 className="text-4xl font-semibold tracking-tight text-on-brand md:text-5xl">{course.title}</h1>
          {course.tagline ? <p className="max-w-xl text-lg text-on-brand-muted">{course.tagline}</p> : null}

          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-on-brand-muted">
            {facts.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2">
                <Icon className="size-4" aria-hidden />
                {label}
              </li>
            ))}
          </ul>

          <Button asChild variant="highlight" size="xl">
            <a href={`#${enrollAnchor}`}>{course.price ? `Enroll for ${formatMoney(course.price)}` : 'Enroll for free'}</a>
          </Button>

          {course.instructor ? (
            <p className="text-sm text-on-brand-muted">Taught by {course.instructor.name}</p>
          ) : null}
        </div>

        <div className="relative aspect-video overflow-hidden rounded-2xl shadow-deep ring-1 ring-on-brand/10">
          <Image src={course.coverImg} alt="" fill sizes="(max-width: 1024px) 100vw, 50vw" priority className="object-cover" />
        </div>
      </div>
    </Section>
  );
}
