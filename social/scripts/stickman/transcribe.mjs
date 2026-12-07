/**
 * Stickman — WhisperX word timings for raw voice takes (one take may hold several lines).
 * Writes public/stickman/<ep>/audio/<take>.words.json; prep-lines.mjs cuts lines from them.
 *
 *   node scripts/stickman/transcribe.mjs ep02 [takes…]
 */
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {run, upload, SOCIAL} from '../souheil/replicate.mjs';

const [ep, ...only] = process.argv.slice(2);
const A = path.join(SOCIAL, 'public/stickman', ep, 'audio');
const ff = (args) => execFileSync('npx', ['remotion', 'ffmpeg', '-y', '-loglevel', 'error', ...args], {cwd: SOCIAL});
const takes = only.length ? only : fs.readdirSync(A).filter((f) => f.endsWith('.mp3') && !f.startsWith('.')).map((f) => f.slice(0, -4));
await Promise.all(takes.map(async (t) => {
  const full = path.join(A, `${t}.full.wav`);
  ff(['-i', path.join(A, `${t}.mp3`), '-ar', '48000', '-ac', '1', full]);
  const res = await run('victor-upmeet/whisperx', {audio_file: await upload(full), language: 'en', align_output: true, temperature: 0}, {label: t});
  const words = res.segments.flatMap((s) => s.words ?? []).filter((w) => w.start != null).map((w) => ({w: w.word.trim(), s: w.start, e: w.end}));
  fs.writeFileSync(path.join(A, `${t}.words.json`), JSON.stringify(words));
  console.log(`\n${t}: ` + words.map((w, i) => `${i}:${w.w}[${w.s.toFixed(2)}]`).join(' '));
}));
