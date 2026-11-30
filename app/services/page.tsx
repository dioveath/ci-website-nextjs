import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

import CardGrid from '../../components/layout/CardGrid';
import PageShell from '../../components/layout/PageShell';
import Section from '../../components/layout/Section';
import SectionHeading from '../../components/layout/SectionHeading';
import ServiceCard from '../../components/services/ServiceCard';
import { Button } from '../../components/ui/button';
import { getServices } from '../../lib/sanity/fetchers';

export const metadata: Metadata = {
  title: 'Services',
  description:
    'AI and computer courses, exam preparation, computer repair, network and security setup, web design and data recovery.'
};

export const revalidate = 60;

export default async function ServicesPage() {
  const services = await getServices();

  return (
    <PageShell>
      <Section tone="brand" space="sm" as="div">
        <SectionHeading
          level={1}
          tone="brand"
          title="Services"
          description="As well as teaching, our team repairs computers, builds websites and sets up networks for homes, schools and businesses."
        />
      </Section>

      <Section>
        <CardGrid>
          {services.map((service) => (
            <ServiceCard key={service.title} title={service.title} description={service.description} />
          ))}
        </CardGrid>

        <div className="reveal brand-band relative isolate mt-16 flex flex-col items-start gap-6 overflow-hidden rounded-4xl p-8 shadow-deep md:flex-row md:items-center md:justify-between md:p-12">
          <div aria-hidden className="brand-backdrop absolute inset-0 -z-10" />
          <div className="flex max-w-2xl flex-col gap-2">
            <h2 className="text-2xl font-semibold tracking-tight text-on-brand md:text-3xl">AI for your business</h2>
            <p className="text-on-brand-muted">
              We set up AI that answers customers, repurposes content and runs repetitive work, then teach your team to run it.
            </p>
          </div>
          <Button asChild size="xl" variant="highlight">
            <Link href="/business">
              Charicha for Business
              <ArrowRight />
            </Link>
          </Button>
        </div>
      </Section>
    </PageShell>
  );
}
