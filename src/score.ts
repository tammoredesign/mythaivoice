import { createContext, useContext } from 'react';
import type { Stats } from './lib/db';

export interface ScoreValue {
  stats: Stats;
  refresh(): Promise<void>;
}

export const ScoreContext = createContext<ScoreValue>({
  stats: { notes: 0, words: 0, hi: 0 },
  refresh: async () => {},
});

export function useScore(): ScoreValue {
  return useContext(ScoreContext);
}
