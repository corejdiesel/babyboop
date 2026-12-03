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
  /** Where the monthly alert goes. Derived server-side from engagement later. */
  delivery: 'email' | 'sms';
  addedAt: string;
};

export type Moment = {
  id: string;
  issue: string; // "2026-12"
  childIds: string[];
  text: string;
  prompt?: string; // the prompt this answers, if any
  photos: string[]; // local URIs for now
  createdAt: string;
};

type State = {
  hydrated: boolean;
  onboarded: boolean;
  parentName: string;
  children: Child[];
  sendDay: SendDay;
  readers: Reader[];
  moments: Moment[];
  dismissedPrompts: string[];

  setParentName: (n: string) => void;
  upsertChild: (c: Child) => void;
  setSendDay: (d: SendDay) => void;
  addReader: (r: Omit<Reader, 'id' | 'status' | 'addedAt' | 'delivery'>) => void;
  removeReader: (id: string) => void;
  markInvited: (id: string) => void;
  addMoment: (m: Omit<Moment, 'id' | 'createdAt' | 'issue'>) => void;
  removeMoment: (id: string) => void;
  dismissPrompt: (id: string) => void;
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
};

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
      removeReader: (id) => set((s) => ({ readers: s.readers.filter((r) => r.id !== id) })),
      markInvited: (id) =>
        set((s) => ({
          readers: s.readers.map((r) => (r.id === id ? { ...r, status: 'invited' } : r)),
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
      finishOnboarding: () => set({ onboarded: true }),
      reset: () => set({ ...initial }),
    }),
    {
      name: 'babyboop-v1',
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
