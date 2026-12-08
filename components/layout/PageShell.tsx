import type { ReactNode } from 'react';

import { getSiteChrome } from '../../lib/sanity/fetchers';
import PageFrame from './PageFrame';

export default async function PageShell({ children }: { children: ReactNode }) {
  const { navigation, settings } = await getSiteChrome();
  return <PageFrame navigation={navigation} settings={settings}>{children}</PageFrame>;
}
