import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  decryptMedia, encryptMedia, exportPublicKey, fingerprint, generateCircleKey, generateDeviceKeys,
  makeRecoveryCode, openEnvelope, sealForDevice, unwrapWithRecoveryCode, wrapWithRecoveryCode,
} from '@/lib/crypto';

const photo = new TextEncoder().encode('pretend this is a JPEG of Ava');

test('media round-trips and the ciphertext hides the content', async () => {
  const key = await generateCircleKey();
  const packed = await encryptMedia(key, photo, 'moment-1#0');
  assert.equal(packed[0], 1);
  assert.ok(!Buffer.from(packed).includes(Buffer.from('Ava')));
  assert.deepEqual(await decryptMedia(key, packed, 'moment-1#0'), photo);
});

test('a file moved to another moment fails to decrypt', async () => {
  const key = await generateCircleKey();
  const packed = await encryptMedia(key, photo, 'moment-1#0');
  await assert.rejects(decryptMedia(key, packed, 'moment-2#0'));
});

test('the wrong key fails', async () => {
  const packed = await encryptMedia(await generateCircleKey(), photo);
  await assert.rejects(decryptMedia(await generateCircleKey(), packed));
});

test('recovery code restores the circle key, sloppy typing allowed', async () => {
  const key = await generateCircleKey();
  const code = makeRecoveryCode();
  assert.match(code, /^([2-9A-Z]{4}-){5}[2-9A-Z]{4}$/);
  const wrap = await wrapWithRecoveryCode(key, code, 1000);
  const restored = await unwrapWithRecoveryCode(wrap, code.toLowerCase().replaceAll('-', ' '));
  const packed = await encryptMedia(key, photo);
  assert.deepEqual(await decryptMedia(restored, packed), photo);
  await assert.rejects(unwrapWithRecoveryCode(wrap, makeRecoveryCode()));
});

test('a circle key sealed to Grandma’s device opens only there', async () => {
  const key = await generateCircleKey();
  const grandma = await generateDeviceKeys();
  const stranger = await generateDeviceKeys();
  const env = await sealForDevice(key, grandma.publicKey);
  const packed = await encryptMedia(key, photo);
  const hers = await openEnvelope(env, grandma.privateKey);
  assert.deepEqual(await decryptMedia(hers, packed), photo);
  await assert.rejects(openEnvelope(env, stranger.privateKey));
});

test('fingerprints are short and stable', async () => {
  const d = await generateDeviceKeys();
  const pub = await exportPublicKey(d.publicKey);
  const f = await fingerprint(pub);
  assert.match(f, /^[0-9A-F]{2}( [0-9A-F]{2}){3}$/);
  assert.equal(f, await fingerprint(pub));
});
