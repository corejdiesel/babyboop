/**
 * Audio recording and playback. Native: TODO(real) expo-audio recorder and
 * player (needs a dev build for the mic permission strings in app.json).
 * Until then native recordings are simulated. The web version lives in
 * audio.web.ts and records for real.
 */
export type Recording = { stop: () => Promise<{ uri?: string; seconds: number; transcript?: string }>; cancel: () => void; live: boolean };

// TODO(real): AUDIO — expo-audio recorder/player on native.
export async function startRecording(_opts: { transcribe: boolean }): Promise<Recording> {
  const start = Date.now();
  return {
    live: false,
    stop: async () => ({ seconds: Math.round((Date.now() - start) / 1000) }),
    cancel: () => {},
  };
}

export function playUri(_uri: string, _onEnd: () => void) {
  return { stop: () => {} };
}
