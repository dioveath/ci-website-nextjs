import { cn } from '../../lib/utils';

/** The existing feather mark, framed without the wordmark. */
export default function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="170 40 510 600"
      aria-hidden="true"
      focusable="false"
      className={cn('inline-block shrink-0 rounded-full bg-white p-1', className)}
    >
      <image href="/ci_logo_full.png" width="2048" height="699" />
    </svg>
  );
}
