'use client';

import { useState, type FormEvent } from 'react';
import { UserPlus } from 'lucide-react';

import { useServerAction } from '@/components/console/useServerAction';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

import { grantCourseAccess } from '../courseActions';

/** Gives a student a course without an online payment (bank transfer, scholarship, support). */
export default function GrantAccessDialog({
  courses,
  defaultCourseId,
}: {
  courses: Array<{ id: string; title: string }>;
  defaultCourseId?: string;
}) {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState('');
  const [courseId, setCourseId] = useState(defaultCourseId ?? '');
  const [reason, setReason] = useState('');
  const { run, pending } = useServerAction();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!user.trim() || !courseId) return;
    const granted = await run((token) => grantCourseAccess(token, { courseId, user, reason }), {
      success: (enrollment) =>
        `${enrollment.student.email ?? enrollment.student.name} now has access to ${enrollment.courseTitle}.`,
    });
    if (granted) {
      setUser('');
      setReason('');
      setOpen(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="lg">
          <UserPlus data-icon="inline-start" aria-hidden />
          Grant access
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={submit} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Grant access</DialogTitle>
            <DialogDescription>
              For a student who paid another way or is not paying. They must have signed in to the site at least once.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-2">
            <Label htmlFor="grant-user">Student email</Label>
            <Input
              id="grant-user"
              type="email"
              autoComplete="off"
              required
              placeholder="student@example.com"
              value={user}
              onChange={(event) => setUser(event.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="grant-course">Course</Label>
            <Select value={courseId} onValueChange={setCourseId} required>
              <SelectTrigger id="grant-course" className="w-full">
                <SelectValue placeholder="Choose a course" />
              </SelectTrigger>
              <SelectContent>
                {courses.map((course) => (
                  <SelectItem key={course.id} value={course.id}>
                    {course.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="grant-reason">Reason (optional)</Label>
            <Input
              id="grant-reason"
              maxLength={200}
              placeholder="Bank transfer, scholarship…"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            />
          </div>

          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" disabled={pending || !user.trim() || !courseId}>
              {pending ? 'Granting…' : 'Grant access'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
