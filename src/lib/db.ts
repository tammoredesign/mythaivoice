import { openDB, type DBSchema, type IDBPDatabase } from 'idb';

export interface Note {
  id: string;
  createdAt: number;
  durationMs: number;
  audio?: Blob;
  rawThai: string;
  thaiScript?: string;
  englishScript?: string;
  sttEngine: 'webspeech' | 'whisper' | 'none';
  wordCount: number;
}

interface MTVSchema extends DBSchema {
  notes: {
    key: string;
    value: Note;
    indexes: { 'by-created': number };
  };
}

let dbPromise: Promise<IDBPDatabase<MTVSchema>> | null = null;

function db(): Promise<IDBPDatabase<MTVSchema>> {
  dbPromise ??= openDB<MTVSchema>('mythaivoice', 1, {
    upgrade(d) {
      const store = d.createObjectStore('notes', { keyPath: 'id' });
      store.createIndex('by-created', 'createdAt');
    },
  });
  return dbPromise;
}

export async function putNote(note: Note): Promise<void> {
  await (await db()).put('notes', note);
}

export async function getNote(id: string): Promise<Note | undefined> {
  return (await db()).get('notes', id);
}

/** Newest first. */
export async function listNotes(): Promise<Note[]> {
  const all = await (await db()).getAllFromIndex('notes', 'by-created');
  return all.reverse();
}

export async function deleteNote(id: string): Promise<void> {
  await (await db()).delete('notes', id);
}

export async function eraseAll(): Promise<void> {
  await (await db()).clear('notes');
}

export interface Stats {
  notes: number;
  words: number;
  hi: number;
}

export async function totalStats(): Promise<Stats> {
  const all = await (await db()).getAll('notes');
  let words = 0;
  let hi = 0;
  for (const n of all) {
    words += n.wordCount;
    if (n.wordCount > hi) hi = n.wordCount;
  }
  return { notes: all.length, words, hi };
}
