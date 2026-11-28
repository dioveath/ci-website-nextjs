'use client';

import { useEffect, useRef, useState } from 'react';

export default function StatFigure({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [text, setText] = useState(value);

  useEffect(() => {
    const match = value.match(/^([\d,]+)(.*)$/);
    const node = ref.current;
    if (!match || !node) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const target = Number(match[1].replace(/,/g, ''));
    const suffix = match[2];
    let frame: number | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min((now - start) / 1200, 1);
          setText(Math.round(target * (1 - (1 - t) ** 3)).toLocaleString('en-US') + suffix);
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.4 }
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      if (frame !== undefined) cancelAnimationFrame(frame);
    };
  }, [value]);

  return <span ref={ref}>{text}</span>;
}
