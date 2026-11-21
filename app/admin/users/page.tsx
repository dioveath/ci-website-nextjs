import type { Metadata } from 'next';

import PageHeader from '@/components/console/PageHeader';
import Panel from '@/components/console/Panel';
import { listAllUsers } from '@/lib/server/roles';
import { requireAdminUser } from '@/lib/server/session';
import { ADMIN_HOME } from '@/lib/session/shared';

import UsersTable from './UsersTable';

export const metadata: Metadata = { title: 'Users' };

export default async function AdminUsersPage() {
  const session = await requireAdminUser(`${ADMIN_HOME}/users`);
  const users = await listAllUsers();

  return (
    <>
      <PageHeader title="Users" description="Everyone who has signed in, newest first, and who can administer the site." />
      <Panel
        title="Accounts"
        description="A new admin gets access the next time they sign in. Removing the role signs that person out everywhere."
        flush
      >
        <UsersTable users={users} currentUid={session.uid} />
      </Panel>
    </>
  );
}
