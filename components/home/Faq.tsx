import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

import FaqList from '../content/FaqList';
import Section from '../layout/Section';
import SectionHeading from '../layout/SectionHeading';
import { Button } from '../ui/button';
import type { Faq as FaqItem } from '../../types/courses';

export default function Faq({ faqs }: { faqs: FaqItem[] }) {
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

        <div className="reveal lg:col-span-2">
          <FaqList faqs={faqs} />
        </div>
      </div>
    </Section>
  );
}
