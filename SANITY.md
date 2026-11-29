# Sanity CMS — Charicha Institute

This repo now has an **optional** Sanity CMS for the marketing content (courses,
services, home page, footer/site settings, contact page, navigation).

**Key design point:** the site keeps working with **zero** Sanity configuration.
Every CMS-backed page falls back to the original hardcoded data until you set the
Sanity env vars and seed a project. So you can merge this branch safely and turn
the CMS on later.

User accounts stay in **Firebase**. The blog is **Sanity-only**: the team
publishes editorial posts (`post` type) in the Studio. See "Blog" below.

---

## Architecture

| Piece | Where | Notes |
|---|---|---|
| **Sanity Studio** (editing UI) | [`studio/`](studio/) | Separate project on Sanity 6 / React 19, needs Node >=22.12. Not embedded in the Next site (both are React 19 now, so embedding is possible, but it is deliberately kept separate). Deploy free to `*.sanity.studio`. |
| **Schemas** | [`studio/schemaTypes/`](studio/schemaTypes/) | `course` (with `courseSection` / `courseLesson`), `courseCategory`, `instructor`, `service`, `post` (documents) + `homePage`, `siteSettings`, `contactPage`, `navigation` (singletons). `lessonContent` belongs to the private "Course content" workspace. |
| **Workspaces** | [`studio/sanity.config.js`](studio/sanity.config.js) | **Website** (public dataset) and **Course content** (private dataset `course-content`, paid lesson bodies). See "Course content" below. |
| **Seed data** | [`seed/seed.ndjson`](seed/seed.ndjson) | Sample content, ready to import. Its courses, categories and instructor are generated from [`lib/courses/sampleCatalog.ts`](lib/courses/sampleCatalog.ts) by `pnpm run seed:catalog`; edit the sample and re-run rather than editing the seed by hand. |
| **Read client** | [`lib/sanity/`](lib/sanity/) | `@sanity/client` + GROQ. Called from the Next app's server components (App Router). |

Wired pages / components:
- [`app/services/page.tsx`](app/services/page.tsx) — `getServices()` (ISR, `revalidate = 60`)
- [`app/courses/page.tsx`](app/courses/page.tsx) — `getCourses()` (ISR, `revalidate = 60`)
- [`app/courses/[id]/page.tsx`](app/courses/[id]/page.tsx) — `getCourseById()` (SSG via `generateStaticParams`, `revalidate = 60`)
- [`app/page.tsx`](app/page.tsx) — `getHomePage()` → hero / stories / app promo / feature video
- [`app/contact/page.tsx`](app/contact/page.tsx) — `getContactPage()` → title / description, plus the contact details from site settings
- [`components/footer/Footer.tsx`](components/footer/Footer.tsx) — global, driven by
  [`useSiteSettings()`](lib/sanity/hooks.ts). It is rendered on every
  page as a client component, so it renders the static fallback on the
  server / first client render (no hydration mismatch) and swaps in CMS data
  after mount.
- [`components/Navbar.tsx`](components/Navbar.tsx) — global header nav, driven by
  [`useNavigation()`](lib/sanity/hooks.ts) (`navigation.headerLinks`).
  Same render strategy as the footer: static fallback first, CMS data after mount.
- [`app/blog/page.tsx`](app/blog/page.tsx) — **hybrid** (see below).

---

## Blog

`/blog` shows the editorial `post` documents the team authors in the Studio:
inline author (`authorName` / `authorImage`) and a Portable Text body. (Students
used to be able to write articles in the dashboard; that feature was removed.)

How it fits together:
- [`getBlogPosts()`](lib/sanity/fetchers.ts) returns `[]` when Sanity is
  unconfigured, so with no CMS the blog shows its empty state — nothing breaks
  (consistent with the rest of the integration).
- [`lib/blog/posts.ts`](lib/blog/posts.ts) turns posts into the one
  shape the pages render: `getBlogSummaries()` for the list, newest first, and
  `getBlogDetail(slug)` for a single post.
- [`app/blog/page.tsx`](app/blog/page.tsx) and [`app/blog/[id]/page.tsx`](app/blog/[id]/page.tsx)
  render what those return, with [`BlogCard`](components/blog/BlogCard.tsx) and
  [`PortableBody`](components/blog/PortableBody.tsx) (`@portabletext/react`).

Posts are ordered by `publishedAt` — set it when publishing. The body uses
Portable Text (`block` + inline `image`); embedded images resolve through
[`urlFor()`](lib/sanity/client.ts).

