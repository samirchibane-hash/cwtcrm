/**
 * Stickman series — Micky, the rival dealer (cast B), carrying a full TRADITIONAL mercury UV
 * kit, plus a loose props sheet of that kit for gags (box spill, cracked sleeve, ballast).
 *
 * Positioning (Samir 2026-12-03): the lamp system is many loose parts — long stainless chamber,
 * mercury lamp, quartz sleeve, O-rings, a separate high-voltage ballast with cord and plug —
 * where the Canopus LED unit is one integrated piece. Drawn generic: never a real brand's
 * label, colours or shape-for-shape copy. (These are NOT Canopus hardware, so drawing them is fine.)
 *
 *   node scripts/stickman/rival-kit.mjs <micky-cast.png> <out-dir>
 */
import path from 'node:path';
import {run, upload, download} from '../souheil/replicate.mjs';

const [ref, out] = process.argv.slice(2);
const KIT =
  'a generic TRADITIONAL UV water sterilizer kit with NO labels, NO text, NO logos: one LONG ' +
  'shiny stainless-steel cylinder chamber (about as long as his arm) with threaded pipe ports on ' +
  'top, a long thin glass mercury UV lamp with white ceramic end caps and 4 metal pins, a long ' +
  'clear glass QUARTZ SLEEVE tube, a couple of rubber O-rings, and a separate black boxy power ' +
  'BALLAST with a tangle of black cord ending in a wall plug';
const URL = await upload(ref);
const jobs = {
  'micky-kit-1': `Edit this exact character sheet: keep the SAME man (bald, droopy grey moustache, orange hi-vis vest over grey t-shirt, baggy jeans), same art style and line weight, plain beige background. Now he is lugging ${KIT}. The overstuffed open cardboard box under one arm overflows with the lamp, sleeves and O-rings; the long stainless chamber is wedged under his other arm; the ballast dangles from his hand by its cord with the plug swinging. Harried, sweating, out-of-breath. Three views like the reference: front, three-quarter, and a struggling pose. No text.`,
  'micky-kit-2': `Edit this exact character sheet: keep the SAME man (bald, droopy grey moustache, orange hi-vis vest over grey t-shirt, baggy jeans), same art style and line weight, plain beige background. Now he carries ${KIT}: the long stainless chamber balanced on his shoulder like a plank, a cardboard box in his arms crammed with glass tubes and O-rings, the ballast cord looped around his neck with the plug hanging down his chest. Comically overloaded, wobbling. Three views like the reference: front, three-quarter, and a pose where a glass tube is slipping out of the box. No text.`,
  'micky-kit-3': `Edit this exact character sheet: keep the SAME man (bald, droopy grey moustache, orange hi-vis vest over grey t-shirt, baggy jeans), same art style and line weight, plain beige background. Now he has ${KIT}. Front view: holding the open box overflowing with parts, the long chamber sticking out of the box at an angle. Three-quarter view: proudly holding up the long mercury lamp. Third pose: kneeling, picking up a dropped quartz sleeve that has CRACKED, wincing. No text.`,
  'kit-props-1': `In exactly the same flat cartoon art style as the reference (clean dark outlines, flat colours, soft cel shading), draw a PROPS SHEET on a flat pure white background, every item separated with generous white space, nothing overlapping, no text, no labels, no logos, no people: ${KIT}. Also: the open cardboard box empty, and one quartz sleeve CRACKED in two pieces. Each item drawn large and horizontal where it is long.`,
  'kit-props-2': `In exactly the same flat cartoon art style as the reference (clean dark outlines, flat colours, soft cel shading), draw a PROPS SHEET on a flat pure white background, every item separated with generous white space, nothing overlapping, no text, no labels, no logos, no people: ${KIT}. Also: the open cardboard box empty, and one quartz sleeve CRACKED in two pieces. Each item drawn large and horizontal where it is long.`,
};
await Promise.all(Object.entries(jobs).map(async ([id, prompt]) => {
  const o = await run('google/nano-banana', {prompt, image_input: [URL], aspect_ratio: id.startsWith('kit') ? '1:1' : '16:9', output_format: 'png'}, {label: id});
  console.log('  →', await download(Array.isArray(o) ? o[0] : o, path.join(out, `${id}.png`)));
}));
