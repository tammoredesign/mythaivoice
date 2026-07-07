import { useRef, useState } from 'react';
import { IconCopy } from './Icons';

export function CopyButton({
  text,
  label = 'Copy',
}: {
  text: string;
  label?: string;
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number>(0);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1400);
    } catch {
      // clipboard blocked — select-and-copy fallback not worth it here
    }
  };

  return (
    <button
      type="button"
      className="px-btn px-btn--ghost px-btn--small"
      onClick={copy}
    >
      <IconCopy size={12} />
      {copied ? 'Copied!' : label}
    </button>
  );
}
