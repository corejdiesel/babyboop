import { test } from 'node:test';
import assert from 'node:assert/strict';

import { isLockedMonth, monthsAgo, seededIndex } from '@/lib/access';
import { parseUkDate, issueKey, nextSendDate, ageInMonths } from '@/lib/dates';
import { photoLimit, GIFTS, pounds } from '@/lib/pricing';

const now = new Date(2026, 11, 3); // 3 Dec 2026

test('Lite shows the current month and the two before it in full', () => {
  assert.equal(isLockedMonth('lite', '2026-12', now), false);
  assert.equal(isLockedMonth('lite', '2026-11', now), false);
  assert.equal(isLockedMonth('lite', '2026-10', now), false);
  assert.equal(isLockedMonth('lite', '2026-09', now), true);
  assert.equal(isLockedMonth('lite', '2025-01', now), true);
});

test('Pro never locks', () => {
  assert.equal(isLockedMonth('pro', '2020-01', now), false);
});

test('monthsAgo counts across years', () => {
  assert.equal(monthsAgo('2026-01', now), 11);
  assert.equal(monthsAgo('2025-12', now), 12);
});

test('the open photo is stable for a child and month', () => {
  const a = seededIndex('ava:2026-06', 7);
  assert.equal(a, seededIndex('ava:2026-06', 7));
  assert.ok(a >= 0 && a < 7);
  assert.equal(seededIndex('x', 0), 0);
});

test('UK dates parse and reject impossible days', () => {
  assert.deepEqual(parseUkDate('14/06/2025'), new Date(2025, 5, 14));
  assert.equal(parseUkDate('31/02/2025'), null);
  assert.equal(issueKey(now), '2026-12');
});

test('send dates and ages', () => {
  assert.deepEqual(nextSendDate('first', now), new Date(2027, 0, 1, 9));
  assert.deepEqual(nextSendDate('fifteenth', now), new Date(2026, 11, 15, 9));
  assert.equal(ageInMonths(new Date(2026, 5, 3), now), 6);
  assert.equal(ageInMonths(new Date(2027, 1, 1), now), -1);
});

test('pricing config', () => {
  assert.equal(photoLimit('lite'), 5);
  assert.ok(photoLimit('pro') > 5);
  assert.deepEqual(GIFTS.map((g) => g.price), ['£39', '£69', '£119']);
  assert.equal(pounds(3900), '£39');
  assert.equal(pounds(1250), '£12.50');
});
