/**
 * Stickman Ep02 — "Legion-WHAT?!" (4 GPM C-UV200PS at a fast-food soda fountain).
 * One 9:16 keyframe per beat, referencing the style frame + the Ep02 cast lineup
 * (out/stickman/ep02/cast/ep02-cast-ref.png: Nole, Big Tony, crew kid, inspector).
 * The Canopus unit / Light Engine are NEVER drawn: product beats leave hands / cabinet
 * empty and the real CAD is composited later. Soda streams are drawn in Remotion too
 * (they switch on/off with the LED gag), so no liquid is generated here.
 *
 *   node scripts/stickman/storyboard-ep02.mjs <style-ref.png> [beat ids…]
 */
import fs from 'node:fs';
import path from 'node:path';
import {run, upload, download, SOCIAL} from '../souheil/replicate.mjs';

const OUT = path.join(SOCIAL, 'out/stickman/ep02-legion-what/board');
const CAST = path.join(SOCIAL, 'out/stickman/ep02/cast/ep02-cast-ref.png');

const STYLE =
  'Flat 2D cartoon in exactly the art style of the first reference image (warm palette, big ' +
  'round heads, large round eyes with small pupils, thin black stick limbs, round black hands, ' +
  'blocky clothing torsos, clean dark outlines, soft cel shading). No text, no letters, no ' +
  'numbers, no captions, no logos, no brand names, no watermark anywhere in the image.';

const CASTLINE =
  'The second reference image is the cast, left to right — draw each EXACTLY as shown: ' +
  'NOLE (dark-brown side-parted hair, stubble, black suit, white shirt, orange tie, orange ' +
  'pocket square); TONY the manager (heavy-set, black moustache, red visor, red polo with ' +
  'name badge, dark trousers, sweaty); the CREW KID (lanky teen, messy red hair, freckles, ' +
  'red-and-white striped shirt, small white paper hat); the INSPECTOR (thin older woman, ' +
  'grey bun, rectangular glasses, beige blazer, lanyard badge, clipboard).';

const SET =
  'A generic small fast-food burger restaurant behind the counter: red and cream wall tiles, ' +
  'a stainless-steel counter, a self-serve soda fountain with a row of plain nozzles and ' +
  'blank coloured button panels (no words), plain menu boards showing only simple food ' +
  'pictures, a fryer in the background.';

const BEATS = {
  b1: `${SET} The INSPECTOR stands beside the soda fountain holding up her clipboard toward ` +
      'TONY with a stern face. TONY recoils in horror, hands on his cheeks, sweat drops flying, ' +
      'mouth wide open. The CREW KID, fully visible on the right edge behind Tony, peeks out ' +
      'nervously with an empty paper cup. All three fully inside the frame. Exactly three people.',
  b2: 'The glass front door of the fast-food restaurant seen from inside. NOLE steps in through ' +
      'the door with a confident smile, carrying a black hard-shell case. TONY rushes toward him ' +
      'from the right with both hands clasped together, pleading. Exactly two people.',
  b3: `${SET} TONY stretches both arms out as wide as they go, describing something enormous, ` +
      'with an exasperated face. NOLE stands beside him calm and smiling, one hand raised ' +
      'as if saying "relax". The CREW KID watches from the back. Exactly three people.',
  b4: `${SET} Medium-wide shot filling the whole tall frame, floor visible. NOLE stands behind ` +
      'the stainless counter on the left, smiling proudly, both open hands presenting toward an ' +
      'EMPTY clear spot on the counter top in front of him (an object will be added there later). ' +
      'TONY and the CREW KID lean over that empty spot from the right with huge eyes and dropped ' +
      'jaws, astonished. Exactly three people.',
  b5: 'Close-up of the self-serve soda fountain. Upper half: the CREW KID\'s hand holds an empty ' +
      'paper cup under a nozzle (NO liquid anywhere). The kid\'s face at the left edge, wide-eyed ' +
      'and amused. NOLE at the right edge, pointing down. Lower half of the frame: the stainless ' +
      'cabinet doors under the fountain are wide open, the inside dark and EMPTY except a few ' +
      'pipes along the back wall (a product will be added later).',
  b6: `${SET} The INSPECTOR stands on the right side of the frame reading her clipboard, one ` +
      'eyebrow raised, grudgingly impressed. The left half of the frame is just the plain tiled ' +
      'wall, completely empty. Only the inspector in the scene.',
  b7: `${SET} NOLE holds up his right hand at head height between thumb and finger, hand EMPTY ` +
      'as if showing a small object (an object will be added later). TONY stares with his jaw on ' +
      'the floor, visor pushed up. The CREW KID counts on his fingers, puzzled. Exactly three people.',
  b8: `${SET} Happy ending. Exactly four people stand in a row facing the viewer, left to right: ` +
      'the INSPECTOR, writing on her clipboard with a tiny smile; TONY, relieved, giving a big ' +
      'thumbs up, no more sweat; the CREW KID handing a lidded soda cup with a straw to NOLE; ' +
      'NOLE in his black suit and orange tie, accepting the cup with a grin. Only one of each.',
  // V2 (Samir, 2026-12-02 — Tuan Le's Stop/Stay/Feel/Finish/Send): an open loop in frame 1
  // (the kid's drink, blocked) that pays off in the last frame (he finally sips).
  b1v2: `${SET} The CREW KID, in the centre, holds a paper soda cup out at chest height, far ` +
      'from his mouth, eyes wide, mouth open in surprise — he has NOT drunk anything. The INSPECTOR ' +
      'on the left presses her clipboard flat down on top of his cup, blocking it, stern. TONY on ' +
      'the right freezes in horror, hands on his cheeks, sweat drops flying. All three fully ' +
      'inside the frame. Exactly three people.',
  b8v2: `${SET} Happy ending. Exactly four people stand in a row facing the viewer, left to right: ` +
      'the INSPECTOR with her clipboard and a tiny approving smile; (2) TONY, relieved, big thumbs up, ' +
      'no more sweat; (3) the CREW KID finally sipping a lidded soda through a ' +
      'straw, eyes closed in pure bliss; (4) on the far right, NOLE in his black suit and orange tie, grinning, arms ' +
      'crossed. Only one of each.',
};

const [ref, ...only] = process.argv.slice(2);
if (!ref) throw new Error('usage: storyboard-ep02.mjs <style-ref.png> [beat ids…]');
fs.mkdirSync(OUT, {recursive: true});
const styleUrl = await upload(ref);
const castUrl = await upload(CAST);
const ids = only.length ? only : Object.keys(BEATS);
await Promise.all(ids.map(async (id) => {
  const o = await run('google/nano-banana', {
    prompt: `${STYLE}\n\n${CASTLINE}\n\nScene: ${BEATS[id]}`,
    image_input: [styleUrl, castUrl], aspect_ratio: '9:16', output_format: 'png',
  }, {label: id});
  console.log('  →', await download(Array.isArray(o) ? o[0] : o, path.join(OUT, `${id}.png`)));
}));
