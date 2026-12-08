import type { ReactNode } from 'react';

import Navbar from '../Navbar';
import Footer from '../footer/Footer';

import { navigationFallback, siteSettingsFallback } from '../../lib/sanity/fallbacks';

export default function PageFrame({
  children, navigation = navigationFallback, settings = siteSettingsFallback
}: {
  children: ReactNode;
  navigation?: typeof navigationFallback;
  settings?: typeof siteSettingsFallback;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <a
        href="#main"
        className="sr-only rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50"
      >
        Skip to content
      </a>
      <Navbar links={navigation.headerLinks} />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer settings={settings} />
    </div>
  );
}
