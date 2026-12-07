#!/usr/bin/env node
/**
 * Stage 1 — prepare raw iPhone takes for editing. Runs every video in parallel.
 *
 *   node scripts/souheil/prepare.mjs "~/Downloads/Souheil 1.mov" "~/Downloads/Souheil 2.mov" ...
 *
 * Per video, into public/souheil/<slug>/:
 *   proxy.mp4        H.264 1080×1920, rotation baked in, keyframe every 0.5 s (fast Remotion
 *                    seeks), NO metadata — iPhone files carry GPS of where it was shot.
 *   voice.wav        48 kHz mono, loudness-normalised to −14 LUFS / −1.5 dBTP (social spec).
 *   transcript.json  WhisperX word timings (Replicate), filler-aware prompt.
 *   silences.json    ffmpeg silencedetect at −35 dB — the backstop for words Whisper drops.
 *
 * Local encodes and the Replicate transcription run concurrently; Replicate is never the wait.
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawn} from 'node:child_process';
import {SOCIAL, MODELS, upload, run} from './replicate.mjs';

const REMOTION = path.join(SOCIAL, 'node_modules/.bin/remotion');

/** Primes Whisper to write disfluencies down instead of silently cleaning them up. */
const PROMPT =
  "Um, so, uh, I think — you know — the, the big companies, they, uh... hmm. Like, " +
  'I mean, Canopus. Too Big to Innovate. Souheil Benzerrouk.';

export const slugOf = (f) =>
  path.basename(f, path.extname(f)).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function ffmpeg(args, {capture = false} = {}) {
  return new Promise((resolve, reject) => {
    const p = spawn(REMOTION, ['ffmpeg', '-hide_banner', '-y', ...args], {cwd: SOCIAL});
    let err = '';
    p.stderr.on('data', (d) => (err += d));
    p.on('close', (code) => (code === 0 ? resolve(err) : reject(new Error(err.slice(-1500)))));
  });
}

async function prepare(src) {
  const slug = slugOf(src);
  const dir = path.join(SOCIAL, 'public/souheil', slug);
  fs.mkdirSync(dir, {recursive: true});
  const t0 = Date.now();
  const log = (m) => console.log(`[${slug}] ${m} (+${((Date.now() - t0) / 1000).toFixed(0)}s)`);

  const asr = path.join(os.tmpdir(), `souheil-${slug}-16k.wav`);

  // 1. Small 16 kHz WAV first — it gates the Replicate job, so it starts within seconds.
  await ffmpeg(['-i', src, '-vn', '-ac', '1', '-ar', '16000', '-c:a', 'pcm_s16le', asr]);
  log('asr audio extracted');

  const transcribe = (async () => {
    const out = path.join(dir, 'transcript.json');
    if (fs.existsSync(out)) return log('transcript cached');
    const url = await upload(asr);
    const res = await run(
      MODELS.transcribe,
      {audio_file: url, language: 'en', align_output: true, initial_prompt: PROMPT, temperature: 0, batch_size: 32},
      {label: `${slug} whisperx`},
    );
    fs.writeFileSync(out, JSON.stringify(res, null, 1));
    log('transcript saved');
  })();

  const voice = (async () => {
    await ffmpeg([
      '-i', src, '-vn', '-ac', '1', '-ar', '48000',
      '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-c:a', 'pcm_s16le', path.join(dir, 'voice.wav'),
    ]);
    const err = await ffmpeg(['-i', asr, '-af', 'silencedetect=noise=-35dB:d=0.12', '-f', 'null', '-']);
    const sil = [];
    for (const m of err.matchAll(/silence_start: ([\d.]+)[\s\S]*?silence_end: ([\d.]+)/g)) sil.push([+m[1], +m[2]]);
    fs.writeFileSync(path.join(dir, 'silences.json'), JSON.stringify(sil));
    log(`voice normalised, ${sil.length} silences`);
  })();

  const proxy = (async () => {
    const out = path.join(dir, 'proxy.mp4');
    if (fs.existsSync(out)) return log('proxy cached');
    await ffmpeg([
      '-i', src, '-an', '-map_metadata', '-1', '-map_chapters', '-1',
      '-vf', 'scale=1080:1920:flags=lanczos,format=yuv420p',
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', '-g', '15', '-movflags', '+faststart', out,
    ]);
    log('proxy encoded');
  })();

  await Promise.all([transcribe, voice, proxy]);
  const dur = await probeDuration(path.join(dir, 'proxy.mp4'));
  fs.writeFileSync(path.join(dir, 'source.json'), JSON.stringify({src: path.basename(src), slug, duration: dur}, null, 1));
  log('done');
}

async function probeDuration(file) {
  return new Promise((resolve, reject) => {
    const p = spawn(REMOTION, ['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], {cwd: SOCIAL});
    let out = '';
    p.stdout.on('data', (d) => (out += d));
    p.on('close', (c) => (c === 0 ? resolve(parseFloat(out)) : reject(new Error('ffprobe failed'))));
  });
}

const files = process.argv.slice(2).map((f) => f.replace(/^~/, os.homedir()));
if (!files.length) {
  console.error('usage: prepare.mjs <video> [video...]');
  process.exit(1);
}
const results = await Promise.allSettled(files.map(prepare));
results.forEach((r, i) => r.status === 'rejected' && console.error(`✗ ${files[i]}\n${r.reason.message}`));
process.exit(results.some((r) => r.status === 'rejected') ? 1 : 0);
