# Charicha Institute

The institute website, self-paced digital courses, student and admin dashboards,
and an editorial blog. Built with Next.js, Firebase and optional Sanity CMS.

## Get started

Use Node.js 24.12 or newer (the Node 24 line is recorded in `.nvmrc`).

```bash
nvm use                 # if you use nvm
npm ci
cp .env.example .env.local
npm run dev
```

Open the local URL printed by Next.js (normally http://localhost:3000).
Public pages and production builds work without Firebase credentials or Sanity.
Leave the Firebase API key blank for a signed-out preview; fill in the web and
server configuration in `.env.local` to enable real accounts. Without Sanity,
the site uses the bundled sample catalog and the blog shows its empty state.

For local sign-in, enrollment and admin workflows without production credentials,
install Java 21 and the same Firebase CLI version used by CI:

```bash
npm install --global firebase-tools@15.7.0
npm run dev:emulators
```

Use the fake Google sign-in screen, then follow [local admin setup](COURSES.md#running-it-locally).
The Emulator UI is at http://127.0.0.1:4000. Local emulator data persists in
`emulators/data/`, which is ignored by Git.

## Checks and production build

```bash
npm run verify           # generate route types, typecheck, lint, contrast
npm test                 # unit tests
npm run test:integration  # requires Java 21 and Firebase CLI
npm run test:rules        # requires Java 21 and Firebase CLI
npm run build
npm start                # serve the production build
```

CI runs all of these checks except `npm start`. The emulator suites use an
isolated demo project, need no credentials, and must run sequentially because
they share test ports. Their ports differ from the development emulators.
`next-env.d.ts` and `.next/` are generated locally and are not committed.

## Architecture and upgrading

- [Courses](COURSES.md) — access, payments, dashboards, tests and deployment.
- [Upgrade notes](COURSES.md#upgrading-the-existing-site) — removed features,
  existing users and required migration review.
- [Sanity CMS](SANITY.md) — schemas, course content and editorial posts.
- [Design system](docs/DESIGN-SYSTEM.md) — tokens, components and enforced checks.
