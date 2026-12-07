#!/usr/bin/env node
/** One-off / repair: upscale existing art PNGs 2× in place (skips anything already ≥1400 px wide). */
import fs from 'node:fs';
import {MODELS, upload, run, download} from './replicate.mjs';
const files = process.argv.slice(2);
await Promise.all(files.map(async (f) => {
  const w = fs.readFileSync(f).readUInt32BE(16);
  if (w >= 1400) return console.log(`  · ${f} already ${w}px`);
  await download(await run(MODELS.upscale, {image: await upload(f), scale: 2}, {label: f.split('/').slice(-2).join('/')}), f);
}));
