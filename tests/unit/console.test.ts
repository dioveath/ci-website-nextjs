import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { activeNavItem } from '../../components/console/nav';
import { dayKey, formatDate, formatDateTime, formatShortDay } from '../../lib/format/dates';
import { revenueByDay } from '../../lib/server/adminStats';
import { ActionFailure } from '../../lib/server/errors';
import { courseToResume } from '../../lib/server/learner';
import { parseAccountInput } from '../../lib/server/profiles';
import { homeFor, loginUrl, safeNextPath } from '../../lib/session/shared';
import type { MyCourseView } from '../../types/courses';

describe('where sign-in leads', () => {
  it('follows a path on this site', () => {
    assert.equal(safeNextPath('/dashboard/orders'), '/dashboard/orders');
    assert.equal(safeNextPath('/admin/orders?status=pending'), '/admin/orders?status=pending');
  });

  it('never follows a path that leaves the site', () => {
    for (const hostile of [
      'https://evil.example',
      '//evil.example',
      '/\\evil.example',
      '/\t/evil.example',
      'dashboard',
      'javascript:alert(1)',
      '',
      undefined,
      null,
      42,
      ['/dashboard'],
      `/${'a'.repeat(600)}`,
    ]) {
      assert.equal(safeNextPath(hostile), null, `rejected: ${String(hostile).slice(0, 40)}`);
    }
  });

  it('never sends someone back to the login page itself', () => {
    assert.equal(safeNextPath('/login'), null);
    assert.equal(safeNextPath('/login?next=/admin'), null);
    assert.equal(safeNextPath('/login/x'), null);
    assert.equal(safeNextPath('/logins'), '/logins');
  });

  it('builds the login URL and picks the landing page by role', () => {
    assert.equal(loginUrl('/admin/orders?status=paid'), '/login?next=%2Fadmin%2Forders%3Fstatus%3Dpaid');
    assert.equal(loginUrl('//evil.example'), '/login');
    assert.equal(loginUrl(), '/login');
    assert.equal(homeFor(true), '/admin');
    assert.equal(homeFor(false), '/dashboard');
  });
});

describe('console navigation', () => {
  it('marks the page a path belongs to', () => {
    assert.equal(activeNavItem('student', '/dashboard')?.label, 'Overview');
    assert.equal(activeNavItem('student', '/dashboard/courses')?.label, 'My courses');
    assert.equal(activeNavItem('admin', '/admin/orders')?.label, 'Orders');
    assert.equal(activeNavItem('admin', '/admin/users/abc')?.label, 'Users');
  });

  it('does not light up Overview for a page it does not know', () => {
    assert.equal(activeNavItem('admin', '/admin/unknown'), null);
    assert.equal(activeNavItem('student', '/dashboards'), null);
  });
});

describe('dates', () => {
  // 21 Nov 2026 19:30 UTC is already 22 Nov, 01:15 in Nepal (UTC+5:45).
  const late = Date.UTC(2026, 10, 21, 19, 30);

  it('prints in Nepal time whatever the machine is set to', () => {
    assert.equal(formatDate(late), '22 Nov 2026');
    assert.equal(formatDateTime(late), '22 Nov 2026, 01:15');
    assert.equal(dayKey(late), '2026-11-22');
    assert.equal(formatShortDay('2026-11-22'), '22 Nov');
    assert.equal(formatDate(null), '—');
    assert.equal(formatDateTime(undefined), '—');
  });
});

describe('revenue by day', () => {
  const now = Date.UTC(2026, 10, 21, 6, 0);
  const DAY = 24 * 60 * 60 * 1000;

  it('gives one entry per day, oldest first, including empty days', () => {
    const days = revenueByDay([], 30, now);
    assert.equal(days.length, 30);
    assert.equal(days[29].day, '2026-11-21');
    assert.equal(days[0].day, '2026-10-23');
    assert.ok(days.every((day) => day.amount === 0 && day.orders === 0));
  });

  it('adds up the orders of each day and ignores older ones', () => {
    const days = revenueByDay(
      [
        { amount: 150000, paidAt: now },
        { amount: 50000, paidAt: now - 60_000 },
        { amount: 20000, paidAt: now - DAY },
        { amount: 99999, paidAt: now - 45 * DAY },
      ],
      30,
      now
    );
    assert.deepEqual(days[29], { day: '2026-11-21', amount: 200000, orders: 2 });
    assert.deepEqual(days[28], { day: '2026-11-20', amount: 20000, orders: 1 });
    assert.equal(days.reduce((sum, day) => sum + day.amount, 0), 220000);
  });
});

describe('account form', () => {
  const valid = { firstName: ' Asha ', lastName: 'Rai', phoneNumber: '+977 9800000000', address: 'Belbari' };

  function rejects(input: unknown) {
    assert.throws(() => parseAccountInput(input), (error) => error instanceof ActionFailure && error.code === 'invalid');
  }

  it('trims and collapses whitespace', () => {
    assert.deepEqual(parseAccountInput({ ...valid, lastName: '  Rai   Limbu ' }), {
      firstName: 'Asha',
      lastName: 'Rai Limbu',
      phoneNumber: '+977 9800000000',
      address: 'Belbari',
    });
  });

  it('allows an empty last name, phone and address', () => {
    assert.deepEqual(parseAccountInput({ firstName: 'Asha', lastName: '', phoneNumber: '', address: '' }), {
      firstName: 'Asha',
      lastName: '',
      phoneNumber: '',
      address: '',
    });
  });

  it('rejects what the form should never send', () => {
    rejects({ ...valid, firstName: '   ' });
    rejects({ ...valid, firstName: 'a'.repeat(101) });
    rejects({ ...valid, phoneNumber: 'call me' });
    rejects({ ...valid, phoneNumber: '9'.repeat(21) });
    rejects({ ...valid, address: 'x'.repeat(201) });
    rejects({ ...valid, lastName: 42 });
    rejects({ firstName: 'Asha' });
    rejects(null);
  });
});

describe('course to resume', () => {
  const view = (id: string, percent: number, enrolledAt: number, lastCompletedAt?: number): MyCourseView =>
    ({
      course: { id },
      resumeLessonId: percent < 100 ? 'next' : null,
      progress: { completed: 0, total: 4, percent },
      enrollment: { enrolledAt, progress: lastCompletedAt ? { l1: { completedAt: lastCompletedAt } } : {} },
    }) as unknown as MyCourseView;

  it('picks the unfinished course touched most recently', () => {
    const picked = courseToResume([view('old', 25, 100, 900), view('new', 0, 500), view('done', 100, 950, 990)]);
    assert.equal(picked?.course?.id, 'old');
    assert.equal(courseToResume([view('a', 0, 100), view('b', 0, 200)])?.course?.id, 'b');
  });

  it('offers nothing when there is nothing left to do', () => {
    assert.equal(courseToResume([]), null);
    assert.equal(courseToResume([view('done', 100, 1, 2)]), null);
  });
});
