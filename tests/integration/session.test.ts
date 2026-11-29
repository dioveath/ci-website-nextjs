import { before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { setTimeout as sleep } from 'node:timers/promises';

import { adminDb, resetFirestore, signIn } from './helpers';
import { saveAccount } from '../../app/dashboard/actions';
import { enrollFree } from '../../app/courses/actions';
import { adminOverview, courseSales } from '../../lib/server/adminStats';
import { adminAuth } from '../../lib/server/firebaseAdmin';
import { getAccount } from '../../lib/server/profiles';
import { SESSION_MAX_AGE_MS, openSession, readSessionCookie } from '../../lib/server/sessionCookie';
import { sampleCourses } from '../../lib/courses/sampleCatalog';

for (const course of sampleCourses) course.enrollmentOpen = true;

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

let alice: string;
let admin: string;

before(async () => {
  alice = await signIn('alice');
  admin = await signIn('admin', { admin: true });
});

beforeEach(async () => {
  await resetFirestore();
});

async function start(idToken: string): Promise<string> {
  const opened = await openSession(idToken);
  assert.equal(opened.status, 'active');
  assert.ok(opened.status === 'active' && opened.cookie, 'a new session comes with a cookie to set');
  return opened.cookie;
}

describe('server session', () => {
  it('starts a session for someone who has just signed in', async () => {
    const cookie = await start(alice);
    const session = await readSessionCookie(cookie);
    assert.ok(session);
    assert.equal(session.uid, 'alice');
    assert.equal(session.email, 'alice@example.com');
    assert.equal(session.isAdmin, false);
    assert.ok(session.expiresAt > Date.now() + SESSION_MAX_AGE_MS - MINUTE);

    assert.equal((await readSessionCookie(await start(admin)))?.isAdmin, true);
  });

  it('refuses anything that is not a valid ID token', async () => {
    for (const bogus of ['', 'not-a-token', null, undefined, 42, `${alice}x`]) {
      assert.deepEqual(await openSession(bogus), { status: 'invalid' });
    }
    assert.equal(await readSessionCookie('not-a-cookie'), null);
    assert.equal(await readSessionCookie(''), null);
    assert.equal(await readSessionCookie(undefined), null);
    // An ID token is not a session cookie.
    assert.equal(await readSessionCookie(alice), null);
  });

  it('will not start a session from a sign-in that is no longer recent', async () => {
    const later = Date.now() + 10 * MINUTE;
    assert.deepEqual(await openSession(alice, undefined, later), { status: 'stale' });
    // Someone else's cookie does not count as already having a session.
    assert.deepEqual(await openSession(alice, await start(admin), later), { status: 'stale' });
  });

  it('keeps an existing session without minting a new cookie', async () => {
    const cookie = await start(alice);
    const again = await openSession(alice, cookie, Date.now() + 10 * MINUTE);
    assert.ok(again.status === 'active');
    assert.equal(again.cookie, null);
    assert.equal(again.session.uid, 'alice');
  });

  it('renews a session that is past half its life', async () => {
    const cookie = await start(alice);
    const renewed = await openSession(alice, cookie, Date.now() + 8 * DAY);
    assert.ok(renewed.status === 'active');
    assert.ok(renewed.cookie, 'a fresh cookie is issued');
  });

  it('re-mints the session when the admin claim changes', async () => {
    const cookie = await start(alice);
    const promoted = await signIn('alice', { admin: true });
    const updated = await openSession(promoted, cookie, Date.now() + 10 * MINUTE);
    assert.ok(updated.status === 'active' && updated.cookie);
    assert.equal(updated.session.isAdmin, true);
    assert.equal((await readSessionCookie(updated.cookie))?.isAdmin, true);
    alice = await signIn('alice');
  });

  it('stops honouring a revoked session where revocation is checked', async () => {
    // Her own user, so revoking her does not disturb the other tests' tokens.
    const cookie = await start(await signIn('carol'));
    assert.ok(await readSessionCookie(cookie, { checkRevoked: true }));
    // Firebase compares whole seconds: revoke in a later second than sign-in.
    await sleep(1100);
    await adminAuth().revokeRefreshTokens('carol');
    assert.equal(await readSessionCookie(cookie, { checkRevoked: true }), null);
    // (Against the emulator the Admin SDK checks revocation on every read, so
    // the cheaper unchecked read that student pages use cannot be told apart
    // here. In production it is a local signature check.)
  });
});

describe('account', () => {
  it('falls back to the sign-in name until there is a profile', async () => {
    const account = await getAccount({ uid: 'alice', name: 'User alice', email: 'alice@example.com' });
    assert.equal(account.displayName, 'User alice');
    assert.equal(account.email, 'alice@example.com');
    assert.equal(account.joinedAt, null);
    assert.equal(account.photoURL, '');
  });

  it('saves the name and contact details, and renames the sign-in', async () => {
    await adminDb().doc('ci_users/alice').set({
      id: 'alice', first_name: 'Alice', last_name: '', profile_URL: 'https://example.com/a.png', roles: {}, joined_at: 1000,
    });
    await adminDb().doc('ci_users/alice/private/contact').set({ email: 'alice@example.com', phone_number: '', address: '' });

    const saved = await saveAccount(alice, {
      firstName: 'Asha', lastName: 'Rai', phoneNumber: '+977 9800000000', address: 'Belbari, Morang',
    });
    assert.ok(saved.ok);

    const account = await getAccount({ uid: 'alice', name: 'ignored', email: null });
    assert.equal(account.displayName, 'Asha Rai');
    assert.equal(account.phoneNumber, '+977 9800000000');
    assert.equal(account.address, 'Belbari, Morang');
    assert.equal(account.email, 'alice@example.com', 'the stored email is kept');
    assert.equal(account.photoURL, 'https://example.com/a.png');
    assert.equal(account.joinedAt, 1000);

    const profile = (await adminDb().doc('ci_users/alice').get()).data()!;
    assert.deepEqual(profile.roles, {}, 'nothing else on the profile is touched');
    assert.equal((await adminAuth().getUser('alice')).displayName, 'Asha Rai');
    await adminAuth().updateUser('alice', { displayName: 'User alice' });
  });

  it('creates the profile when there is none, and validates on the server', async () => {
    const saved = await saveAccount(alice, { firstName: 'Asha', lastName: '', phoneNumber: '', address: '' });
    assert.ok(saved.ok);
    const profile = (await adminDb().doc('ci_users/alice').get()).data()!;
    assert.equal(profile.id, 'alice');
    assert.equal(profile.first_name, 'Asha');
    assert.deepEqual(profile.roles, {});
    await adminAuth().updateUser('alice', { displayName: 'User alice' });

    const bad = await saveAccount(alice, { firstName: '', lastName: '', phoneNumber: '', address: '' });
    assert.equal(bad.ok || bad.error, 'invalid');
    const anonymous = await saveAccount('', { firstName: 'X', lastName: '', phoneNumber: '', address: '' });
    assert.equal(anonymous.ok || anonymous.error, 'unauthenticated');
  });
});

describe('admin figures', () => {
  it('counts orders, enrollments and revenue', async () => {
    const now = new Date();
    const order = (id: string, status: string, amount: number, courseId = '2') =>
      adminDb().doc(`orders/${id}`).set({
        uid: 'alice', courseId, courseTitle: 'Advanced Basics', student: { name: 'Alice', email: 'alice@example.com' },
        amount: { amount, currency: 'NPR' }, status, payment: { provider: 'khalti' }, createdAt: now,
        ...(status === 'paid' && { paidAt: now }),
      });
    await Promise.all([
      order('order0000001', 'paid', 150000),
      order('order0000002', 'paid', 50000, '3'),
      order('order0000003', 'pending', 150000),
      order('order0000004', 'refunded', 150000),
      order('order0000005', 'failed', 150000),
      adminDb().doc('ci_users/alice').set({ id: 'alice' }),
      adminDb().doc('ci_users/bob').set({ id: 'bob' }),
      adminDb().doc('certificates/c1').set({ uid: 'alice', courseId: '1' }),
    ]);
    assert.ok((await enrollFree(alice, { courseId: '1' })).ok);

    const overview = await adminOverview();
    assert.equal(overview.revenue, 200000, 'refunded, pending and failed orders are not revenue');
    assert.equal(overview.paidOrders, 2);
    assert.equal(overview.pendingOrders, 1);
    assert.equal(overview.activeEnrollments, 1);
    assert.equal(overview.certificates, 1);
    assert.equal(overview.students, 2);
    assert.equal(overview.daily.length, 30);
    assert.equal(overview.recentRevenue, 200000);
    assert.deepEqual(
      { amount: overview.daily[29].amount, orders: overview.daily[29].orders },
      { amount: 200000, orders: 2 }
    );

    const sales = await courseSales();
    assert.equal(sales.length, sampleCourses.length);
    const row = (id: string) => sales.find((entry) => entry.course.id === id)!;
    assert.deepEqual([row('2').paidOrders, row('2').revenue], [1, 150000]);
    assert.deepEqual([row('3').paidOrders, row('3').revenue], [1, 50000]);
    assert.equal(row('1').enrollments, 1);
    assert.equal(row('4').enrollments + row('4').paidOrders + row('4').revenue, 0);
  });

  it('includes every paid order beyond 5,000 in totals, courses and recent revenue', async () => {
    const now = Date.UTC(2026, 10, 28, 12);
    const db = adminDb();
    // Recent orders sort after the old cap, so a truncated query also loses
    // the entire recent-revenue chart and the second course's sales.
    for (let offset = 0; offset < 5000; offset += 500) {
      const batch = db.batch();
      for (let index = offset; index < offset + 500; index++) {
        batch.set(db.doc(`orders/old-${String(index).padStart(5, '0')}`), {
          courseId: '2', status: 'paid', amount: { amount: 100, currency: 'NPR' },
          createdAt: new Date(now - 45 * DAY), paidAt: new Date(now - 40 * DAY),
        });
      }
      await batch.commit();
    }
    await Promise.all([
      db.doc('orders/recent').set({
        courseId: '3', status: 'paid', amount: { amount: 250000, currency: 'NPR' },
        createdAt: new Date(now - DAY), paidAt: new Date(now),
      }),
      // Historical paid orders without paidAt still use their creation date.
      db.doc('orders/recent-legacy').set({
        courseId: '3', status: 'paid', amount: { amount: 50000, currency: 'NPR' },
        createdAt: new Date(now - DAY),
      }),
    ]);

    const overview = await adminOverview(now);
    assert.equal(overview.paidOrders, 5002);
    assert.equal(overview.revenue, 800000);
    assert.equal(overview.recentRevenue, 300000);
    assert.deepEqual(overview.daily[29], { day: '2026-11-28', amount: 250000, orders: 1 });
    assert.deepEqual(overview.daily[28], { day: '2026-11-27', amount: 50000, orders: 1 });
    assert.ok(overview.daily.slice(0, 28).every((day) => day.amount === 0 && day.orders === 0));

    const sales = await courseSales();
    const first = sales.find((row) => row.course.id === '2')!;
    const second = sales.find((row) => row.course.id === '3')!;
    assert.deepEqual([first.paidOrders, first.revenue], [5000, 500000]);
    assert.deepEqual([second.paidOrders, second.revenue], [2, 300000]);
  });

  it('reads as zero on an empty site', async () => {
    const overview = await adminOverview();
    assert.equal(overview.revenue + overview.paidOrders + overview.pendingOrders + overview.activeEnrollments, 0);
  });
});
