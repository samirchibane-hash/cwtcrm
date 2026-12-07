#!/usr/bin/env node
/**
 * Review stills — one frame per beat (plus hook, goal moments, end card) for each
 * composition, bundled ONCE, rendered in parallel, tiled into one contact sheet per comp.
 *
 *   node scripts/souheil/stills.mjs souheil-2 Souheil-2-Paper-Story Souheil-2-Ink-Story [--out=dir]
 *
 * Look at every sheet before rendering video. Frames are chosen from edit.json, so a beat
 * you add is automatically in the next review.
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {execFileSync} from 'node:child_process';
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {SOCIAL} from './replicate.mjs';

const args = process.argv.slice(2);
const slug = args[0];
const comps = args.slice(1).filter((a) => !a.startsWith('--'));
const outDir = (args.find((a) => a.startsWith('--out=')) ?? `--out=${path.join(os.tmpdir(), `souheil-stills-${slug}`)}`).slice(6);
fs.mkdirSync(outDir, {recursive: true});

// Mirror of src/souheil/timeline.ts frame mapping (kept tiny on purpose).
const edit = JSON.parse(fs.readFileSync(path.join(SOCIAL, 'public/souheil', slug, 'edit.json'), 'utf8'));
const fps = 30;
const shots = [];
let cur = 0;
for (const s of edit.segments) {
  const a = Math.round(s.in * fps);
  const d = Math.max(1, Math.round(s.out * fps) - a);
  shots.push({from: cur, s});
  cur += d;
}
const kept = edit.words.filter((w) => w.keep);
const at = (i) => {
  const w = edit.words[i]?.keep ? edit.words[i] : kept.reduce((b, k) => (Math.abs(k.i - i) < Math.abs(b.i - i) ? k : b));
  const sh = shots.find(({s}) => w.start >= s.in - 1e-3 && w.start <= s.out + 1e-3);
  return sh ? sh.from + Math.round((w.start - sh.s.in) * fps) : 0;
};
const framesFor = (beats) => {
const frames = [];
if (edit.hook) frames.push(['hook', at(edit.hook.fromWord) + 20]);
for (const b of beats) {
  const label = `${b.kind}:${b.art ?? b.text ?? ''}`.replace(/[^a-z0-9:-]+/gi, '-').slice(0, 28);
  if (b.mover) {
    frames.push([`${label}@start`, at(b.fromWord) + 15]);
    frames.push([`${label}@end`, at(b.toWord) - 2]);
  } else frames.push([label, Math.round((at(b.fromWord) + at(b.toWord)) / 2)]);
}
frames.push(['end-card', cur + 45]);
return frames;
};

console.log('bundling…');
const serveUrl = await bundle({entryPoint: path.join(SOCIAL, 'src/index.ts')});
for (const id of comps) {
  const composition = await selectComposition({serveUrl, id, inputProps: {}});
  const files = [];
  // Review each theme against ITS beats (Ink tells the story with a different cast/beat list).
  const theme = /-ink-/i.test(id) ? 'ink' : /-paper-/i.test(id) ? 'paper' : null;
  const queue = framesFor(edit.beatsByTheme?.[theme] ?? edit.beats);
  await Promise.all(
    Array.from({length: 4}, async () => {
      while (queue.length) {
        const [label, frame] = queue.shift();
        const output = path.join(outDir, `${id}-${String(frame).padStart(5, '0')}-${label}.jpg`);
        await renderStill({composition, serveUrl, output, frame, imageFormat: 'jpeg', jpegQuality: 80, scale: 0.4});
        files.push(output);
      }
    }),
  );
  files.sort();
  const sheet = path.join(outDir, `${id}-sheet.jpg`);
  execFileSync('python3', [
    '-c',
    `import sys
from PIL import Image
fs=sys.argv[2:]; ims=[Image.open(f) for f in fs]; w,h=ims[0].size; cols=7; rows=(len(ims)+cols-1)//cols
c=Image.new('RGB',(cols*(w+8),rows*(h+8)),'white')
for k,im in enumerate(ims): c.paste(im,((k%cols)*(w+8),(k//cols)*(h+8)))
c.save(sys.argv[1],quality=82)`,
    sheet,
    ...files,
  ]);
  console.log(`${id}: ${files.length} stills → ${sheet}`);
}
