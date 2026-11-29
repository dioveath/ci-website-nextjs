import type { ReactNode } from 'react';
import { cn } from '../../lib/utils';

export default function SectionHeading({
  title,
  description,
  level = 2,
  align = 'start',
  tone = 'default',
  className
}: {
  title: ReactNode;
  description?: ReactNode;
  level?: 1 | 2 | 3;
  align?: 'start' | 'center';
  tone?: 'default' | 'brand';
  className?: string;
}) {
  const Heading = `h${level}` as 'h1' | 'h2' | 'h3';
  const onBrand = tone === 'brand';

  return (
    <div className={cn('flex flex-col gap-3', align === 'center' && 'items-center text-center', className)}>
      <Heading
        className={cn(
          'font-semibold tracking-tight',
          level === 1 ? 'text-4xl md:text-5xl xl:text-6xl' : 'text-3xl md:text-4xl',
          onBrand ? 'text-on-brand' : 'text-foreground'
        )}
      >
        {title}
      </Heading>

      {description ? (
        <p className={cn('max-w-2xl text-base md:text-lg', onBrand ? 'text-on-brand-muted' : 'text-muted-foreground')}>
          {description}
        </p>
      ) : null}
    </div>
  );
}
