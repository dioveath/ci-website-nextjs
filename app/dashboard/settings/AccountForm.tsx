'use client';

import { useState, type FormEvent } from 'react';

import { useServerAction } from '@/components/console/useServerAction';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { firebaseAuth } from '@/lib/firebase';

import { saveAccount } from '../actions';

export interface AccountFormValues {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  address: string;
}

/** The student's own name and contact details. Validated again on the server. */
export default function AccountForm({ initial, email }: { initial: AccountFormValues; email: string | null }) {
  const [values, setValues] = useState(initial);
  const { run, pending } = useServerAction();

  const set = (field: keyof AccountFormValues) => (event: React.ChangeEvent<HTMLInputElement>) =>
    setValues((current) => ({ ...current, [field]: event.target.value }));

  const changed = (Object.keys(initial) as Array<keyof AccountFormValues>).some(
    (field) => values[field].trim() !== initial[field]
  );

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    await run((token) => saveAccount(token, values), {
      success: 'Your details have been saved.',
      // Certificates are issued in the name carried by the ID token, so fetch
      // one that has the new name instead of waiting for the hourly refresh.
      onSuccess: () => void firebaseAuth()?.currentUser?.getIdToken(true).catch(() => undefined),
    });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="account-first-name">First name</Label>
          <Input
            id="account-first-name"
            name="firstName"
            autoComplete="given-name"
            required
            maxLength={100}
            value={values.firstName}
            onChange={set('firstName')}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="account-last-name">Last name</Label>
          <Input
            id="account-last-name"
            name="lastName"
            autoComplete="family-name"
            maxLength={100}
            value={values.lastName}
            onChange={set('lastName')}
          />
        </div>
      </div>
      <p className="-mt-2 text-xs text-muted-foreground">
        This is the name printed on certificates you earn from now on.
      </p>

      <div className="flex flex-col gap-2">
        <Label htmlFor="account-email">Email</Label>
        <Input id="account-email" type="email" value={email ?? ''} readOnly disabled aria-describedby="account-email-help" />
        <p id="account-email-help" className="text-xs text-muted-foreground">
          The email of the Google account you sign in with. It cannot be changed here.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="account-phone">Phone number</Label>
          <Input
            id="account-phone"
            name="phoneNumber"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            maxLength={20}
            pattern="[0-9+\(\) \-]*"
            title="Digits, spaces, +, - and brackets"
            value={values.phoneNumber}
            onChange={set('phoneNumber')}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="account-address">Address</Label>
          <Input
            id="account-address"
            name="address"
            autoComplete="street-address"
            maxLength={200}
            value={values.address}
            onChange={set('address')}
          />
        </div>
      </div>
      <p className="-mt-2 text-xs text-muted-foreground">
        Only you and the institute&apos;s staff can see your contact details.
      </p>

      <div>
        <Button type="submit" size="lg" disabled={pending || !changed}>
          {pending ? 'Saving…' : 'Save changes'}
        </Button>
      </div>
    </form>
  );
}
