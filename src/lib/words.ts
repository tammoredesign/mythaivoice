/** Thai has no spaces between words — Intl.Segmenter does real segmentation. */
const segmenter =
  typeof Intl !== 'undefined' && 'Segmenter' in Intl
    ? new Intl.Segmenter('th', { granularity: 'word' })
    : null;

export function countWords(text: string): number {
  const t = text.trim();
  if (!t) return 0;
  if (segmenter) {
    let n = 0;
    for (const s of segmenter.segment(t)) {
      if (s.isWordLike) n++;
    }
    return n;
  }
  return t.split(/\s+/).length;
}

/** First ~N word-like segments, for card titles. */
export function firstWords(text: string, max = 8): string {
  const t = text.trim();
  if (!t) return '';
  if (segmenter) {
    let n = 0;
    let end = 0;
    for (const s of segmenter.segment(t)) {
      if (s.isWordLike) n++;
      end = s.index + s.segment.length;
      if (n >= max) break;
    }
    return t.slice(0, end) + (end < t.length ? '…' : '');
  }
  const parts = t.split(/\s+/);
  return parts.slice(0, max).join(' ') + (parts.length > max ? '…' : '');
}

export function formatDuration(ms: number): string {
  const total = Math.round(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/** Arcade score: zero-padded. */
export function formatScore(n: number, digits = 5): string {
  return String(Math.min(n, 10 ** digits - 1)).padStart(digits, '0');
}
