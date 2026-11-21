import { cache } from 'react';

import { getBlogPosts, getBlogPostBySlug } from '../sanity/fetchers';

/** A Sanity `post` as projected by postsQuery / postBySlugQuery. */
interface SanityPost {
  slug: string;
  title: string;
  excerpt?: string | null;
  coverImg?: string | null;
  category?: string | null;
  authorName?: string | null;
  authorImg?: string | null;
  publishedAt?: string | null;
  body?: unknown;
}

/** What a blog card needs. Every post comes from Sanity. */
export interface BlogSummary {
  key: string;
  href: string;
  title: string;
  excerpt: string;
  coverImg: string;
  category: string;
  authorName: string;
  authorImg: string;
  /** ISO string, or null when the post has no usable date. */
  publishedAt: string | null;
  sortTime: number;
}

const FALLBACK_COVER = '/charichatower.jpg';
const FALLBACK_AVATAR = '/profile.jpg';

function trim(text: string, max = 180) {
  const clean = text.trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max).trimEnd()}...`;
}

function toMillis(value: string | null | undefined): number {
  if (!value) return 0;
  const ms = new Date(value).getTime();
  return Number.isNaN(ms) ? 0 : ms;
}

function fromPost(post: SanityPost): BlogSummary {
  const sortTime = toMillis(post.publishedAt);

  return {
    key: post.slug,
    href: `/blog/${post.slug}`,
    title: post.title,
    excerpt: trim(post.excerpt ?? ''),
    coverImg: post.coverImg || FALLBACK_COVER,
    category: post.category || 'Tech',
    authorName: post.authorName || 'Charicha Institute',
    authorImg: post.authorImg || FALLBACK_AVATAR,
    publishedAt: sortTime > 0 ? new Date(sortTime).toISOString() : null,
    sortTime
  };
}

/** Every post, newest first. */
export async function getBlogSummaries(): Promise<BlogSummary[]> {
  const posts = (await getBlogPosts()) as SanityPost[];
  return posts.map(fromPost).sort((a, b) => b.sortTime - a.sortTime);
}

/* ------------------------------------------------------------------ detail */

export interface BlogDetail extends BlogSummary {
  /** Portable Text blocks. */
  body: unknown;
}

/**
 * One post by its Sanity slug. Cached per request, so generateMetadata and
 * the page share one fetch instead of reading twice.
 */
export const getBlogDetail = cache(async (slug: string): Promise<BlogDetail | null> => {
  const post = (await getBlogPostBySlug(slug)) as SanityPost | null;
  return post ? { ...fromPost(post), body: post.body } : null;
});
