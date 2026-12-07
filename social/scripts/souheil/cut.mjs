#!/usr/bin/env node
/**
 * Stage 2 — the assembly edit. Turns WhisperX word timings into an edit decision list.
 *
 *   node scripts/souheil/cut.mjs souheil-1 [--keep-every=30] [--force]
 *
 * Writes public/souheil/<slug>/edit.json (machine) and edit.md (the transcript as an editor
 * reads it: cuts struck through, kept fillers marked, pauses shown). Creative fields you add
 * to edit.json by hand — hook, beats, focus, grade, removeWords, keepWords — survive a re-cut.
 *
 * The rules (see the skill's references/editing-craft.md for the why):
 *  - Words are the keep-regions; everything between them is a gap. Whisper drops many
 *    "um"s, so a gap is cut whether or not anything was transcribed in it.
 *  - Gaps compress to a pause that fits the punctuation, not to zero: a sentence end keeps
 *    ~0.32 s, a comma ~0.2 s, mid-phrase ~0.12 s, a paragraph turn (>1.2 s raw) keeps 0.45 s.
 *  - Transcribed fillers are cut — except roughly one per `keepEvery` seconds, never in the
 *    first 8 s, never longer than 0.45 s. Zero fillers reads as AI-cleaned; that's the point.
 *  - Immediate repeats ("the the", "I I") lose the first take.
 *  - A removal under 0.1 s isn't worth a jump; it stays.
 */
import fs from 'node:fs';
import path from 'node:path';
import {SOCIAL} from './replicate.mjs';

const args = process.argv.slice(2);
const slug = args.find((a) => !a.startsWith('--'));
const opt = Object.fromEntries(args.filter((a) => a.startsWith('--')).map((a) => {
  const [k, v] = a.slice(2).split('=');
  return [k, v ?? true];
}));
if (!slug) throw new Error('usage: cut.mjs <slug> [--keep-every=30]');

const dir = path.join(SOCIAL, 'public/souheil', slug);
const tx = JSON.parse(fs.readFileSync(path.join(dir, 'transcript.json'), 'utf8'));
const silences = JSON.parse(fs.readFileSync(path.join(dir, 'silences.json'), 'utf8'));
const {duration} = JSON.parse(fs.readFileSync(path.join(dir, 'source.json'), 'utf8'));
// ---- 0. the voice, decoded once: cut points are checked against real energy ------------
const FPS = 30;
const wav = fs.readFileSync(path.join(dir, 'voice.wav'));
let off = 12;
let fmt;
let data;
while (off < wav.length) {
  const id = wav.toString('ascii', off, off + 4);
  const size = wav.readUInt32LE(off + 4);
  if (id === 'fmt ') fmt = {ch: wav.readUInt16LE(off + 10), sr: wav.readUInt32LE(off + 12), bits: wav.readUInt16LE(off + 22)};
  if (id === 'data') data = wav.subarray(off + 8, off + 8 + size);
  off += 8 + size + (size % 2);
}
if (!fmt || fmt.ch !== 1 || fmt.bits !== 16) throw new Error('voice.wav must be mono 16-bit PCM');
const src = new Int16Array(data.buffer, data.byteOffset, data.length / 2);
const SR = fmt.sr;
const dbAt = (t, len = 0.02) => {
  const a = Math.max(0, Math.round(t * SR));
  const b = Math.min(src.length, a + Math.max(1, Math.round(len * SR)));
  let e = 0;
  for (let n = a; n < b; n++) e += src[n] * src[n];
  return 10 * Math.log10(e / Math.max(1, b - a) / 32768 ** 2 + 1e-12);
};
const editPath = path.join(dir, 'edit.json');
const prior = fs.existsSync(editPath) ? JSON.parse(fs.readFileSync(editPath, 'utf8')) : {};

const KEEP_EVERY = Number(opt['keep-every'] ?? prior.keepEvery ?? 30);
const HOOK_CLEAN = 8;
const FILLER = /^(u+m+|u+h+m*|e+r+m*|e+r+|a+h+|h+m+|m+h*m+|uhh?m?)$/i;
const PAUSE = {sentence: 0.32, comma: 0.2, phrase: 0.12, paragraph: 0.45};
const LEAD_OUT_MIN = 0.07; // wav2vec word ends land early — never clip a consonant tail
const LEAD_IN_MIN = 0.06;
const MIN_CUT = 0.1;

