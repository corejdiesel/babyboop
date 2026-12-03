/**
 * Lite library rules (Joe, 3 Dec 2026):
 *  - The last 3 months are fully visible.
 *  - Older months show one photo each, picked by a stable seeded random
 *    (child + month), so it's always the same one. The rest show a lock.
 *  - Pro unlocks everything, for all time. Anyone in the circle can pay for it.
 * Nothing is ever deleted on Lite; this only limits browsing.
 */
import { issueKey } from './dates';

export const LITE_FULL_MONTHS = 3;

export function monthsAgo(key: string, now = new Date()) {
  const [y, m] = key.split('-').map(Number);
  return (now.getFullYear() - y) * 12 + now.getMonth() + 1 - m;
}

export function isLockedMonth(plan: 'lite' | 'pro', key: string, now = new Date()) {
  return plan !== 'pro' && key !== issueKey(now) && monthsAgo(key, now) >= LITE_FULL_MONTHS;
}

/** Stable pick: FNV-1a hash of seed, mod n. */
export function seededIndex(seed: string, n: number) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return n ? h % n : 0;
}
