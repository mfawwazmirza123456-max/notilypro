import React, { useEffect, useRef, useState } from 'react';
import {
  Download,
  Mic,
  Pause,
  Play,
  Search,
  Square,
  Trash2,
  Upload,
  Volume2,
} from 'lucide-react';
import { filterVoiceNotes, formatDuration, type VoiceNote } from '../utils/notes';
import { blobToDataUrl } from '../utils/storage';

interface VoiceClipPlayerProps {
  note: VoiceNote;
  num: number;
  onDelete: (id: string) => void;
}

const VoiceClipPlayer: React.FC<VoiceClipPlayerProps> = ({
  note,
  num,
  onDelete,
}) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(note.durationSec || 0);
  const [playbackRate, setPlaybackRate] = useState<1 | 1.5 | 2>(1);

  const togglePlay = async () => {
    const el = audioRef.current;
    if (!el) return;
    if (el.paused) {
      try {
        await el.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    } else {
      el.pause();
      setIsPlaying(false);
    }
  };

  const cycleSpeed = () => {
    const next: 1 | 1.5 | 2 =
      playbackRate === 1 ? 1.5 : playbackRate === 1.5 ? 2 : 1;
    setPlaybackRate(next);
    if (audioRef.current) {
      audioRef.current.playbackRate = next;
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    setCurrentTime(val);
    if (audioRef.current) {
      audioRef.current.currentTime = val;
    }
  };

  const effectiveDuration =
    Number.isFinite(duration) && duration > 0 ? duration : note.durationSec || 0;

  return (
    <li
      value={num}
      className="group py-3.5 first:pt-2 last:pb-1 transition-colors"
    >
      <audio
        ref={audioRef}
        src={note.dataUrl}
        preload="metadata"
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setDuration(d);
        }}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onEnded={() => {
          setIsPlaying(false);
          setCurrentTime(0);
        }}
        onPause={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
      />

      <div className="flex items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2 font-mono text-xs text-slate-500 dark:text-slate-400">
          <span className="font-semibold text-sky-600 dark:text-sky-400">
            Voice Note #{num}
          </span>
          <span aria-hidden="true">·</span>
          <span>{note.time}</span>
          {effectiveDuration > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span>{formatDuration(effectiveDuration)}</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={cycleSpeed}
            aria-label={`Playback speed for Voice Note #${num}`}
            className="px-2 py-1 rounded-md font-mono text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {playbackRate}x
          </button>
          <a
            href={note.dataUrl}
            download={`notily-voice-${num}.${note.mimeType.includes('wav') ? 'wav' : 'webm'}`}
            aria-label={`Download Voice Note #${num}`}
            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
          <button
            type="button"
            onClick={() => onDelete(note.id)}
            aria-label={`Delete Voice Note #${num}`}
            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={
            isPlaying ? `Pause Voice Note #${num}` : `Play Voice Note #${num}`
          }
          className="w-10 h-10 rounded-full bg-sky-600 hover:bg-sky-500 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
        >
          {isPlaying ? (
            <Pause className="w-4 h-4 fill-current" aria-hidden="true" />
          ) : (
            <Play className="w-4 h-4 fill-current ml-0.5" aria-hidden="true" />
          )}
        </button>

        <div className="flex-1 min-w-0 flex items-center gap-2.5">
          <span className="font-mono text-xs text-slate-500 dark:text-slate-400 w-9 shrink-0">
            {formatDuration(currentTime)}
          </span>
          <input
            type="range"
            min={0}
            max={effectiveDuration > 0 ? effectiveDuration : 1}
            step={0.05}
            value={Math.min(currentTime, effectiveDuration || 1)}
            onChange={handleSeek}
            aria-label={`Seek Voice Note #${num}`}
            className="flex-1 min-w-0 accent-sky-500 cursor-pointer h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg"
          />
          <span className="font-mono text-xs text-slate-500 dark:text-slate-400 w-9 text-right shrink-0">
            {formatDuration(effectiveDuration)}
          </span>
        </div>
      </div>
    </li>
  );
};

interface VoiceNotesPanelProps {
  notes: VoiceNote[];
  onAddVoiceNote: (note: Omit<VoiceNote, 'id' | 'createdAt' | 'time'>) => void;
  onDeleteVoiceNote: (id: string) => void;
}

export const VoiceNotesPanel: React.FC<VoiceNotesPanelProps> = ({
  notes,
  onAddVoiceNote,
  onDeleteVoiceNote,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [voiceStatus, setVoiceStatus] = useState('');

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<number | null>(null);
  const startMsRef = useRef<number>(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filterResult = filterVoiceNotes(notes, searchQuery);
  const hasSearch = searchQuery.trim().length > 0;

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      audioCtxRef.current?.close().catch(() => {});
    };
  }, []);

  const stopVisualizer = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
  };

  const startVisualizer = (stream: MediaStream) => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      const draw = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const c2d = canvas.getContext('2d');
        if (!c2d) return;

        analyser.getByteFrequencyData(dataArray);
        const w = canvas.width;
        const h = canvas.height;
        c2d.clearRect(0, 0, w, h);

        const bars = 24;
        const gap = 3;
        const barW = Math.max(2, (w - gap * (bars - 1)) / bars);

        for (let i = 0; i < bars; i++) {
          const val = dataArray[i % dataArray.length] / 255;
          const barH = Math.max(4, val * (h - 4));
          const x = i * (barW + gap);
          const y = (h - barH) / 2;
          c2d.fillStyle = '#ef4444';
          c2d.fillRect(x, y, barW, barH);
        }
        rafRef.current = requestAnimationFrame(draw);
      };
      rafRef.current = requestAnimationFrame(draw);
    } catch {
      // Web Audio API optional fallback
    }
  };

  const handleRecordStart = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      startMsRef.current = Date.now();
      setRecordingSeconds(0);

      recorder.addEventListener('dataavailable', (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      });

      recorder.addEventListener('stop', async () => {
        const elapsedSec = Math.max(
          1,
          Math.round((Date.now() - startMsRef.current) / 1000)
        );
        const mimeType = recorder.mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const dataUrl = await blobToDataUrl(blob);

        onAddVoiceNote({
          dataUrl,
          mimeType,
          durationSec: elapsedSec,
        });
        setVoiceStatus(`Saved Voice Note #${notes.length + 1}`);

        streamRef.current?.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        stopVisualizer();
      });

      recorder.start();
      setIsRecording(true);
      setVoiceStatus('Recording...');
      startVisualizer(stream);

      timerRef.current = window.setInterval(() => {
        setRecordingSeconds(Math.floor((Date.now() - startMsRef.current) / 1000));
      }, 250);
    } catch {
      setVoiceStatus('Microphone blocked or unavailable.');
    }
  };

  const handleRecordStop = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state === 'recording') {
      recorder.stop();
      setIsRecording(false);
    }
  };

  const handleUploadAudio = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const dataUrl = await blobToDataUrl(file);
      onAddVoiceNote({
        dataUrl,
        mimeType: file.type || 'audio/webm',
        durationSec: 0,
      });
      setVoiceStatus(`Imported Voice Note #${notes.length + 1}`);
    } catch {
      setVoiceStatus('Could not read audio file.');
    }
  };

  return (
    <section
      aria-labelledby="voice-notes-heading"
      className="bg-white dark:bg-[#131923] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 flex flex-col gap-5"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <Volume2 className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0" aria-hidden="true" />
          <h2
            id="voice-notes-heading"
            className="font-display text-lg font-semibold tracking-tight text-slate-950 dark:text-slate-50"
          >
            Voice Notes
          </h2>
        </div>
        <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
          {hasSearch
            ? `${filterResult.items.length} of ${notes.length}`
            : `${notes.length} ${notes.length === 1 ? 'clip' : 'clips'}`}
        </span>
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            id="recordBtn"
            type="button"
            disabled={isRecording}
            onClick={handleRecordStart}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 dark:bg-sky-500 dark:hover:bg-sky-400 disabled:opacity-45 disabled:cursor-not-allowed text-white dark:text-slate-950 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Mic className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Record Voice Note</span>
          </button>

          <button
            id="stopBtn"
            type="button"
            disabled={!isRecording}
            onClick={handleRecordStop}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:bg-slate-100 dark:disabled:bg-slate-800/80 disabled:text-slate-400 dark:disabled:text-slate-500 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Square className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true" />
            <span>Stop &amp; Save</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            onChange={handleUploadAudio}
            className="sr-only"
            aria-label="Upload audio clip"
          />
          <button
            type="button"
            disabled={isRecording}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-[#0B0F17] hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-45 text-slate-700 dark:text-slate-200 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Upload className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Upload Audio</span>
          </button>
        </div>

        {(isRecording || voiceStatus) && (
          <div className="flex items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2.5 min-w-0">
              {isRecording && (
                <span className="font-mono text-xs font-semibold text-rose-600 dark:text-rose-400">
                  {formatDuration(recordingSeconds)}
                </span>
              )}
              <span
                id="voiceStatus"
                role="status"
                className={`text-xs font-medium truncate ${
                  voiceStatus.includes('blocked') || voiceStatus.includes('Could not')
                    ? 'text-rose-600 dark:text-rose-400'
                    : isRecording
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {voiceStatus}
              </span>
            </div>

            {isRecording && (
              <canvas
                ref={canvasRef}
                width={156}
                height={24}
                aria-label="Live microphone waveform"
                className="shrink-0"
              />
            )}
          </div>
        )}
      </div>

      <div className="space-y-1.5 pb-4 border-b border-slate-200 dark:border-slate-800/80">
        <div className="flex items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <Search
              className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="voiceSearchInput" className="sr-only">
              Search voice notes by number only
            </label>
            <input
              id="voiceSearchInput"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by # only (e.g. 1, #2, 2.)..."
              className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-[#0B0F17] pl-9 pr-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500/70 focus:border-transparent"
            />
          </div>
          <button
            id="clearVoiceSearchBtn"
            type="button"
            onClick={() => setSearchQuery('')}
            disabled={!hasSearch}
            className="min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-100 dark:bg-[#0B0F17] hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-45 disabled:cursor-not-allowed text-slate-700 dark:text-slate-200 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Clear
          </button>
        </div>
        {filterResult.isNonNumericQuery && (
          <p className="text-xs text-amber-600 dark:text-amber-400 font-medium pl-1">
            Voice notes search by number only — enter a note number such as 1, #2, or 2.
          </p>
        )}
      </div>

      {filterResult.items.length === 0 ? (
        <div className="py-10 px-4 text-center">
          {notes.length === 0 ? (
            <div className="space-y-2">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                No voice notes yet
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
                Record a memo with your microphone or upload an audio clip. Search clips strictly by note number.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                {filterResult.isNonNumericQuery
                  ? 'Enter a numeric note # to filter voice notes'
                  : `No voice note #${filterResult.targetNum} found`}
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
          id="voiceNotesList"
          data-testid="voice-notes-list"
          className="divide-y divide-slate-200/80 dark:divide-slate-800/80 m-0 p-0 list-none -mt-2"
        >
          {filterResult.items.map(({ item, num }) => (
            <VoiceClipPlayer
              key={item.id}
              note={item}
              num={num}
              onDelete={onDeleteVoiceNote}
            />
          ))}
        </ol>
      )}
    </section>
  );
};
