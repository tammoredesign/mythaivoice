/* Web Speech API — live Thai recognition (Chrome). Minimal ambient types
   because lib.dom omits the prefixed constructor. */

interface SRAlternative {
  transcript: string;
}
interface SRResult {
  isFinal: boolean;
  0: SRAlternative;
}
interface SREvent {
  resultIndex: number;
  results: { length: number; [i: number]: SRResult };
}
interface SRErrorEvent {
  error: string;
}
interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: SREvent) => void) | null;
  onerror: ((e: SRErrorEvent) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

declare global {
  interface Window {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  }
}

export interface LiveCallbacks {
  onFinal(text: string): void;
  onInterim(text: string): void;
  onError(message: string): void;
}

export interface LiveSession {
  stop(): void;
}

export function webSpeechSupported(): boolean {
  return Boolean(window.SpeechRecognition ?? window.webkitSpeechRecognition);
}

/** Start continuous th-TH recognition. Auto-restarts until stop() is called. */
export function startLiveThai(cb: LiveCallbacks): LiveSession {
  const Ctor = window.SpeechRecognition ?? window.webkitSpeechRecognition;
  if (!Ctor) {
    cb.onError('Live captions need Chrome. Recording still works.');
    return { stop() {} };
  }

  let stopped = false;
  const rec = new Ctor();
  rec.lang = 'th-TH';
  rec.continuous = true;
  rec.interimResults = true;

  rec.onresult = (e) => {
    let interim = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const r = e.results[i];
      if (r.isFinal) cb.onFinal(r[0].transcript);
      else interim += r[0].transcript;
    }
    cb.onInterim(interim);
  };

  rec.onerror = (e) => {
    if (stopped || e.error === 'no-speech' || e.error === 'aborted') return;
    if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
      cb.onError('Microphone blocked for live captions. Recording still works.');
      stopped = true;
    } else if (e.error === 'network') {
      cb.onError('Live captions lost network. Recording still works.');
    }
  };

  // Chrome ends sessions on its own schedule — restart while we're live
  rec.onend = () => {
    if (stopped) return;
    try {
      rec.start();
    } catch {
      /* already starting */
    }
  };

  rec.start();

  return {
    stop() {
      stopped = true;
      rec.onend = null;
      try {
        rec.stop();
      } catch {
        /* already stopped */
      }
    },
  };
}
