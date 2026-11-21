import type { Metadata } from 'next';
import Link from 'next/link';

import PageHeader from '@/components/console/PageHeader';
import Panel from '@/components/console/Panel';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { formatDate, isoDate } from '@/lib/format/dates';
import { getAccount } from '@/lib/server/profiles';
import { requireUser } from '@/lib/server/session';
import { STUDENT_HOME } from '@/lib/session/shared';

import AccountForm from './AccountForm';
import SignOutButton from './SignOutButton';

export const metadata: Metadata = { title: 'Settings' };

export default async function SettingsPage() {
  const session = await requireUser(`${STUDENT_HOME}/settings`);
  const account = await getAccount(session);

  return (
    <>
      <PageHeader title="Settings" description="Your name, your contact details and your sign-in." />

      <Panel title="Your details" description="Shown on your public profile and on your certificates.">
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-4">
            <Avatar className="size-14">
              <AvatarImage src={account.photoURL} alt="" />
              <AvatarFallback>{account.displayName.slice(0, 1).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="flex min-w-0 flex-col">
              <p className="truncate font-medium text-card-foreground">{account.displayName}</p>
              <p className="text-sm text-muted-foreground">
                {account.joinedAt ? (
                  <>
                    Member since <time dateTime={isoDate(account.joinedAt)}>{formatDate(account.joinedAt)}</time>
                  </>
                ) : (
                  'Your photo comes from your Google account.'
                )}
              </p>
            </div>
          </div>

          {/* Keyed on the saved values, so the form picks them up after a save. */}
          <AccountForm
            key={[account.firstName, account.lastName, account.phoneNumber, account.address].join('|')}
            email={account.email}
            initial={{
              firstName: account.firstName,
              lastName: account.lastName,
              phoneNumber: account.phoneNumber,
              address: account.address,
            }}
          />
        </div>
      </Panel>

      <Panel title="Sign-in" description="You sign in with Google. There is no separate password to manage.">
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="outline" size="lg">
            <Link href={`/profile/${session.uid}`}>View public profile</Link>
          </Button>
          <SignOutButton />
        </div>
      </Panel>
    </>
  );
}
