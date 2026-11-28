import type { CatalogCourse, CourseCategory, CourseId } from '../../types/courses';

export interface CourseGroup {
  category: CourseCategory | null;
  courses: CatalogCourse[];
}

export function followUps(course: Pick<CatalogCourse, 'id'>, catalog: CatalogCourse[]): CatalogCourse[] {
  return catalog.filter((candidate) => candidate.prerequisiteIds.includes(course.id));
}

export function inPrerequisiteOrder(courses: CatalogCourse[]): CatalogCourse[] {
  const byId = new Map(courses.map((course) => [course.id, course]));
  const placed = new Set<CourseId>();
  const ordered: CatalogCourse[] = [];

  const place = (course: CatalogCourse, trail: Set<CourseId>) => {
    if (placed.has(course.id) || trail.has(course.id)) return;
    trail.add(course.id);
    for (const id of course.prerequisiteIds) {
      const prerequisite = byId.get(id);
      if (prerequisite) place(prerequisite, trail);
    }
    placed.add(course.id);
    ordered.push(course);
  };

  for (const course of courses) place(course, new Set());
  return ordered;
}

export function groupByCategory(courses: CatalogCourse[]): CourseGroup[] {
  const groups = new Map<string, CourseGroup>();
  const uncategorised: CatalogCourse[] = [];

  for (const course of courses) {
    if (!course.category) {
      uncategorised.push(course);
      continue;
    }
    const group = groups.get(course.category.id) ?? { category: course.category, courses: [] };
    group.courses.push(course);
    groups.set(course.category.id, group);
  }

  const sorted = [...groups.values()].sort(
    (a, b) => a.category!.order - b.category!.order || a.category!.title.localeCompare(b.category!.title)
  );
  if (uncategorised.length) sorted.push({ category: null, courses: uncategorised });

  return sorted.map((group) => ({ ...group, courses: inPrerequisiteOrder(group.courses) }));
}
