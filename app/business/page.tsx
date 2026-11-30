import type { Metadata } from 'next';

import Booking from '../../components/business/Booking';
import Hero from '../../components/business/Hero';
import Proof from '../../components/business/Proof';
import Services from '../../components/business/Services';
import Steps from '../../components/business/Steps';
import Faq from '../../components/content/Faq';
import PageShell from '../../components/layout/PageShell';
import { getBusinessPage } from '../../lib/sanity/fetchers';

export const metadata: Metadata = {
  title: 'Charicha for Business',
  description:
    'AI content automation and repurposing for Nepali businesses, plus chatbots, support agents and workflow automation, set up for you and taught to your team.'
};

export const revalidate = 60;

export default async function BusinessPage() {
  const page = await getBusinessPage();

  return (
    <PageShell>
      <Hero page={page} />
      <Services offer={page.offer} focus={page.focus} services={page.services} />
      <Proof reply={page.reply} reach={page.reach} />
      <Steps steps={page.steps} />
      <Faq faqs={page.faqs} link={{ label: page.hero.ctaLabel, href: page.hero.ctaLink }} />
      <Booking booking={page.booking} capacity={page.capacity} />
    </PageShell>
  );
}