All copy fallbacks live in [`lib/sanity/fallbacks.ts`](lib/sanity/fallbacks.ts).

---

## One-time setup

### 1. Create the Sanity project + Studio

```bash
cd studio
pnpm install
pnpm exec sanity login                # opens browser; sign in / create a Sanity account
pnpm exec sanity init --reconfigure   # creates a project + dataset, writes the project id
```

Note the **project ID** it prints. Put it in `studio/.env` (copy `.env.example`):

```bash
SANITY_STUDIO_PROJECT_ID=<your-project-id>
SANITY_STUDIO_DATASET=production
```

### 2. Seed the current content

```bash
# from studio/
pnpm run import-seed
# (equivalent to: pnpm exec sanity dataset import ../seed/seed.ndjson production)
```

This loads the 9 courses (sample sections, lessons, prices and course-page
copy), their 4 categories and instructor, 6 services, the
4 singleton documents, and one sample blog post. Cover images aren't in the seed:
re-upload them per course in the Studio (the site falls back to `/courses/course.svg`
until you do).

**Already have courses from before the switch to digital courses?** Convert
them (flat lesson list -> sections with stable lesson ids; `durationDays`
removed) instead of re-importing:

```bash
pnpm run migrate:digital-courses                 # dry run
pnpm run migrate:digital-courses --no-dry-run
```

### 3. Run the Studio

```bash
pnpm run dev          # http://localhost:3333
# when ready to give the team a hosted URL:
pnpm run deploy       # publishes to https://<name>.sanity.studio
```

### 4. Point the website at Sanity

Add to the Next app's `.env.local` (project root):

```bash
NEXT_PUBLIC_SANITY_PROJECT_ID=<your-project-id>
NEXT_PUBLIC_SANITY_DATASET=production
# optional: NEXT_PUBLIC_SANITY_API_VERSION=2024-01-01
```

Then in the project root: `nvm use && pnpm run dev` (Node >=24.12, pinned in `.nvmrc`). The wired pages now read
from Sanity. Edit a course in the Studio → it shows on `/courses` (ISR
revalidates every 60s).

If `NEXT_PUBLIC_SANITY_PROJECT_ID` is **unset**, the site uses the hardcoded
fallback data and nothing breaks.

---

## How the fallback works

[`lib/sanity/client.ts`](lib/sanity/client.ts) exports a null `sanityClient`
unless `NEXT_PUBLIC_SANITY_PROJECT_ID` is set. Each fetcher in
[`lib/sanity/fetchers.ts`](lib/sanity/fetchers.ts) returns the bundled static
array when Sanity is unconfigured, empty, or errors — so a misconfigured or
down CMS can never blank out the site.

**Courses are the exception.** They are sold, so the bundled sample catalog
(`coursesFallback` in [`lib/sanity/fallbacks.ts`](lib/sanity/fallbacks.ts)) is used
only when Sanity is **not configured**. Once it is, an empty or failing Sanity
shows no courses rather than sample courses with sample prices.

Course GROQ projections in [`lib/sanity/queries.ts`](lib/sanity/queries.ts)
return the shape in `lib/courses/catalog.ts` (`RawCourse`); every result goes
through `normalizeCourse`, so a half-filled course in the Studio cannot break a
page.

---

## Course content (private dataset)

Course outlines (titles, prices, free previews) are public, but what students
pay for is not. Lesson bodies (article text and video notes) live in a
**private** dataset that only the website's server reads, after checking the
student's access.

One-time setup:

```bash
# from studio/
pnpm exec sanity dataset create course-content --visibility private
pnpm run import-content-seed        # optional: sample bodies for course 1
```

Then create an API token with **Viewer** access (sanity.io/manage -> API ->
Tokens) and set it on the website as `SANITY_READ_TOKEN` (server only; see
`.env.example`). Without it, lessons still open and play their video, minus the
written content.

In the Studio, open the **Course content** workspace and create one "Lesson
content" document per lesson, with the course's **Course ID** and the lesson's
**Lesson ID** copied from the Website workspace.

## Courses, purchases and progress

Course **content** lives in Sanity; purchases, access and progress live in
Firestore (`orders`, `enrollments`, `certificates`). See
[COURSES.md](COURSES.md). Each course's **Course ID** and each lesson's
**Lesson ID** key those records: **don't change them** once a course has been
sold.
