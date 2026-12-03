/**
 * Real recording in the browser: MediaRecorder for the audio, and the Web
 * Speech API for the voice-note transcript ONLY when the browser can do it on
 * the device (processLocally). Otherwise we keep the audio and skip the
 * transcript, rather than sending a voice to a third-party server.
 */
import type { Recording } from './audio';

type SpeechRec = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  processLocally?: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  start: () => void;
  stop: () => void;
};

export async function startRecording({ transcribe }: { transcribe: boolean }): Promise<Recording> {
  const start = Date.now();
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
    return { live: false, stop: async () => ({ seconds: Math.round((Date.now() - start) / 1000) }), cancel: () => {} };
  }
  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch {
    return { live: false, stop: async () => ({ seconds: Math.round((Date.now() - start) / 1000) }), cancel: () => {} };
  }
  const rec = new MediaRecorder(stream);
  const chunks: Blob[] = [];
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  rec.start();

  let transcript = '';
  let speech: SpeechRec | null = null;
  const Ctor = (globalThis as unknown as { SpeechRecognition?: new () => SpeechRec; webkitSpeechRecognition?: new () => SpeechRec }).SpeechRecognition ??
    (globalThis as unknown as { webkitSpeechRecognition?: new () => SpeechRec }).webkitSpeechRecognition;
  if (transcribe && Ctor) {
    try {
      const s = new Ctor();
      if ('processLocally' in s) {
        s.processLocally = true;
        s.lang = 'en-GB';
        s.continuous = true;
        s.interimResults = false;
        s.onresult = (e) => {
          transcript = Array.from(e.results)
            .map((r) => r[0]?.transcript ?? '')
            .join(' ');
        };
        s.start();
        speech = s;
      }
    } catch {
      speech = null;
    }
  }

  const end = () => stream.getTracks().forEach((t) => t.stop());
  return {
    live: true,
    cancel: () => {
      rec.stop();
      speech?.stop();
      end();
    },
    stop: () =>
      new Promise((resolve) => {
        rec.onstop = () => {
          end();
          const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
          resolve({ uri: URL.createObjectURL(blob), seconds: Math.max(1, Math.round((Date.now() - start) / 1000)), transcript: transcript.trim() || undefined });
        };
        speech?.stop();
        rec.stop();
      }),
  };
}

export function playUri(uri: string, onEnd: () => void) {
  const a = new Audio(uri);
  a.onended = onEnd;
  a.play().catch(onEnd);
  return { stop: () => a.pause() };
}
