import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import ConsoleShell from '@/components/console/ConsoleShell';
import { getAccount } from '@/lib/server/profiles';
import { requireUser } from '@/lib/server/session';
import { STUDENT_HOME } from '@/lib/session/shared';

export const metadata: Metadata = {
  title: 'Dashboard',
  description: 'Your courses, certificates and orders.',
  // Per-visitor: nothing here belongs in an index.
  robots: { index: false, follow: false },
};

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  // Each page checks again for itself: a layout is not re-rendered when the
  // visitor moves between pages inside it.
  const session = await requireUser(STUDENT_HOME);
  const account = await getAccount(session);

  return (
    <ConsoleShell
      area="student"
      user={{
        uid: session.uid,
        name: account.displayName,
        email: account.email,
        photoURL: account.photoURL,
        isAdmin: session.isAdmin,
      }}
    >
      {children}
    </ConsoleShell>
  );
}
