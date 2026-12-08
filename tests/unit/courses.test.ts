import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { enrollmentId, isCourseId, isLessonId, parseEnrollmentId } from '../../lib/courses/ids';
import {
  adjacentLessons,
  findLesson,
  isCourseComplete,
  lessonToOpen,
  resumeLessonId,
  summarizeProgress,
} from '../../lib/courses/progress';
import { formatDuration, formatMoney, toRupeeString } from '../../lib/courses/format';
import { normalizeCourse, normalizeCourses } from '../../lib/courses/catalog';
import { followUps, groupByCategory, inPrerequisiteOrder } from '../../lib/courses/paths';
import { sampleCourses } from '../../lib/courses/sampleCatalog';

const course = normalizeCourse({
  id: 'web-dev',
  title: 'Web Development',
  level: 'Advanced',
  sections: [
    {
      key: 's1',
      title: 'Basics',
      lessons: [
        { id: 'intro', title: 'Intro', durationSec: 300 },
        { id: 'html', title: 'HTML', durationSec: 600 },
      ],
    },
    { key: 's2', title: 'Next', lessons: [{ id: 'css', title: 'CSS', type: 'article' }] },
  ],
  price: { amount: 150000, currency: 'NPR' },
})!;

describe('ids', () => {
  it('accepts lowercase slugs and the legacy numeric ids', () => {
    assert.ok(isCourseId('web-dev'));
    assert.ok(isCourseId('1'));
    assert.ok(!isCourseId('web_dev'), 'underscore would make enrollment ids ambiguous');
    assert.ok(!isCourseId('Web'));
    assert.ok(!isCourseId(''));
    assert.ok(!isLessonId('a/b'));
  });

  it('round-trips enrollment ids, splitting at the first underscore', () => {
    const id = enrollmentId('web-dev', 'abc_DEF123');
    assert.equal(id, 'web-dev_abc_DEF123');
    assert.deepEqual(parseEnrollmentId(id), { courseId: 'web-dev', uid: 'abc_DEF123' });
    assert.equal(parseEnrollmentId('nounderscore'), null);
    assert.throws(() => enrollmentId('bad_id', 'uid'));
  });
});

describe('normalizeCourse', () => {
  it('keeps legacy advanced courses in the Advanced group', () => {
    const catalog = normalizeCourses([
      { id: 'basics', title: 'Computer Basics', level: 'Beginner' },
      { id: 'office', title: 'Office Skills', level: 'Intermediate' },
      { id: 'web', title: 'Web Development', level: 'Advance' },
      { id: 'apps', title: 'App Development', level: ' Advanced ' },
      { id: 'ai', title: 'AI Engineering', level: 'Advanced' },
    ]);

    assert.deepEqual(
      catalog.filter((item) => item.level === 'Advanced').map((item) => item.id),
      ['web', 'apps', 'ai'],
    );
    assert.deepEqual(
      catalog.filter((item) => item.level === 'Beginner').map((item) => item.id),
      ['basics'],
    );
    assert.equal(catalog[1].level, 'Intermediate');
  });

  it('fills defaults and computes totals', () => {
    assert.equal(course.totalLessons, 3);
    assert.equal(course.totalDurationSec, 900);
    assert.equal(course.listed, true);
    assert.equal(course.enrollmentOpen, false, 'enrollment stays closed until a course is switched on');
    assert.equal(normalizeCourse({ id: 'open', title: 'Open', enrollmentOpen: true })!.enrollmentOpen, true);
    assert.equal(course.coverImg, '/courses/course.svg');
    assert.deepEqual(course.sections[0].lessons[0].video, { provider: 'placeholder' });
    assert.equal(course.sections[1].lessons[0].video, null, 'articles have no video');
  });

  it('drops invalid and duplicate lessons, and rejects courses without an id or title', () => {
    const messy = normalizeCourse({
      id: 'x',
      title: ' X ',
      sections: [{ lessons: [{ id: 'a' }, { id: 'a' }, { id: 'Bad Id' }, null as never] }],
      price: { amount: 0 },
    })!;
    assert.deepEqual(messy.sections[0].lessons.map((l) => l.id), ['a']);
    assert.equal(messy.title, 'X');
    assert.equal(messy.price, null, 'zero price means free');
    assert.equal(normalizeCourse({ title: 'no id' }), null);
    assert.equal(normalizeCourses([{ id: 'a', title: 'A' }, { id: 'b' }]).length, 1);
  });

  it('only trusts a cloudflare source that has a uid', () => {
    const c = normalizeCourse({
      id: 'v',
      title: 'V',
      sections: [{ lessons: [
        { id: 'a', video: { provider: 'cloudflare', videoUid: 'uid123' } },
        { id: 'b', video: { provider: 'cloudflare', videoUid: ' ' } },
      ] }],
    })!;
    assert.deepEqual(c.sections[0].lessons[0].video, { provider: 'cloudflare', videoUid: 'uid123' });
    assert.deepEqual(c.sections[0].lessons[1].video, { provider: 'placeholder' });
  });
});

