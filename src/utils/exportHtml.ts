import { escapeHtml, type TextNote, type VoiceNote } from './notes';

export function buildPortableNotilyHtml(
  textNotes: TextNote[],
  voiceNotes: VoiceNote[]
): string {
  const safeTextData = JSON.stringify(
    textNotes.map((n) => ({ text: n.text, time: n.time }))
  ).replace(/<\/script/gi, '<\\/script');

  const safeVoiceData = JSON.stringify(
    voiceNotes.map((v) => ({
      url: v.dataUrl,
      time: v.time,
      durationSec: v.durationSec,
    }))
  ).replace(/<\/script/gi, '<\\/script');

  const generatedAt = escapeHtml(new Date().toLocaleString());

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Notily — Portable Studio Notebook</title>
  <style>
    :root {
      color-scheme: dark;
      --bg: #0b0f17;
      --surface: #131923;
      --surface-2: #0f141d;
      --border: #232d3f;
      --text: #f8fafc;
      --muted: #94a3b8;
      --accent: #38bdf8;
      --accent-ink: #082f49;
      --danger: #ef4444;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 28px 20px 48px;
      font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.5;
    }
    .wrap {
      max-width: 1120px;
      margin: 0 auto;
      display: grid;
      gap: 24px;
    }
    header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
      flex-wrap: wrap;
      padding-bottom: 18px;
      border-bottom: 1px solid var(--border);
    }
    .brand { font-size: 1.5rem; font-weight: 700; letter-spacing: -0.02em; margin: 0; }
    .subtitle { font-size: 0.875rem; color: var(--muted); margin-top: 2px; }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
      gap: 20px;
      align-items: start;
    }
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 20px;
    }
    h2 { margin: 0 0 14px; font-size: 1.1rem; font-weight: 600; display: flex; justify-content: space-between; align-items: center; }
    .count { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.8rem; color: var(--muted); font-variant-numeric: tabular-nums; }
    .row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin-bottom: 10px; }
    input[type="text"] {
      flex: 1;
      min-width: 180px;
      padding: 10px 12px;
      border-radius: 10px;
      border: 1px solid var(--border);
      background: var(--surface-2);
      color: var(--text);
      font-size: 0.925rem;
    }
    input[type="text"]:focus { outline: 2px solid var(--accent); border-color: transparent; }
    button {
      padding: 10px 14px;
      border-radius: 10px;
      border: 1px solid transparent;
      background: var(--accent);
      color: var(--accent-ink);
      font-weight: 600;
      font-size: 0.875rem;
      cursor: pointer;
    }
    button.secondary {
      background: var(--surface-2);
      border-color: var(--border);
      color: var(--text);
    }
    button.danger {
      background: var(--danger);
      color: #fff;
    }
    button:disabled { opacity: 0.45; cursor: not-allowed; }
    ol {
      margin: 14px 0 0;
      padding: 0;
      list-style: none;
      display: grid;
      gap: 10px;
    }
    li {
      background: var(--surface-2);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 12px 14px;
    }
    .meta {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.78rem;
      color: var(--muted);
      margin-bottom: 6px;
      font-variant-numeric: tabular-nums;
    }
    audio { width: 100%; margin-top: 6px; height: 36px; }
    .empty { color: var(--muted); font-size: 0.875rem; padding: 18px 0 6px; text-align: center; }
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <div>
        <h1 class="brand">Notily</h1>
        <div class="subtitle">Exported ${generatedAt} · Text Notes (# or text) &amp; Voice Notes (# only)</div>
      </div>
      <div class="row" style="margin-bottom:0;">
        <button id="downloadNotilyBtn" type="button">Download Notily (.HTML)</button>
        <span id="downloadStatus" class="subtitle"></span>
      </div>
    </header>

    <div class="grid">
      <section class="card">
        <h2><span>Text Notes</span><span id="textCount" class="count">0 notes</span></h2>
        <div class="row">
          <input id="textNoteInput" type="text" placeholder="Write a text note..." />
          <button id="saveTextBtn" type="button">Save Note</button>
        </div>
        <div class="row">
          <input id="textSearchInput" type="text" placeholder="Search text notes by # or text..." />
          <button id="clearTextSearchBtn" class="secondary" type="button">Clear</button>
        </div>
        <ol id="textNotesList"></ol>
      </section>

      <section class="card">
        <h2><span>Voice Notes</span><span id="voiceCount" class="count">0 clips</span></h2>
        <div class="row">
          <button id="recordBtn" type="button">Record Voice Note</button>
          <button id="stopBtn" class="danger" type="button" disabled>Stop &amp; Save</button>
          <span id="voiceStatus" class="subtitle"></span>
        </div>
        <div class="row">
          <input id="voiceSearchInput" type="text" placeholder="Search voice notes by # only (e.g. 1, #2, 2.)..." />
          <button id="clearVoiceSearchBtn" class="secondary" type="button">Clear</button>
        </div>
        <ol id="voiceNotesList"></ol>
      </section>
    </div>
  </div>

  <script>
    const textNotes = ${safeTextData};
    const voiceNotes = ${safeVoiceData};

    const downloadNotilyBtn = document.getElementById('downloadNotilyBtn');
    const downloadStatus = document.getElementById('downloadStatus');
    const textCount = document.getElementById('textCount');
    const voiceCount = document.getElementById('voiceCount');
    const textNoteInput = document.getElementById('textNoteInput');
    const saveTextBtn = document.getElementById('saveTextBtn');
    const textSearchInput = document.getElementById('textSearchInput');
    const clearTextSearchBtn = document.getElementById('clearTextSearchBtn');
    const textNotesList = document.getElementById('textNotesList');
    const recordBtn = document.getElementById('recordBtn');
    const stopBtn = document.getElementById('stopBtn');
    const voiceStatus = document.getElementById('voiceStatus');
    const voiceSearchInput = document.getElementById('voiceSearchInput');
    const clearVoiceSearchBtn = document.getElementById('clearVoiceSearchBtn');
    const voiceNotesList = document.getElementById('voiceNotesList');

    function parseNoteNumber(query) {
      const match = query.trim().match(/^#?(\\d+)\\.?$/);
      if (!match) return null;
      const n = Number(match[1]);
      return n >= 1 ? n : null;
    }

    function escapeHtml(str) {
      return str
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');
    }

    function renderTextNotes() {
      const raw = textSearchInput.value.trim().toLowerCase();
      const targetNum = parseNoteNumber(raw);
      textCount.textContent = textNotes.length + (textNotes.length === 1 ? ' note' : ' notes');
      textNotesList.innerHTML = '';

      let shown = 0;
      textNotes.forEach((item, idx) => {
        const num = idx + 1;
        const matchesNum = targetNum !== null && num === targetNum;
        const matchesText = raw !== '' && item.text.toLowerCase().includes(raw);
        if (raw && !matchesNum && !matchesText) return;
        shown++;
        const li = document.createElement('li');
        li.value = num;
        li.innerHTML = '<div class="meta">Note #' + num + ' · ' + escapeHtml(item.time) + '</div><div>' + escapeHtml(item.text) + '</div>';
        textNotesList.appendChild(li);
      });

      if (shown === 0) {
        const empty = document.createElement('div');
        empty.className = 'empty';
        empty.textContent = raw ? 'No matching text notes.' : 'No text notes yet.';
        textNotesList.appendChild(empty);
      }
    }

    function renderVoiceNotes() {
      const raw = voiceSearchInput.value.trim();
      const targetNum = parseNoteNumber(raw);
      voiceCount.textContent = voiceNotes.length + (voiceNotes.length === 1 ? ' clip' : ' clips');
      voiceNotesList.innerHTML = '';

      let shown = 0;
      voiceNotes.forEach((item, idx) => {
        const num = idx + 1;
        if (raw !== '' && (targetNum === null || num !== targetNum)) return;
        shown++;
        const li = document.createElement('li');
        li.value = num;
        const meta = document.createElement('div');
        meta.className = 'meta';
        meta.textContent = 'Voice Note #' + num + ' · ' + item.time;
        const audio = document.createElement('audio');
        audio.controls = true;
        audio.src = item.url;
        li.appendChild(meta);
        li.appendChild(audio);
        voiceNotesList.appendChild(li);
      });

      if (shown === 0) {
        const empty = document.createElement('div');
        empty.className = 'empty';
        empty.textContent = raw
          ? (targetNum === null ? 'Voice notes search by number only (e.g. 1 or #2).' : 'No voice note #' + targetNum + ' found.')
          : 'No voice notes yet.';
        voiceNotesList.appendChild(empty);
      }
    }

    downloadNotilyBtn.addEventListener('click', () => {
      const html = '<!DOCTYPE html>\\n' + document.documentElement.outerHTML;
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'notily.html';
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      downloadStatus.textContent = 'Downloaded notily.html';
    });

    function addTextNote() {
      const text = textNoteInput.value.trim();
      if (!text) return;
      textNotes.push({ text, time: new Date().toLocaleTimeString() });
      textNoteInput.value = '';
      textNoteInput.focus();
      renderTextNotes();
    }

    saveTextBtn.addEventListener('click', addTextNote);
    textNoteInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') addTextNote();
    });
    textSearchInput.addEventListener('input', renderTextNotes);
    clearTextSearchBtn.addEventListener('click', () => {
      textSearchInput.value = '';
      renderTextNotes();
    });

    let mediaRecorder = null;
    let chunks = [];
    let streamRef = null;

    recordBtn.addEventListener('click', async () => {
      try {
        streamRef = await navigator.mediaDevices.getUserMedia({ audio: true });
        chunks = [];
        mediaRecorder = new MediaRecorder(streamRef);
        mediaRecorder.addEventListener('dataavailable', (e) => {
          if (e.data.size > 0) chunks.push(e.data);
        });
        mediaRecorder.addEventListener('stop', () => {
          const blob = new Blob(chunks, { type: mediaRecorder.mimeType || 'audio/webm' });
          const reader = new FileReader();
          reader.onloadend = () => {
            voiceNotes.push({ url: reader.result, time: new Date().toLocaleTimeString(), durationSec: 0 });
            voiceStatus.textContent = 'Saved Voice Note #' + voiceNotes.length;
            renderVoiceNotes();
          };
          reader.readAsDataURL(blob);
          streamRef?.getTracks().forEach((t) => t.stop());
          streamRef = null;
        });
        mediaRecorder.start();
        recordBtn.disabled = true;
        stopBtn.disabled = false;
        voiceStatus.textContent = 'Recording...';
      } catch {
        voiceStatus.textContent = 'Microphone blocked or unavailable.';
      }
    });

    stopBtn.addEventListener('click', () => {
      if (mediaRecorder && mediaRecorder.state === 'recording') {
        mediaRecorder.stop();
        recordBtn.disabled = false;
        stopBtn.disabled = true;
      }
    });

    voiceSearchInput.addEventListener('input', renderVoiceNotes);
    clearVoiceSearchBtn.addEventListener('click', () => {
      voiceSearchInput.value = '';
      renderVoiceNotes();
    });

    renderTextNotes();
    renderVoiceNotes();
  </script>
</body>
</html>`;
}
