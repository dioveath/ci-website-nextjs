'use client';

import { useTransition } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const ALL = '__all__';

/**
 * A dropdown that filters a server-rendered list by setting one query
 * parameter. The page reads the parameter and queries accordingly, so the
 * filtered view has a URL that can be bookmarked or shared.
 */
export default function QueryFilter({
  param,
  label,
  allLabel,
  options,
}: {
  param: string;
  /** Accessible name; the trigger shows the current choice. */
  label: string;
  allLabel: string;
  options: Array<{ value: string; label: string }>;
}) {
  const router = useRouter();
  const pathname = usePathname() ?? '';
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();
  const current = searchParams.get(param) ?? ALL;

  const change = (value: string) => {
    const next = new URLSearchParams(searchParams.toString());
    if (value === ALL) next.delete(param);
    else next.set(param, value);
    const query = next.toString();
    startTransition(() => router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false }));
  };

  return (
    <Select value={current} onValueChange={change} disabled={pending}>
      <SelectTrigger aria-label={label} className="w-56">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>{allLabel}</SelectItem>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
