/**
 * Stickman Ep01 — prep: trimmed/normalised dialogue + word timings (WhisperX) + 2× art.
 * Writes public/stickman/ep01/lines.json, used by src/stickman/Ep01.tsx.
 *
 *   node scripts/stickman/prep.mjs [--no-upscale]
 */
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {run, upload, download, SOCIAL} from '../souheil/replicate.mjs';

const EP = path.join(SOCIAL, 'public/stickman/ep01');
const A = path.join(EP, 'audio');
const ff = (args) => execFileSync('npx', ['remotion', 'ffmpeg', '-y', '-loglevel', 'error', ...args], {cwd: SOCIAL});
const probe = (f) => Number(execFileSync('npx', ['remotion', 'ffprobe', f], {cwd: SOCIAL, stdio: ['ignore', 'pipe', 'pipe']}).toString().match(/x/) ?? 0);

/** Line id → speaker and, optionally, the last word to keep (cuts a take short). */
const LINES = {
  // v2 script (Samir's notes, 2026-12-02): b/c takes replace the v1 lines.
  l01: {who: 'mom'}, l02b: {who: 'kid'}, l03b: {who: 'nole'}, l04b: {who: 'dad'}, l05b: {who: 'nole'},
  l06: {who: 'dad'}, l07: {who: 'kid'}, l08: {who: 'nole'}, l09: {who: 'dad'},
  l10c: {who: 'nole'}, l11: {who: 'mom'}, l12b: {who: 'nole'}, l13: {who: 'dad'}, l14: {who: 'nole'},
};

const out = {};
if (!process.argv.includes('--art-only')) await Promise.all(Object.entries(LINES).map(async ([id, {who, cutAfter}]) => {
  const raw = path.join(A, `${id}.mp3`);
  const wav = path.join(A, `${id}.wav`);
  // Remotion's bundled ffmpeg has no silenceremove/afade, so trim on WhisperX's word
  // boundaries instead (tighter anyway): 50 ms before the first word, 120 ms after the last.
  const full = path.join(A, `${id}-full.wav`);
  ff(['-i', raw, '-ar', '48000', '-ac', '1', full]);
  const res = await run('victor-upmeet/whisperx', {audio_file: await upload(full), language: 'en', align_output: true, temperature: 0}, {label: id});
  let words = res.segments.flatMap((s) => s.words ?? []).filter((w) => w.start != null)
    .map((w) => ({w: w.word.trim(), s: w.start, e: w.end}));
  if (cutAfter) {
    const i = words.findIndex((w) => w.w.toLowerCase().replace(/[^a-z]/g, '') === cutAfter);
    if (i < 0) throw new Error(`${id}: "${cutAfter}" not found in ${words.map((w) => w.w).join(' ')}`);
    words = words.slice(0, i + 1);
  }
  const t0 = Math.max(0, words[0].s - 0.05);
  const dur = words.at(-1).e + 0.12 - t0;
  ff(['-ss', t0.toFixed(3), '-t', dur.toFixed(3), '-i', full, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=7', '-ar', '48000', '-ac', '1', wav]);
  fs.unlinkSync(full);
  words = words.map((w) => ({w: w.w, s: +(w.s - t0).toFixed(3), e: +(w.e - t0).toFixed(3)}));
  out[id] = {who, file: `stickman/ep01/audio/${id}.wav`, dur: +dur.toFixed(3), words};
  console.log(`  ${id} ${who.padEnd(4)} ${dur.toFixed(2)}s  ${words.map((w) => w.w).join(' ')}`);
}));
if (Object.keys(out).length) {
  fs.writeFileSync(path.join(EP, 'lines.json'), JSON.stringify(out, null, 1));
  // Versioned copy the composition imports (the public/ copy lives on the external drive).
  fs.writeFileSync(path.join(SOCIAL, 'src/stickman/ep01-lines.json'), JSON.stringify(out, null, 1));
}

if (!process.argv.includes('--no-upscale')) {
  const ART = path.join(EP, 'art');
  fs.mkdirSync(path.join(ART, 'hd'), {recursive: true});
  const pngs = fs.readdirSync(ART).filter((f) => f.endsWith('.png') && !f.startsWith('.')) // ExFAT drive litters ._ AppleDouble files;
  await Promise.all(pngs.map(async (f) => {
    const o = await run('nightmareai/real-esrgan', {image: await upload(path.join(ART, f)), scale: 2, face_enhance: false}, {label: `up ${f}`});
    await download(Array.isArray(o) ? o[0] : o, path.join(ART, 'hd', f));
  }));
  console.log(`  upscaled ${pngs.length} frames → art/hd/`);
}
