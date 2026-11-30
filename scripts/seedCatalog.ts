import { readFileSync, writeFileSync } from 'node:fs';

import { sampleCourses } from '../lib/courses/sampleCatalog';
import type { RawCourse } from '../lib/courses/catalog';
import { businessPageFallback, contactPageFallback, homePageFallback, navigationFallback, siteSettingsFallback } from '../lib/sanity/fallbacks';

const SEED = 'seed/seed.ndjson';
const CONTENT_SEED = 'seed/course-content.ndjson';
const GENERATED_TYPES = new Set(['course', 'courseCategory', 'instructor', 'siteSettings', 'homePage', 'contactPage', 'businessPage', 'navigation']);
const CONTENT_COURSE_ID = '1';

type Doc = Record<string, unknown> & { _id: string; _type: string };

const slug = (current: string) => ({ _type: 'slug', current });
const reference = (_ref: string, _key?: string) => ({ _type: 'reference', _ref, ...(_key && { _key }) });
const image = (path: string) => ({ _type: 'image', _sanityAsset: `image@file://./../public${path}` });
const keyed = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const typed = <T extends object>(_type: string, items: T[]) => items.map((item, index) => ({ _type, _key: `${_type}-${index + 1}`, ...item }));

function distinct<T extends { id?: string | null }>(items: Array<T | null | undefined>): T[] {
  const byId = new Map<string, T>();
  for (const item of items) if (item?.id) byId.set(item.id, item);
  return [...byId.values()];
}

const instructorId = (name: string) => `instructor-${keyed(name)}`;

function categoryDocs(): Doc[] {
  return distinct(sampleCourses.map((course) => course.category)).map((category) => ({
    _id: `courseCategory-${category.id}`,
    _type: 'courseCategory',
    title: category.title,
    slug: slug(category.id!),
    description: category.description,
    order: category.order,
  }));
}

function instructorDocs(): Doc[] {
  const names = new Map(sampleCourses.flatMap((course) => (course.instructor?.name ? [[course.instructor.name, course.instructor]] : [])));
  return [...names.values()].map((instructor) => ({
    _id: instructorId(instructor.name!),
    _type: 'instructor',
    name: instructor.name,
    role: instructor.role,
    bio: instructor.bio,
  }));
}

function courseDoc(course: RawCourse, index: number): Doc {
  return {
    _id: `course-${course.id}`,
    _type: 'course',
    courseId: course.id,
    title: course.title,
    slug: slug(course.slug!),
    level: course.level,
    order: index + 1,
    coverImage: image(course.coverImg!),
    category: course.category?.id ? reference(`courseCategory-${course.category.id}`) : undefined,
    tagline: course.tagline,
    description: course.description,
    outcomes: course.outcomes,
    audience: course.audience,
    instructor: course.instructor?.name ? reference(instructorId(course.instructor.name)) : undefined,
    faqs: (course.faqs ?? []).map((faq, faqIndex) => ({ _type: 'faq', _key: `q${faqIndex + 1}`, ...faq })),
    prerequisites: (course.prerequisiteIds ?? []).map((id) => reference(`course-${id}`, `p${id}`)),
    sections: (course.sections ?? []).map((section) => ({
      _type: 'courseSection',
      _key: section.key,
      title: section.title,
      lessons: (section.lessons ?? []).map((lesson) => ({
        _type: 'courseLesson',
        _key: lesson.id,
        title: lesson.title,
        lessonId: slug(lesson.id!),
        type: lesson.type,
        durationMinutes: Math.round((lesson.durationSec ?? 0) / 60),
      })),
    })),
    price: (course.price?.amount ?? 0) / 100,
    listed: course.listed,
    enrollmentOpen: course.enrollmentOpen,
  };
}

function siteDocs(): Doc[] {
  const { contact, partners, footerLinks, ...settings } = siteSettingsFallback;
  const { hero, featureVideoUrl, stories, stats, faqs, appPromo } = homePageFallback;
  const business = businessPageFallback;
  const { link, ...booking } = business.booking;
  return [
    { _id: 'siteSettings', _type: 'siteSettings', ...settings, contact: { _type: 'contactInfo', ...contact }, partners: typed('navLink', partners) },
    {
      _id: 'homePage',
      _type: 'homePage',
      hero: { _type: 'hero', ...hero, image: image(hero.image) },
      featureVideoUrl,
      stories: typed('story', stories),
      stats: typed('stat', stats),
      faqs: typed('faq', faqs),
      appPromo: { _type: 'appPromo', ...appPromo },
    },
    { _id: 'contactPage', _type: 'contactPage', title: contactPageFallback.title, description: contactPageFallback.description, image: image(contactPageFallback.image) },
    {
      _id: 'businessPage',
      _type: 'businessPage',
      hero: { _type: 'hero', ...business.hero, image: image(business.hero.image) },
      promise: business.promise,
      capacity: business.capacity,
      figures: typed('stat', business.figures),
      offer: { _type: 'statSection', ...business.offer, stats: typed('stat', business.offer.stats) },
      focus: typed('service', business.focus.map((service) => ({ ...service, image: image(service.image) }))),
      services: typed('service', business.services),
      reply: { _type: 'statSection', ...business.reply, stats: typed('stat', business.reply.stats) },
      reach: { _type: 'statSection', ...business.reach, stats: typed('stat', business.reach.stats) },
      steps: typed('step', business.steps),
      faqs: typed('faq', business.faqs),
      booking: { ...booking, ...(link && { link }) },
    },
    { _id: 'navigation', _type: 'navigation', headerLinks: typed('navLink', navigationFallback.headerLinks), footerLinks: typed('navLink', footerLinks) },
  ];
}

function contentDocs(): Doc[] {
  const course = sampleCourses.find((candidate) => candidate.id === CONTENT_COURSE_ID);
  return (course?.sections ?? [])
    .flatMap((section) => section.lessons ?? [])
    .map((lesson) => ({
      _id: `lesson-${CONTENT_COURSE_ID}-${lesson.id}`,
      _type: 'lessonContent',
      courseId: CONTENT_COURSE_ID,
      lessonId: lesson.id,
      body: [
        { _type: 'block', _key: 'b1', style: 'h2', markDefs: [], children: [{ _type: 'span', _key: 'b1s', text: lesson.title, marks: [] }] },
        {
          _type: 'block',
          _key: 'b2',
          style: 'normal',
          markDefs: [],
          children: [{ _type: 'span', _key: 'b2s', text: 'Sample lesson content. Replace it in the Course content workspace of the Studio.', marks: [] }],
        },
      ],
    }));
}

const ndjson = (docs: Doc[]) => `${docs.map((doc) => JSON.stringify(doc)).join('\n')}\n`;

const kept = readFileSync(SEED, 'utf8')
  .split('\n')
  .filter(Boolean)
  .map((line) => JSON.parse(line) as Doc)
  .filter((doc) => !GENERATED_TYPES.has(doc._type));

writeFileSync(SEED, ndjson([...categoryDocs(), ...instructorDocs(), ...sampleCourses.map(courseDoc), ...siteDocs(), ...kept]));
writeFileSync(CONTENT_SEED, ndjson(contentDocs()));
console.log(`Wrote ${SEED} and ${CONTENT_SEED} from lib/courses/sampleCatalog.ts and lib/sanity/fallbacks.ts`);
