import { useEffect, useState } from 'react';
import { TopBar, type WorkspaceView } from './components/TopBar';
import { WorkspaceToolbar } from './components/WorkspaceToolbar';
import { TextNotesPanel } from './components/TextNotesPanel';
import { VoiceNotesPanel } from './components/VoiceNotesPanel';
import { buildPortableNotilyHtml } from './utils/exportHtml';
import {
  createSampleWaveDataUrl,
  type TextNote,
  type VoiceNote,
} from './utils/notes';
import {
  loadTextNotes,
  loadThemePreference,
  loadVoiceNotes,
  saveTextNotes,
  saveThemePreference,
  saveVoiceNotes,
  type ThemeMode,
} from './utils/storage';

function makeId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export default function App() {
  const [textNotes, setTextNotes] = useState<TextNote[]>([]);
  const [voiceNotes, setVoiceNotes] = useState<VoiceNote[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [activeView, setActiveView] = useState<WorkspaceView>('all');
  const [downloadStatus, setDownloadStatus] = useState('');
  const [theme, setTheme] = useState<ThemeMode>(() => loadThemePreference());

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveThemePreference(theme);
  }, [theme]);

  useEffect(() => {
    let active = true;
    Promise.all([loadTextNotes(), loadVoiceNotes()]).then(([texts, voices]) => {
      if (!active) return;
      setTextNotes(texts);
      setVoiceNotes(voices);
      setHydrated(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveTextNotes(textNotes);
  }, [textNotes, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    saveVoiceNotes(voiceNotes);
  }, [voiceNotes, hydrated]);

  const handleAddTextNote = (text: string) => {
    const next: TextNote = {
      id: makeId(),
      text,
      time: new Date().toLocaleTimeString(),
      createdAt: Date.now(),
    };
    setTextNotes((prev) => [...prev, next]);
  };

  const handleUpdateTextNote = (id: string, nextText: string) => {
    setTextNotes((prev) =>
      prev.map((note) => (note.id === id ? { ...note, text: nextText } : note))
    );
  };

  const handleDeleteTextNote = (id: string) => {
    setTextNotes((prev) => prev.filter((note) => note.id !== id));
  };

  const handleAddVoiceNote = (
    payload: Omit<VoiceNote, 'id' | 'createdAt' | 'time'>
  ) => {
    const next: VoiceNote = {
      ...payload,
      id: makeId(),
      time: new Date().toLocaleTimeString(),
      createdAt: Date.now(),
    };
    setVoiceNotes((prev) => [...prev, next]);
  };

  const handleDeleteVoiceNote = (id: string) => {
    setVoiceNotes((prev) => prev.filter((note) => note.id !== id));
  };

  const handleLoadSamples = () => {
    const now = Date.now();
    const timeStr = new Date(now).toLocaleTimeString();

    const sampleTexts: TextNote[] = [
      {
        id: makeId(),
        text: 'Pick up espresso beans and oat milk before 5:00 PM',
        time: timeStr,
        createdAt: now,
      },
      {
        id: makeId(),
        text: 'Architecture review: keep numbered search instant for both text and voice clips',
        time: timeStr,
        createdAt: now + 1,
      },
      {
        id: makeId(),
        text: 'Export standalone notily.html archive at the end of the sprint',
        time: timeStr,
        createdAt: now + 2,
      },
    ];

    const sampleVoices: VoiceNote[] = [
      {
        id: makeId(),
        dataUrl: createSampleWaveDataUrl(440, 1.4),
        mimeType: 'audio/wav',
        durationSec: 1,
        time: timeStr,
        createdAt: now + 3,
      },
      {
        id: makeId(),
        dataUrl: createSampleWaveDataUrl(554.37, 1.8),
        mimeType: 'audio/wav',
        durationSec: 2,
        time: timeStr,
        createdAt: now + 4,
      },
    ];

    setTextNotes((prev) => [...prev, ...sampleTexts]);
    setVoiceNotes((prev) => [...prev, ...sampleVoices]);
  };

  const handleClearAll = () => {
    setTextNotes([]);
    setVoiceNotes([]);
  };

  const handleDownloadHtml = () => {
    const html = buildPortableNotilyHtml(textNotes, voiceNotes);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'notily.html';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setDownloadStatus('Downloaded notily.html');
    window.setTimeout(() => {
      setDownloadStatus((prev) =>
        prev === 'Downloaded notily.html' ? '' : prev
      );
    }, 4000);
  };

  return (
    <div
      id="top"
      className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 transition-colors duration-150"
    >
      <TopBar
        activeView={activeView}
        onSelectView={setActiveView}
        onDownloadHtml={handleDownloadHtml}
      />

      <WorkspaceToolbar
        textCount={textNotes.length}
        voiceCount={voiceNotes.length}
        downloadStatus={downloadStatus}
        theme={theme}
        onToggleTheme={() =>
          setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
        }
        onLoadSamples={handleLoadSamples}
        onClearAll={handleClearAll}
        activeView={activeView}
        onSelectView={setActiveView}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6">
        {activeView === 'all' ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            <TextNotesPanel
              notes={textNotes}
              onAddNote={handleAddTextNote}
              onUpdateNote={handleUpdateTextNote}
              onDeleteNote={handleDeleteTextNote}
              onLoadSamples={handleLoadSamples}
            />
            <VoiceNotesPanel
              notes={voiceNotes}
              onAddVoiceNote={handleAddVoiceNote}
              onDeleteVoiceNote={handleDeleteVoiceNote}
            />
          </div>
        ) : activeView === 'text' ? (
          <div className="max-w-3xl mx-auto">
            <TextNotesPanel
              notes={textNotes}
              onAddNote={handleAddTextNote}
              onUpdateNote={handleUpdateTextNote}
              onDeleteNote={handleDeleteTextNote}
              onLoadSamples={handleLoadSamples}
            />
          </div>
        ) : (
          <div className="max-w-3xl mx-auto">
            <VoiceNotesPanel
              notes={voiceNotes}
              onAddVoiceNote={handleAddVoiceNote}
              onDeleteVoiceNote={handleDeleteVoiceNote}
            />
          </div>
        )}
      </main>

      <footer className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 border-t border-slate-200 dark:border-slate-800/80 text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center justify-between gap-2">
        <span>Notily · Local-first numbered notebook stored in your browser</span>
        <span className="font-mono">
          Tip: Search text by # or phrase · Search voice by # only
        </span>
      </footer>
    </div>
  );
}
