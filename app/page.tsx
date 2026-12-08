import type { Metadata } from 'next';

import JsonLd from '../components/content/JsonLd';
import PageShell from '../components/layout/PageShell';
import Hero from '../components/home/Hero';
import AiTools from '../components/home/AiTools';
import Pathway from '../components/home/Pathway';
import Spotlight from '../components/home/Spotlight';
import Story from '../components/home/Story';
import Faq from '../components/content/Faq';
import FinalCta from '../components/home/FinalCta';
import { getCourses, getHomePage } from '../lib/sanity/fetchers';
import { SITE_NAME, absoluteUrl } from '../lib/site';

export const revalidate = 60;

const homeUrl = absoluteUrl('/');

export const metadata: Metadata = {
  title: { absolute: `Online AI and Computer Courses · ${SITE_NAME}` },
  description: 'Explore self-paced courses from Charicha Institute in Nepal. Start with computer basics or learn to use AI tools for writing, content creation and coding.',
  alternates: { canonical: homeUrl }
};

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: SITE_NAME,
  url: homeUrl
};

export default async function HomePage() {
  const [home, courses] = await Promise.all([getHomePage(), getCourses()]);
  const [featured] = home.featuredCourses;

  return (
    <PageShell>
      <JsonLd data={websiteJsonLd} />
      <Hero hero={home.hero} stats={home.stats} />
      <AiTools />
      <Pathway courses={courses} />
      <Spotlight course={featured} />
      <Story featureVideoUrl={home.featureVideoUrl} stories={home.stories} />
      <Faq faqs={home.faqs} />
      <FinalCta appPromo={home.appPromo} />
    </PageShell>
  );
}