describe('progress', () => {
  it('summarises only lessons still in the course', () => {
    const progress = { intro: { completedAt: 1 }, removed: { completedAt: 1 } };
    assert.deepEqual(summarizeProgress(course, progress), { completed: 1, total: 3, percent: 33 });
    assert.equal(isCourseComplete(course, progress), false);
    assert.equal(
      isCourseComplete(course, { intro: {}, html: {}, css: {} }),
      true
    );
  });

  it('resumes at the first incomplete lesson, then the last opened one', () => {
    assert.equal(resumeLessonId(course, {}), 'intro');
    assert.equal(resumeLessonId(course, { intro: {} }), 'html');
    assert.equal(resumeLessonId(course, { intro: {}, html: {}, css: {} }, 'html'), 'html');
    assert.equal(resumeLessonId(course, { intro: {}, html: {}, css: {} }, 'gone'), 'intro');
    assert.equal(resumeLessonId({ sections: [] }, {}), null);
  });

  it('finds lessons and their neighbours across sections', () => {
    assert.equal(findLesson(course, 'css')?.index, 2);
    assert.equal(findLesson(course, 'nope'), null);
    const { previous, next } = adjacentLessons(course, 'html');
    assert.equal(previous?.id, 'intro');
    assert.equal(next?.id, 'css');
    assert.deepEqual(adjacentLessons(course, 'nope'), { previous: null, next: null });
  });
});

describe('format', () => {
  it('formats money in rupees', () => {
    assert.equal(formatMoney(null), 'Free');
    assert.equal(formatMoney({ amount: 150000, currency: 'NPR' }), 'Rs 1,500');
    assert.equal(formatMoney({ amount: 15000050, currency: 'NPR' }), 'Rs 1,50,000.50');
  });

  it('produces the exact rupee string eSewa signs', () => {
    assert.equal(toRupeeString(150000), '1500');
    assert.equal(toRupeeString(150050), '1500.50');
    assert.throws(() => toRupeeString(1.5));
  });

  it('formats durations', () => {
    assert.equal(formatDuration(null), '');
    assert.equal(formatDuration(20), '1m');
    assert.equal(formatDuration(45 * 60), '45m');
    assert.equal(formatDuration(2 * 3600 + 5 * 60), '2h 05m');
    assert.equal(formatDuration(3600), '1h');
  });
});

