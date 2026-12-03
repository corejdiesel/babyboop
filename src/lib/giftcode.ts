/**
 * Gift codes: BOOP-XXXX-XXXX. No 0/O/1/I/L so they can be read aloud or
 * copied off a card. The first character says which gift it is; the last is a
 * checksum so typos are caught before we ever ask the server.
 *
 * Self-contained (no imports) so it runs under `node --test` as-is.
 */
const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
const KINDS = ['first-year', 'first-year-book', 'grandparent-bundle', 'chip-in', 'sponsor'] as const;
export type GiftKind = (typeof KINDS)[number];

function checksum(body: string) {
  let sum = 0;
  for (let i = 0; i < body.length; i++) sum = (sum * 31 + ALPHABET.indexOf(body[i]) * (i + 7)) % ALPHABET.length;
  return ALPHABET[sum];
}

// TODO(real): GIFTS — codes must be minted and redeemed server-side (POST /api/gifts, /api/gifts/redeem); the checksum here only catches typos.
export function makeGiftCode(kind: GiftKind, random: () => number = Math.random) {
  let body = ALPHABET[KINDS.indexOf(kind)];
  while (body.length < 7) body += ALPHABET[Math.floor(random() * ALPHABET.length)];
  const full = body + checksum(body);
  return `BOOP-${full.slice(0, 4)}-${full.slice(4)}`;
}

/** Upper-cases, strips spaces and dashes, and maps look-alikes (O→0 is not in the alphabet, so O→Q is not guessed). */
export function normaliseGiftCode(input: string) {
  const raw = input.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^BOOP/, '');
  if (raw.length !== 8) return null;
  return `BOOP-${raw.slice(0, 4)}-${raw.slice(4)}`;
}

export function readGiftCode(input: string): { code: string; kind: GiftKind } | null {
  const code = normaliseGiftCode(input);
  if (!code) return null;
  const chars = code.slice(5).replace('-', '');
  if ([...chars].some((c) => !ALPHABET.includes(c))) return null;
  if (checksum(chars.slice(0, 7)) !== chars[7]) return null;
  const kind = KINDS[ALPHABET.indexOf(chars[0])];
  return kind ? { code, kind } : null;
}
