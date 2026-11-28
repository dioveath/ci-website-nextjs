'use client';

import { LogOut } from 'lucide-react';

import { Button } from '@/components/ui/button';
import useAuth from '@/lib/auth';

export default function SignOutButton() {
  const { logout, fetching } = useAuth();
  return (
    <Button variant="outline" size="lg" disabled={fetching} onClick={() => logout()}>
      <LogOut data-icon="inline-start" aria-hidden />
      Sign out
    </Button>
  );
}
