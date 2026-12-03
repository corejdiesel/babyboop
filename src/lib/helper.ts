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
  // TODO(real): native module: iOS SystemLanguageModel.default.isAvailable, Android AICore availability.
  return 'server';
}

export type HelperEngine = 'Apple Foundation Models' | 'Gemini Nano (AICore)' | 'Chrome built-in AI' | 'WebGPU model' | 'Baby Boop server';

/**
 * Fuller check, used when the helper is switched on. Order of preference:
 * the OS model, then the browser's built-in model, then a small WebGPU model,
 * then our server (words only).
 */
export async function detectHelper(): Promise<{ runtime: HelperRuntime; engine: HelperEngine }> {
  if (Platform.OS === 'ios') {
    // TODO(real): native module calling SystemLanguageModel.default.availability (iOS 26+, Apple Intelligence devices).
    return { runtime: 'server', engine: 'Baby Boop server' };
  }
  if (Platform.OS === 'android') {
    // TODO(real): native module checking Gemini Nano via ML Kit GenAI / AICore feature status.
    return { runtime: 'server', engine: 'Baby Boop server' };
  }
  const g = globalThis as { LanguageModel?: { availability?: () => Promise<string> }; navigator?: { gpu?: { requestAdapter?: () => Promise<unknown> } } };
  try {
    if (g.LanguageModel?.availability && (await g.LanguageModel.availability()) === 'available') return { runtime: 'device', engine: 'Chrome built-in AI' };
  } catch {}
  try {
    if (g.navigator?.gpu?.requestAdapter && (await g.navigator.gpu.requestAdapter())) return { runtime: 'device', engine: 'WebGPU model' };
  } catch {}
  return { runtime: 'server', engine: 'Baby Boop server' };
}

/**
 * Tidy a transcript wherever the helper runs. TODO(real): device engines call
 * their model with the prompt in docs/BACKEND.md; the server path POSTs
 * { text } to /api/helper/tidy (words only, no training, no retention).
 */
export async function runHelper(raw: string): Promise<{ text: string; engine: HelperEngine }> {
  const { engine } = await detectHelper();
  await new Promise((r) => setTimeout(r, engine === 'Baby Boop server' ? 700 : 300));
  return { text: tidy(raw), engine };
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
