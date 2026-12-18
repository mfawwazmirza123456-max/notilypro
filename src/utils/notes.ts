export interface TextNote {
  id: string;
  text: string;
  time: string;
  createdAt: number;
  pinned?: boolean;
}

export interface VoiceNote {
  id: string;
  dataUrl: string;
  mimeType: string;
  durationSec: number;
  time: string;
  createdAt: number;
}

export interface NumberedItem<T> {
  item: T;
  num: number;
}

export function parseNoteNumber(query: string): number | null {
  const trimmed = query.trim();
  if (!trimmed) return null;
  const match = trimmed.match(/^#?(\d+)\.?$/);
  if (!match) return null;
  const parsed = Number(match[1]);
  if (!Number.isInteger(parsed) || parsed < 1) return null;
  return parsed;
}

export function filterTextNotes(
  notes: TextNote[],
  query: string
): NumberedItem<TextNote>[] {
  const raw = query.trim().toLowerCase();
  const targetNum = parseNoteNumber(query);

  const results: NumberedItem<TextNote>[] = [];
  notes.forEach((item, idx) => {
    const num = idx + 1;
    if (!raw) {
      results.push({ item, num });
      return;
    }
    const matchesNum = targetNum !== null && num === targetNum;
    const matchesText = item.text.toLowerCase().includes(raw);
    if (matchesNum || matchesText) {
      results.push({ item, num });
    }
  });
  return results;
}

export interface VoiceFilterResult {
  items: NumberedItem<VoiceNote>[];
  isNonNumericQuery: boolean;
  targetNum: number | null;
}

export function filterVoiceNotes(
  notes: VoiceNote[],
  query: string
): VoiceFilterResult {
  const raw = query.trim();
  const targetNum = parseNoteNumber(raw);

  if (!raw) {
    return {
      items: notes.map((item, idx) => ({ item, num: idx + 1 })),
      isNonNumericQuery: false,
      targetNum: null,
    };
  }

  if (targetNum === null) {
    return {
      items: [],
      isNonNumericQuery: true,
      targetNum: null,
    };
  }

  const items: NumberedItem<VoiceNote>[] = [];
  notes.forEach((item, idx) => {
    const num = idx + 1;
    if (num === targetNum) {
      items.push({ item, num });
    }
  });

  return {
    items,
    isNonNumericQuery: false,
    targetNum,
  };
}

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(Number.isFinite(totalSeconds) ? totalSeconds : 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function escapeHtml(str: string): string {
  return str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function createSampleWaveDataUrl(freqHz = 440, durationSec = 1.2): string {
  const sampleRate = 8000;
  const numSamples = Math.floor(sampleRate * durationSec);
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  const writeStr = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) {
      view.setUint8(offset + i, s.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, numSamples * 2, true);

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const envelope = Math.min(1, t * 8) * Math.max(0, 1 - t / durationSec);
    const sample = Math.sin(2 * Math.PI * freqHz * t) * 0.25 * envelope;
    view.setInt16(44 + i * 2, Math.floor(sample * 32767), true);
  }

  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const base64 =
    typeof btoa === 'function'
      ? btoa(binary)
      : Buffer.from(bytes).toString('base64');
  return `data:audio/wav;base64,${base64}`;
}
