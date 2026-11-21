'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ExternalLink } from 'lucide-react';

import ThemeToggle from '@/components/theme/ThemeToggle';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { SidebarTrigger } from '@/components/ui/sidebar';

import { CONSOLE_NAV, activeNavItem, type ConsoleArea } from './nav';

/** The bar above every console page: menu toggle, where you are, and the way back to the site. */
export default function ConsoleHeader({ area }: { area: ConsoleArea }) {
  const pathname = usePathname() ?? '';
  const nav = CONSOLE_NAV[area];
  const active = activeNavItem(area, pathname);
  const atHome = !active || active.href === nav.home;

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b bg-background/85 px-4 backdrop-blur-sm md:px-6">
      <SidebarTrigger />
      <span className="mr-1 h-5 w-px bg-border" aria-hidden />

      <Breadcrumb>
        <BreadcrumbList>
          {atHome ? (
            <BreadcrumbItem>
              <BreadcrumbPage>{nav.label}</BreadcrumbPage>
            </BreadcrumbItem>
          ) : (
            <>
              <BreadcrumbItem className="hidden sm:inline-flex">
                <BreadcrumbLink asChild>
                  <Link href={nav.home}>{nav.label}</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="hidden sm:block" />
              <BreadcrumbItem>
                <BreadcrumbPage>{active.label}</BreadcrumbPage>
              </BreadcrumbItem>
            </>
          )}
        </BreadcrumbList>
      </Breadcrumb>

      <div className="ml-auto flex items-center gap-1">
        <Button asChild variant="ghost" size="lg" className="hidden sm:inline-flex">
          <Link href="/">
            View site
            <ExternalLink data-icon="inline-end" aria-hidden />
          </Link>
        </Button>
        <ThemeToggle />
      </div>
    </header>
  );
}
