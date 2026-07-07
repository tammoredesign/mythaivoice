/** OpenAI Whisper transcription — activates when an OpenAI key is saved. */
export async function transcribeWhisper(
  blob: Blob,
  apiKey: string,
): Promise<string> {
  const ext = blob.type.includes('mp4') ? 'm4a' : 'webm';
  const form = new FormData();
  form.append('file', blob, `note.${ext}`);
  form.append('model', 'whisper-1');
  form.append('language', 'th');

  const res = await fetch('https://api.openai.com/v1/audio/transcriptions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}` },
    body: form,
  });

  if (!res.ok) {
    if (res.status === 401) throw new Error('OpenAI key rejected — check it in OPTIONS.');
    const body = await res.text().catch(() => '');
    throw new Error(`Whisper failed (${res.status}). ${body.slice(0, 200)}`);
  }

  const json = (await res.json()) as { text?: string };
  return json.text ?? '';
}
