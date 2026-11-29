'use client';

import { startTransition, useActionState } from 'react';
import { CircleCheck, Mail, Phone } from 'lucide-react';

import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Card, CardContent } from '../../components/ui/card';
import { contactPageFallback } from '../../lib/sanity/fallbacks';
import { sendMessage } from './actions';

const FIELDS = [
  { id: 'firstName', label: 'First name', type: 'text', autoComplete: 'given-name', required: true },
  { id: 'lastName', label: 'Last name', type: 'text', autoComplete: 'family-name', required: true },
  { id: 'email', label: 'Email', type: 'email', autoComplete: 'email', required: true },
  { id: 'phone', label: 'Phone number', type: 'tel', autoComplete: 'tel', required: false }
] as const;

export default function ContactContent({ page }: { page: typeof contactPageFallback }) {
  const [result, formAction, pending] = useActionState(sendMessage, null);
  const contact = page.contact ?? {};

  const details = [
    { Icon: Phone, label: 'Call us', value: contact.phone, href: `tel:${contact.phone?.replace(/[^+\d]/g, '')}` },
    { Icon: Mail, label: 'Email us', value: contact.email, href: `mailto:${contact.email}` }
  ].filter((detail) => detail.value);

  return (
    <div className="grid items-start gap-8 lg:grid-cols-5 lg:gap-10">
      <Card className="lg:col-span-3">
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
              <h2 className="text-xl font-semibold text-card-foreground">Send us a message</h2>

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

              <div className="flex flex-col gap-2">
                <Label htmlFor="message">Message</Label>
                <Textarea id="message" name="message" rows={6} required />
              </div>

              <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

              {result && !result.ok ? (
                <p role="alert" className="text-sm text-destructive">
                  {result.message}
                </p>
              ) : null}

              <Button type="submit" size="xl" className="self-start" disabled={pending}>
                {pending ? 'Sending…' : 'Send message'}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>

      <ul className="flex flex-col gap-4 lg:col-span-2">
        {details.map(({ Icon, label, value, href }) => (
          <li key={label}>
            <Card interactive>
              <a href={href} className="group">
                <CardContent>
                  <span className="flex items-center gap-4">
                    <span aria-hidden className="brand-band flex size-12 shrink-0 items-center justify-center rounded-2xl shadow-deep">
                      <Icon className="size-5" />
                    </span>
                    <span className="flex min-w-0 flex-col">
                      <span className="text-sm text-muted-foreground">{label}</span>
                      <span className="truncate text-lg font-semibold text-card-foreground transition-colors group-hover:text-primary">
                        {value}
                      </span>
                    </span>
                  </span>
                </CardContent>
              </a>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}
