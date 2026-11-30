export const SITE_URL = 'https://charichainstitute.com.np';

export const SITE_NAME = 'Charicha Institute';

export const SITE_DESCRIPTION =
  'Practical AI and computer courses online: ChatGPT, Claude, content creation, AI coding tools and agents, from beginner to advanced.';

export const STATIC_ROUTES = [
  { path: '/', priority: 1, changeFrequency: 'weekly' as const },
  { path: '/courses', priority: 0.9, changeFrequency: 'weekly' as const },
  { path: '/services', priority: 0.8, changeFrequency: 'monthly' as const },
  { path: '/business', priority: 0.9, changeFrequency: 'monthly' as const },
  { path: '/blog', priority: 0.7, changeFrequency: 'daily' as const },
  { path: '/contact', priority: 0.6, changeFrequency: 'monthly' as const }
];

export const PRIVATE_ROUTES = ['/admin', '/dashboard', '/login', '/profile/', '/api/'];

export function absoluteUrl(path: string) {
  return new URL(path, SITE_URL).toString();
}
