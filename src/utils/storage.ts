import type { TextNote, VoiceNote } from './notes';

const DB_NAME = 'notily_db';
const DB_VERSION = 1;
const STORE_TEXT = 'text_notes';
const STORE_VOICE = 'voice_notes';
const LS_TEXT_KEY = 'notily_text_notes_v1';
const LS_THEME_KEY = 'notily_theme_v1';

export type ThemeMode = 'dark' | 'light';

export function loadThemePreference(): ThemeMode {
  try {
    const saved = localStorage.getItem(LS_THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore
  }
  return 'dark';
}

export function saveThemePreference(theme: ThemeMode): void {
  try {
    localStorage.setItem(LS_THEME_KEY, theme);
  } catch {
    // ignore
  }
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_TEXT)) {
        db.createObjectStore(STORE_TEXT, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_VOICE)) {
        db.createObjectStore(STORE_VOICE, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function loadTextNotes(): Promise<TextNote[]> {
  try {
    const db = await openDb();
    const notes = await new Promise<TextNote[]>((resolve, reject) => {
      const tx = db.transaction(STORE_TEXT, 'readonly');
      const store = tx.objectStore(STORE_TEXT);
      const req = store.getAll();
      req.onsuccess = () => resolve((req.result as TextNote[]) ?? []);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (notes.length > 0) {
      return notes.sort((a, b) => a.createdAt - b.createdAt);
    }
  } catch {
    // fallback to localStorage
  }

  try {
    const raw = localStorage.getItem(LS_TEXT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
}

export async function saveTextNotes(notes: TextNote[]): Promise<void> {
  try {
    localStorage.setItem(LS_TEXT_KEY, JSON.stringify(notes));
  } catch {
    // ignore quota errors
  }

  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_TEXT, 'readwrite');
      const store = tx.objectStore(STORE_TEXT);
      store.clear();
      for (const note of notes) {
        store.put(note);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // ignore if IndexedDB is blocked
  }
}

export async function loadVoiceNotes(): Promise<VoiceNote[]> {
  try {
    const db = await openDb();
    const notes = await new Promise<VoiceNote[]>((resolve, reject) => {
      const tx = db.transaction(STORE_VOICE, 'readonly');
      const store = tx.objectStore(STORE_VOICE);
      const req = store.getAll();
      req.onsuccess = () => resolve((req.result as VoiceNote[]) ?? []);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return notes.sort((a, b) => a.createdAt - b.createdAt);
  } catch {
    return [];
  }
}

export async function saveVoiceNotes(notes: VoiceNote[]): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_VOICE, 'readwrite');
      const store = tx.objectStore(STORE_VOICE);
      store.clear();
      for (const note of notes) {
        store.put(note);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // ignore
  }
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to encode audio blob'));
      }
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}
