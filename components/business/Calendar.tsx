'use client';

import { useEffect } from 'react';
import { useTheme } from 'next-themes';
import Cal, { getCalApi } from '@calcom/embed-react';

export default function Calendar({ link }: { link: string }) {
  const { resolvedTheme } = useTheme();
  const theme = resolvedTheme === 'dark' ? 'dark' : 'light';

  useEffect(() => {
    const brand = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim();
    getCalApi().then((cal) =>
      cal('ui', { theme, hideEventTypeDetails: false, cssVarsPerTheme: { light: { 'cal-brand': brand }, dark: { 'cal-brand': brand } } })
    );
  }, [theme]);

  return (
    <div className="overflow-hidden rounded-3xl bg-card p-2 shadow-deep ring-1 ring-foreground/10">
      <Cal
        key={theme}
        calLink={new URL(link).pathname.slice(1)}
        config={{ layout: 'month_view', theme }}
        className="min-h-150 w-full"
      />
    </div>
  );
}
