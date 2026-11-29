import { ADMIN_HOME, STUDENT_HOME } from '@/lib/session/shared';

export type ConsoleArea = 'student' | 'admin';

export type ConsoleIcon =
  | 'overview'
  | 'courses'
  | 'certificates'
  | 'orders'
  | 'settings'
  | 'enrollments'
  | 'users'
  | 'messages'
  | 'waitlist';

export interface ConsoleNavItem {
  href: string;
  label: string;
  icon: ConsoleIcon;
}

export const CONSOLE_NAV: Record<ConsoleArea, { home: string; label: string; items: ConsoleNavItem[] }> = {
  student: {
    home: STUDENT_HOME,
    label: 'Dashboard',
    items: [
      { href: STUDENT_HOME, label: 'Overview', icon: 'overview' },
      { href: `${STUDENT_HOME}/courses`, label: 'My courses', icon: 'courses' },
      { href: `${STUDENT_HOME}/certificates`, label: 'Certificates', icon: 'certificates' },
      { href: `${STUDENT_HOME}/orders`, label: 'Orders', icon: 'orders' },
      { href: `${STUDENT_HOME}/settings`, label: 'Settings', icon: 'settings' },
    ],
  },
  admin: {
    home: ADMIN_HOME,
    label: 'Admin',
    items: [
      { href: ADMIN_HOME, label: 'Overview', icon: 'overview' },
      { href: `${ADMIN_HOME}/orders`, label: 'Orders', icon: 'orders' },
      { href: `${ADMIN_HOME}/enrollments`, label: 'Enrollments', icon: 'enrollments' },
      { href: `${ADMIN_HOME}/waitlist`, label: 'Waiting list', icon: 'waitlist' },
      { href: `${ADMIN_HOME}/courses`, label: 'Courses', icon: 'courses' },
      { href: `${ADMIN_HOME}/users`, label: 'Users', icon: 'users' },
      { href: `${ADMIN_HOME}/messages`, label: 'Messages', icon: 'messages' },
    ],
  },
};

export function activeNavItem(area: ConsoleArea, pathname: string): ConsoleNavItem | null {
  const { home, items } = CONSOLE_NAV[area];
  const nested = items.find((item) => item.href !== home && (pathname === item.href || pathname.startsWith(`${item.href}/`)));
  return nested ?? (pathname === home ? items[0] : null);
}
