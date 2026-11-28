import type { Metadata } from 'next';
import Link from 'next/link';
import { BookOpen, ExternalLink } from 'lucide-react';

import EmptyState from '@/components/console/EmptyState';
import PageHeader from '@/components/console/PageHeader';
import Panel from '@/components/console/Panel';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatDuration, formatMoney } from '@/lib/courses/format';
import { courseSales } from '@/lib/server/adminStats';
import { isSampleCatalog } from '@/lib/server/catalog';
import { requireAdminUser } from '@/lib/server/session';
import { ADMIN_HOME } from '@/lib/session/shared';

export const metadata: Metadata = { title: 'Courses' };

export default async function AdminCoursesPage() {
  await requireAdminUser(`${ADMIN_HOME}/courses`);
  const sales = await courseSales();
  const sample = isSampleCatalog();

  return (
    <>
      <PageHeader
        title="Courses"
        description="The catalog and what each course has sold. Titles, lessons and prices are edited in the Sanity Studio."
      />

      {sample ? (
        <p role="status" className="rounded-xl border bg-card px-4 py-3 text-sm text-card-foreground">
          Sanity is not configured, so this is the bundled sample catalog. Payments for it are refused in live mode.
        </p>
      ) : null}

      {sales.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No courses in the catalog"
          description="Publish a course in the Sanity Studio and it will appear here."
        />
      ) : (
        <Panel title="Catalog" description="Revenue counts paid orders only; refunded orders are left out." flush>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Course</TableHead>
                <TableHead>Level</TableHead>
                <TableHead numeric>Lessons</TableHead>
                <TableHead numeric>Price</TableHead>
                <TableHead numeric>Enrollments</TableHead>
                <TableHead numeric>Paid orders</TableHead>
                <TableHead numeric>Revenue</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sales.map(({ course, enrollments, paidOrders, revenue }) => (
                <TableRow key={course.id}>
                  <TableCell wrap>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link href={`/courses/${course.id}`} className="font-medium underline-offset-4 hover:underline">
                        {course.title}
                      </Link>
                      {course.listed ? null : <Badge variant="outline">Unlisted</Badge>}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {[`ID ${course.id}`, formatDuration(course.totalDurationSec)].filter(Boolean).join(' · ')}
                    </p>
                  </TableCell>
                  <TableCell>{course.level}</TableCell>
                  <TableCell numeric>{course.totalLessons}</TableCell>
                  <TableCell numeric>{formatMoney(course.price)}</TableCell>
                  <TableCell numeric>{enrollments}</TableCell>
                  <TableCell numeric>{paidOrders}</TableCell>
                  <TableCell numeric>{revenue ? formatMoney({ amount: revenue, currency: 'NPR' }) : '—'}</TableCell>
                  <TableCell>
                    <Button asChild variant="outline" size="sm">
                      <Link href={`${ADMIN_HOME}/enrollments?course=${encodeURIComponent(course.id)}`}>
                        Students
                        <ExternalLink data-icon="inline-end" aria-hidden />
                      </Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Panel>
      )}
    </>
  );
}
