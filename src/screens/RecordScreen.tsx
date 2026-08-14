import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createRecorder, type Recorder } from '../lib/recorder';
import {
  startLiveThai,
  webSpeechSupported,
  type LiveSession,
} from '../lib/stt/webspeech';
import { transcribeWhisper } from '../lib/stt/whisper';
import { loadSettings } from '../lib/settings';
import { putNote, type Note } from '../lib/db';
import { countWords, formatDuration, formatScore } from '../lib/words';
import { useScore } from '../score';
import { LevelMeter } from '../components/LevelMeter';
import { IconMic, IconPac, IconStop } from '../components/Icons';
import './record.css';

type Phase = 'idle' | 'live' | 'finishing';

export function RecordScreen() {
  const navigate = useNavigate();
  const { stats, refresh } = useScore();

  const [phase, setPhase] = useState<Phase>('idle');
  const [finals, setFinals] = useState('');
  const [interim, setInterim] = useState('');
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState('');
  const [liveNote, setLiveNote] = useState('');
  const [finishMsg, setFinishMsg] = useState('Saving');

  const recorderRef = useRef<Recorder | null>(null);
  const sessionRef = useRef<LiveSession | null>(null);
  const finalsRef = useRef<string[]>([]);
  const interimRef = useRef('');
  const phaseRef = useRef<Phase>('idle');
  phaseRef.current = phase;

  const liveText = (finals + ' ' + interim).trim();
  const liveWords = countWords(liveText);

  const start = useCallback(async () => {
    setError('');
    setLiveNote('');
    let rec: Recorder;
    try {
      rec = await createRecorder(loadSettings().micDeviceId || undefined);
    } catch {
      setError('Microphone blocked. Allow mic access for this site, then press again.');
      return;
    }
    recorderRef.current = rec;
    finalsRef.current = [];
    interimRef.current = '';
    setFinals('');
    setInterim('');
    setElapsed(0);
    rec.start();
    setPhase('live');

    if (webSpeechSupported()) {
      sessionRef.current = startLiveThai({
        onFinal: (t) => {
          finalsRef.current.push(t.trim());
          setFinals(finalsRef.current.join(' '));
          interimRef.current = '';
          setInterim('');
        },
        onInterim: (t) => {
          interimRef.current = t;
          setInterim(t);
        },
        onError: (m) => setLiveNote(m),
      });
    } else {
      setLiveNote('Live captions need Chrome — your voice still records.');
    }
  }, []);

  const stop = useCallback(async () => {
    const rec = recorderRef.current;
    if (!rec || phaseRef.current !== 'live') return;
    setPhase('finishing');
    setFinishMsg('Saving');
    sessionRef.current?.stop();
    sessionRef.current = null;

    const { blob, durationMs } = await rec.stop();
    rec.dispose();
    recorderRef.current = null;

    let raw = [...finalsRef.current, interimRef.current].join(' ').trim();
    let engine: Note['sttEngine'] = raw ? 'webspeech' : 'none';

    const settings = loadSettings();
    if (settings.sttEngine === 'whisper' && settings.openaiKey) {
      setFinishMsg('Transcribing');
      try {
        const t = await transcribeWhisper(blob, settings.openaiKey);
        if (t.trim()) {
          raw = t.trim();
          engine = 'whisper';
        }
      } catch {
        // keep the live-caption text; note stays usable
      }
    }

    const note: Note = {
      id: crypto.randomUUID(),
      createdAt: Date.now(),
      durationMs,
      audio: blob,
      rawThai: raw,
      sttEngine: engine,
      wordCount: countWords(raw),
    };
    await putNote(note);
    await refresh();
    navigate(`/notes/${note.id}`, { state: { fresh: true } });
  }, [navigate, refresh]);

  // timer
  useEffect(() => {
    if (phase !== 'live') return;
    const t0 = performance.now();
    const id = window.setInterval(
      () => setElapsed(performance.now() - t0),
      250,
    );
    return () => window.clearInterval(id);
  }, [phase]);

  // space bar toggles, desktop delight
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || e.repeat) return;
      const t = e.target as HTMLElement;
      if (t.closest('button, input, textarea, select, a')) return;
      e.preventDefault();
      if (phaseRef.current === 'idle') void start();
      else if (phaseRef.current === 'live') void stop();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [start, stop]);

  // leaving the screen mid-recording: shut everything down
  useEffect(
    () => () => {
      sessionRef.current?.stop();
      recorderRef.current?.dispose();
    },
    [],
  );

  // keep the live panel pinned to the newest words
  const liveRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = liveRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [finals, interim]);

  const getBands = useCallback(
    (n: number) => recorderRef.current?.getBands(n) ?? new Array(n).fill(0),
    [],
  );

  if (phase === 'finishing') {
    return (
      <section className="rec rec--finishing">
        <Chomper />
        <p className="rec__finish-msg">{finishMsg}…</p>
      </section>
    );
  }

  if (phase === 'live') {
    return (
      <section className="rec rec--live">
        <div className="rec__status">
          <span className="rec__dot" aria-hidden="true" />
          <span className="rec__status-label">Rec</span>
          <span className="rec__timer">{formatDuration(elapsed)}</span>
          <span className="rec__words px-label">
            Words {formatScore(liveWords)}
          </span>
        </div>

        <LevelMeter getBands={getBands} active />

        <div
          className="rec-live px-panel px-panel--sunken"
          ref={liveRef}
          aria-live="polite"
        >
          {liveText ? (
            <>
              <span className="rec-live__final">{finals}</span>{' '}
              <span className="rec-live__interim">{interim}</span>
            </>
          ) : (
            <span className="rec-live__waiting">ฟังอยู่…</span>
          )}
          <Chomper inline />
        </div>
        {liveNote && <p className="rec__note px-label">{liveNote}</p>}

        <button type="button" className="px-btn px-btn--danger rec-stop" onClick={stop}>
          <IconStop size={16} />
          Stop
        </button>
      </section>
    );
  }

  return (
    <section className="rec rec--idle">
      <p className="rec__eyebrow px-label">Insert idea</p>

      <button
        type="button"
        className="rec-btn"
        onClick={start}
        aria-label="Start recording"
      >
        <IconMic size={40} />
        <span>Rec</span>
      </button>

      <p className="rec__prompt">Press to speak</p>
      <p className="rec__thai">พูดเลย — เดี๋ยวจัดให้เป็นสคริปต์</p>

      {error && <p className="rec__error">{error}</p>}

      {stats.notes > 0 && (
        <p className="rec__hiscore px-label">
          Hi-score {formatScore(stats.hi)} words in one note
        </p>
      )}
    </section>
  );
}

/** Pac chomping a pellet trail — the "I'm listening" sprite. */
function Chomper({ inline = false }: { inline?: boolean }) {
  return (
    <span className={`chomp${inline ? ' chomp--inline' : ''}`} aria-hidden="true">
      <span className="chomp__pellet" />
      <span className="chomp__pellet" />
      <span className="chomp__pellet" />
      <span className="chomp__pac">
        <span className="chomp__frame chomp__frame--closed">
          <IconPac size={inline ? 16 : 28} />
        </span>
        <span className="chomp__frame chomp__frame--open">
          <IconPac size={inline ? 16 : 28} open />
        </span>
      </span>
    </span>
  );
}
