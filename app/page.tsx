import PageShell from '../components/layout/PageShell';
import Hero from '../components/home/Hero';
import ServicesTeaser from '../components/home/ServicesTeaser';
import FeaturedCourses from '../components/home/FeaturedCourses';
import HowItWorks from '../components/home/HowItWorks';
import Stories from '../components/home/Stories';
import AppPromo from '../components/home/AppPromo';
import Faq from '../components/home/Faq';
import FinalCta from '../components/home/FinalCta';

import { getHomePage, getServices } from '../lib/sanity/fetchers';

export const revalidate = 60;

export default async function HomePage() {
  const [home, services] = await Promise.all([getHomePage(), getServices()]);

  return (
    <PageShell>
      <Hero hero={home.hero} stats={home.stats} course={home.featuredCourses[0]} />
      <FeaturedCourses courses={home.featuredCourses} />
      <HowItWorks />
      <Stories featureVideoUrl={home.featureVideoUrl} stories={home.stories} />
      <ServicesTeaser services={services} />
      <Faq faqs={home.faqs} />
      <AppPromo appPromo={home.appPromo} />
      <FinalCta />
    </PageShell>
  );
}
