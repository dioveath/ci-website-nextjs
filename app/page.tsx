import PageShell from '../components/layout/PageShell';
import Hero from '../components/home/Hero';
import AiTools from '../components/home/AiTools';
import Pathway from '../components/home/Pathway';
import Spotlight from '../components/home/Spotlight';
import Story from '../components/home/Story';
import Faq from '../components/home/Faq';
import FinalCta from '../components/home/FinalCta';
import { getCourses, getHomePage } from '../lib/sanity/fetchers';

export const revalidate = 60;

export default async function HomePage() {
  const [home, courses] = await Promise.all([getHomePage(), getCourses()]);
  const [featured] = home.featuredCourses;

  return (
    <PageShell>
      <Hero hero={home.hero} stats={home.stats} course={featured} />
      <AiTools />
      <Pathway courses={courses} />
      <Spotlight course={featured} />
      <Story featureVideoUrl={home.featureVideoUrl} stories={home.stories} />
      <Faq faqs={home.faqs} />
      <FinalCta appPromo={home.appPromo} />
    </PageShell>
  );
}
