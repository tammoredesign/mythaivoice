import { useEffect, useRef } from 'react';

const BARS = 14;
const ROWS = 8;
const CELL = 3; // logical px per cell
const GAP = 1;

const W = BARS * (CELL + GAP) - GAP;
const H = ROWS * (CELL + GAP) - GAP;

/** Pixel EQ: cells light bottom-up per band; top rows run hot (pink → red). */
export function LevelMeter({
  getBands,
  active,
}: {
  getBands: (n: number) => number[];
  active: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const peaksRef = useRef<number[]>(new Array(BARS).fill(0));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const g = canvas.getContext('2d');
    if (!g) return;

    const styles = getComputedStyle(canvas);
    const colorFor = (row: number): string => {
      // row 0 = bottom
      if (row >= ROWS - 2) return styles.getPropertyValue('--c-danger');
      if (row >= ROWS - 4) return styles.getPropertyValue('--c-th');
      return styles.getPropertyValue('--c-action');
    };
    const dimColor = styles.getPropertyValue('--c-maze-dim');

    let raf = 0;
    const draw = () => {
      const bands = active ? getBands(BARS) : new Array(BARS).fill(0);
      g.clearRect(0, 0, W, H);
      for (let b = 0; b < BARS; b++) {
        const lit = Math.round(bands[b] * ROWS);
        // decaying peak dot, classic EQ
        peaksRef.current[b] = Math.max(lit, peaksRef.current[b] - 0.18);
        const peak = Math.round(peaksRef.current[b]);
        for (let r = 0; r < ROWS; r++) {
          const y = H - (r + 1) * (CELL + GAP) + GAP;
          const on = r < lit || (r === peak - 1 && peak > 0);
          g.fillStyle = on ? colorFor(r) : dimColor;
          g.globalAlpha = on ? 1 : 0.16;
          g.fillRect(b * (CELL + GAP), y, CELL, CELL);
        }
      }
      g.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [getBands, active]);

  return (
    <canvas
      ref={canvasRef}
      width={W}
      height={H}
      className="level-meter"
      aria-hidden="true"
    />
  );
}
