import type { Metadata } from 'next';
import Link from 'next/link';
import { Award } from 'lucide-react';

import EmptyState from '@/components/console/EmptyState';
import PageHeader from '@/components/console/PageHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { formatDate, isoDate } from '@/lib/format/dates';
import { listCertificatesFor } from '@/lib/server/enrollments';
import { requireUser } from '@/lib/server/session';
import { STUDENT_HOME } from '@/lib/session/shared';

export const metadata: Metadata = { title: 'Certificates' };

export default async function CertificatesPage() {
  const session = await requireUser(`${STUDENT_HOME}/certificates`);
  const certificates = await listCertificatesFor(session.uid);

  return (
    <>
      <PageHeader
        title="Certificates"
        description="One for every course you finish. Each has a public link anyone can use to verify it."
      />

      {certificates.length === 0 ? (
        <EmptyState
          icon={Award}
          title="No certificates yet"
          description="Complete every lesson of a course and its certificate is issued automatically."
        >
          <Button asChild size="lg">
            <Link href={`${STUDENT_HOME}/courses`}>Go to my courses</Link>
          </Button>
        </EmptyState>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {certificates.map((certificate) => (
            <li key={certificate.id}>
              <Card className="h-full">
                <CardContent className="grow">
                  <div className="flex h-full flex-col gap-4">
                    <span className="flex size-10 items-center justify-center rounded-full bg-highlight text-highlight-foreground">
                      <Award className="size-5" aria-hidden />
                    </span>
                    <div className="flex flex-col gap-1">
                      <h2 className="font-heading text-base font-semibold text-card-foreground">
                        {certificate.courseTitle}
                      </h2>
                      <p className="text-sm text-muted-foreground">
                        Issued to {certificate.studentName} on{' '}
                        <time dateTime={isoDate(certificate.issuedAt)}>{formatDate(certificate.issuedAt)}</time>
                      </p>
                    </div>
                    <div className="mt-auto">
                      <Button asChild variant="outline" size="lg">
                        <Link href={`/certificates/${certificate.id}`}>View certificate</Link>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
