'use client';

import { startTransition, useActionState, type ReactNode } from 'react';
import { CircleCheck } from 'lucide-react';

import { Button } from '../ui/button';
import { Card, CardContent } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { sendMessage } from '../../app/contact/actions';

const FIELDS = [
  { id: 'firstName', label: 'First name', type: 'text', autoComplete: 'given-name', required: true },
  { id: 'lastName', label: 'Last name', type: 'text', autoComplete: 'family-name', required: true },
  { id: 'email', label: 'Email', type: 'email', autoComplete: 'email', required: true },
  { id: 'phone', label: 'Phone number', type: 'tel', autoComplete: 'tel', required: false }
] as const;

export default function MessageForm({
  title,
  prompt,
  submitLabel,
  children,
  className
}: {
  title: string;
  prompt: string;
  submitLabel: string;
  children?: ReactNode;
  className?: string;
}) {
  const [result, formAction, pending] = useActionState(sendMessage, null);

  return (
    <Card className={className}>
      <CardContent>
        {result?.ok ? (
          <div role="status" className="flex flex-col items-start gap-4 py-10">
            <span className="flex size-12 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
              <CircleCheck className="size-6" aria-hidden />
            </span>
            <h2 className="text-2xl font-semibold text-card-foreground">Thanks, we&apos;ve got your message</h2>
            <p className="text-muted-foreground">We&apos;ll reply by email, or by phone if you left a number.</p>
          </div>
        ) : (
          <form
            className="flex flex-col gap-5"
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              startTransition(() => formAction(form));
            }}
          >
            <h2 className="text-xl font-semibold text-card-foreground">{title}</h2>

            <div className="grid gap-5 sm:grid-cols-2">
              {FIELDS.map(({ id, label, type, autoComplete, required }) => (
                <div key={id} className="flex flex-col gap-2">
                  <Label htmlFor={id}>
                    {label}
                    {required ? null : <span className="text-muted-foreground"> (optional)</span>}
                  </Label>
                  <Input id={id} name={id} type={type} autoComplete={autoComplete} required={required} />
                </div>
              ))}
            </div>

            {children}

            <div className="flex flex-col gap-2">
              <Label htmlFor="message">{prompt}</Label>
              <Textarea id="message" name="message" rows={6} required />
            </div>

            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

            {result && !result.ok ? (
              <p role="alert" className="text-sm text-destructive">
                {result.message}
              </p>
            ) : null}

            <Button type="submit" size="xl" className="self-start" disabled={pending}>
              {pending ? 'Sending…' : submitLabel}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
