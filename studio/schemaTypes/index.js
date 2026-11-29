import course from './documents/course';
import courseCategory from './documents/courseCategory';
import instructor from './documents/instructor';
import service from './documents/service';
import post from './documents/post';

import siteSettings from './singletons/siteSettings';
import homePage from './singletons/homePage';
import contactPage from './singletons/contactPage';
import navigation from './singletons/navigation';

import hero from './objects/hero';
import story from './objects/story';
import appPromo from './objects/appPromo';
import contactInfo from './objects/contactInfo';
import navLink from './objects/navLink';
import courseSection from './objects/courseSection';
import courseLesson from './objects/courseLesson';
import faq from './objects/faq';

import lessonContent from './content/lessonContent';

export const schemaTypes = [
  course,
  courseCategory,
  instructor,
  service,
  post,
  siteSettings,
  homePage,
  contactPage,
  navigation,
  hero,
  story,
  appPromo,
  contactInfo,
  navLink,
  courseSection,
  courseLesson,
  faq,
];

export const contentSchemaTypes = [lessonContent];