describe('course page content', () => {
  it('keeps only usable sales copy', () => {
    const rich = normalizeCourse({
      id: 'rich',
      title: 'Rich',
      tagline: '  Build a site.  ',
      outcomes: [' Write HTML ', '', null, 'Style with CSS'],
      audience: ['Beginners', '   '],
      category: { id: 'programming', title: ' Programming ', description: '', order: 4 },
      instructor: { name: ' Asha Rai ', role: '', photo: null, bio: 'Teaches the web.' },
      faqs: [{ question: 'How long?', answer: 'For life.' }, { question: 'No answer', answer: ' ' }, null],
    })!;
    assert.equal(rich.tagline, 'Build a site.');
    assert.deepEqual(rich.outcomes, ['Write HTML', 'Style with CSS']);
    assert.deepEqual(rich.audience, ['Beginners']);
    assert.deepEqual(rich.category, { id: 'programming', title: 'Programming', description: null, order: 4 });
    assert.deepEqual(rich.instructor, { name: 'Asha Rai', role: null, photo: null, bio: 'Teaches the web.' });
    assert.deepEqual(rich.faqs, [{ question: 'How long?', answer: 'For life.' }]);
  });

  it('leaves a bare course with nothing to show rather than placeholders', () => {
    const bare = normalizeCourse({ id: 'bare', title: 'Bare', category: { title: 'No id' }, instructor: { role: 'Nameless' } })!;
    assert.equal(bare.tagline, null);
    assert.equal(bare.category, null);
    assert.equal(bare.instructor, null);
    assert.deepEqual([bare.outcomes, bare.audience, bare.faqs], [[], [], []]);
  });
});

describe('learning paths', () => {
  const category = (id: string, order: number) => ({ id, title: id, order });
  const catalog = normalizeCourses([
    { id: 'web', title: 'Web', category: category('programming', 2), prerequisiteIds: ['intro'] },
    { id: 'office', title: 'Office', category: category('office', 1), prerequisiteIds: ['basics'] },
    { id: 'intro', title: 'Intro', category: category('programming', 2) },
    { id: 'apps', title: 'Apps', category: category('programming', 2), prerequisiteIds: ['web', 'intro'] },
    { id: 'basics', title: 'Basics' },
  ]);
  const ids = (courses: Array<{ id: string }>) => courses.map((item) => item.id);

  it('puts every course after the courses it builds on', () => {
    assert.deepEqual(ids(inPrerequisiteOrder(catalog)), ['intro', 'web', 'basics', 'office', 'apps']);
  });

  it('survives courses that require each other', () => {
    const loop = normalizeCourses([
      { id: 'a', title: 'A', prerequisiteIds: ['b'] },
      { id: 'b', title: 'B', prerequisiteIds: ['a'] },
    ]);
    assert.deepEqual(ids(inPrerequisiteOrder(loop)).sort(), ['a', 'b']);
  });

  it('finds what a course leads to', () => {
    assert.deepEqual(ids(followUps(catalog[2], catalog)), ['web', 'apps']);
    assert.deepEqual(followUps(catalog[3], catalog), []);
  });

  it('groups by category in display order, uncategorised last, each in path order', () => {
    const groups = groupByCategory(catalog);
    assert.deepEqual(groups.map((group) => group.category?.id ?? null), ['office', 'programming', null]);
    assert.deepEqual(ids(groups[1].courses), ['intro', 'web', 'apps']);
    assert.deepEqual(ids(groups[2].courses), ['basics']);
  });
});

describe('sample catalog', () => {
  const sample = normalizeCourses(sampleCourses);

  it('is complete enough to demonstrate every part of the course page', () => {
    assert.equal(sample.length, sampleCourses.length);
    for (const item of sample) {
      assert.ok(item.tagline && item.description && item.category && item.instructor, item.title);
      assert.ok(item.outcomes.length >= 3 && item.audience.length >= 2 && item.faqs.length >= 3, item.title);
      assert.ok(item.totalLessons >= 5, item.title);
    }
  });

  it('only points at courses that exist', () => {
    const known = new Set(sample.map((item) => item.id));
    for (const item of sample) for (const id of item.prerequisiteIds) assert.ok(known.has(id), `${item.id} -> ${id}`);
  });
});

describe('entry points into a course', () => {
  it('opens the lesson to resume, else the first, else nothing', () => {
    assert.equal(lessonToOpen(course, 'css')?.id, 'css');
    assert.equal(lessonToOpen(course, null)?.id, 'intro');
    assert.equal(lessonToOpen(course, 'removed-lesson')?.id, 'intro');
    assert.equal(lessonToOpen(normalizeCourse({ id: 'empty', title: 'Empty' })!, null), null);
  });
});
