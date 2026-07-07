import { useEffect, useMemo, useRef, useState } from 'react';
import { IconPause, IconPlay } from './Icons';
import { formatDuration } from '../lib/words';

const CELLS = 24;

/** Replay player: play/pause + a cell progress bar. */
export function PixelAudio({
  blob,
  durationMs,
}: {
  blob: Blob;
  durationMs: number;
}) {
  const url = useMemo(() => URL.createObjectURL(blob), [blob]);
  useEffect(() => () => URL.revokeObjectURL(url), [url]);

  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  // MediaRecorder webm blobs often report Infinity — trust the stored duration
  const durationSec = durationMs / 1000;
  const progress = durationSec > 0 ? Math.min(1, elapsed / durationSec) : 0;

  const toggle = () => {
    const a = audioRef.current;
    if (!a) return;
    if (playing) a.pause();
    else void a.play();
  };

  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    const a = audioRef.current;
    if (!a) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const frac = (e.clientX - rect.left) / rect.width;
    try {
      a.currentTime = frac * durationSec;
    } catch {
      /* stream not seekable yet */
    }
  };

  return (
    <div className="pxaudio px-panel px-panel--sunken">
      <button
        type="button"
        className="pxaudio__toggle"
        onClick={toggle}
        aria-label={playing ? 'Pause' : 'Play recording'}
      >
        {playing ? <IconPause size={14} /> : <IconPlay size={14} />}
      </button>
      <div
        className="pxaudio__bar"
        onClick={seek}
        role="progressbar"
        aria-valuenow={Math.round(progress * 100)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        {Array.from({ length: CELLS }, (_, i) => (
          <span
            key={i}
            className={`pxaudio__cell${i < Math.round(progress * CELLS) ? ' is-lit' : ''}`}
          />
        ))}
      </div>
      <span className="pxaudio__time px-label">
        {formatDuration(elapsed * 1000)}/{formatDuration(durationMs)}
      </span>
      <audio
        ref={audioRef}
        src={url}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          setElapsed(0);
        }}
        onTimeUpdate={(e) => setElapsed(e.currentTarget.currentTime)}
      />
    </div>
  );
}
