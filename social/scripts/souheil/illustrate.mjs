#!/usr/bin/env node
/**
 * Stage 3 — art. Generates illustration jobs on Replicate, all in parallel.
 *
 *   node scripts/souheil/illustrate.mjs <jobs.json> [--force]
 *
 * jobs.json is an array (or {jobs: [...]}) of:
 *   { "id": "goalpost", "prompt": "...", "refs": ["public/souheil/_character/paper.png"],
 *     "aspect": "9:16", "out": "public/souheil/souheil-2/art/goalpost.png",
 *     "cutout": false, "after": "character-paper" }
 *
 * - refs are local paths (relative to social/) uploaded as reference images — the character
 *   sheet goes here so Souheil looks the same in every panel of every video.
 * - "after" makes a job wait for another job's output (character sheet → panels).
 * - Every image is upscaled 2× (Real-ESRGAN) unless upscale: false.
 * - cutout: true also writes <out>-cut.png with the background removed (stickers).
 * - Existing outputs are skipped unless --force: art costs money and re-rolls change faces.
 */
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {SOCIAL, MODELS, upload, run, download} from './replicate.mjs';

const [jobsFile, ...flags] = process.argv.slice(2);
const force = flags.includes('--force');
const raw = JSON.parse(fs.readFileSync(jobsFile, 'utf8'));
const abs = (p) => (path.isAbsolute(p) ? p : path.join(SOCIAL, p));

/**
 * Theme expansion. A job with `theme` gets that theme's style appended; `withCharacter`
 * adds the theme's character sheet as reference #1; `character: true` marks the job that
 * MAKES the sheet (likeness rules, real-photo refs). Prompts stay about the scene only.
 */
const THEMES = JSON.parse(fs.readFileSync(new URL('./themes.json', import.meta.url), 'utf8'));
const jobs = (Array.isArray(raw) ? raw : raw.jobs).map((j) => {
  if (!j.theme) return j;
  const t = THEMES.themes[j.theme];
  if (!t) throw new Error(`unknown theme ${j.theme}`);
  let prompt = j.prompt;
  let refs = j.refs ?? [];
  if (j.character) prompt = `${prompt} ${THEMES.likeness}`;
  if (j.withCharacter) {
    refs = [t.character, ...refs];
    prompt = `Using the character from the first reference image — keep his face, grey-flecked hair, goatee, build and blue checked shirt exactly consistent — ${prompt}`;
  }
  return {...j, prompt: `${prompt} Style: ${t.style}${THEMES.noText}`, refs, out: j.out.replace('{theme}', j.theme)};
});

const uploads = new Map();
const uploadOnce = (p) => {
  if (!uploads.has(p)) uploads.set(p, upload(abs(p)));
  return uploads.get(p);
};

const done = new Map();
async function runJob(job) {
  if (job.after) await done.get(job.after);
  const out = abs(job.out);
  if (fs.existsSync(out) && !force) return console.log(`  · ${job.id} cached`);
  const refs = await Promise.all((job.refs ?? []).map(uploadOnce));
  const url = await run(
    MODELS.illustrate,
    {prompt: job.prompt, image_input: refs, aspect_ratio: job.aspect ?? '9:16', output_format: 'png'},
    {label: job.id},
  );
  await download(Array.isArray(url) ? url[0] : url, out);
  if (job.upscale !== false) {
    const up = await run(MODELS.upscale, {image: await upload(out), scale: 2}, {label: `${job.id} upscale`});
    await download(up, out);
  }
  if (job.cutout) {
    const cut = await run(MODELS.cutout, {image: await upload(out), format: 'png'}, {label: `${job.id} cutout`});
    const cutFile = out.replace(/\.png$/, '-cut.png');
    await download(cut, cutFile);
    execFileSync('python3', [new URL('./trim.py', import.meta.url).pathname, cutFile]);
  }
}

const settled = await Promise.allSettled(
  jobs.map((j) => {
    const p = runJob(j);
    done.set(j.id, p.catch(() => {}));
    return p;
  }),
);
let failed = 0;
settled.forEach((r, i) => r.status === 'rejected' && (failed++, console.error(`✗ ${jobs[i].id}: ${r.reason.message}`)));
console.log(`${jobs.length - failed}/${jobs.length} images ready`);
process.exit(failed ? 1 : 0);
