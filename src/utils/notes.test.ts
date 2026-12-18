import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseNoteNumber,
  filterTextNotes,
  filterVoiceNotes,
  formatDuration,
  escapeHtml,
  createSampleWaveDataUrl,
  type TextNote,
  type VoiceNote,
} from './notes';

test('parseNoteNumber parses valid note numbers and rejects invalid strings', () => {
  assert.equal(parseNoteNumber('1'), 1);
  assert.equal(parseNoteNumber('#2'), 2);
  assert.equal(parseNoteNumber('3.'), 3);
  assert.equal(parseNoteNumber(' #12. '), 12);
  assert.equal(parseNoteNumber('0'), null);
  assert.equal(parseNoteNumber('#0'), null);
  assert.equal(parseNoteNumber(''), null);
  assert.equal(parseNoteNumber('hello'), null);
  assert.equal(parseNoteNumber('1a'), null);
});

test('filterTextNotes matches by note number or substring', () => {
  const notes: TextNote[] = [
    { id: 'a', text: 'Buy groceries and coffee', time: '09:00 AM', createdAt: 1 },
    { id: 'b', text: 'Prepare roadmap for Friday', time: '09:15 AM', createdAt: 2 },
    { id: 'c', text: 'Call dentist at 2pm', time: '09:30 AM', createdAt: 3 },
  ];

  assert.equal(filterTextNotes(notes, '').length, 3);
  assert.deepEqual(
    filterTextNotes(notes, '#2').map((x) => x.num),
    [2]
  );
  assert.deepEqual(
    filterTextNotes(notes, '2').map((x) => x.num),
    [2, 3]
  );
  assert.deepEqual(
    filterTextNotes(notes, 'ROADMAP').map((x) => x.num),
    [2]
  );
  assert.equal(filterTextNotes(notes, 'nonexistent').length, 0);
});

test('filterVoiceNotes searches strictly by number only', () => {
  const voiceNotes: VoiceNote[] = [
    { id: 'v1', dataUrl: 'data:audio/wav;base64,AA==', mimeType: 'audio/wav', durationSec: 4, time: '10:00 AM', createdAt: 1 },
    { id: 'v2', dataUrl: 'data:audio/wav;base64,AA==', mimeType: 'audio/wav', durationSec: 9, time: '10:05 AM', createdAt: 2 },
  ];

  const empty = filterVoiceNotes(voiceNotes, '');
  assert.equal(empty.items.length, 2);
  assert.equal(empty.isNonNumericQuery, false);

  const byHash = filterVoiceNotes(voiceNotes, '#2');
  assert.equal(byHash.items.length, 1);
  assert.equal(byHash.items[0].num, 2);
  assert.equal(byHash.isNonNumericQuery, false);

  const byDot = filterVoiceNotes(voiceNotes, '1.');
  assert.equal(byDot.items.length, 1);
  assert.equal(byDot.items[0].num, 1);

  const nonNumeric = filterVoiceNotes(voiceNotes, 'meeting');
  assert.equal(nonNumeric.items.length, 0);
  assert.equal(nonNumeric.isNonNumericQuery, true);

  const missingNumber = filterVoiceNotes(voiceNotes, '99');
  assert.equal(missingNumber.items.length, 0);
  assert.equal(missingNumber.isNonNumericQuery, false);
});

test('formatDuration formats mm:ss cleanly', () => {
  assert.equal(formatDuration(0), '0:00');
  assert.equal(formatDuration(8), '0:08');
  assert.equal(formatDuration(65), '1:05');
  assert.equal(formatDuration(-3), '0:00');
});

test('escapeHtml escapes special HTML characters', () => {
  assert.equal(escapeHtml('<script>"test" & \'x\'</script>'), '&lt;script&gt;&quot;test&quot; &amp; &#39;x&#39;&lt;/script&gt;');
});

test('createSampleWaveDataUrl generates a valid wav data URL', () => {
  const url = createSampleWaveDataUrl(440, 0.5);
  assert.ok(url.startsWith('data:audio/wav;base64,'));
  assert.ok(url.length > 100);
});
