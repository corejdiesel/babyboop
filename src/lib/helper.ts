/**
 * Writing helper (opt-in). Joe, 3 Dec 2026: check whether the device can run
 * the model itself (Apple Foundation Models on iOS, Gemini Nano via AICore on
 * Android, WebGPU in the browser). If it can, run there. If not, fall back to
 * our server automatically and tell the user in a small note.
 *
 * It only ever sees text and voice-note transcripts. Photos and audio are
 * end-to-end encrypted and never reach it. Nothing is used for training.
 *
 * The native checks need small platform modules that are not built yet, so on
 * iOS and Android this currently reports "server". The tidy step below is a
 * local stand-in so the flow can be designed and tested end to end.
 */
import { Platform } from 'react-native';

export type HelperRuntime = 'device' | 'server';

export function helperRuntime(): HelperRuntime {
  if (Platform.OS === 'web') {
    const nav = (globalThis as { navigator?: { gpu?: unknown } }).navigator;
    return nav && 'gpu' in nav && nav.gpu ? 'device' : 'server';
  }
  // TODO: native module: iOS SystemLanguageModel.default.isAvailable, Android AICore availability.
  return 'server';
}

const FILLERS = /\b(um+|uh+|erm+|like,|you know,|sort of|kind of|basically)\s*/gi;

/** Stand-in for the model: removes fillers, fixes casing and punctuation. */
export function tidy(raw: string): string {
  const cleaned = raw.replace(FILLERS, '').replace(/\s+/g, ' ').trim();
  const sentences = cleaned
    .split(/(?<=[.!?])\s+|\s+(?:and then|so then)\s+/i)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .map((s) => (/[.!?]$/.test(s) ? s : `${s}.`));
  return sentences.join(' ');
}

/** Follow-up ideas the helper can offer after an answer. */
export function followUps(question: string): string[] {
  const q = question.toLowerCase();
  if (q.includes('laugh') || q.includes('giggle')) return ['Who gets the biggest laughs?', 'Record it next time it happens'];
  if (q.includes('food') || q.includes('tast')) return ['What did they refuse completely?', 'Add a messy-face photo'];
  if (q.includes('sleep')) return ['What finally worked?', 'Any funny sleeping positions?'];
  return ['Add a photo from that moment', 'What would Grandma want to know?'];
}
