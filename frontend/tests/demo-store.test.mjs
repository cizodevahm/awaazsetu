import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { submitDemo, trackDemo, readMedia } from '../src/lib/demo-store.js';

test('demo saves reports and attachments, tracks references and rejects invalid input', async () => {
  const directory = await mkdtemp(path.join(tmpdir(), 'awaazsetu-'));
  process.env.DEMO_DATA_DIR = directory;
  try {
    const form = new FormData();
    form.set('lat', '0'); form.set('lng', '0'); form.set('text', 'Sample infrastructure issue');
    form.set('image', new File([Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=', 'base64')], 'photo.png', {type:'image/png'}));
    form.set('audio', new File(['audio test fixture'], 'voice.webm', {type:'audio/webm'}));
    const report = await submitDemo(form);
    assert.match(report.tracking_id, /^RIF-[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{6}$/);
    assert.deepEqual(await trackDemo(report.tracking_id), report);
    const media = await readMedia(report.audio_url.split('/').pop());
    assert.equal(Buffer.from(media.data, 'base64').toString(), 'audio test fixture');
    assert.equal(await trackDemo('AWA-'+'0'.repeat(32)), null);
    assert.equal(await readMedia('../../etc/passwd'), null);
    form.set('lat','91'); await assert.rejects(submitDemo(form));
  } finally { delete process.env.DEMO_DATA_DIR; await rm(directory,{recursive:true,force:true}); }
});
