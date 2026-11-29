import type { Metadata } from 'next';
import { BellRing, Mail, Send } from 'lucide-react';

import EmptyState from '@/components/console/EmptyState';
import PageHeader from '@/components/console/PageHeader';
import Panel from '@/components/console/Panel';
import { Button } from '@/components/ui/button';
import { formatDateTime } from '@/lib/format/dates';
import { allCourses } from '@/lib/server/catalog';
import { requireAdminUser } from '@/lib/server/session';
import { waitlistEntries } from '@/lib/server/waitlist';
import { ADMIN_HOME } from '@/lib/session/shared';

export const metadata: Metadata = { title: 'Waiting list' };

export default async function AdminWaitlistPage() {
  await requireAdminUser(`${ADMIN_HOME}/waitlist`);
  const [entries, courses] = await Promise.all([waitlistEntries(), allCourses()]);
  const lists = courses
    .map((course) => ({ course, people: entries.filter((entry) => entry.courseId === course.id) }))
    .filter(({ people }) => people.length)
    .sort((first, second) => second.people.length - first.people.length);

  return (
    <>
      <PageHeader title="Waiting list" description="Who asked to hear when seats open, by course, most wanted first." />
      {lists.length ? (
        <div className="flex flex-col gap-6">
          {lists.map(({ course, people }) => (
            <Panel
              key={course.id}
              title={course.title}
              description={`${people.length} waiting`}
              action={
                <Button asChild variant="outline" size="sm">
                  <a href={`mailto:?bcc=${people.map((person) => person.email).filter(Boolean).join(',')}`}>
                    <Send />
                    Email everyone
                  </a>
                </Button>
              }
            >
              <ul className="flex flex-col divide-y">
                {people.map((person) => (
                  <li key={person.uid} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3 first:pt-0 last:pb-0">
                    <span className="flex flex-col gap-0.5">
                      <span className="font-semibold text-card-foreground">{person.name}</span>
                      {person.email ? (
                        <a href={`mailto:${person.email}`} className="flex items-center gap-1.5 text-sm text-primary hover:underline">
                          <Mail aria-hidden className="size-4" />
                          {person.email}
                        </a>
                      ) : null}
                    </span>
                    <time dateTime={new Date(person.joinedAt).toISOString()} className="text-xs text-muted-foreground">
                      {formatDateTime(person.joinedAt)}
                    </time>
                  </li>
                ))}
              </ul>
            </Panel>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={BellRing}
          title="No one is waiting yet"
          description="People who tap “Notify me when seats open” on a course page appear here."
        />
      )}
    </>
  );
}
