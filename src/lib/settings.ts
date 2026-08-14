export interface Settings {
  anthropicKey: string;
  openaiKey: string;
  model: string;
  sttEngine: 'webspeech' | 'whisper';
  cleanupPrompt: string;
  /** Preferred mic deviceId. Empty string = system default. */
  micDeviceId: string;
}

export const DEFAULT_MODEL = 'claude-sonnet-5';

export const DEFAULT_CLEANUP_PROMPT = `You turn raw Thai speech-to-text transcripts into usable scripts. The transcript comes from casual spoken Thai and may include filler words, repetition, and recognition errors — infer the intended meaning from context.

Write:
1. "thai" — the idea as a clean, punchy Thai script that keeps the speaker's own voice and energy. Ready to read out for a TikTok, or to use as a clear actionable note.
2. "english" — a natural English version of the same script (not a word-for-word translation).

Respond with ONLY a JSON object: {"thai":"…","english":"…"} — no markdown fences, no commentary.`;

const STORAGE_KEY = 'mythaivoice.settings.v1';

const DEFAULTS: Settings = {
  anthropicKey: '',
  openaiKey: '',
  model: DEFAULT_MODEL,
  sttEngine: 'webspeech',
  cleanupPrompt: DEFAULT_CLEANUP_PROMPT,
  micDeviceId: '',
};

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULTS };
    return { ...DEFAULTS, ...(JSON.parse(raw) as Partial<Settings>) };
  } catch {
    return { ...DEFAULTS };
  }
}

export function saveSettings(s: Settings): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
}
