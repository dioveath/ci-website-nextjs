import type { Metadata } from 'next';

import CardGrid from '../../components/layout/CardGrid';
import PageShell from '../../components/layout/PageShell';
import Section from '../../components/layout/Section';
import SectionHeading from '../../components/layout/SectionHeading';
import ServiceCard from '../../components/services/ServiceCard';
import { getServices } from '../../lib/sanity/fetchers';

export const metadata: Metadata = {
  title: 'Services',
  description:
    'Training courses, certification exam prep, computer repair, network and security consulting, web design and data recovery.'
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
          eyebrow="Services"
          title="What we can help you with"
          description="Beyond our courses, the same team repairs computers, builds websites and sets up networks for homes, schools and businesses in Morang."
        />
      </Section>

      <Section>
        <CardGrid>
          {services.map((service) => (
            <ServiceCard key={service.title} title={service.title} description={service.description} />
          ))}
        </CardGrid>
      </Section>
    </PageShell>
  );
}
