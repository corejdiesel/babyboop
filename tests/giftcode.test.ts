import { test } from 'node:test';
import assert from 'node:assert/strict';

import { makeGiftCode, readGiftCode } from '../src/lib/giftcode';

test('codes round-trip with their kind', () => {
  for (const kind of ['first-year', 'first-year-book', 'grandparent-bundle', 'chip-in', 'sponsor'] as const) {
    const code = makeGiftCode(kind);
    assert.match(code, /^BOOP-[2-9A-Z]{4}-[2-9A-Z]{4}$/);
    assert.deepEqual(readGiftCode(code), { code, kind });
  }
});

test('forgiving input: lower case, spaces, missing prefix', () => {
  const code = makeGiftCode('first-year');
  const sloppy = code.toLowerCase().replace('boop-', '').replace('-', ' ');
  assert.equal(readGiftCode(sloppy)?.code, code);
});

test('a single typo is caught by the checksum', () => {
  const code = makeGiftCode('first-year-book', () => 0.5);
  const last = code.at(-1)!;
  const typo = code.slice(0, -1) + (last === 'A' ? 'B' : 'A');
  assert.equal(readGiftCode(typo), null);
});

test('garbage is rejected', () => {
  assert.equal(readGiftCode(''), null);
  assert.equal(readGiftCode('BOOP-1111-1111'), null);
  assert.equal(readGiftCode('hello'), null);
});
