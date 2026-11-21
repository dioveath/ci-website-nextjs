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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

import { endCourseAccess } from '../courseActions';

/**
 * Ends a student's access to a course, after confirmation. A purchased
 * enrollment can instead be marked refunded, which also marks its order.
 * Either way their progress is kept, in case access is given back later.
 */
export default function EndAccessDialog({
  enrollmentId,
  student,
  courseTitle,
  purchased,
}: {
  enrollmentId: string;
  student: string;
  courseTitle: string;
  purchased: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const { run, pending } = useServerAction();
  const reasonId = `end-reason-${enrollmentId}`;

  const end = async (refunded: boolean) => {
    const ended = await run(
      (token) =>
        endCourseAccess(token, {
          enrollmentId,
          refunded,
          reason: reason.trim() || (refunded ? 'Refunded' : 'Revoked by admin'),
        }),
      { success: refunded ? `Marked as refunded. ${student} no longer has access.` : `${student} no longer has access.` }
    );
    if (ended) {
      setReason('');
      setOpen(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button variant="outline" size="sm">
          End access
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>End access to {courseTitle}?</AlertDialogTitle>
          <AlertDialogDescription>
            {student} will no longer be able to open its lessons. Their progress is kept.
            {purchased
              ? ' Marking it refunded only records the refund: return the money from the eSewa or Khalti merchant dashboard.'
              : ''}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="flex flex-col gap-2">
          <Label htmlFor={reasonId}>Reason (optional)</Label>
          <Input id={reasonId} maxLength={200} value={reason} onChange={(event) => setReason(event.target.value)} />
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
          {purchased ? (
            <Button variant="outline" disabled={pending} onClick={() => end(true)}>
              Mark refunded
            </Button>
          ) : null}
          <Button variant="destructive" disabled={pending} onClick={() => end(false)}>
            Revoke access
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
