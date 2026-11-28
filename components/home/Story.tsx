import Image from 'next/image';

import Section from '../layout/Section';
import SectionHeading from '../layout/SectionHeading';
import StatFigure from './StatFigure';
import VideoEmbed from '../media/VideoEmbed';
import { homePageFallback } from '../../lib/sanity/fallbacks';

export default function Story({
  featureVideoUrl,
  stories
}: {
  featureVideoUrl?: string | null;
  stories: typeof homePageFallback.stories;
}) {
  return (
    <Section className="relative isolate overflow-hidden">
      <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-16">
        <figure className="reveal relative lg:col-span-5">
          <div className="relative aspect-4/5 overflow-hidden rounded-4xl shadow-deep ring-1 ring-foreground/10">
            <Image
              src="/charichatower.jpg"
              alt="The Charicha Institute building in Belbari"
              fill
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover object-bottom"
            />
            <div aria-hidden className="absolute inset-0 bg-linear-to-t from-brand-to via-brand-to/30 to-transparent" />
            <figcaption className="absolute inset-x-6 bottom-6 flex flex-col gap-1 md:inset-x-8 md:bottom-8">
              <span className="font-heading text-6xl font-semibold tracking-tighter text-on-brand">2015</span>
              <span className="max-w-xs text-on-brand-muted">
                A garage, a group of friends and a pile of computer parts.
              </span>
            </figcaption>
          </div>
          <p className="absolute -right-3 top-10 flex flex-col rounded-2xl bg-card/90 px-5 py-4 shadow-deep ring-1 ring-foreground/10 backdrop-blur md:-right-8">
            <span className="font-heading text-3xl font-semibold tracking-tight text-primary">
              <StatFigure value="1,500+" />
            </span>
            <span className="text-sm text-muted-foreground">students trained</span>
          </p>
        </figure>

        <div className="reveal flex flex-col gap-8 lg:col-span-7">
          <SectionHeading
            eyebrow="Our story"
            title="Started in a garage. Still building."
            description="Charicha Institute has taught computer skills in Belbari since 2015. Now we are putting our courses online, free, so anyone can learn from wherever they are."
          />
          <VideoEmbed url={featureVideoUrl} title="A look inside Charicha Institute" className="shadow-deep" />
        </div>
      </div>

      {stories.length ? (
        <ul className="mt-20 grid gap-8 md:grid-cols-2">
          {stories.map((story) => (
            <li key={story.title} className="reveal">
              <article className="flex h-full flex-col gap-5 rounded-4xl bg-card p-4 text-card-foreground shadow-card ring-1 ring-foreground/10 transition-shadow duration-300 hover:shadow-deep md:p-5">
                <VideoEmbed url={story.videoUrl} title={story.title} />
                <div className="flex flex-col gap-2 px-2 pb-2">
                  <h3 className="text-xl font-semibold">{story.title}</h3>
                  <p className="text-muted-foreground">{story.body}</p>
                </div>
              </article>
            </li>
          ))}
        </ul>
      ) : null}
    </Section>
  );
}
