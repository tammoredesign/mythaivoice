export interface Recorder {
  start(): void;
  stop(): Promise<{ blob: Blob; durationMs: number }>;
  /** 0..1 energy per band, low → high frequency. For the pixel EQ. */
  getBands(count: number): number[];
  dispose(): void;
}

function pickMimeType(): string {
  for (const m of ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4']) {
    if (MediaRecorder.isTypeSupported(m)) return m;
  }
  return '';
}

async function openMicStream(deviceId?: string): Promise<MediaStream> {
  const base: MediaTrackConstraints = { echoCancellation: true, noiseSuppression: true };
  try {
    return await navigator.mediaDevices.getUserMedia({
      audio: deviceId ? { ...base, deviceId: { exact: deviceId } } : base,
    });
  } catch (err) {
    // Saved device unplugged/gone — fall back to the system default mic.
    if (deviceId && err instanceof OverconstrainedError) {
      return navigator.mediaDevices.getUserMedia({ audio: base });
    }
    throw err;
  }
}

export async function createRecorder(deviceId?: string): Promise<Recorder> {
  const stream = await openMicStream(deviceId);

  const ctx = new AudioContext();
  const source = ctx.createMediaStreamSource(stream);
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 256;
  analyser.smoothingTimeConstant = 0.55;
  source.connect(analyser);
  const freqData = new Uint8Array(analyser.frequencyBinCount);

  const mimeType = pickMimeType();
  const recorder = new MediaRecorder(
    stream,
    mimeType ? { mimeType } : undefined,
  );
  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };

  let startedAt = 0;

  return {
    start() {
      void ctx.resume(); // iOS needs a resume inside the user gesture
      startedAt = performance.now();
      recorder.start(1000);
    },

    stop() {
      const durationMs = performance.now() - startedAt;
      return new Promise((resolve) => {
        recorder.onstop = () => {
          resolve({
            blob: new Blob(chunks, { type: recorder.mimeType || 'audio/webm' }),
            durationMs,
          });
        };
        recorder.stop();
      });
    },

    getBands(count: number): number[] {
      analyser.getByteFrequencyData(freqData);
      // Speech energy lives low — use the first ~40 bins (~7.5 kHz at 48 kHz)
      const usable = Math.min(40, freqData.length);
      const perBand = usable / count;
      const bands: number[] = [];
      for (let b = 0; b < count; b++) {
        let sum = 0;
        const from = Math.floor(b * perBand);
        const to = Math.floor((b + 1) * perBand);
        for (let i = from; i < to; i++) sum += freqData[i];
        const avg = sum / Math.max(1, to - from) / 255;
        bands.push(Math.min(1, avg * 1.4));
      }
      return bands;
    },

    dispose() {
      if (recorder.state !== 'inactive') recorder.stop();
      for (const track of stream.getTracks()) track.stop();
      void ctx.close();
    },
  };
}
