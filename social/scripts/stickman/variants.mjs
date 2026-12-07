/**
 * Stickman Ep01 — expression / mouth variants of each storyboard keyframe (nano-banana edits).
 * The variant is only a donor: scripts/stickman/mouths.py diff-masks it so just the changed
 * pixels (a mouth, a blink) are pasted onto the untouched base, and nothing else flickers.
 *
 *   node scripts/stickman/variants.mjs [ids…]
 */
import fs from 'node:fs';
import path from 'node:path';
import {run, upload, download, SOCIAL} from '../souheil/replicate.mjs';

const BOARD = path.join(SOCIAL, 'out/stickman/ep01-under-the-sink/board');
const OUT = path.join(SOCIAL, 'public/stickman/ep01/art/donor');

const KEEP =
  'Edit this exact image. Keep EVERYTHING else pixel-identical: same framing, same characters, ' +
  'same poses, same colours, same background, same line style. The ONLY change: ';

const NOLE = 'the man in the black suit with the orange tie';
const DAD = 'the man in the green t-shirt';
const MOM = 'the woman in the purple top';
const KID = 'the small boy in the red t-shirt';

/** id → [base beat, change]. */
const V = {
  b1_mom: ['b1', `${MOM} has her mouth wide open mid-sentence, exasperated.`],
  b1_kid: ['b1', `${KID} has his mouth open in a small sad "aww" shape.`],
  b2_nole: ['b2', `${NOLE} has his mouth open mid-word, friendly smile.`],
  b3_dad: ['b3', `${DAD} has his mouth open mid-sentence, sceptical.`],
  b3_nole: ['b3', `${NOLE} has his mouth open mid-word, relaxed knowing smile.`],
  b4_shut: ['b4', 'the woman, the man in the green t-shirt and the boy have their mouths CLOSED (small tight line), eyes still huge and astonished.'],
  b5_shut: ['b5', `${NOLE} and ${DAD} both have their mouths closed.`],
  b6_nole: ['b6', `${NOLE} has his mouth open mid-word, explaining.`],
  b6_blink: ['b6', 'every character has their eyes closed (a blink: a short curved line for each eye).'],
  b8_mom: ['b8', `${MOM} has her mouth open mid-question, curious.`],
  b8_nole: ['b8', `${NOLE} has his mouth open mid-word, proud smile.`],
  b8_dad: ['b8', `${DAD} has his mouth wide open, delighted.`],
  b8_wow: ['b8', `${MOM}, ${DAD} and ${KID} all react amazed: eyes even bigger, eyebrows high, mouths wide open in a delighted "wow".`],
  b9_blink: ['b9', 'every character has their eyes closed (a blink: a short curved line for each eye).'],
};

fs.mkdirSync(OUT, {recursive: true});
const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(V);
const urls = {};
for (const b of new Set(ids.map((i) => V[i][0]))) urls[b] = await upload(path.join(BOARD, `${b}.png`));

await Promise.all(ids.map(async (id) => {
  const [base, change] = V[id];
  const o = await run('google/nano-banana', {prompt: KEEP + change, image_input: [urls[base]], aspect_ratio: 'match_input_image', output_format: 'png'}, {label: id});
  console.log('  →', await download(Array.isArray(o) ? o[0] : o, path.join(OUT, `${id}.png`)));
}));
