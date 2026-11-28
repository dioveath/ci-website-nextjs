import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

import Section from '../layout/Section';
import { Button } from '../ui/button';

export default function FinalCta() {
  return (
    <Section tone="brand" as="div" className="relative isolate overflow-hidden">
      <div aria-hidden className="brand-backdrop absolute inset-0 -z-10" />

      <div className="reveal flex flex-col items-center gap-6 text-center">
        <h2 className="max-w-2xl text-3xl font-semibold tracking-tight text-on-brand md:text-5xl">
          Ready to start learning?
        </h2>
        <p className="max-w-xl text-base text-on-brand-muted md:text-lg">
          Pick a course and begin today, or send us a message and we will help
          you find the one that fits where you are now.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button asChild size="xl" variant="highlight">
            <Link href="/courses">
              Find a course
              <ArrowRight />
            </Link>
          </Button>
          <Button asChild size="xl" variant="on-brand">
            <Link href="/contact">Talk to us</Link>
          </Button>
        </div>
      </div>
    </Section>
  );
}
