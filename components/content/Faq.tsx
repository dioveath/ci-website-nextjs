import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

import FaqList from './FaqList';
import Section from '../layout/Section';
import SectionHeading from '../layout/SectionHeading';
import { Button } from '../ui/button';
import type { Faq as FaqItem } from '../../types/courses';

export default function Faq({
  faqs,
  link = { label: 'Ask a question', href: '/contact' }
}: {
  faqs: FaqItem[];
  link?: { label: string; href: string };
}) {
  if (!faqs.length) return null;

  return (
    <Section tone="muted">
      <div className="grid gap-10 lg:grid-cols-3 lg:gap-16">
        <div className="reveal flex flex-col items-start gap-6">
          <SectionHeading title="Frequently asked questions" />
          <Button asChild variant="outline" size="lg">
            <Link href={link.href}>
              {link.label}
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
