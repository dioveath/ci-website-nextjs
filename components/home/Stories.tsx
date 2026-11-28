import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

import Section from '../layout/Section';
import { Button } from '../ui/button';
import SectionHeading from '../layout/SectionHeading';
import VideoEmbed from '../media/VideoEmbed';
import { homePageFallback } from '../../lib/sanity/fallbacks';
import { youTubeId } from '../../lib/media/youtube';

type Story = (typeof homePageFallback.stories)[number];

/**
 * Everything the page has to show on video, in one section.
 *
 * It used to be three: a feature video, then each story as its own
 * full-height band, so a visitor scrolled through three screens of video
 * before reaching anything else. The feature video now leads and the stories
 * sit beneath it as a pair.
 */
export default function Stories({
  featureVideoUrl,
  stories = homePageFallback.stories
}: {
  featureVideoUrl?: string | null;
  stories?: Story[];
}) {
  const hasFeature = Boolean(youTubeId(featureVideoUrl));
  if (!hasFeature && !stories.length) return null;

  return (
    <Section tone="muted">
      <SectionHeading
        align="center"
        eyebrow="Our story"
        title="The people behind the lessons"
        description="Charicha Institute has been teaching computer skills since 2015. Here is a look at who we are."
        className="reveal"
      />

      {hasFeature ? (
        <div className="reveal mx-auto mt-10 max-w-4xl">
          <VideoEmbed url={featureVideoUrl} title="A look inside Charicha Institute" />
        </div>
      ) : null}

      {stories.length ? (
        <ul className="mt-10 grid gap-8 md:grid-cols-2">
          {stories.map((story) => (
            <li key={story.title} className="reveal">
              <article className="flex h-full flex-col gap-5 rounded-2xl bg-card p-4 text-card-foreground shadow-card ring-1 ring-foreground/10 md:p-5">
                <VideoEmbed url={story.videoUrl} title={story.title} />
                <div className="flex flex-col gap-2 px-1 pb-2">
                  <h3 className="text-xl font-semibold text-card-foreground">
                    {story.title}
                  </h3>
                  <p className="text-base text-muted-foreground">{story.body}</p>
                </div>
              </article>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="reveal mt-12 flex justify-center">
        <Button asChild size="xl">
          <Link href="/courses">
            Find your course
            <ArrowRight />
          </Link>
        </Button>
      </div>
    </Section>
  );
}
