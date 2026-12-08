'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';

const InteractiveScene = dynamic(() => import('./HeroScene'), { ssr: false });

export default function HeroBackdrop() {
  const ref = useRef<HTMLDivElement>(null);
  const [interactive, setInteractive] = useState(false);

  useEffect(() => {
    const hero = ref.current?.closest('section');
    if (!hero) return;
    const media = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    const enable = () => {
      if (media.matches) setInteractive(true);
    };
    const update = () => {
      if (!media.matches) setInteractive(false);
    };
    hero.addEventListener('pointermove', enable, { passive: true });
    media.addEventListener('change', update);
    return () => {
      hero.removeEventListener('pointermove', enable);
      media.removeEventListener('change', update);
    };
  }, []);

  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute inset-0 -z-10">
      <picture className="absolute inset-0 has-[~canvas[data-ready]]:invisible">
        <source media="(min-width: 48rem)" srcSet="/images/hero-terrain-wide.webp" />
        <img src="/images/hero-terrain-mobile.webp" alt="" fetchPriority="high" className="size-full object-cover" />
      </picture>
      {interactive && <InteractiveScene className="size-full" />}
    </div>
  );
}
