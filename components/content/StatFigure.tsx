'use client';

import { useEffect, useRef, useState } from 'react';

export default function StatFigure({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);

  useEffect(() => {
    const [, digits, suffix] = value.match(/^([\d,]*\.?\d+)(.*)$/) ?? [];
    const node = ref.current;
    if (!digits || !node || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const target = Number(digits.replace(/,/g, ''));
    const decimals = digits.split('.')[1]?.length ?? 0;
    let frame: number | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const onFrame = (now: number) => {
          const progress = Math.min((now - start) / 1200, 1);
          const current = target * (1 - (1 - progress) ** 3);
          setShown(current.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix);
          if (progress < 1) frame = requestAnimationFrame(onFrame);
        };
        frame = requestAnimationFrame(onFrame);
      },
      { threshold: 0.4 }
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      if (frame !== undefined) cancelAnimationFrame(frame);
    };
  }, [value]);

  return <span ref={ref}>{shown}</span>;
}
