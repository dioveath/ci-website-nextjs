import type { ReactNode } from 'react';
import { cookies } from 'next/headers';

import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';

import ConsoleHeader from './ConsoleHeader';
import ConsoleSidebar, { type ConsoleUser } from './ConsoleSidebar';
import SessionGuard from './SessionGuard';
import type { ConsoleArea } from './nav';

/**
 * The signed-in scaffold shared by /dashboard and /admin: sidebar, header bar
 * and the main landmark. The two areas differ only in the links they list.
 *
 * Who the visitor is has already been decided by the layout that renders this
 * (requireUser / requireAdminUser); nothing here grants access.
 */
export default async function ConsoleShell({
  area,
  user,
  children,
}: {
  area: ConsoleArea;
  user: ConsoleUser;
  children: ReactNode;
}) {
  // The sidebar remembers whether it was left open (written by SidebarProvider).
  const sidebarOpen = (await cookies()).get('sidebar_state')?.value !== 'false';

  return (
    <TooltipProvider>
      <SidebarProvider defaultOpen={sidebarOpen}>
        <a
          href="#main"
          className="sr-only rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50"
        >
          Skip to content
        </a>
        <ConsoleSidebar area={area} user={user} />
        <SidebarInset id="main" className="min-w-0">
          <ConsoleHeader area={area} />
          {/* The page sits on the muted surface so its cards read as raised. */}
          <div className="flex flex-1 flex-col bg-muted">
            <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-6 md:px-8 md:py-8">
              {children}
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
      <Toaster position="top-right" />
      <SessionGuard />
    </TooltipProvider>
  );
}
