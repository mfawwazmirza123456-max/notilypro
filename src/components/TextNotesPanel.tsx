import React, { useRef, useState } from 'react';
import { Check, Copy, FileText, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { filterTextNotes, type TextNote } from '../utils/notes';

interface TextNotesPanelProps {
  notes: TextNote[];
  onAddNote: (text: string) => void;
  onUpdateNote: (id: string, nextText: string) => void;
  onDeleteNote: (id: string) => void;
  onLoadSamples: () => void;
}

export const TextNotesPanel: React.FC<TextNotesPanelProps> = ({
  notes,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
  onLoadSamples,
}) => {
  const [draft, setDraft] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingDraft, setEditingDraft] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const filtered = filterTextNotes(notes, searchQuery);
  const hasSearch = searchQuery.trim().length > 0;

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const clean = draft.trim();
    if (!clean) return;
    onAddNote(clean);
    setDraft('');
    inputRef.current?.focus();
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1500);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const startEditing = (note: TextNote) => {
    setEditingId(note.id);
    setEditingDraft(note.text);
  };

  const commitEdit = (id: string) => {
    const clean = editingDraft.trim();
    if (!clean) return;
    onUpdateNote(id, clean);
    setEditingId(null);
    setEditingDraft('');
  };

  return (
    <section
      aria-labelledby="text-notes-heading"
      className="bg-white dark:bg-[#131923] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 flex flex-col gap-5"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <FileText className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0" aria-hidden="true" />
          <h2
            id="text-notes-heading"
            className="font-display text-lg font-semibold tracking-tight text-slate-950 dark:text-slate-50"
          >
            Text Notes
          </h2>
        </div>
        <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
          {hasSearch
            ? `${filtered.length} of ${notes.length}`
            : `${notes.length} ${notes.length === 1 ? 'note' : 'notes'}`}
        </span>
      </div>

      <form onSubmit={handleSubmit}>
        <label htmlFor="textNoteInput" className="sr-only">
          Write a text note
        </label>
        <div className="flex flex-col sm:flex-row gap-2.5 items-stretch">
          <textarea
            id="textNoteInput"
            ref={inputRef}
            rows={1}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit();
              }
            }}
            placeholder="Write a text note... (Enter to save)"
            className="flex-1 min-w-0 min-h-[44px] resize-none rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-[#0B0F17] px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500/70 focus:border-transparent transition-shadow"
          />
          <button
            id="saveTextBtn"
            type="submit"
            disabled={!draft.trim()}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 dark:bg-sky-500 dark:hover:bg-sky-400 disabled:opacity-45 disabled:cursor-not-allowed text-white dark:text-slate-950 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Save Text Note</span>
          </button>
        </div>
      </form>

      <div className="flex items-center gap-2 pb-4 border-b border-slate-200 dark:border-slate-800/80">
        <div className="relative flex-1 min-w-0">
          <Search
            className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <label htmlFor="textSearchInput" className="sr-only">
            Search text notes by number or text
          </label>
          <input
            id="textSearchInput"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by # or text (e.g. 1, #2, coffee)..."
            className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-[#0B0F17] pl-9 pr-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500/70 focus:border-transparent"
          />
        </div>
        <button
          id="clearTextSearchBtn"
          type="button"
          onClick={() => setSearchQuery('')}
          disabled={!hasSearch}
          className="min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-100 dark:bg-[#0B0F17] hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-45 disabled:cursor-not-allowed text-slate-700 dark:text-slate-200 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Clear
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="py-10 px-4 text-center">
          {notes.length === 0 ? (
            <div className="space-y-3">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                No text notes yet
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
                Type a quick thought above and press Enter. Every note gets a sequential # for instant lookup.
              </p>
              <button
                type="button"
                onClick={onLoadSamples}
                className="inline-flex items-center px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Load Sample Notes
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                No text notes match &ldquo;{searchQuery.trim()}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="inline-flex items-center px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                Clear search
              </button>
            </div>
          )}
        </div>
      ) : (
        <ol
          id="textNotesList"
          data-testid="text-notes-list"
          className="divide-y divide-slate-200/80 dark:divide-slate-800/80 m-0 p-0 list-none -mt-2"
        >
          {filtered.map(({ item, num }) => {
            const isEditing = editingId === item.id;
            const isCopied = copiedId === item.id;
            return (
              <li
                key={item.id}
                value={num}
                className="group py-3.5 first:pt-2 last:pb-1 transition-colors"
              >
                <div className="flex items-center justify-between gap-3 mb-1.5">
                  <div className="flex items-center gap-2 font-mono text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-sky-600 dark:text-sky-400">
                      Note #{num}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{item.time}</span>
                  </div>

                  <div className="flex items-center gap-1 opacity-100 sm:opacity-75 sm:group-hover:opacity-100 sm:focus-within:opacity-100 transition-opacity">
                    {!isEditing && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleCopy(item.id, item.text)}
                          aria-label={`Copy Note #${num}`}
                          className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        >
                          {isCopied ? (
                            <Check className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => startEditing(item)}
                          aria-label={`Edit Note #${num}`}
                          className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => onDeleteNote(item.id)}
                      aria-label={`Delete Note #${num}`}
                      className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {isEditing ? (
                  <div className="space-y-2">
                    <textarea
                      rows={2}
                      value={editingDraft}
                      onChange={(e) => setEditingDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          commitEdit(item.id);
                        } else if (e.key === 'Escape') {
                          setEditingId(null);
                        }
                      }}
                      aria-label={`Edit text for Note #${num}`}
                      className="w-full resize-none rounded-lg border border-sky-500 bg-white dark:bg-[#0B0F17] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none"
                    />
                    <div className="flex items-center gap-2 justify-end">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Cancel</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => commitEdit(item.id)}
                        disabled={!editingDraft.trim()}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold disabled:opacity-45 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Save</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-[15px] leading-relaxed text-slate-900 dark:text-slate-100 whitespace-pre-wrap break-words">
                    {item.text}
                  </p>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
};
