/**
 * Local app state (zustand, persisted to device storage).
 *
 * This MVP slice keeps everything on the device so the flows can be tried end
 * to end before the backend exists. The shapes mirror the plan's data model
 * (family → child → moment → issue, reader) so swapping persistence for
 * Supabase later is a storage change, not a rewrite.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { issueKey, type SendDay } from './dates';

export type Child = { id: string; name: string; dob: string /* ISO date; future = due date */ };

export type Relationship = 'Grandma' | 'Grandad' | 'Aunt' | 'Uncle' | 'Godparent' | 'Friend' | 'Other';

export type Reader = {
  id: string;
  name: string;
  relationship: Relationship;
  /**
   * Invite rules (Joe, 3 Dec 2026): invite by email or phone; confirming the
   * phone by SMS is what admits someone to the circle (and gives that device
   * its key). Updates then go by email; with no email they get an SMS alert and
   * are nudged to add one. If email engagement drops below what they did on
   * SMS, delivery falls back to SMS.
   */
  phone?: string; // E.164
  email?: string;
  /**
   * Trust tiers (Joe, 3 Dec 2026):
   *  1. Personal SMS invite: single-use, expiring link bound to their number;
   *     opening it counts as phone-verified (optional light check on first open).
   *  2. Email invite: must confirm a mobile by SMS code.
   *  3. Public share link: requests to join, verifies by SMS code, then the
   *     parent approves ('pending_approval').
   */
  status: 'not_invited' | 'invited' | 'pending_approval' | 'verified';
  invitedVia?: 'sms_link' | 'email' | 'share_link';
  /** Where the monthly alert goes. 'post' is a printed Post edition for people with no email or phone. */
  delivery: 'email' | 'sms' | 'post';
  /** Per-person override of the circle's printing consent (default: allowed). */
  canPrint?: boolean;
  /** issue key -> when they first opened it. TODO(real): from email/reader open events. */
  opens?: Record<string, string>;
  /** How many reminders they've had for the current issue. */
  nudges?: number;
  /** Set when the parent made an email for someone who doesn't have one. */
  managedEmail?: boolean;
  addedAt: string;
};

/**
 * A recorded clip. Voice notes are transcribed on the device; sounds (giggles,
 * babble) are kept as audio only. Privacy (Joe, 3 Dec 2026): audio is treated
 * like photos (end-to-end encrypted); transcripts are treated like text.
 */
export type AudioClip = { id: string; kind: 'voice' | 'sound'; seconds: number; uri?: string; transcript?: string; label?: string };

/** Pro only (Joe, 3 Dec 2026): Lite is photos only. Encrypted like photos. */
export type VideoClip = { id: string; uri: string; seconds: number };

export type Comment = { id: string; by: string; text: string; at: string };

export type Moment = {
  id: string;
  issue: string; // "2026-12"
  childIds: string[];
  text: string;
  prompt?: string; // the prompt this answers, if any
  choice?: string; // answer to a multiple-choice prompt
  photos: string[]; // local URIs, or demo:tint:emoji placeholders
  audio?: AudioClip[];
  videos?: VideoClip[];
  collectionId?: string;
  reactions?: Record<string, string[]>; // emoji -> reader names
  comments?: Comment[];
  createdAt: string;
};

export type Letter = { id: string; text: string; from: string; openAt: string; createdAt: string };

/** Who is paying for Pro, so the parent can thank them and readers see it. */
export type ProSource = { kind: 'trial' | 'self' | 'gift' | 'sponsor' | 'pot'; by?: string };

export type GiftRecord = { id: string; giftId: string; code: string; from: string; to: string; message?: string; createdAt: string; redeemed?: boolean };

export type PotContribution = { id: string; by: string; pence: number; note?: string; at: string };

export type ChildInbox = { childId: string; handle: string; forwardTo?: string; handoverAt: string; handedOver?: boolean };

export type PostSignup = { id: string; name: string; address: string; postcode: string; payer: string; at: string };

export type Collection = { id: string; name: string; emoji: string; tint: string; locked?: boolean };

const DEFAULT_COLLECTIONS: Collection[] = [
  { id: 'firsts', name: 'Firsts', emoji: '⭐️', tint: '#FFF0B3' },
  { id: 'funny', name: 'Funny faces', emoji: '😆', tint: '#FFC9DE' },
  { id: 'food', name: 'Food adventures', emoji: '🥕', tint: '#FFD9C7' },
  { id: 'sounds', name: 'Little sounds', emoji: '🎵', tint: '#BFE2FF' },
];