// ---- 1. flatten words, repair missing timestamps --------------------------------------
const words = [];
for (const seg of tx.segments) {
  for (const w of seg.words ?? []) words.push({text: w.word.trim(), start: w.start, end: w.end, score: w.score});
}
for (let i = 0; i < words.length; i++) {
  const w = words[i];
  if (w.start != null && w.end != null) continue;
  // Numbers/symbols come back unaligned: squeeze them between their neighbours.
  const prev = words.slice(0, i).reverse().find((x) => x.end != null);
  let j = i;
  while (j < words.length && words[j].start == null) j++;
  const a = prev ? prev.end : 0;
  const b = j < words.length ? words[j].start : Math.min(duration, a + 0.4 * (j - i));
  const step = (b - a) / (j - i);
  for (let k = i; k < j; k++) Object.assign(words[k], {start: a + step * (k - i), end: a + step * (k - i + 1), interpolated: true});
}

// Editor's timing override for a word wav2vec misplaced: {"<word index>": [start, end]} in
// source seconds, read off the voice energy. souheil-6 "or" was aligned as a 40 ms sliver
// 0.7 s early, so the real word fell in a cut — and the sentence lost its either/or.
for (const [i, [s, e]] of Object.entries(prior.timeFix ?? {})) Object.assign(words[+i], {start: s, end: e, timeFixed: true});

