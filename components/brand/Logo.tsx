import Image from 'next/image';
import { cn } from '../../lib/utils';

export default function Logo({ className }: { className?: string }) {
  return (
    <>
      <Image
        src="/ci_logo_full.png"
        alt="Charicha Institute"
        width={2048}
        height={699}
        sizes="110px"
        className={cn('w-auto dark:hidden', className)}
      />
      <Image
        src="/ci_logo_light_blue.png"
        alt="Charicha Institute"
        width={1670}
        height={558}
        sizes="110px"
        className={cn('hidden w-auto dark:block', className)}
      />
    </>
  );
}