type State = {
  hydrated: boolean;
  onboarded: boolean;
  parentName: string;
  children: Child[];
  sendDay: SendDay;
  readers: Reader[];
  moments: Moment[];
  dismissedPrompts: string[];
  collections: Collection[];
  letters: Letter[];
  /** Opt-in: lets the writing helper tidy text and transcripts. Never touches photos or audio. */
  aiHelper: boolean;
  /**
   * Standing consent given at onboarding (Joe, 3 Dec 2026): verified circle
   * members can view, save and order prints or posted issues. No per-issue tap.
   */
  allowPrinting: boolean;
  plan: 'lite' | 'pro';
  /** ISO date Pro runs until (trial, gift or sponsorship). null means paid monthly by the family, or Lite. */
  /** Push: "your issue goes out tomorrow", new comments, and "on this day". */
  notify: { push: boolean; onThisDay: boolean; reactions: boolean };
  proUntil: string | null;
  proSource: ProSource | null;
  gifts: GiftRecord[];
  pot: PotContribution[];
  postSignups: PostSignup[];
  inboxes: ChildInbox[];

  setParentName: (n: string) => void;
  upsertChild: (c: Child) => void;
  setSendDay: (d: SendDay) => void;
  addReader: (r: Omit<Reader, 'id' | 'status' | 'addedAt' | 'delivery'>) => void;
  removeReader: (id: string) => void;
  updateReader: (id: string, patch: Partial<Reader>) => void;
  markInvited: (id: string) => void;
  addMoment: (m: Omit<Moment, 'id' | 'createdAt' | 'issue'>) => void;
  removeMoment: (id: string) => void;
  dismissPrompt: (id: string) => void;
  setAiHelper: (on: boolean) => void;
  setAllowPrinting: (on: boolean) => void;
  addLetter: (l: Omit<Letter, 'id' | 'createdAt'>) => void;
  setPlan: (p: 'lite' | 'pro') => void;
  setNotify: (n: Partial<State['notify']>) => void;
  /** Turn Pro on for a number of months from today (or from the current end date). */
  grantPro: (months: number, source: ProSource) => void;
  recordGift: (g: Omit<GiftRecord, 'id' | 'createdAt'>) => void;
  redeemGift: (code: string) => void;
  chipIn: (c: Omit<PotContribution, 'id' | 'at'>) => void;
  addPostSignup: (p: Omit<PostSignup, 'id' | 'at'>) => void;
  setInbox: (i: ChildInbox) => void;
  react: (momentId: string, emoji: string, by: string) => void;
  comment: (momentId: string, by: string, text: string) => void;
  addCollection: (c: Omit<Collection, 'id'>) => void;
  seedDemo: (s: Partial<typeof initial>) => void;
  finishOnboarding: () => void;
  reset: () => void;
};

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

const initial = {
  onboarded: false,
  parentName: '',
  children: [] as Child[],
  sendDay: 'first' as SendDay,
  readers: [] as Reader[],
  moments: [] as Moment[],
  dismissedPrompts: [] as string[],
  collections: DEFAULT_COLLECTIONS,
  letters: [] as Letter[],
  aiHelper: false,
  allowPrinting: true,
  plan: 'lite' as 'lite' | 'pro',
  notify: { push: false, onThisDay: true, reactions: true },
  proUntil: null as string | null,
  proSource: null as ProSource | null,
  gifts: [] as GiftRecord[],
  pot: [] as PotContribution[],
  postSignups: [] as PostSignup[],
  inboxes: [] as ChildInbox[],
};

