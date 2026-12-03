/**
 * End-to-end encryption for photos, audio and video (groundwork, not wired to
 * a backend yet). Text and transcripts are NOT end-to-end encrypted: they are
 * encrypted at rest on the server instead (Joe, 3 Dec 2026).
 *
 * Model
 *  - Each circle has one random AES-256-GCM "circle key". Every media file is
 *    encrypted with it on the parent's phone before upload. The server only
 *    ever stores ciphertext.
 *  - Each verified device (parent phone, Grandma's iPad) has an ECDH P-256 key
 *    pair whose private half never leaves the device. The circle key reaches a
 *    device as an "envelope": ephemeral ECDH + HKDF + AES-GCM wrap.
 *  - A recovery code (shown once to the parent) wraps the circle key with a
 *    PBKDF2-derived key, so losing every phone doesn't lose the photos.
 *
 * Runs wherever WebCrypto exists: browsers, Node 20+, and (later) native via
 * a WebCrypto polyfill such as react-native-quick-crypto. Self-contained so it
 * can be tested with `node --test`.
 */

// TODO(real): CRYPTO — wire into upload (encryptMedia before PUT to R2) and reader devices (sealForDevice on verification). Native: a small CryptoKit Expo module keeps export compliance simple (docs/APP_STORE.md §7).
const subtle = () => {
  const s = globalThis.crypto?.subtle;
  if (!s) throw new Error('WebCrypto is not available on this platform');
  return s;
};

const VERSION = 1;
const enc = new TextEncoder();

type Bytes = Uint8Array<ArrayBuffer>;
const bytes = (n: number): Bytes => globalThis.crypto.getRandomValues(new Uint8Array(n));
const concat = (...parts: Uint8Array[]): Bytes => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0;
  for (const p of parts) {
    out.set(p, o);
    o += p.length;
  }
  return out;
};

export const toBase64 = (b: Uint8Array) => btoa(String.fromCharCode(...b));
export const fromBase64 = (s: string): Bytes => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

// ---------- circle key + media ----------

export async function generateCircleKey(): Promise<CryptoKey> {
  return subtle().generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
}

/**
 * Encrypts one file. Output layout: [version:1][iv:12][ciphertext+tag].
 * `aad` binds the ciphertext to where it belongs (e.g. "circle:moment:photo#2")
 * so the server can't swap files between moments.
 */
export async function encryptMedia(key: CryptoKey, plain: Uint8Array, aad = ''): Promise<Bytes> {
  const iv = bytes(12);
  const ct = await subtle().encrypt({ name: 'AES-GCM', iv, additionalData: enc.encode(aad) }, key, plain as Bytes);
  return concat(Uint8Array.of(VERSION), iv, new Uint8Array(ct));
}

export async function decryptMedia(key: CryptoKey, packed: Uint8Array, aad = ''): Promise<Bytes> {
  if (packed[0] !== VERSION) throw new Error('Unknown media format');
  const iv = packed.slice(1, 13);
  const pt = await subtle().decrypt({ name: 'AES-GCM', iv, additionalData: enc.encode(aad) }, key, packed.slice(13));
  return new Uint8Array(pt);
}

// ---------- recovery code ----------

const CODE_ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'; // 31 symbols, no 0/O/1/I/L

