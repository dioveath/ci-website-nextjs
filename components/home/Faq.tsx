import Link from 'next/link';
import { ArrowRight, Plus } from 'lucide-react';

import Section from '../layout/Section';
import SectionHeading from '../layout/SectionHeading';
import { Button } from '../ui/button';
import { homePageFallback } from '../../lib/sanity/fallbacks';

type FaqItem = (typeof homePageFallback.faqs)[number];

/**
 * Questions and answers, as native disclosure widgets.
 *
 * <details> gives the open/close behaviour, the keyboard handling and the
 * expanded state to assistive technology for free, works before any script
 * has loaded, and lets the browser's find-in-page open a closed answer. An
 * accordion library would add a dependency to reimplement all of that.
 */
export default function Faq({ faqs = homePageFallback.faqs }: { faqs?: FaqItem[] }) {
  if (!faqs.length) return null;

  return (
    <Section tone="muted">
      <div className="grid gap-10 lg:grid-cols-3 lg:gap-16">
        <div className="reveal flex flex-col items-start gap-6">
          <SectionHeading
            eyebrow="Questions"
            title="Good to know before you start"
            description="The things people ask us most. If yours is not here, we are happy to answer it."
          />
          <Button asChild variant="outline" size="lg">
            <Link href="/contact">
              Ask us anything
              <ArrowRight />
            </Link>
          </Button>
        </div>

        <div className="flex flex-col gap-3 lg:col-span-2">
          {faqs.map((faq) => (
            <details
              key={faq.question}
              className="reveal group rounded-xl bg-card text-card-foreground ring-1 ring-foreground/10 open:shadow-card"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-xl p-5 text-base font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
                {faq.question}
                <Plus
                  aria-hidden
                  className="size-5 shrink-0 text-primary transition-transform duration-200 group-open:rotate-45"
                />
              </summary>
              <p className="px-5 pb-5 text-base text-muted-foreground">{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </Section>
  );
}
