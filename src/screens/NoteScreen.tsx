import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { deleteNote, getNote, putNote, type Note } from '../lib/db';
import { loadSettings } from '../lib/settings';
import { makeScript } from '../lib/ai';
import { transcribeWhisper } from '../lib/stt/whisper';
import { countWords, formatDuration } from '../lib/words';
import { useScore } from '../score';
import { CopyButton } from '../components/CopyButton';
import { PixelAudio } from '../components/PixelAudio';
import { TwoStepButton } from '../components/TwoStepButton';
import { IconBack, IconRefresh, IconSpark, IconTrash } from '../components/Icons';
import './note.css';

export function NoteScreen() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { refresh } = useScore();

  const [note, setNote] = useState<Note | null | 'missing'>(null);
  const [busy, setBusy] = useState<'script' | 'whisper' | null>(null);
  const [error, setError] = useState('');

  const settings = loadSettings();

  useEffect(() => {
    if (!id) return;
    void getNote(id).then((n) => setNote(n ?? 'missing'));
  }, [id]);

  // debounced autosave for raw-text edits
  const saveTimer = useRef(0);
  const pendingRef = useRef<Note | null>(null);
  const scheduleSave = (n: Note) => {
    setNote(n);
    pendingRef.current = n;
    window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      pendingRef.current = null;
      void putNote(n).then(refresh);
    }, 500);
  };
  useEffect(
    () => () => {
      window.clearTimeout(saveTimer.current);
      if (pendingRef.current) void putNote(pendingRef.current).then(refresh);
    },
    [refresh],
  );

  if (note === null) return null;

  if (note === 'missing') {
    return (
      <section className="note">
        <BackLink />
        <p className="note__missing">This note is gone.</p>
      </section>
    );
  }

  const runScript = async () => {
    setError('');
    setBusy('script');
    try {
      const result = await makeScript(note.rawThai, loadSettings());
      const updated: Note = {
        ...note,
        thaiScript: result.thai,
        englishScript: result.english,
      };
      await putNote(updated);
      setNote(updated);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Script failed — try again.');
    } finally {
      setBusy(null);
    }
  };

  const runWhisper = async () => {
    if (!note.audio) return;
    setError('');
    setBusy('whisper');
    try {
      const text = await transcribeWhisper(note.audio, loadSettings().openaiKey);
      const updated: Note = {
        ...note,
        rawThai: text.trim(),
        wordCount: countWords(text),
        sttEngine: 'whisper',
      };
      await putNote(updated);
      await refresh();
      setNote(updated);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Transcription failed.');
    } finally {
      setBusy(null);
    }
  };

  const remove = async () => {
    await deleteNote(note.id);
    await refresh();
    navigate('/notes');
  };

  const engineTag =
    note.sttEngine === 'whisper'
      ? 'Whisper'
      : note.sttEngine === 'webspeech'
        ? 'Live'
        : 'No text';

  const canWhisper = Boolean(settings.openaiKey && note.audio);
  const hasScripts = Boolean(note.thaiScript || note.englishScript);

  return (
    <section className="note">
      <BackLink />

      <div className="note__meta">
        <span className="px-label">
          {new Date(note.createdAt).toLocaleString('en-NZ', {
            day: '2-digit',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
          })}
        </span>
        <span className="px-label">
          {formatDuration(note.durationMs)} · {note.wordCount} w · {engineTag}
        </span>
      </div>

      {note.audio && (
        <PixelAudio blob={note.audio} durationMs={note.durationMs} />
      )}

      <div className="note__section">
        <div className="note__section-head">
          <h2 className="note__section-title">
            Raw <span className="note__section-title-thai">· ต้นฉบับ</span>
          </h2>
          <div className="note__section-actions">
            {canWhisper && (
              <TwoStepButton
                label={busy === 'whisper' ? 'Working…' : 'Re-transcribe'}
                armedLabel="Overwrite?"
                onConfirm={runWhisper}
                icon={<IconRefresh size={12} />}
              />
            )}
            <CopyButton text={note.rawThai} />
          </div>
        </div>
        <textarea
          className="note__raw px-panel px-panel--sunken"
          value={note.rawThai}
          placeholder="ไม่มีข้อความ — พิมพ์เองได้ หรือ re-transcribe จากเสียง"
          onChange={(e) =>
            scheduleSave({
              ...note,
              rawThai: e.target.value,
              wordCount: countWords(e.target.value),
            })
          }
        />
      </div>

      <div className="note__make">
        <button
          type="button"
          className="px-btn note__make-btn"
          onClick={runScript}
          disabled={busy !== null || !note.rawThai.trim() || !settings.anthropicKey}
        >
          <IconSpark size={14} />
          {busy === 'script'
            ? 'Cooking…'
            : hasScripts
              ? 'Remake script'
              : 'Make script'}
        </button>
        {!settings.anthropicKey && (
          <p className="note__hint">
            Add your Anthropic key in <Link to="/options">OPTIONS</Link> to make
            scripts.
          </p>
        )}
        {error && <p className="note__error">{error}</p>}
      </div>

      {hasScripts && (
        <div className="note__scripts">
          <div className="script-panel px-panel script-panel--th">
            <div className="note__section-head">
              <h2 className="script-panel__title script-panel__title--th">
                Thai script
              </h2>
              <CopyButton text={note.thaiScript ?? ''} />
            </div>
            <p className="script-panel__body">{note.thaiScript}</p>
          </div>
          <div className="script-panel px-panel script-panel--en">
            <div className="note__section-head">
              <h2 className="script-panel__title script-panel__title--en">
                English script
              </h2>
              <CopyButton text={note.englishScript ?? ''} />
            </div>
            <p className="script-panel__body">{note.englishScript}</p>
          </div>
        </div>
      )}

      <div className="note__danger">
        <TwoStepButton
          label="Delete note"
          armedLabel="Sure? Gone forever"
          onConfirm={remove}
          icon={<IconTrash size={12} />}
        />
      </div>
    </section>
  );
}

function BackLink() {
  return (
    <Link to="/notes" className="note__back px-label">
      <IconBack size={10} /> Notes
    </Link>
  );
}
