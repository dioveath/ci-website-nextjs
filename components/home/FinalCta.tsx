import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

import Section from '../layout/Section';
import { Button } from '../ui/button';
import { homePageFallback, siteSettingsFallback } from '../../lib/sanity/fallbacks';

export default function FinalCta({ appPromo }: { appPromo: typeof homePageFallback.appPromo }) {
  return (
    <Section as="div">
      <div className="reveal brand-band relative isolate grid items-end gap-10 overflow-hidden rounded-4xl px-6 pt-14 shadow-deep md:px-12 lg:grid-cols-5 lg:px-16 lg:pt-0">
        <div aria-hidden className="brand-backdrop absolute inset-0 -z-10" />
        <div aria-hidden className="absolute -right-24 -bottom-32 -z-10 size-128 rounded-full bg-highlight/20 blur-3xl" />

        <div className="flex flex-col items-start gap-6 lg:col-span-3 lg:py-20">
          <h2 className="text-4xl font-semibold tracking-tighter text-on-brand md:text-6xl">
            Your first lesson is free. It is waiting.
          </h2>
          <p className="max-w-xl text-lg text-on-brand-muted">
            Pick a course and begin today, or send us a message and we will help you find the one that fits.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="xl" variant="highlight">
              <Link href="/courses">
                Find your course
                <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="xl" variant="on-brand">
              <Link href="/contact">Talk to us</Link>
            </Button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-on-brand/15 pt-6">
            <div className="flex flex-col gap-1">
              <h3 className="font-semibold text-on-brand">{appPromo.title}</h3>
              <p className="max-w-sm text-sm text-on-brand-muted">{appPromo.subtitle}</p>
            </div>
            <Link
              href={appPromo.badgeLink || siteSettingsFallback.playStoreLink}
              target="_blank"
              rel="noopener noreferrer"
              className="-ml-3 rounded-xl outline-none transition-opacity hover:opacity-85 focus-visible:ring-3 focus-visible:ring-on-brand/60"
            >
              <Image src="/google-play-badge.png" alt={appPromo.ctaLabel} width={646} height={250} sizes="176px" className="h-auto w-44" />
            </Link>
          </div>
        </div>

        <div className="relative mx-auto h-80 w-full max-w-64 overflow-hidden lg:col-span-2 lg:h-120 lg:max-w-xs">
          <Image
            src="/app.png"
            alt="The Charicha Institute app running on a phone"
            width={430}
            height={860}
            sizes="320px"
            className="h-auto w-full drop-shadow-2xl motion-safe:transition-transform motion-safe:duration-700 motion-safe:hover:-translate-y-3"
          />
        </div>
      </div>
    </Section>
  );
}
