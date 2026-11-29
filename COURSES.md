# Courses — Charicha Institute

Digital, self-paced courses sold online through **eSewa** and **Khalti**.
There are no in-person classes, batches, schedules or attendance.

- [How it fits together](#how-it-fits-together)
- [Going live: checklist](#going-live-checklist)
- [Running it locally](#running-it-locally)
- [Day-to-day operations](#day-to-day-operations)
- [Security model](#security-model)
- [Payments in detail](#payments-in-detail)
- [Video: placeholder now, Cloudflare Stream later](#video-placeholder-now-cloudflare-stream-later)
- [Code map](#code-map)
- [Tests](#tests)

---

## How it fits together

| What | Where | Who can read it | Who writes it |
|---|---|---|---|
| Catalog: courses, sections, lesson titles, prices | Sanity, **public** dataset | Anyone | Editors in the Studio ("Website" workspace) |
| Paid lesson content: article text, video notes | Sanity, **private** dataset `course-content` | The website's server only (`SANITY_READ_TOKEN`) | Editors ("Course content" workspace) |
| Videos | Placeholder file now; Cloudflare Stream later | Served after an access check | — |
| `orders/{orderId}` | Firestore | The buyer and admins | Server only |
| `enrollments/{courseId}_{uid}`: access plus per-lesson progress | Firestore | The student and admins | Server only |
| `certificates/{id}` | Firestore | Anyone (verifiable links) | Server only |
| `waitlist/{courseId}_{uid}`: name, email, when they joined | Firestore | Admins | Server only |
| Admin role | Firebase Auth custom claim `admin` | Read from the ID token | Server only (`pnpm run admin`, `/admin/users`) |

A student's journey:

1. **Browse.** `/courses` and `/courses/<id>` are static pages built from the catalog.
2. **Enroll.** A course takes enrollments only once its **Open for enrollment** switch is on. Signed out, the button reads "Sign in to enroll". Signed in, a closed course offers "Notify me when seats open", which adds the student to its waiting list; an open one offers "Enroll for free", or "Pay with Khalti" and "Pay with eSewa". The server refuses enrollment and checkout for a closed course.
3. **Pay.** The server creates an `orders` document at the price it reads from Sanity and sends the student to the provider.
4. **Confirm.** The provider sends the student back to `/api/payments/<provider>/return/<orderId>`. The server asks the provider directly whether the order was paid for the exact amount. If so, it marks the order `paid` and creates an `active` enrollment, both in one transaction.
5. **Learn.** `/courses/<id>/learn/<lessonId>` plays the video or shows the article, for enrolled students only. "Mark as complete" (or reaching the end of a video) records progress.
6. **Certificate.** Completing the last lesson issues a certificate at `/certificates/<id>`, linked from the dashboard and the student's public profile.

Students find their courses at `/dashboard/courses`, with their certificates, orders and account settings beside them.

---

## Going live: checklist

Do these in order. Steps 1–3 and 6 change production systems, so do them deliberately.

1. **Firebase Admin credentials.** In the hosting environment, set `FIREBASE_SERVICE_ACCOUNT`: Firebase Console → Project settings → Service accounts → "Generate new private key", pasted on one line. On Firebase App Hosting or Cloud Run it can be left unset.
   Serverless hosts such as Netlify run functions with `require()` of ES modules turned off, and `firebase-admin` 14's `jwks-rsa` 4 needs it for `jose` 6. `pnpm-workspace.yaml` therefore pins `firebase-admin>jwks-rsa` to 3.2 (CommonJS `jose` 4, the same API). Without that pin every signed-in page fails with `ERR_REQUIRE_ESM`; drop it only once `firebase-admin` stops depending on `jwks-rsa` 4.
2. **Deploy the Firestore rules.**
   ```bash
   firebase deploy --only firestore:rules --project <project-id>
   ```
   Run `pnpm run test:rules` first. These rules **replace** whatever is live.
3. **Make sure at least one admin exists.**
   ```bash
   pnpm run admin list-admins
   pnpm run admin set-admin you@example.com
   ```
   Admins must sign out and back in once to pick up the role.
4. **Sanity.**
   - Create the private dataset: `pnpm exec sanity dataset create course-content --visibility private`.
   - Create a **Viewer** API token and set it as `SANITY_READ_TOKEN`.
   - Deploy the Studio (`pnpm run deploy`). It now has two workspaces.
   - Review each course: sections, lesson IDs and price.
5. **Payments, still in sandbox.** Set `SITE_URL` to the public origin and add `KHALTI_SECRET_KEY` (sandbox key from test-admin.khalti.com). eSewa's sandbox works with its public test merchant. Buy a course end to end with each provider's test accounts.
6. **Go live.** Set `PAYMENTS_ENV=live`, `ESEWA_PRODUCT_CODE`, `ESEWA_SECRET_KEY` and the live `KHALTI_SECRET_KEY`. Redeploy and make one small real purchase per provider.

---

## Running it locally

First run `pnpm install`, install Java 21, and install the Firebase CLI version used
by CI: `npm install --global firebase-tools@15.7.0`.

```bash
pnpm run dev:emulators     # site on :3000, Emulator UI on :4000, no credentials needed
```

Sign in with the emulator's fake Google screen. To make that account an admin, use the same emulator ports, then sign out and in again:

```bash
pnpm run admin:emulators set-admin you@example.com
```

Without Sanity configured, the bundled sample catalog is used: course 1 is free and the others are paid. eSewa checkout works against eSewa's real sandbox. eSewa test logins are in eSewa's developer docs; Khalti needs `KHALTI_SECRET_KEY` in `.env.local`.

---

## Day-to-day operations

All of this is under `/admin`, which opens for administrators only. **Overview** shows revenue, paid and pending orders, active enrollments and the last 30 days of sales.

The dashboard totals include every paid order, including historical orders
without `paidAt` (which use `createdAt`). The query streams projected records
and retains only totals and daily/course buckets; it needs no new index or
data migration. It still reads every paid order when those statistics load.

- **Orders** (`/admin/orders`). Every checkout with its status, filterable by status. A `pending` order that the student says they paid for can be re-checked with the provider ("Re-check"). Pending orders are also re-checked automatically whenever the student opens the course page or their dashboard.
- **Enrollments** (`/admin/enrollments`). Who has which course and how they got it (purchased, free, or granted), filterable by course. "End access" asks whether to revoke it or, for a purchase, mark it refunded, which also marks the order refunded.
  - **Refunds move no money.** Return the money from the eSewa or Khalti merchant dashboard.
- **Grant access** (on the Enrollments page). Gives a course to a student by email, for example after a bank transfer or as a scholarship. The student must have signed in once.
- **Courses** (`/admin/courses`). The catalog, including unlisted courses, with each course's enrollments, paid orders and revenue.
- **Waiting list** (`/admin/waitlist`). Everyone waiting for a closed course, grouped by course with the most wanted first. "Email everyone" opens a message with the whole list in Bcc, for when seats open.

**Users** (`/admin/users`) lists every account and grants or removes the admin role. Admins cannot remove their own role. A new admin gets access the next time they sign in; removing the role signs that person out everywhere.

Course content, prices and visibility are edited in the **Sanity Studio**:

- **Course page** tab: the promise shown under the title, "What you will learn", "Who this course is for", the instructor and the course's questions and answers. Each is optional; the page leaves out whatever is empty.
- **Category** groups courses by goal on `/courses`. Create categories and instructors once (their own document types) and pick them on each course.
- **Recommended before this course** builds the learning path: the catalog orders courses by it and each course page links what comes before and after.
- **Open for enrollment** is off for every new course. Turn it on once the lessons are uploaded; until then the course takes a waiting list instead.
- **Price** is in rupees. Leave it empty for a free course. Khalti's minimum is Rs 10.
- **Listed** off: the course stops being sold and disappears from `/courses`. Existing students keep access.
- **Course ID and Lesson ID** are permanent keys for purchases and progress. Never change them once a course has sold.
- **Removing a lesson** simply drops it from everyone's progress count.

---

## Security model

- **The browser never writes anything that grants access or records money.** Enrollments, orders, certificates and roles are written only by the server (Firebase Admin SDK). `firestore.rules` denies those writes to every client, admins included.
- **Every server action is a public endpoint and checks for itself.** It verifies the caller's Firebase ID token (`lib/server/authz.ts`). Admin actions also reject revoked sessions.
- **Signed-in pages are decided on the server.** Signing in with Google in the browser is traded for an httpOnly session cookie (`POST /api/session`, `lib/server/sessionCookie.ts`), minted only for someone who signed in within the last five minutes. Every `/dashboard`, `/admin` and lesson page checks it before rendering (`lib/server/session.ts`) and redirects a visitor without a valid one to sign in; admin pages also check that the session has not been revoked. The cookie is only for rendering pages: actions still verify the ID token they are handed.
- **Roles live only in the `admin` custom claim.** The `roles` field on a profile is a display copy written by the server.
- **The server decides prices.** The amount comes from Sanity (bypassing the CDN) when the order is created. It is stored on the order, and payment confirmation checks the provider's amount against it.
- **Paid content stays private.** It is never in the public Sanity dataset. Lesson pages and their content open only to enrolled students and admins.
- **Contact details are private.** Email, phone and address are in `ci_users/{uid}/private/contact`, readable by the user and admins only. Public profiles hold names and photos.
- **No sample-catalog fallback once Sanity is configured.** Course lookups do not fall back to the bundled sample catalog, so a Sanity outage can never sell sample courses at sample prices.

---

## Payments in detail

`lib/server/orders.ts` and `lib/server/payments/`.

| | eSewa (ePay v2) | Khalti (KPG-2) |
|---|---|---|
| Start | Signed form POSTed by the browser. HMAC-SHA256 over `total_amount,transaction_uuid,product_code`. | Server calls `epayment/initiate/` (amount in paisa) and redirects to `payment_url`. |
| Order reference | Our order id = `transaction_uuid` | Our order id = `purchase_order_id`; `pidx` stored on the order |
| Confirm | `GET …/transaction/status/` with **our stored** amount | `POST epayment/lookup/` with the stored `pidx` |
| Paid when | `COMPLETE` and the amount matches | `Completed` and the amount matches |
| Sandbox | `rc-epay.esewa.com.np` / `rc.esewa.com.np`, merchant `EPAYTEST` | `dev.khalti.com` |

Rules that hold for both:

- **Redirect parameters are never trusted.** eSewa's `data` and Khalti's query string are ignored; the order is always checked server to server.
- **Settlement is idempotent.** A paid order is never re-checked. The order update and the enrollment are one transaction.
- **Unfinished orders close.** An order the student never paid closes as `failed` when they cancel, or after 30 minutes.
- **Outages don't decide anything.** If the provider can't be reached, the order stays `pending`; it is never marked paid or failed on a guess.
- **Late confirmations are caught.** A student who paid but closed the tab gets access the next time they open the course or My Courses.

Endpoints can be overridden with `ESEWA_FORM_URL`, `ESEWA_STATUS_URL` and `KHALTI_API_URL`.

The eSewa sandbox endpoints and signature were checked against the live sandbox: a correctly signed form is accepted, and a tampered signature is rejected with `ES104 Invalid payload signature`.

---

## Video: placeholder now, Cloudflare Stream later

Every video lesson plays `public/videos/placeholder-lesson.mp4`. The page shows a note that the real video is being produced.

To switch to Cloudflare Stream:

1. Upload videos to Stream with **"Require signed URLs"** on.
2. Put each video's uid in the lesson's **Cloudflare Stream video ID** field in the Studio. Until step 3 is done, those lessons keep playing the placeholder.
3. Implement `resolvePlayback` in `lib/server/content.ts` (the steps are documented there). It should issue a short-lived token for `{ provider: 'cloudflare' }` sources and return the HLS URL with its expiry. `react-player` plays HLS without other changes.

---

## Code map

```
types/courses.ts                    all course, order, enrollment and action types
lib/courses/                        pure helpers: ids, progress, formatting, catalog normalising
lib/server/                         server only ('server-only')
  firebaseAdmin.ts                  Admin SDK (emulators / service account / ADC)
  authz.ts                          ID-token verification, admin checks
  actions.ts, errors.ts             ActionResult wrapper and typed failures
  catalog.ts                        the catalog as the server trusts it
  content.ts                        private lesson bodies, video playback
  enrollments.ts                    access, progress, certificates
  orders.ts                         checkout, settlement, reconciliation
  payments/                         eSewa and Khalti gateways
  roles.ts, courseAdmin.ts          admin role and course administration
app/courses/actions.ts              student server actions
app/admin/actions.ts                admin: users and roles
app/admin/courseActions.ts          admin: orders, enrollments, grants
app/api/payments/[provider]/return/[orderId]/route.ts   provider redirect target
app/courses/                        catalog, course page, lesson page
components/lesson/                  the lesson player: header, outline, navigation, completion
lib/courses/paths.ts, sampleCatalog.ts   learning paths; the bundled sample catalog
app/certificates/[id]/              public certificate
components/course/                  course card, hero, curriculum, enroll card, queries
lib/server/sessionCookie.ts, session.ts   the server session: cookie, requireUser, requireAdminUser
lib/server/learner.ts, profiles.ts, adminStats.ts   what the dashboards read
app/api/session/route.ts             opening and closing the session
app/login/                          the one sign-in page (students land on /dashboard, admins on /admin)
app/dashboard/                      student: overview, courses, certificates, orders, settings
app/admin/                          admin: overview, orders, enrollments, courses, users
components/console/                 the shell and pieces both dashboards are built from
scripts/admin.ts                    admin CLI (roles)
firestore.rules                     production rules (tested)
studio/                             Sanity schemas, two workspaces
```

---

## Tests

```bash
pnpm test                  # unit: helpers, eSewa signature, status mapping
pnpm run test:rules        # Firestore rules on the emulator
pnpm run test:integration  # real server actions on the Auth/Firestore emulators,
                          # with eSewa/Khalti HTTP faked
pnpm run typecheck && pnpm run lint
```

`test:rules` and `test:integration` start their own emulators on separate ports (`emulators/firebase.test.json`), so they can run while `pnpm run dev:emulators` is up.
