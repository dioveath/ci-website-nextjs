import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import ConsoleShell from '@/components/console/ConsoleShell';
import { getAccount } from '@/lib/server/profiles';
import { requireAdminUser } from '@/lib/server/session';
import { ADMIN_HOME } from '@/lib/session/shared';

export const metadata: Metadata = {
  title: 'Admin',
  description: 'Orders, enrollments, courses and users.',
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: ReactNode }) {
  // Each page checks again for itself (a layout is not re-rendered on
  // navigation), and every admin server action re-checks the admin claim.
  const session = await requireAdminUser(ADMIN_HOME);
  const account = await getAccount(session);

  return (
    <ConsoleShell
      area="admin"
      user={{
        uid: session.uid,
        name: account.displayName,
        email: account.email,
        photoURL: account.photoURL,
        isAdmin: true,
      }}
    >
      {children}
    </ConsoleShell>
  );
}
