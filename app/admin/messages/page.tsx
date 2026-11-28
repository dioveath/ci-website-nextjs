import type { Metadata } from 'next';
import { Inbox, Mail, Phone } from 'lucide-react';

import EmptyState from '@/components/console/EmptyState';
import PageHeader from '@/components/console/PageHeader';
import Panel from '@/components/console/Panel';
import { formatDateTime } from '@/lib/format/dates';
import { recentMessages } from '@/lib/server/messages';
import { requireAdminUser } from '@/lib/server/session';
import { ADMIN_HOME } from '@/lib/session/shared';

export const metadata: Metadata = { title: 'Messages' };

export default async function AdminMessagesPage() {
  await requireAdminUser(`${ADMIN_HOME}/messages`);
  const messages = await recentMessages();

  return (
    <>
      <PageHeader title="Messages" description="What visitors sent from the contact page, newest first." />
      {messages.length ? (
        <Panel title="Inbox" description={`${messages.length} most recent`}>
          <ul className="flex flex-col divide-y">
            {messages.map((message) => (
              <li key={message.id} className="flex flex-col gap-2 py-4 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h3 className="font-semibold text-card-foreground">{message.name}</h3>
                  <time dateTime={new Date(message.sentAt).toISOString()} className="text-xs text-muted-foreground">
                    {formatDateTime(message.sentAt)}
                  </time>
                </div>
                <p className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
                  <a href={`mailto:${message.email}`} className="flex items-center gap-1.5 text-primary hover:underline">
                    <Mail aria-hidden className="size-4" />
                    {message.email}
                  </a>
                  {message.phone ? (
                    <a href={`tel:${message.phone.replace(/[\s-]/g, '')}`} className="flex items-center gap-1.5 text-primary hover:underline">
                      <Phone aria-hidden className="size-4" />
                      {message.phone}
                    </a>
                  ) : null}
                </p>
                <p className="text-sm whitespace-pre-line text-muted-foreground">{message.body}</p>
              </li>
            ))}
          </ul>
        </Panel>
      ) : (
        <EmptyState icon={Inbox} title="No messages yet" description="Messages sent from the contact page will appear here." />
      )}
    </>
  );
}
