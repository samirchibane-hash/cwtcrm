#!/usr/bin/env node
/**
 * Stage 7 — finish a render for delivery. Measures integrated loudness, lifts AUDIO ONLY to
 * −14 LUFS (video is stream-copied, never re-encoded), caps true peak, strips all metadata,
 * moves the moov atom to the front for fast web start. In place.
 *
 *   node scripts/souheil/finalize.mjs out/souheil/souheil-2-ink-1080x1920.mp4 [more.mp4 ...]
 *
 * Why it exists: Remotion's mix lands ~3 dB under the −14 LUFS voice track (video 2 measured
 * −17.1 every time). Platforms then play us quieter than everything around us.
 */
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {SOCIAL} from './replicate.mjs';

const REMOTION = path.join(SOCIAL, 'node_modules/.bin/remotion');
const TARGET = -14;
const PEAK_CEIL = -1.0;

const measure = (file) => {
  const r = spawnSync(REMOTION, ['ffmpeg', '-hide_banner', '-i', file, '-vn', '-af', `loudnorm=I=${TARGET}:TP=-1.5:print_format=summary`, '-f', 'null', '-'], {
    cwd: SOCIAL,
    encoding: 'utf8',
  });
  const I = parseFloat(/Input Integrated:\s+(-?[\d.]+)/.exec(r.stderr)?.[1]);
  const TP = parseFloat(/Input True Peak:\s+(-?[\d.]+)/.exec(r.stderr)?.[1]);
  if (Number.isNaN(I)) throw new Error(`could not measure ${file}`);
  return {I, TP};
};

for (const f of process.argv.slice(2)) {
  const file = path.resolve(f);
  const before = measure(file);
  // Gain to hit target, but never push true peak above the ceiling.
  const gain = Math.min(TARGET - before.I, PEAK_CEIL - before.TP);
  if (Math.abs(gain) < 0.2) {
    console.log(`${path.basename(file)}: already ${before.I} LUFS / ${before.TP} dBTP`);
    continue;
  }
  const tmp = file.replace(/\.mp4$/, '.finalize-tmp.mp4');
  const r = spawnSync(
    REMOTION,
    ['ffmpeg', '-v', 'error', '-y', '-i', file, '-map', '0', '-c:v', 'copy', '-af', `volume=${gain.toFixed(2)}dB`, '-c:a', 'aac', '-b:a', '192k',
      '-movflags', '+faststart', '-map_metadata', '-1', tmp],
    {cwd: SOCIAL, encoding: 'utf8'},
  );
  if (r.status !== 0) throw new Error(r.stderr);
  fs.renameSync(tmp, file);
  const after = measure(file);
  console.log(`${path.basename(file)}: ${before.I} → ${after.I} LUFS (gain ${gain.toFixed(1)} dB), peak ${after.TP} dBTP`);
}