// TODO(real): BACKEND — this store persists to the device only. Sync circles, moments, readers and opens with the API in docs/BACKEND.md.
export const useStore = create<State>()(
  persist(
    (set) => ({
      hydrated: false,
      ...initial,
      setParentName: (parentName) => set({ parentName }),
      upsertChild: (c) =>
        set((s) => ({
          children: s.children.some((x) => x.id === c.id)
            ? s.children.map((x) => (x.id === c.id ? c : x))
            : [...s.children, c],
        })),
      setSendDay: (sendDay) => set({ sendDay }),
      addReader: (r) =>
        set((s) => ({
          readers: [
            ...s.readers,
            {
              ...r,
              id: uid(),
              status: 'not_invited',
              delivery: r.email ? 'email' : 'sms',
              addedAt: new Date().toISOString(),
            },
          ],
        })),
      updateReader: (id, patch) => set((s) => ({ readers: s.readers.map((r) => (r.id === id ? { ...r, ...patch } : r)) })),
      removeReader: (id) => set((s) => ({ readers: s.readers.filter((r) => r.id !== id) })),
      markInvited: (id) =>
        set((s) => ({
          readers: s.readers.map((r) =>
            r.id === id ? { ...r, status: r.status === 'pending_approval' ? 'verified' : 'invited' } : r,
          ),
        })),
      addMoment: (m) =>
        set((s) => ({
          moments: [
            { ...m, id: uid(), issue: issueKey(), createdAt: new Date().toISOString() },
            ...s.moments,
          ],
        })),
      removeMoment: (id) => set((s) => ({ moments: s.moments.filter((m) => m.id !== id) })),
      dismissPrompt: (id) => set((s) => ({ dismissedPrompts: [...s.dismissedPrompts, id] })),
      setAiHelper: (aiHelper) => set({ aiHelper }),
      setAllowPrinting: (allowPrinting) => set({ allowPrinting }),
      addLetter: (l) => set((s) => ({ letters: [{ ...l, id: uid(), createdAt: new Date().toISOString() }, ...s.letters] })),
      setPlan: (plan) => set(plan === 'lite' ? { plan, proUntil: null, proSource: null } : { plan, proSource: { kind: 'self' } }),
      setNotify: (n) => set((s) => ({ notify: { ...s.notify, ...n } })),
      grantPro: (months, proSource) =>
        set((s) => {
          const base = s.proUntil && new Date(s.proUntil) > new Date() ? new Date(s.proUntil) : new Date();
          const until = new Date(base.getFullYear(), base.getMonth() + months, base.getDate());
          return { plan: 'pro', proUntil: until.toISOString(), proSource };
        }),
      recordGift: (g) => set((s) => ({ gifts: [{ ...g, id: uid(), createdAt: new Date().toISOString() }, ...s.gifts] })),
      redeemGift: (code) => set((s) => ({ gifts: s.gifts.map((g) => (g.code === code ? { ...g, redeemed: true } : g)) })),
      chipIn: (c) => set((s) => ({ pot: [...s.pot, { ...c, id: uid(), at: new Date().toISOString() }] })),
      setInbox: (i) => set((s) => ({ inboxes: [...s.inboxes.filter((x) => x.childId !== i.childId), i] })),
      addPostSignup: (p) => set((s) => ({ postSignups: [...s.postSignups, { ...p, id: uid(), at: new Date().toISOString() }] })),
      react: (momentId, emoji, by) =>
        set((s) => ({
          moments: s.moments.map((m) => {
            if (m.id !== momentId) return m;
            const who = m.reactions?.[emoji] ?? [];
            const next = who.includes(by) ? who.filter((w) => w !== by) : [...who, by];
            return { ...m, reactions: { ...m.reactions, [emoji]: next } };
          }),
        })),
      comment: (momentId, by, text) =>
        set((s) => ({
          moments: s.moments.map((m) =>
            m.id === momentId ? { ...m, comments: [...(m.comments ?? []), { id: uid(), by, text, at: new Date().toISOString() }] } : m,
          ),
        })),
      addCollection: (c) => set((s) => ({ collections: [...s.collections, { ...c, id: uid() }] })),
      seedDemo: (d) => set({ ...initial, ...d }),
      finishOnboarding: () => set({ onboarded: true }),
      reset: () => set({ ...initial }),
    }),
    {
      name: 'babyboop-v1',
      version: 4,
      migrate: (old) => {
        const o = { ...initial, ...(old as object) } as State;
        const p = o.plan as string;
        return { ...o, plan: p === 'plus' || p === 'pro' ? 'pro' : 'lite' } as State;
      },
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ hydrated: _h, ...rest }) => rest,
      onRehydrateStorage: () => () => useStore.setState({ hydrated: true }),
    },
  ),
);

/** UK mobile number → +44 form, or null if it doesn't look like one. */
export function normaliseUkMobile(input: string): string | null {
  const digits = input.replace(/[^\d+]/g, '');
  let n = digits;
  if (n.startsWith('+44')) n = '0' + n.slice(3);
  else if (n.startsWith('44')) n = '0' + n.slice(2);
  if (!/^07\d{9}$/.test(n)) return null;
  return '+44' + n.slice(1);
}

export function isEmail(s: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim());
}

export function prettyPhone(e164: string) {
  const local = '0' + e164.replace('+44', '');
  return `${local.slice(0, 5)} ${local.slice(5, 8)} ${local.slice(8)}`;
}