const norm = (t) => t.toLowerCase().replace(/[^a-z0-9']/g, '');
const removeSet = new Set(prior.removeWords ?? []); // word indices forced out by the editor
const keepSet = new Set(prior.keepWords ?? []); // word indices forced in

// ---- 2. decide each word ----------------------------------------------------------------
let lastKeptFiller = -Infinity;
words.forEach((w, i) => {
  w.i = i;
  const n = norm(w.text);
  if (keepSet.has(i)) return (w.keep = true, w.reason = 'forced');
  if (removeSet.has(i)) return (w.keep = false, w.reason = 'editor');
  if (FILLER.test(n)) {
    w.filler = true;
    const ok = w.start > HOOK_CLEAN && w.start - lastKeptFiller >= KEEP_EVERY && w.end - w.start <= 0.45;
    if (ok) {
      lastKeptFiller = w.start;
      return (w.keep = true, w.reason = 'natural filler');
    }
    return (w.keep = false, w.reason = 'filler');
  }
  // Stutter: the same word again within 1.2 s, skipping any filler between ("to, to, uh, to").
  let j = i + 1;
  while (words[j] && FILLER.test(norm(words[j].text))) j++;
  const next = words[j];
  if (next && norm(next.text) === n && n.length && next.start - w.end < 1.2 && !/[.?!]$/.test(w.text)) {
    return (w.keep = false, w.reason = 'repeat');
  }
  w.keep = true;
});

// ---- 3. build keep ranges with natural pauses ------------------------------------------
const inSilence = (t) => silences.some(([a, b]) => t >= a && t <= b);
/** Nudge a cut point into silence if one is within 80 ms — cuts in silence never click. */
const settle = (t, dir) => {
  for (let d = 0; d <= 0.08; d += 0.01) if (inSilence(t + dir * d)) return t + dir * d;
  return t;
};

/**
 * Cut points are checked against the waveform, not just the timestamps. wav2vec puts word
 * starts up to ~250 ms late and ends early (souheil-4 "making": energy from 49.97 s, aligned
 * 50.20 s; souheil-6 "these" ended 0.18 s after its timestamp), and a filler's aligned span
 * is often shorter than the sound — so arithmetic on timestamps cut into consonants and left
 * "uh" tails in. §5 splices on video-frame boundaries with a 20 ms crossfade, so candidates
 * are frame-aligned and scored on exactly the 20 ms the crossfade plays. Rule: keep the
 * planned point if it's quiet; else the quiet frame nearest it inside [lo, hi]; else the
 * best trade of quiet against distance. Windows never reach past a removed word, so nothing cut comes back.
 */
const QUIET = -35;
const removedWords = words.filter((w) => !w.keep);
const place = (t, lo, hi) => {
  const f0 = Math.ceil(lo * FPS);
  const f1 = Math.floor(hi * FPS);
  if (f1 < f0) return t;
  const plan = Math.min(f1, Math.max(f0, Math.round(t * FPS)));
  let best = null;
  for (let f = f0; f <= f1; f++) {
    const db = dbAt(f / FPS);
    // quiet frames win, nearest the plan first; otherwise trade loudness against distance
    // (1.5 dB/frame) — a bare argmin jumped to the dip on the far side of an "uh".
    const score = db <= QUIET ? Math.abs(f - plan) - 1000 : db + 1.5 * Math.abs(f - plan);
    if (!best || score < best.score) best = {f, score};
  }
  return best.f / FPS;
};

const kept = words.filter((w) => w.keep);
const ranges = [];
let cur = {in: Math.max(0, kept[0].start - 0.12), out: kept[0].end};
for (let k = 1; k < kept.length; k++) {
  const prev = kept[k - 1];
  const w = kept[k];
  const raw = w.start - prev.end;
  const contiguous = w.i === prev.i + 1;
  const target = /[.?!]$/.test(prev.text)
    ? raw > 1.2 ? PAUSE.paragraph : PAUSE.sentence
    : /[,;:—-]$/.test(prev.text) ? PAUSE.comma : PAUSE.phrase;
  // Unaligned words (numbers: "version 3") have invented timings — never cut beside them.
  const unaligned = contiguous && (prev.interpolated || w.interpolated);
  if ((raw - target < MIN_CUT && contiguous) || unaligned) {
    cur.out = w.end;
    continue;
  }
  // Split the kept pause: 55 % after the last word, 45 % before the next.
  const pause = Math.min(raw, target);
  const between = removedWords.filter((r) => r.i > prev.i && r.i < w.i);
  const outAt = place(
    settle(prev.end + Math.max(LEAD_OUT_MIN, pause * 0.55), 1),
    prev.end,
    // removed words' starts run late too (souheil-6 "uh" aligned 32.25, sounds from 32.43)
    Math.min(w.start, between.length ? between[0].start + 0.2 : prev.end + 0.3),
  );
  const inAt = place(
    settle(w.start - Math.max(LEAD_IN_MIN, pause * 0.45), -1),
    Math.max(outAt, between.length ? between[between.length - 1].end : w.start - 0.3),
    w.start,
  );
  if (inAt - outAt < MIN_CUT) {
    cur.out = w.end;
    continue;
  }
  cur.out = Math.min(outAt, w.start);
  ranges.push(cur);
  cur = {in: Math.max(inAt, prev.end), out: w.end};
}
cur.out = Math.min(duration, cur.out + 0.45);
ranges.push(cur);

// Merge slivers: a segment under 5 frames is a flash, not a shot.
const segments = [];
for (const r of ranges) {
  const last = segments[segments.length - 1];
  if (last && r.out - r.in < 5 / 30) last.out = r.out;
  else segments.push({in: +r.in.toFixed(3), out: +r.out.toFixed(3)});
}

// ---- 4. write --------------------------------------------------------------------------
const outDur = segments.reduce((s, r) => s + r.out - r.in, 0);
const stats = {
  source: +duration.toFixed(2),
  edited: +outDur.toFixed(2),
  removedPct: Math.round((1 - outDur / duration) * 100),
  cuts: segments.length - 1,
  fillersCut: words.filter((w) => w.reason === 'filler').length,
  fillersKept: words.filter((w) => w.reason === 'natural filler').length,
  repeatsCut: words.filter((w) => w.reason === 'repeat').length,
  cutsPerMinute: +((segments.length - 1) / (outDur / 60)).toFixed(1),
};

// Creative layer = EVERYTHING already in edit.json that isn't machine output (hook, beats,
// beatsByTheme, textFix, focus, grade, endCard, any field added later). Never whitelist —
// a whitelist silently deleted beatsByTheme + textFix on 2026-11-10.
const MACHINE = new Set(['slug', 'stats', 'segments', 'words', 'keepEvery']);
const creative = Object.fromEntries(Object.entries(prior).filter(([k]) => !MACHINE.has(k)));
const edit = {
  title: '',
  hook: null,
  focus: {x: 0.5, y: 0.38},
  grade: {contrast: 1.06, saturate: 1.06, brightness: 1.02},
  beats: [],
  endCard: {kind: 'book'},
  removeWords: [],
  keepWords: [],
  ...creative,
  keepEvery: KEEP_EVERY,
  // machine layer — regenerated every run
  slug,
  stats,
  segments,
  words: words.map(({i, text, start, end, keep, reason}) => ({i, text, start: +start.toFixed(3), end: +end.toFixed(3), keep, ...(reason && reason !== 'forced' ? {reason} : {})})),
};
fs.writeFileSync(editPath, JSON.stringify(edit, null, 1));

// Human-readable review copy.
let md = `# ${slug} — assembly edit\n\n${JSON.stringify(stats)}\n\n`;
md += 'Legend: ~~cut~~ · *(um)* kept filler · `[i]` word index every 10 words · ⏎ paragraph turn\n\n';
words.forEach((w, i) => {
  if (i % 10 === 0) md += `\`[${i}]\` `;
  const t = !w.keep ? `~~${w.text}~~` : w.reason === 'natural filler' ? `*(${w.text})*` : w.text;
  md += t + (words[i + 1] && words[i + 1].start - w.end > 1.2 ? ' ⏎\n\n' : ' ');
});
fs.writeFileSync(path.join(dir, 'edit.md'), md + '\n');
console.log(`[${slug}]`, stats);

// ---- 5. the edited voice track ---------------------------------------------------------
// Remotion splicing per-shot audio pops: its volume steps once per video frame (33 ms), so a
// "fade" is a jump and the waveform breaks mid-cycle. Instead we build the cut audio here,
// sample-accurate: every splice is a 20 ms equal-power crossfade (overlap-add, reading 20 ms
// past each segment's out-point so the timeline length is unchanged). The composition plays
// this one file. Frame maths mirrors src/souheil/timeline.ts exactly.
{
  const XF = Math.round(0.02 * SR);
  const shots = [];
  let cursor = 0;
  for (const s of segments) {
    const a = Math.round(s.in * FPS);
    const d = Math.max(1, Math.round(s.out * FPS) - a);
    shots.push({from: cursor, srcFrom: a, dur: d});
    cursor += d;
  }
  const out = new Float32Array(Math.round((cursor / FPS) * SR) + XF);
  shots.forEach((sh, k) => {
    const o0 = Math.round((sh.from / FPS) * SR);
    const s0 = Math.round((sh.srcFrom / FPS) * SR);
    const len = Math.round((sh.dur / FPS) * SR);
    const fadeIn = k > 0; // the first shot starts on pre-roll silence
    const fadeOut = k < shots.length - 1;
    for (let n = 0; n < len + (fadeOut ? XF : 0); n++) {
      const si = s0 + n;
      if (si < 0 || si >= src.length || o0 + n >= out.length) continue;
      let g = 1;
      if (fadeIn && n < XF) g *= Math.sin((n / XF) * (Math.PI / 2));
      if (fadeOut && n >= len) g *= Math.cos(((n - len) / XF) * (Math.PI / 2));
      out[o0 + n] += src[si] * g;
    }
  });
  const pcm = Buffer.alloc(44 + out.length * 2);
  pcm.write('RIFF', 0);
  pcm.writeUInt32LE(36 + out.length * 2, 4);
  pcm.write('WAVEfmt ', 8);
  pcm.writeUInt32LE(16, 16);
  pcm.writeUInt16LE(1, 20);
  pcm.writeUInt16LE(1, 22);
  pcm.writeUInt32LE(SR, 24);
  pcm.writeUInt32LE(SR * 2, 28);
  pcm.writeUInt16LE(2, 32);
  pcm.writeUInt16LE(16, 34);
  pcm.write('data', 36);
  pcm.writeUInt32LE(out.length * 2, 40);
  for (let n = 0; n < out.length; n++) pcm.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(out[n]))), 44 + n * 2);
  fs.writeFileSync(path.join(dir, 'edit-audio.wav'), pcm);
  console.log(`[${slug}] edit-audio.wav — ${shots.length - 1} splices crossfaded (${(XF / SR * 1000).toFixed(0)} ms)`);
}
