import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { formatMoney } from '@/lib/courses/format';
import type { CatalogCourse } from '@/types/courses';

function Step({ label, courses }: { label: string; courses: CatalogCourse[] }) {
  if (courses.length === 0) return null;
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-sm font-semibold text-card-foreground">{label}</h3>
      <ul className="flex flex-col gap-2">
        {courses.map((course) => (
          <li key={course.id}>
            <Link
              href={`/courses/${course.id}`}
              className="group flex items-center gap-3 rounded-lg p-3 ring-1 ring-foreground/10 transition-colors outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <span className="flex min-w-0 grow flex-col gap-1">
                <span className="truncate font-medium">{course.title}</span>
                <span className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Badge variant="highlight">{course.level}</Badge>
                  {formatMoney(course.price)}
                </span>
              </span>
              <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function LearningPath({ before, after }: { before: CatalogCourse[]; after: CatalogCourse[] }) {
  if (before.length + after.length === 0) return null;
  return (
    <Card>
      <CardContent>
        <section className="flex flex-col gap-5" aria-labelledby="learning-path">
          <h2 id="learning-path" className="font-heading text-lg font-semibold text-card-foreground">
            Learning path
          </h2>
          <Step label="Recommended first" courses={before} />
          <Step label="Where to go next" courses={after} />
        </section>
      </CardContent>
    </Card>
  );
}
