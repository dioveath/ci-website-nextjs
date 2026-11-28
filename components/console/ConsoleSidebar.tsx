'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Award,
  BookOpen,
  ChevronsUpDown,
  GraduationCap,
  Inbox,
  LayoutDashboard,
  LogOut,
  Receipt,
  Settings,
  ShieldCheck,
  Store,
  User as UserIcon,
  UserCheck,
  Users,
  type LucideIcon,
} from 'lucide-react';

import Logo from '@/components/brand/Logo';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';
import useAuth from '@/lib/auth';
import { ADMIN_HOME, STUDENT_HOME } from '@/lib/session/shared';

import { CONSOLE_NAV, activeNavItem, type ConsoleArea, type ConsoleIcon } from './nav';

const ICONS: Record<ConsoleIcon, LucideIcon> = {
  overview: LayoutDashboard,
  courses: BookOpen,
  certificates: Award,
  orders: Receipt,
  settings: Settings,
  enrollments: UserCheck,
  users: Users,
  messages: Inbox,
};

export interface ConsoleUser {
  uid: string;
  name: string;
  email: string | null;
  photoURL: string;
  isAdmin: boolean;
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}

function AccountMenu({ user }: { user: ConsoleUser }) {
  const { logout } = useAuth();
  const { isMobile } = useSidebar();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <SidebarMenuButton size="lg" aria-label="Account menu">
          <Avatar className="size-8">
            <AvatarImage src={user.photoURL} alt="" />
            <AvatarFallback>{initials(user.name) || <UserIcon className="size-4" />}</AvatarFallback>
          </Avatar>
          <span className="grid flex-1 text-left leading-tight">
            <span className="truncate font-medium">{user.name}</span>
            {user.email ? <span className="truncate text-xs text-muted-foreground">{user.email}</span> : null}
          </span>
          <ChevronsUpDown className="ml-auto" aria-hidden />
        </SidebarMenuButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent side={isMobile ? 'top' : 'right'} align="end" className="w-56">
        <DropdownMenuLabel>{user.isAdmin ? 'Administrator' : 'Student'}</DropdownMenuLabel>
        <DropdownMenuItem asChild>
          <Link href={`/profile/${user.uid}`}>
            <UserIcon />
            Public profile
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href={`${STUDENT_HOME}/settings`}>
            <Settings />
            Account settings
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => logout()}>
          <LogOut />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** The console's navigation: the area's pages, a way out, and the account. */
export default function ConsoleSidebar({ area, user }: { area: ConsoleArea; user: ConsoleUser }) {
  const pathname = usePathname() ?? '';
  const { setOpenMobile } = useSidebar();
  const nav = CONSOLE_NAV[area];
  const active = activeNavItem(area, pathname);
  // On a phone the sidebar is a sheet over the page; following a link closes it.
  const close = () => setOpenMobile(false);

  return (
    <Sidebar>
      <SidebarHeader>
        <Link href="/" aria-label="Charicha Institute, home" className="flex items-center px-2 py-2">
          <Logo className="h-7" />
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>{nav.label}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {nav.items.map((item) => {
                const Icon = ICONS[item.icon];
                const isActive = active?.href === item.href;
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton asChild isActive={isActive}>
                      <Link href={item.href} aria-current={isActive ? 'page' : undefined} onClick={close}>
                        <Icon aria-hidden />
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="mt-auto">
          <SidebarGroupContent>
            <SidebarMenu>
              {area === 'student' ? (
                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <Link href="/courses" onClick={close}>
                      <Store aria-hidden />
                      <span>Browse courses</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ) : null}
              {area === 'student' && user.isAdmin ? (
                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <Link href={ADMIN_HOME} onClick={close}>
                      <ShieldCheck aria-hidden />
                      <span>Admin</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ) : null}
              {area === 'admin' ? (
                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <Link href={STUDENT_HOME} onClick={close}>
                      <GraduationCap aria-hidden />
                      <span>Student dashboard</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ) : null}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <AccountMenu user={user} />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
