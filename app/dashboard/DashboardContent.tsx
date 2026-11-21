'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo } from 'react';
import { BookOpen, LogOut, ShieldCheck } from 'lucide-react';

import ConsoleShell from '@/components/layout/ConsoleShell';
import LoadingScreen from '@/components/LoadingScreen';
import type { ConsolePage } from '@/components/SideMenu';
import useAuth from '@/lib/auth';

import MyCoursesContainer from './_my-courses';

function Logout() {
  const { logout } = useAuth();
  useEffect(() => {
    logout();
  }, [logout]);
  return <LoadingScreen label="Signing you out" />;
}

function ToAdmin() {
  const router = useRouter();
  useEffect(() => {
    router.push('/admin');
  }, [router]);
  return <LoadingScreen label="Opening admin" />;
}

export default function DashboardContent() {
  // From the server-set `admin` custom claim; UI only (the server re-checks).
  const { isAdmin } = useAuth();

  const pages = useMemo<ConsolePage[]>(() => {
    const base: ConsolePage[] = [
      { label: 'My courses', icon: <BookOpen className="size-4" />, element: <MyCoursesContainer /> },
      { label: 'Logout', icon: <LogOut className="size-4" />, element: <Logout /> }
    ];

    if (isAdmin) {
      base.push({
        label: 'Admin dashboard',
        icon: <ShieldCheck className="size-4" />,
        element: <ToAdmin />
      });
    }

    return base;
  }, [isAdmin]);

  return <ConsoleShell pages={pages} />;
}
