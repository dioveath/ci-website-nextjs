'use client';

import { useState } from 'react';

import { useServerAction } from '@/components/console/useServerAction';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';

import { setAdmin } from '../actions';

/** Grants or removes the admin role, after confirmation. */
export default function AdminRoleDialog({ uid, name, isAdmin }: { uid: string; name: string; isAdmin: boolean }) {
  const [open, setOpen] = useState(false);
  const { run, pending } = useServerAction();

  const confirm = async () => {
    const done = await run((token) => setAdmin(token, { uid, grant: !isAdmin }), {
      success: isAdmin
        ? `${name} is no longer an admin and has been signed out.`
        : `${name} is now an admin. They get access the next time they sign in.`,
    });
    if (done) setOpen(false);
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button variant="outline" size="sm">
          {isAdmin ? 'Remove admin' : 'Make admin'}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{isAdmin ? `Remove ${name} as an admin?` : `Make ${name} an admin?`}</AlertDialogTitle>
          <AlertDialogDescription>
            {isAdmin
              ? 'They lose access to this admin area at once and are signed out everywhere. Their own courses are not affected.'
              : 'Admins can see every order and student, grant and end course access, and make other people admins.'}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
          <Button variant={isAdmin ? 'destructive' : 'default'} disabled={pending} onClick={confirm}>
            {isAdmin ? 'Remove admin' : 'Make admin'}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
