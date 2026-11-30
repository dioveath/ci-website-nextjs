import { mergeDefined, sanityClient } from './client';
import {
  coursesQuery,
  courseByIdQuery,
  coursesByIdsQuery,
  courseIdsQuery,
  servicesQuery,
  homePageQuery,
  contactPageQuery,
  businessPageQuery,
  postsQuery,
  postBySlugQuery,
} from './queries';

import { normalizeCourse, normalizeCourses, type RawCourse } from '../courses/catalog';
import type { CatalogCourse, CourseId } from '../../types/courses';
import { sampleCourses } from '../courses/sampleCatalog';
import { servicesFallback, homePageFallback, contactPageFallback, businessPageFallback } from './fallbacks';

function messageOf(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

async function fetchOrFallback<T>(
  query: string, params: Record<string, unknown>, fallback: T, label: string
): Promise<T> {
  if (!sanityClient) return fallback;
  try {
    const data = await sanityClient.fetch(query, params);
    if (Array.isArray(data)) return (data.length ? data : fallback) as T;
    return data ?? fallback;
  } catch (err) {
    console.warn(`[sanity] ${label} failed, using fallback:`, messageOf(err));
    return fallback;
  }
}

export function getServices() {
  return fetchOrFallback(servicesQuery, {}, servicesFallback, 'getServices');
}

export async function getCourses(): Promise<CatalogCourse[]> {
  if (!sanityClient) return normalizeCourses(sampleCourses).filter((course) => course.listed);
  try {
    return normalizeCourses(await sanityClient.fetch<RawCourse[]>(coursesQuery));
  } catch (err) {
    console.warn('[sanity] getCourses failed:', messageOf(err));
    return [];
  }
}

export async function getCourseById(id: string | number): Promise<CatalogCourse | null> {
  if (!sanityClient) {
    return normalizeCourse(sampleCourses.find((course) => course.id === String(id)));
  }
  return normalizeCourse(await sanityClient.fetch<RawCourse | null>(courseByIdQuery, { id: String(id) }));
}

export async function getCoursesByIds(ids: CourseId[]): Promise<CatalogCourse[]> {
  if (ids.length === 0) return [];
  if (!sanityClient) {
    return normalizeCourses(sampleCourses.filter((course) => course.id && ids.includes(course.id)));
  }
  return normalizeCourses(await sanityClient.fetch<RawCourse[]>(coursesByIdsQuery, { ids }));
}

export async function getCourseIds(): Promise<string[]> {
  if (!sanityClient) return normalizeCourses(sampleCourses).map((course) => course.id);
  try {
    const ids = await sanityClient.fetch<unknown[]>(courseIdsQuery);
    return (ids ?? []).map(String);
  } catch (err) {
    console.warn('[sanity] getCourseIds failed:', messageOf(err));
    return [];
  }
}

async function fetchSingleton<T extends object>(
  query: string, fallback: T, label: string
): Promise<T> {
  if (!sanityClient) return fallback;
  try {
    const data = await sanityClient.fetch(query);
    return mergeDefined(fallback, data as Record<string, unknown> | null);
  } catch (err) {
    console.warn(`[sanity] ${label} failed, using fallback:`, messageOf(err));
    return fallback;
  }
}

export async function getHomePage() {
  const home = await fetchSingleton(homePageQuery, homePageFallback, 'getHomePage');
  return { ...home, featuredCourses: normalizeCourses(home.featuredCourses as RawCourse[]) };
}

export function getContactPage() {
  return fetchSingleton(contactPageQuery, contactPageFallback, 'getContactPage');
}

export function getBusinessPage() {
  return fetchSingleton(businessPageQuery, businessPageFallback, 'getBusinessPage');
}

export async function getBlogPosts() {
  if (!sanityClient) return [];
  try {
    const posts = await sanityClient.fetch(postsQuery);
    return Array.isArray(posts) ? posts : [];
  } catch (err) {
    console.warn('[sanity] getBlogPosts failed, skipping CMS posts:', messageOf(err));
    return [];
  }
}

export async function getBlogPostBySlug(slug?: string | null) {
  if (!sanityClient || !slug) return null;
  try {
    return (await sanityClient.fetch(postBySlugQuery, { slug: String(slug) })) || null;
  } catch (err) {
    console.warn('[sanity] getBlogPostBySlug failed:', messageOf(err));
    return null;
  }
}
