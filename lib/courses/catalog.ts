import type {
  CatalogCourse,
  CourseCategory,
  CourseLevel,
  CourseSection,
  Faq,
  Instructor,
  LessonSummary,
  Money,
  VideoSource,
} from '../../types/courses';
import { COURSE_LEVELS } from '../../types/courses';
import { isCourseId, isLessonId } from './ids';

const DEFAULT_COVER_IMAGE = '/courses/course.svg';

type Maybe<T> = T | null | undefined;

export interface RawLesson {
  id?: Maybe<string>;
  title?: Maybe<string>;
  type?: Maybe<string>;
  durationSec?: Maybe<number>;
  video?: Maybe<{ provider?: Maybe<string>; videoUid?: Maybe<string> }>;
}

interface RawSection {
  key?: Maybe<string>;
  title?: Maybe<string>;
  lessons?: Maybe<RawLesson[]>;
}

export interface RawCourse {
  id?: Maybe<string>;
  slug?: Maybe<string>;
  title?: Maybe<string>;
  level?: Maybe<string>;
  coverImg?: Maybe<string>;
  tagline?: Maybe<string>;
  description?: Maybe<string>;
  outcomes?: Maybe<Maybe<string>[]>;
  audience?: Maybe<Maybe<string>[]>;
  category?: Maybe<{ id?: Maybe<string>; title?: Maybe<string>; description?: Maybe<string>; order?: Maybe<number> }>;
  instructor?: Maybe<{ name?: Maybe<string>; role?: Maybe<string>; photo?: Maybe<string>; bio?: Maybe<string> }>;
  faqs?: Maybe<Maybe<{ question?: Maybe<string>; answer?: Maybe<string> }>[]>;
  sections?: Maybe<RawSection[]>;
  price?: Maybe<{ amount?: Maybe<number>; currency?: Maybe<string> }>;
  prerequisiteIds?: Maybe<Maybe<string>[]>;
  listed?: Maybe<boolean>;
  enrollmentOpen?: Maybe<boolean>;
}

function text(raw: Maybe<string>): string | null {
  return raw?.trim() || null;
}

function texts(raw: Maybe<Maybe<string>[]>): string[] {
  return (raw ?? []).map(text).filter((item): item is string => item !== null);
}

function normalizeVideo(raw: RawLesson['video']): VideoSource {
  const uid = raw?.videoUid?.trim();
  return raw?.provider === 'cloudflare' && uid
    ? { provider: 'cloudflare', videoUid: uid }
    : { provider: 'placeholder' };
}

function normalizePrice(raw: RawCourse['price']): Money | null {
  const amount = raw?.amount;
  if (typeof amount !== 'number' || !Number.isInteger(amount) || amount <= 0) return null;
  return { amount, currency: 'NPR' };
}

function normalizeLevel(raw: Maybe<string>): CourseLevel {
  const value = raw?.trim();
  // Older Sanity records used "Advance" for the Advanced level.
  if (value === 'Advance') return 'Advanced';
  return COURSE_LEVELS.find((level) => level === value) ?? 'Beginner';
}

function normalizeCategory(raw: RawCourse['category']): CourseCategory | null {
  const id = text(raw?.id);
  const title = text(raw?.title);
  if (!id || !title) return null;
  return { id, title, description: text(raw?.description), order: raw?.order ?? 0 };
}

function normalizeInstructor(raw: RawCourse['instructor']): Instructor | null {
  const name = text(raw?.name);
  if (!name) return null;
  return { name, role: text(raw?.role), photo: text(raw?.photo), bio: text(raw?.bio) };
}

function normalizeFaqs(raw: RawCourse['faqs']): Faq[] {
  return (raw ?? []).flatMap((faq) => {
    const question = text(faq?.question);
    const answer = text(faq?.answer);
    return question && answer ? [{ question, answer }] : [];
  });
}

function normalizeSections(raw: RawCourse['sections']): CourseSection[] {
  const seen = new Set<string>();
  return (raw ?? []).map((section, sectionIndex) => {
    const lessons: LessonSummary[] = [];
    for (const lesson of section?.lessons ?? []) {
      if (!lesson || !isLessonId(lesson.id) || seen.has(lesson.id)) continue;
      seen.add(lesson.id);
      const type = lesson.type === 'article' ? 'article' : 'video';
      lessons.push({
        id: lesson.id,
        title: text(lesson.title) ?? 'Untitled lesson',
        type,
        durationSec:
          typeof lesson.durationSec === 'number' && lesson.durationSec > 0 ? Math.round(lesson.durationSec) : null,
        video: type === 'video' ? normalizeVideo(lesson.video) : null,
      });
    }
    return {
      key: section?.key || `section-${sectionIndex}`,
      title: text(section?.title) ?? `Section ${sectionIndex + 1}`,
      lessons,
    };
  });
}

export function normalizeCourse(raw: Maybe<RawCourse>): CatalogCourse | null {
  const title = text(raw?.title);
  if (!raw || !isCourseId(raw.id) || !title) return null;

  const sections = normalizeSections(raw.sections);
  const lessons = sections.flatMap((section) => section.lessons);

  return {
    id: raw.id,
    slug: raw.slug ?? null,
    title,
    level: normalizeLevel(raw.level),
    coverImg: raw.coverImg || DEFAULT_COVER_IMAGE,
    tagline: text(raw.tagline),
    description: raw.description ?? null,
    outcomes: texts(raw.outcomes),
    audience: texts(raw.audience),
    category: normalizeCategory(raw.category),
    instructor: normalizeInstructor(raw.instructor),
    faqs: normalizeFaqs(raw.faqs),
    sections,
    totalLessons: lessons.length,
    totalDurationSec: lessons.reduce((sum, lesson) => sum + (lesson.durationSec ?? 0), 0),
    price: normalizePrice(raw.price),
    prerequisiteIds: (raw.prerequisiteIds ?? []).filter(isCourseId),
    listed: raw.listed !== false,
    enrollmentOpen: raw.enrollmentOpen === true,
  };
}

export function normalizeCourses(raw: Maybe<Maybe<RawCourse>[]>): CatalogCourse[] {
  return (raw ?? []).map(normalizeCourse).filter((course): course is CatalogCourse => course !== null);
}
