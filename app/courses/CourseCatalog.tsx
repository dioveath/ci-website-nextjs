'use client';

import { useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';

import CourseCard from '@/components/course/CourseCard';
import { useMyCourses } from '@/components/course/queries';
import CardGrid from '@/components/layout/CardGrid';
import { SearchField } from '@/components/ui/search-field';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { groupByCategory } from '@/lib/courses/paths';
import { cn } from '@/lib/utils';
import { COURSE_LEVELS, type CatalogCourse, type CourseCategory, type CourseLevel } from '@/types/courses';

const ALL = 'All';
type LevelFilter = typeof ALL | CourseLevel;

function matches(course: CatalogCourse, level: LevelFilter, categoryId: string | null, query: string) {
  if (level !== ALL && course.level !== level) return false;
  if (categoryId && course.category?.id !== categoryId) return false;
  if (!query) return true;
  return [course.title, course.tagline, course.description, course.category?.title]
    .join(' ')
    .toLowerCase()
    .includes(query);
}

function CategoryFilter({
  categories,
  selected,
  onSelect,
}: {
  categories: CourseCategory[];
  selected: string | null;
  onSelect: (id: string | null) => void;
}) {
  if (categories.length < 2) return null;
  const options: Array<{ id: string | null; title: string }> = [{ id: null, title: 'All goals' }, ...categories];

  return (
    <ul className="flex flex-wrap gap-2" aria-label="Filter by goal">
      {options.map((option) => {
        const active = option.id === selected;
        return (
          <li key={option.id ?? ALL}>
            <button
              type="button"
              aria-pressed={active}
              onClick={() => onSelect(option.id)}
              className={cn(
                'rounded-full px-4 py-1.5 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                active
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary text-secondary-foreground hover:bg-accent hover:text-accent-foreground'
              )}
            >
              {option.title}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export default function CourseCatalog({ courses }: { courses: CatalogCourse[] }) {
  const requested = useSearchParams().get('category');
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState<LevelFilter>(ALL);
  const [selected, setSelected] = useState<string | null>(requested);
  const owned = useMyCourses();

  const titles = useMemo(() => new Map(courses.map((course) => [course.id, course.title])), [courses]);
  const categories = useMemo(
    () => groupByCategory(courses).flatMap((group) => (group.category ? [group.category] : [])),
    [courses]
  );
  const categoryId = categories.some((category) => category.id === selected) ? selected : null;
  const groups = useMemo(
    () => groupByCategory(courses.filter((course) => matches(course, level, categoryId, query.trim().toLowerCase()))),
    [courses, level, categoryId, query]
  );

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Tabs value={level} onValueChange={(value) => setLevel(value as LevelFilter)}>
            <TabsList aria-label="Filter by level">
              {[ALL, ...COURSE_LEVELS].map((value) => (
                <TabsTrigger key={value} value={value}>
                  {value}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          <SearchField
            id="course-search"
            label="Search courses"
            placeholder="Search courses"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="w-full sm:w-64"
          />
        </div>

        <CategoryFilter categories={categories} selected={categoryId} onSelect={setSelected} />
      </div>

      {groups.length === 0 ? (
        <p role="status" className="py-12 text-center text-muted-foreground">
          No courses match that yet. Try a different search or filter.
        </p>
      ) : (
        groups.map(({ category, courses: grouped }) => (
          <section key={category?.id ?? ALL} className="flex flex-col gap-6" aria-labelledby={`group-${category?.id ?? 'more'}`}>
            <div className="flex flex-col gap-1">
              <h2 id={`group-${category?.id ?? 'more'}`} className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
                {category?.title ?? (groups.length > 1 ? 'More courses' : 'All courses')}
              </h2>
              {category?.description ? <p className="max-w-2xl text-muted-foreground">{category.description}</p> : null}
            </div>
            <CardGrid>
              {grouped.map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  owned={owned.get(course.id)}
                  buildsOn={course.prerequisiteIds.flatMap((id) => titles.get(id) ?? [])}
                />
              ))}
            </CardGrid>
          </section>
        ))
      )}
    </div>
  );
}
