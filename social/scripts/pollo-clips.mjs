#!/usr/bin/env node
/**
 * Generates the live-action b-roll for Canopus social assets through Pollo AI and
 * downloads it into public/clips/.
 *
 *   node scripts/pollo-clips.mjs --dry-run       # balance + payloads, spends nothing
 *   node scripts/pollo-clips.mjs water-pour      # one clip
 *   node scripts/pollo-clips.mjs                 # every clip not already on disk
 *
 * Key: POLLO_API_KEY in social/.env or ../.env (both gitignored), or the environment.
 *
 * THE MCP IS USUALLY THE RIGHT PATH. The Pollo MCP is already connected to Samir's
 * account (Lite plan) — pollo_estimate_generation_cost then pollo_generate_video, with
 * the prompts below. This script exists for the API-key path, whose credits are a
 * SEPARATE bucket from the web-app/MCP credits.
 *
 * CREDITS ARE SCARCE. Verified with pollo_estimate_generation_cost on 2026-09-21,
 * 4s / 720p / 16:9:
 *   pollo-v2-5 ..........  4 credits   <- what this script uses
 *   sora-2 .............. 30 credits   <- only when a clip has visible people
 *   seedance-2-0-fast ... 64 (25 promo)
 * Balance that day: 274. Always re-estimate; prices move.
 *
 * GUARDRAILS — why the prompts read the way they do:
 *  1. NO CANOPUS HARDWARE. A generative model drawing a UV-C reactor is inventing the
 *     product. Every Canopus part of a frame is either a real photo/Figma export or the
 *     code-drawn schematics in src/ui/. These clips are context only.
 *  2. No legible text, screens, logos or brand marks anywhere in frame.
 *  3. Generic people and generic facilities. Never caption a clip as a real customer,
 *     OEM or install.
 *  4. Nothing that looks like a lab test or a certification — we don't imply data.
 *
 * Docs: https://docs.pollo.ai · outputs expire upstream after 14 days, so download on
 * success (this script does).
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://pollo.ai/api/platform';
const MODEL = '/v1/generation/pollo-ai/pollo-v2-5/video';
/** Budget guard: don't start a clip unless at least this many credits remain. */
const EST_CREDITS_PER_CLIP = 4;

const GUARDRAILS =
  ' No text, no captions, no logos or brand names anywhere in frame. No visible screens. ' +
  'No laboratory or test-rig staging. Photorealistic, steady cinematic camera, shallow ' +
  'depth of field, natural colour, 35mm film look.';

export const CLIPS = {
  'water-pour': {
    prompt:
      'Close-up of clear cold water filling a plain drinking glass on a clean stainless ' +
      'counter, subject centred in frame, slow motion, soft daylight from the left, ' +
      'condensation on the glass, calm and premium.' + GUARDRAILS,
  },
  'plant-line': {
    prompt:
      'Wide shot of a generic modern beverage production line running, stainless steel ' +
      'conveyor with unlabelled bottles moving left to right, centred composition, clean ' +
      'bright factory lighting, slightly out of focus background.' + GUARDRAILS,
  },
};

/** Pollo v2.5 only outputs 16:9 / 9:16 — subjects are prompted centred so the square crops clean. */
const input = (prompt) => ({
  prompt,
  // NOT `length` — pollo-v2-5 names this `duration`, and an unknown key is silently
  // ignored, which bills you for the 5s default. Verified against pollo_list_models.
  duration: 4,
  resolution: '720p',
  aspectRatio: '16:9',
  mode: 'basic',
  generateAudio: false,
});

const readKey = () => {
  if (process.env.POLLO_API_KEY) return process.env.POLLO_API_KEY;
  for (const envFile of [path.join(ROOT, '.env'), path.join(ROOT, '..', '.env')]) {
    if (!fs.existsSync(envFile)) continue;
    const m = fs.readFileSync(envFile, 'utf8').match(/^\s*(?:export\s+)?POLLO_API_KEY\s*=\s*(.+)$/im);
    if (m) return m[1].trim().replace(/^["']|["']$/g, '');
  }
  throw new Error(
    'POLLO_API_KEY missing — add it to social/.env or CWT/.env (both gitignored), ' +
      'or generate through the Pollo MCP instead.',
  );
};

const call = async (key, method, url, body) => {
  const res = await fetch(BASE + url, {
    method,
    headers: {'x-api-key': key, 'Content-Type': 'application/json'},
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`${method} ${url} → ${res.status} ${JSON.stringify(data)}`);
  return data;
};

/** Best-effort: /v1/credit/balance answers NOT_FOUND for some keys, so unknown never blocks. */
const balance = async (key) => {
  try {
    return (await call(key, 'GET', '/v1/credit/balance')).availableCredits;
  } catch {
    return null;
  }
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const outPath = (name) => path.join(ROOT, 'public/clips', `${name}.mp4`);

const generate = async (key, name, {prompt}) => {
  const {taskId} = await call(key, 'POST', MODEL, {input: input(prompt)});
  console.log(`[${name}] task ${taskId} submitted`);
  for (let i = 0; i < 90; i++) {
    await sleep(5000);
    const status = await call(key, 'GET', `/v1/task/${taskId}/status`);
    const state = status?.status ?? status?.data?.status;
    if (state === 'succeed' || state === 'success') {
      const url =
        status?.generations?.[0]?.url ?? status?.data?.generations?.[0]?.url ?? status?.url;
      if (!url) throw new Error(`[${name}] finished with no output url: ${JSON.stringify(status)}`);
      const buf = Buffer.from(await (await fetch(url)).arrayBuffer());
      fs.mkdirSync(path.dirname(outPath(name)), {recursive: true});
      fs.writeFileSync(outPath(name), buf);
      console.log(`[${name}] ✓ ${(buf.length / 1e6).toFixed(1)}MB → public/clips/${name}.mp4`);
      console.log(`[${name}] now flip CLIPS['${name}'].ready to true in src/clips.ts`);
      return;
    }
    if (state === 'failed' || state === 'fail') {
      throw new Error(`[${name}] generation failed: ${JSON.stringify(status)}`);
    }
  }
  throw new Error(`[${name}] timed out after ~7 minutes`);
};

const main = async () => {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const wanted = args.filter((a) => !a.startsWith('--'));
  const names = wanted.length ? wanted : Object.keys(CLIPS);

  for (const n of names) if (!CLIPS[n]) throw new Error(`unknown clip "${n}"`);

  if (dryRun) {
    console.log('DRY RUN — nothing is generated, nothing is charged.\n');
    for (const n of names) {
      console.log(`[${n}] ~${EST_CREDITS_PER_CLIP} credits`);
      console.log(JSON.stringify(input(CLIPS[n].prompt), null, 2), '\n');
    }
    return;
  }

  const key = readKey();
  let left = await balance(key);
  console.log(left === null ? 'balance: unknown' : `balance: ${left} credits`);

  for (const n of names) {
    if (fs.existsSync(outPath(n))) {
      console.log(`[${n}] already on disk — skipping`);
      continue;
    }
    if (left !== null && left < EST_CREDITS_PER_CLIP) {
      console.log(`[${n}] stopping: ${left} credits left, need ~${EST_CREDITS_PER_CLIP}`);
      break;
    }
    await generate(key, n, CLIPS[n]);
    left = await balance(key);
    if (left !== null) console.log(`balance: ${left} credits`);
  }
};

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
