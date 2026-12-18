import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPortableNotilyHtml } from './exportHtml';
import { createSampleWaveDataUrl } from './notes';

test('buildPortableNotilyHtml embeds escaped notes and audio data cleanly', () => {
  const html = buildPortableNotilyHtml(
    [
      {
        id: '1',
        text: 'Review </script> safely & clearly',
        time: '10:00 AM',
        createdAt: 1,
      },
    ],
    [
      {
        id: 'v1',
        dataUrl: createSampleWaveDataUrl(440, 0.2),
        mimeType: 'audio/wav',
        durationSec: 1,
        time: '10:05 AM',
        createdAt: 2,
      },
    ]
  );

  assert.ok(html.startsWith('<!DOCTYPE html>'));
  assert.ok(html.includes('Review <\\/script> safely & clearly'));
  assert.ok(html.includes('data:audio/wav;base64,'));
  assert.ok(!html.includes('</script> safely'));
});
