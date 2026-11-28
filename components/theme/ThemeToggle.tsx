'use client';

import { useTheme } from 'next-themes';
import { Moon, Sun } from 'lucide-react';

import { Button } from '../ui/button';

/**
 * Flips between light and dark. Until the visitor clicks, the theme follows
 * the OS (ThemeProvider's defaultTheme="system"); the first click makes an
 * explicit choice relative to whichever theme is currently showing.
 *
 * resolvedTheme is read only inside the click handler, so the server render
 * needs no mounted guard: the icons swap purely via the `dark:` variant.
 */
export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <Button
      variant="ghost"
      size="icon-lg"
      aria-label="Switch between dark and light mode"
      onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
    >
      <Sun className="size-5 scale-100 rotate-0 transition-transform dark:scale-0 dark:-rotate-90" />
      <Moon className="absolute size-5 scale-0 rotate-90 transition-transform dark:scale-100 dark:rotate-0" />
    </Button>
  );
}