/** 24 symbols (~119 bits) as six groups of four: "K7QM-2XRA-…". */
export function makeRecoveryCode(): string {
  const r = bytes(24);
  const s = [...r].map((b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join('');
  return s.match(/.{4}/g)!.join('-');
}

export const normaliseRecoveryCode = (c: string) => c.toUpperCase().replace(/[^0-9A-Z]/g, '');

export type RecoveryWrap = { v: number; salt: string; iv: string; iterations: number; wrapped: string };

async function recoveryKey(code: string, salt: Bytes, iterations: number) {
  const base = await subtle().importKey('raw', enc.encode(normaliseRecoveryCode(code)), 'PBKDF2', false, ['deriveKey']);
  return subtle().deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, base, { name: 'AES-GCM', length: 256 }, false, ['wrapKey', 'unwrapKey']);
}

export async function wrapWithRecoveryCode(circleKey: CryptoKey, code: string, iterations = 600_000): Promise<RecoveryWrap> {
  const salt = bytes(16);
  const iv = bytes(12);
  const k = await recoveryKey(code, salt, iterations);
  const wrapped = await subtle().wrapKey('raw', circleKey, k, { name: 'AES-GCM', iv });
  return { v: VERSION, salt: toBase64(salt), iv: toBase64(iv), iterations, wrapped: toBase64(new Uint8Array(wrapped)) };
}

export async function unwrapWithRecoveryCode(w: RecoveryWrap, code: string): Promise<CryptoKey> {
  const k = await recoveryKey(code, fromBase64(w.salt), w.iterations);
  return subtle().unwrapKey('raw', fromBase64(w.wrapped), k, { name: 'AES-GCM', iv: fromBase64(w.iv) }, { name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
}

// ---------- devices ----------

const ECDH = { name: 'ECDH', namedCurve: 'P-256' } as const;

/** Made once per device after SMS verification. Store the private key non-extractable (IndexedDB / Keychain). */
export async function generateDeviceKeys(): Promise<CryptoKeyPair> {
  return subtle().generateKey(ECDH, false, ['deriveKey', 'deriveBits']) as Promise<CryptoKeyPair>;
}

export async function exportPublicKey(k: CryptoKey) {
  return toBase64(new Uint8Array(await subtle().exportKey('raw', k)));
}

export async function importPublicKey(b64: string) {
  return subtle().importKey('raw', fromBase64(b64), ECDH, true, []);
}

export type Envelope = { v: number; epk: string; salt: string; iv: string; wrapped: string };

async function envelopeKey(priv: CryptoKey, pub: CryptoKey, salt: Bytes) {
  const shared = await subtle().deriveBits({ name: 'ECDH', public: pub }, priv, 256);
  const hk = await subtle().importKey('raw', shared, 'HKDF', false, ['deriveKey']);
  return subtle().deriveKey({ name: 'HKDF', hash: 'SHA-256', salt, info: enc.encode('babyboop circle key v1') }, hk, { name: 'AES-GCM', length: 256 }, false, ['wrapKey', 'unwrapKey']);
}

/** Seal the circle key to one device's public key. Anyone holding the circle key (a parent device) can do this. */
export async function sealForDevice(circleKey: CryptoKey, devicePublicKey: CryptoKey): Promise<Envelope> {
  const eph = (await subtle().generateKey(ECDH, true, ['deriveBits'])) as CryptoKeyPair;
  const salt = bytes(16);
  const iv = bytes(12);
  const k = await envelopeKey(eph.privateKey, devicePublicKey, salt);
  const wrapped = await subtle().wrapKey('raw', circleKey, k, { name: 'AES-GCM', iv });
  return { v: VERSION, epk: await exportPublicKey(eph.publicKey), salt: toBase64(salt), iv: toBase64(iv), wrapped: toBase64(new Uint8Array(wrapped)) };
}

export async function openEnvelope(e: Envelope, devicePrivateKey: CryptoKey): Promise<CryptoKey> {
  const k = await envelopeKey(devicePrivateKey, await importPublicKey(e.epk), fromBase64(e.salt));
  return subtle().unwrapKey('raw', fromBase64(e.wrapped), k, { name: 'AES-GCM', iv: fromBase64(e.iv) }, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
}

/** Short, human-checkable fingerprint of a device key, shown in Settings → Devices. */
export async function fingerprint(publicKeyB64: string) {
  const h = new Uint8Array(await subtle().digest('SHA-256', fromBase64(publicKeyB64)));
  return [...h.slice(0, 4)].map((b) => b.toString(16).padStart(2, '0')).join(' ').toUpperCase();
}
