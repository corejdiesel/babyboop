import { test } from 'node:test';
import assert from 'node:assert/strict';

import { invite, monthlyIssue, resendSubject, whatsappNudge } from '@/lib/email/templates';
import { SAMPLES } from '@/lib/email/samples';

test('every sample renders a complete document with a subject and plain text', () => {
  for (const [name, e] of Object.entries(SAMPLES)) {
    assert.ok(e.subject.length > 5, name);
    assert.match(e.html, /^<!doctype html>/, name);
    assert.ok(e.html.includes('</html>'), name);
    assert.ok(e.text.length > 10, name);
  }
});

test('the issue never links a real photo, only the blurred previews given', () => {
  const e = monthlyIssue({ child: 'Ava', month: 'May', year: 2027, ageLine: '', from: 'Al', openUrl: 'https://x/read', entries: [{ text: 'hi', blurredPhotos: ['https://cdn/blur-1.jpg'] }] });
  assert.ok(e.html.includes('Photos are encrypted on Baby Boop'));
  assert.deepEqual([...e.html.matchAll(/url\('([^']+)'\)/g)].map((m) => m[1]), ['https://cdn/blur-1.jpg']);
});

test('user text is escaped', () => {
  const e = invite({ parent: '<b>Al</b>', child: 'Ava', reader: 'Sue', url: 'https://x', via: 'email' });
  assert.ok(!e.html.includes('<b>Al</b>'));
  assert.ok(e.html.includes('&lt;b&gt;Al&lt;/b&gt;'));
});

test('nudges', () => {
  assert.match(resendSubject('Ava', 'May', 'her first steps'), /first steps/);
  assert.match(whatsappNudge({ reader: 'Sue', child: 'Ava', month: 'May', url: 'https://x' }), /^https:\/\/wa\.me\/\?text=Hi%20Sue/);
});
