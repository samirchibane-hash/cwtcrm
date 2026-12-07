/**
 * Stickman series — storyboard keyframes for an episode.
 *
 * Generates the family cast sheet (once), then one 9:16 keyframe per beat with the
 * style frame + the tech (cast-b) + the family as references, so faces stay consistent.
 * The Canopus unit / LED Light Engine are NEVER drawn here: beats that feature them
 * leave the hand or counter empty and the real product is composited afterwards.
 *
 *   node scripts/stickman/storyboard.mjs <style-ref.png> [beat ids…]
 */
import fs from 'node:fs';
import path from 'node:path';
import {run, upload, download, SOCIAL} from '../souheil/replicate.mjs';

const CAST = path.join(SOCIAL, 'out/stickman/cast');
const OUT = path.join(SOCIAL, 'out/stickman/ep01-under-the-sink/board');

const STYLE =
  'Flat 2D cartoon in exactly the art style of the first reference image (warm beige palette, ' +
  'big round heads, large round eyes with small pupils, thin black stick limbs, round black ' +
  'hands, blocky clothing torsos, clean dark outlines, soft cel shading, simple cosy interior). ' +
  'No text, no captions, no logos, no watermark anywhere in the image.';

const TECH =
  'THE TECH is exactly the man in the second reference image: short neat dark-brown side-parted ' +
  'hair, light stubble, black suit, white shirt, orange tie, small orange pocket square.';
const FAMILY =
  'THE FAMILY is exactly the three people in the third reference image (mom, dad, son).';

const FAMILY_SHEET =
  `${STYLE}\n\nCharacter lineup on a plain warm beige background, full body, front view, side ` +
  'by side: MOM — brown hair in a low ponytail, purple top, blue jeans. DAD — short sandy ' +
  'hair, green t-shirt, dark grey trousers. SON, about 8 years old, half their height — messy ' +
  'brown hair, red t-shirt, dark shorts. Friendly neutral expressions.';

const KITCHEN =
  'A cosy suburban home kitchen: beige walls, wooden lower cabinets, a white sink under a ' +
  'window with a chrome faucet, a stove to one side.';

/** Vertical 9:16 keyframes. `hold` = what the product composite needs left empty. */
const BEATS = {
  b1: `${KITCHEN} A pot of water is boiling on the stove with steam rising. MOM stands looking at ` +
      'her phone with a shocked, annoyed face. The SON stands beside her holding an empty glass, ' +
      'looking up at her, disappointed. Only the family is in the scene.',
  b2: 'A suburban hallway seen from inside. On the left, DAD (sandy hair, green t-shirt) holds ' +
      'the front door open with one hand. On the right, outside on the doormat, THE TECH smiles ' +
      'and holds a black hard-shell carry case. Exactly two people in the scene.',
  b3: `${KITCHEN} The cabinet doors under the sink are wide open, showing the pipes. DAD points ` +
      'at the cabinet with a sceptical frown, arms half raised as if saying "it won\'t fit". ' +
      'THE TECH stands beside him with a calm, knowing smile, one hand raised dismissively. ' +
      'MOM and SON watch from behind.',
  b4: `${KITCHEN} THE TECH stands on the left, calm and smiling proudly, holding his right ` +
      'hand out flat at chest height, palm up, toward the family — his hand is EMPTY (an object ' +
      'will be added later). The black case is open on the counter behind him. On the right, ' +
      'MOM, DAD and SON all three lean in toward his hand with huge wide eyes and open mouths, ' +
      'astonished.',
  b5: `${KITCHEN} THE TECH stands up from kneeling at the open sink cabinet, dusting his hands, ` +
      'with a satisfied grin. A round wall clock above. DAD looks from the clock to the tech in ' +
      'disbelief, mouth open. Motion lines around the tech for speed.',
  b6: `${KITCHEN} Close-up on the sink: the chrome faucet is running a clean stream of water ` +
      'into a glass held by the SON\'s hand. THE TECH stands at the right edge of frame, one ' +
      'finger raised, explaining. Lower half of the frame: the open cabinet under the sink, ' +
      'dark and empty inside (a product will be added later).',
  b7: 'THE TECH stands on the right side of the frame against a plain warm beige background, ' +
      'presenting with an open hand gesture toward the empty left half of the frame. Confident ' +
      'friendly expression. The left half is completely empty plain background. ABSOLUTELY NO ' +
      'words, letters or labels anywhere.',
  b8: `${KITCHEN} THE TECH holds up his right hand at head height between thumb and finger, ` +
      'hand EMPTY as if showing a small object (an object will be added later). MOM, DAD and ' +
      'SON stare at it with delighted, impressed faces, eyebrows high. The SON counts on his ' +
      'fingers, grinning.',
  b9: `${KITCHEN} Happy ending. Exactly four different people stand in a row on the floor, ` +
      'facing the viewer, left to right: (1) MOM in purple top, smiling with relief; (2) the SON ' +
      'in red t-shirt, sipping from a full glass of water, beaming; (3) DAD in green t-shirt, ' +
      'thumbs up; (4) THE TECH in BLACK SUIT with ORANGE TIE, dark-brown hair, waving goodbye. ' +
      'Only one dad and only one tech. The pot on the stove is not steaming.',
};

const [ref, ...only] = process.argv.slice(2);
if (!ref) throw new Error('usage: storyboard.mjs <style-ref.png> [beat ids…]');
fs.mkdirSync(OUT, {recursive: true});

const nb = (prompt, image_input, aspect_ratio) =>
  run('google/nano-banana', {prompt, image_input, aspect_ratio, output_format: 'png'}, {label: prompt.slice(0, 0) || 'nb'});

const styleUrl = await upload(ref);
const techUrl = await upload(path.join(CAST, 'cast-b.png'));

const familyPng = path.join(CAST, 'family.png');
if (!fs.existsSync(familyPng)) {
  const o = await nb(FAMILY_SHEET, [styleUrl], '16:9');
  await download(Array.isArray(o) ? o[0] : o, familyPng);
  console.log('  → family sheet');
}
const familyUrl = await upload(familyPng);

const ids = only.length ? only : Object.keys(BEATS);
await Promise.all(ids.map(async (id) => {
  const o = await nb(`${STYLE}\n\n${TECH}\n${FAMILY}\n\nScene: ${BEATS[id]}`, [styleUrl, techUrl, familyUrl], '9:16');
  console.log('  →', await download(Array.isArray(o) ? o[0] : o, path.join(OUT, `${id}.png`)));
}));
