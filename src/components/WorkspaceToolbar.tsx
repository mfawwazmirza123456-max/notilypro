import React, { useState } from 'react';
import { ListPlus, Moon, Sun, Trash2 } from 'lucide-react';
import type { ThemeMode } from '../utils/storage';
import type { WorkspaceView } from './TopBar';

interface WorkspaceToolbarProps {
  textCount: number;
  voiceCount: number;
  downloadStatus: string;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onLoadSamples: () => void;
  onClearAll: () => void;
  activeView: WorkspaceView;
  onSelectView: (view: WorkspaceView) => void;
}

export const WorkspaceToolbar: React.FC<WorkspaceToolbarProps> = ({
  textCount,
  voiceCount,
  downloadStatus,
  theme,
  onToggleTheme,
  onLoadSamples,
  onClearAll,
  activeView,
  onSelectView,
}) => {
  const [confirmClear, setConfirmClear] = useState(false);

  const hasNotes = textCount > 0 || voiceCount > 0;

  return (
    <section
      aria-label="Notebook overview and controls"
      className="max-w-6xl mx-auto w-full px-4 sm:px-6 pt-6 pb-2"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800/80">
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-slate-50 text-balance">
            Field Notebook &amp; Voice Memos
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Numbered text notes (search by # or text) and voice notes (search by # only).
          </p>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs text-slate-500 dark:text-slate-400 pt-0.5">
            <span>
              {textCount} {textCount === 1 ? 'text note' : 'text notes'}
            </span>
            <span aria-hidden="true" className="text-slate-400 dark:text-slate-600">
              ·
            </span>
            <span>
              {voiceCount} {voiceCount === 1 ? 'voice clip' : 'voice clips'}
            </span>
            {downloadStatus && (
              <>
                <span aria-hidden="true" className="text-slate-400 dark:text-slate-600">
                  ·
                </span>
                <span
                  id="downloadStatus"
                  role="status"
                  className="font-sans font-medium text-sky-600 dark:text-sky-400"
                >
                  {downloadStatus}
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Mobile-only view switcher */}
          <div
            role="group"
            aria-label="Filter sections"
            className="flex sm:hidden items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
          >
            {(['all', 'text', 'voice'] as const).map((view) => (
              <button
                key={view}
                type="button"
                onClick={() => onSelectView(view)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  activeView === view
                    ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {view === 'all' ? 'All' : view === 'text' ? 'Text' : 'Voice'}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onLoadSamples}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131923] hover:bg-slate-50 dark:hover:bg-slate-800/80 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ListPlus className="w-3.5 h-3.5 text-sky-500" aria-hidden="true" />
            <span>Load Sample Notes</span>
          </button>

          {hasNotes && (
            confirmClear ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setConfirmClear(false);
                  }}
                  className="px-3 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Confirm Clear All
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131923] hover:border-rose-300 dark:hover:border-rose-900/80 hover:text-rose-600 dark:hover:text-rose-400 text-slate-600 dark:text-slate-300 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Clear All</span>
              </button>
            )
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
            }
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131923] hover:bg-slate-50 dark:hover:bg-slate-800/80 text-slate-700 dark:text-slate-200 transition-colors shrink-0 cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </section>
  );
};
