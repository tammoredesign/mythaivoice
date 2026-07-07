import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { listNotes, type Note } from '../lib/db';
import { firstWords, formatDuration, formatScore } from '../lib/words';
import { IconPac } from '../components/Icons';
import './notes.css';

export function NotesScreen() {
  const [notes, setNotes] = useState<Note[] | null>(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    void listNotes().then(setNotes);
  }, []);

  const shown = useMemo(() => {
    if (!notes) return [];
    const q = query.trim();
    if (!q) return notes;
    return notes.filter((n) =>
      [n.rawThai, n.thaiScript, n.englishScript]
        .join(' ')
        .toLowerCase()
        .includes(q.toLowerCase()),
    );
  }, [notes, query]);

  if (notes === null) return null;

  return (
    <section className="notes">
      <header className="notes__head">
        <h1 className="notes__title">
          Notes <span className="notes__count">×{notes.length}</span>
        </h1>
        {notes.length > 0 && (
          <input
            type="search"
            className="notes__search"
            placeholder="ค้นหา / search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search notes"
          />
        )}
      </header>

      {notes.length === 0 && (
        <div className="notes__empty px-panel">
          <IconPac size={28} className="notes__empty-pac" />
          <p className="notes__empty-thai">พูดเลย</p>
          <p className="notes__empty-hint">
            Press <strong>REC</strong> and just talk. Your notes land here.
          </p>
          <Link to="/" className="px-btn">
            Record a note
          </Link>
        </div>
      )}

      {notes.length > 0 && shown.length === 0 && (
        <p className="notes__none">Nothing matches “{query}”.</p>
      )}

      <ul className="notes__list">
        {shown.map((n) => (
          <li key={n.id}>
            <Link to={`/notes/${n.id}`} className="note-card px-panel">
              <div className="note-card__meta">
                <span className="px-label">
                  {new Date(n.createdAt).toLocaleDateString('en-NZ', {
                    day: '2-digit',
                    month: 'short',
                  })}{' '}
                  {new Date(n.createdAt).toLocaleTimeString('en-NZ', {
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: false,
                  })}
                </span>
                <span className="px-label">
                  {formatDuration(n.durationMs)} ·{' '}
                  {formatScore(n.wordCount, 4)} w
                </span>
              </div>
              <p className="note-card__preview">
                {n.rawThai ? firstWords(n.rawThai, 14) : '— no transcript —'}
              </p>
              <div className="note-card__badges" aria-hidden="true">
                {n.thaiScript && <span className="note-card__badge note-card__badge--th">TH</span>}
                {n.englishScript && <span className="note-card__badge note-card__badge--en">EN</span>}
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
