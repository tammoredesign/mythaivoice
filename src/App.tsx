import { useCallback, useEffect, useState } from 'react';
import { HashRouter, Link, NavLink, Route, Routes } from 'react-router-dom';
import { totalStats, type Stats } from './lib/db';
import { formatScore } from './lib/words';
import { ScoreContext } from './score';
import { IconGear, IconMic, IconNotes } from './components/Icons';
import { RecordScreen } from './screens/RecordScreen';
import { NotesScreen } from './screens/NotesScreen';
import { NoteScreen } from './screens/NoteScreen';
import { SettingsScreen } from './screens/SettingsScreen';

export default function App() {
  const [stats, setStats] = useState<Stats>({ notes: 0, words: 0, hi: 0 });

  const refresh = useCallback(async () => {
    setStats(await totalStats());
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return (
    <ScoreContext.Provider value={{ stats, refresh }}>
      <HashRouter>
        <div className="shell">
          <header className="marquee">
            <Link to="/" className="marquee__logo" aria-label="MyThaiVoice — record">
              <span className="marquee__my">MY</span>
              <span className="marquee__thai">THAI</span>
              <span className="marquee__voice">VOICE</span>
            </Link>
            <div className="marquee__score" title="Total words captured">
              <span className="px-label">Score</span>
              <span className="marquee__digits">{formatScore(stats.words)}</span>
            </div>
          </header>

          <main className="shell__main">
            <Routes>
              <Route path="/" element={<RecordScreen />} />
              <Route path="/notes" element={<NotesScreen />} />
              <Route path="/notes/:id" element={<NoteScreen />} />
              <Route path="/options" element={<SettingsScreen />} />
            </Routes>
          </main>

          <nav className="deck" aria-label="Main">
            <NavLink to="/" end className="deck__key">
              <IconMic size={18} />
              <span>Rec</span>
            </NavLink>
            <NavLink to="/notes" className="deck__key">
              <IconNotes size={18} />
              <span>Notes</span>
            </NavLink>
            <NavLink to="/options" className="deck__key">
              <IconGear size={18} />
              <span>Options</span>
            </NavLink>
          </nav>
        </div>
      </HashRouter>
    </ScoreContext.Provider>
  );
}
