import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Inter, Space_Grotesk } from 'next/font/google';

import '../styles/globals.css';
import JsonLd from '../components/content/JsonLd';
import Providers from './providers';
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL, absoluteUrl } from '../lib/site';
import { siteSettingsFallback } from '../lib/sanity/fallbacks';

const inter = Inter({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  preload: false,
  variable: '--font-inter',
  display: 'swap'
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  display: 'swap'
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    template: `%s · ${SITE_NAME}`,
    default: `${SITE_NAME} — AI and computer courses online`
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  icons: { icon: '/favicon.ico' },
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    locale: 'en_GB',
    url: SITE_URL
  },
  twitter: { card: 'summary_large_image' },
  robots: { index: true, follow: true }
};

const organisationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'EducationalOrganization',
  name: SITE_NAME,
  description: SITE_DESCRIPTION,
  url: SITE_URL,
  logo: absoluteUrl('/ci_logo_full.png'),
  email: siteSettingsFallback.contact.email,
  telephone: siteSettingsFallback.contact.phone,
  foundingDate: '2020'
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable}`}
      suppressHydrationWarning
    >
      <body>
        <Providers>{children}</Providers>
        <JsonLd data={organisationJsonLd} />
      </body>
    </html>
  );
}
