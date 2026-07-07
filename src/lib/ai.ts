import type { Settings } from './settings';

export interface ScriptResult {
  thai: string;
  english: string;
}

/** Claude: raw Thai ramble → clean Thai script + English version. */
export async function makeScript(
  rawThai: string,
  settings: Settings,
): Promise<ScriptResult> {
  if (!settings.anthropicKey) {
    throw new Error('Add your Anthropic key in OPTIONS first.');
  }

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': settings.anthropicKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: settings.model,
      max_tokens: 3000,
      system: settings.cleanupPrompt,
      messages: [{ role: 'user', content: rawThai }],
    }),
  });

  if (!res.ok) {
    if (res.status === 401) throw new Error('Anthropic key rejected — check it in OPTIONS.');
    if (res.status === 429) throw new Error('Rate limited — wait a moment and retry.');
    const body = await res.text().catch(() => '');
    throw new Error(`Claude failed (${res.status}). ${body.slice(0, 200)}`);
  }

  const json = (await res.json()) as {
    content: Array<{ type: string; text?: string }>;
  };
  const text = json.content
    .filter((b) => b.type === 'text')
    .map((b) => b.text ?? '')
    .join('');

  return parseScript(text);
}

function parseScript(text: string): ScriptResult {
  // Model is told to return bare JSON; tolerate fences or stray prose anyway
  const match = text.match(/\{[\s\S]*\}/);
  if (match) {
    try {
      const obj = JSON.parse(match[0]) as Partial<ScriptResult>;
      if (typeof obj.thai === 'string' || typeof obj.english === 'string') {
        return { thai: obj.thai ?? '', english: obj.english ?? '' };
      }
    } catch {
      /* fall through */
    }
  }
  return { thai: text.trim(), english: '' };
}
