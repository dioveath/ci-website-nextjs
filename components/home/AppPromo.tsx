import Image from 'next/image';
import Link from 'next/link';

import Section from '../layout/Section';
import { homePageFallback, siteSettingsFallback } from '../../lib/sanity/fallbacks';

type AppPromo = typeof homePageFallback.appPromo;

export default function AppPromo({
  appPromo = homePageFallback.appPromo
}: {
  appPromo?: AppPromo;
}) {
  const storeLink = appPromo.badgeLink || siteSettingsFallback.playStoreLink;

  return (
    <Section as="div">
      {/*
        A contained brand panel rather than a full-width band: the page closes
        on a full-width brand band, and two of them in a row would read as one.
      */}
      <div className="reveal brand-band relative isolate overflow-hidden rounded-3xl px-6 pt-12 md:px-12 lg:px-16 lg:pt-0">
        <div aria-hidden className="brand-backdrop absolute inset-0 -z-10" />

        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="flex flex-col items-start gap-5 lg:py-16">
            <h2 className="text-3xl font-semibold tracking-tight text-on-brand md:text-4xl">
              {appPromo.title}
            </h2>
            <p className="max-w-md text-base text-on-brand-muted md:text-lg">
              {appPromo.subtitle}
            </p>

            {/*
              There used to be an email field here whose submit handler only
              logged to the console, so every address typed into it was
              discarded. Until there is somewhere to store them, this links
              straight to the listing instead of pretending to collect them.

              The badge is Google's own artwork, used as supplied: their
              guidelines do not allow redrawing or recolouring it.
            */}
            <Link
              href={storeLink}
              target="_blank"
              rel="noopener noreferrer"
              className="-ml-3 rounded-xl outline-none transition-opacity hover:opacity-85 focus-visible:ring-3 focus-visible:ring-on-brand/60"
            >
              <Image
                src="/google-play-badge.png"
                alt="Get it on Google Play"
                width={646}
                height={250}
                sizes="208px"
                className="h-auto w-52"
              />
            </Link>
          </div>

          {/* The phone rises out of the panel's bottom edge, which crops it. */}
          <div className="relative mx-auto h-80 w-full max-w-xs overflow-hidden lg:h-96 lg:self-end">
            <Image
              src="/app.png"
              alt="The Charicha Institute app running on a phone"
              width={430}
              height={860}
              sizes="320px"
              className="h-auto w-full"
            />
          </div>
        </div>
      </div>
    </Section>
  );
}
