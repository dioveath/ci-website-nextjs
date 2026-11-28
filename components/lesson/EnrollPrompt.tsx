import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { formatMoney } from '@/lib/courses/format';
import type { CatalogCourse } from '@/types/courses';

export default function EnrollPrompt({
  course,
  icon: Icon,
  title,
  signedIn,
  onSignIn,
}: {
  course: CatalogCourse;
  icon: LucideIcon;
  title: string;
  signedIn: boolean;
  onSignIn: () => void;
}) {
  return (
    <Card>
      <CardContent>
        <div className="flex flex-col items-center gap-4 py-8 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
            <Icon className="size-6" aria-hidden />
          </span>
          <div className="flex flex-col gap-1">
            <h2 className="font-heading text-xl font-semibold text-card-foreground">{title}</h2>
            <p className="text-muted-foreground">
              {course.totalLessons} lessons, lifetime access and a certificate
              {course.price ? ` for ${formatMoney(course.price)}.` : ', free.'}
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <Button asChild size="xl">
              <Link href={`/courses/${course.id}#enroll`}>{course.price ? 'Enroll in this course' : 'Enroll for free'}</Link>
            </Button>
            {signedIn ? null : (
              <Button variant="outline" size="xl" onClick={onSignIn}>
                Sign in
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
