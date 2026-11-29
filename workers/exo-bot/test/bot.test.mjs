import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { CHANNELS } from '../src/config.js';
import { buildSystemPrompt } from '../src/prompt.js';
import { appOf, classify, shouldAnswer } from '../src/triage.js';
import { downloadReply, versionReply } from '../src/commands.js';

const knowledge = readFileSync(new URL('../src/knowledge.md', import.meta.url), 'utf8');

test('knowledge.md covers Exo Cinema Jellyfin-only, AppUpdater SHA-256, zero-telemetry privacy, and libmpv/PlayStream/Copy logs troubleshooting', () => {
  assert.match(knowledge, /Jellyfin only/i);
  assert.match(knowledge, /AppUpdater/);
  assert.match(knowledge, /SHA-256/);
  assert.match(knowledge, /updates\.getexo\.app/);
  assert.match(knowledge, /no usage telemetry/i);
  assert.match(knowledge, /no install ID/i);
  assert.match(knowledge, /PRIVACY\.md/);
  assert.match(knowledge, /libmpv/);
  assert.match(knowledge, /PlayStream/);
  assert.match(knowledge, /Copy logs/);
  assert.match(knowledge, /%LOCALAPPDATA%\\ExoCinema\\app\.log/);

  const prompt = buildSystemPrompt(knowledge, { channels: CHANNELS });
  assert.match(prompt, /Exo Cinema/);
  assert.match(prompt, /PlayStream/);
  assert.match(prompt, /Copy logs/);
});

test('triage recognizes Exo Cinema playback topics and classifies Cinema bug reports', () => {
  assert.equal(shouldAnswer('libmpv keeps buffering on 4K HDR'), true);
  assert.equal(shouldAnswer('PlayStream failed with an error'), true);
  assert.equal(shouldAnswer('ArtCNN upscaling question'), true);
  assert.equal(appOf('Exo Cinema 1.5.2 won\'t play'), 'cinema');
  const bug = classify('Exo Cinema 1.5.2 crashes when I pressed play on an episode');
  assert.equal(bug.kind, 'bug');
  assert.equal(bug.app, 'cinema');
  assert.equal(bug.version, '1.5.2');
});

test('download and version commands include both Exo Launcher and Exo Cinema', async () => {
  assert.match(downloadReply(), /getexo\.app\/download\/cinema/);
  const reply = await versionReply(async (url) => {
    const version = String(url).includes('/cinema/') ? '1.5.2' : '4.0.0';
    return Response.json({ version });
  });
  assert.match(reply, /Exo Launcher: 4\.0\.0/);
  assert.match(reply, /Exo Cinema: 1\.5\.2/);
});
