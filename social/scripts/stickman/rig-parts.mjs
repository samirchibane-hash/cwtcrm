/**
 * Stickman series — puppet parts for a rigged character (cutout animation).
 *
 * The rig draws stick arms, hands, eyes, brows and mouth in SVG, so only the solid pieces
 * come from art: a blank-faced head, a headless/armless torso (collar visible, so a head tilt
 * never shows a hole) and the two legs. nano-banana edits the approved cast sheet into a
 * parts sheet; several takes run in parallel and the best is picked by eye, then
 * rig-cut.py separates, cleans and upscales the parts.
 *
 *   node scripts/stickman/rig-parts.mjs <cast-sheet.png> <out-dir> [takes=3] [--who=micky]
 *
 * WHO holds each character's wording; every part prompt is built from it.
 */
import fs from 'node:fs';
import path from 'node:path';
import {run, upload, download} from '../souheil/replicate.mjs';

const argv = process.argv.slice(2);
const who = (argv.find((a) => a.startsWith('--who=')) ?? '--who=nole').slice(6);
const [src, outDir, takesArg] = argv.filter((a) => !a.startsWith('--'));
if (!src || !outDir) throw new Error('usage: rig-parts.mjs <cast-sheet.png> <out-dir> [takes]');
const takes = Number(takesArg ?? 3);

const WHO = {
  nole: {
    look: 'same beanie, beard, navy polo, belt, khaki cargo trousers and boots',
    head: 'the HEAD with beanie, ears and full beard, but the face is BLANK: no eyes, no eyebrows, no mouth, no nose — just smooth skin above the beard and solid beard below',
    torso: 'the navy polo shirt with collar, buttons and pocket, short sleeve stubs, and the belt with buckle',
    leg: 'khaki cargo trouser leg with its pocket and boot',
  },
  micky: {
    look: 'same bald head, big droopy grey moustache, NO beard, orange hi-vis vest over a grey t-shirt, baggy blue jeans and black work boots; carrying NOTHING',
    head: 'the bald HEAD with ears and the big droopy GREY MOUSTACHE (keep the moustache, clean-shaven chin), but otherwise BLANK: no eyes, no eyebrows, no mouth, no nose — just smooth skin with the moustache',
    torso: 'the grey t-shirt with short sleeve stubs under the ORANGE hi-vis vest with its reflective stripes, and a belt',
    leg: 'baggy blue jeans leg and black work boot',
  },
  mom: {
    look: 'same brown hair with a side ponytail, purple t-shirt, blue jeans and black shoes',
    head: 'the HEAD with her brown hair and ponytail and ears, but the face is BLANK: no eyes, no eyebrows, no mouth, no nose — just smooth skin',
    torso: 'the purple t-shirt with short sleeve stubs',
    leg: 'blue jeans leg and black shoe',
  },
  kid: {
    look: 'same messy brown hair, red t-shirt, grey shorts, thin black stick legs and small black sneakers',
    head: 'the HEAD with his messy brown hair and ears, but the face is BLANK: no eyes, no eyebrows, no mouth, no nose — just smooth skin',
    torso: 'the red t-shirt with short sleeve stubs',
    leg: 'grey shorts leg with a thin black stick leg below it and a small black sneaker',
  },
  // Ep02 remake (2026-12-04). Glasses are drawn by the rig (spec.glasses), never painted on the
  // head: the rig's eyes sit on top of the head art and would cover painted lenses.
  inspector: {
    look: 'same grey hair in a tight bun, beige blazer over a white blouse with a lanyard ID badge, thin black stick legs and small black shoes; carrying NOTHING',
    head: 'the HEAD with her grey hair and bun and ears, NO glasses, and the face is BLANK: no eyes, no eyebrows, no mouth, no nose — just smooth skin',
    torso: 'the beige blazer over the white blouse with the lanyard ID badge, short sleeve stubs',
    leg: 'thin black stick leg with a small black shoe',
  },
  tony: {
    look: 'same short black hair, red visor cap, thick black moustache, NO beard, NO sweat drops, red short-sleeve polo with a blank name badge, dark grey trousers and black shoes',
    head: 'the HEAD with the red visor cap, short black hair, ears and the thick BLACK MOUSTACHE (clean-shaven chin, no sweat drops), but otherwise BLANK: no eyes, no eyebrows, no mouth, no nose — just smooth skin with the moustache',
    torso: 'the red polo shirt with collar and a blank white name badge, short sleeve stubs, and a black belt',
    leg: 'dark grey trouser leg and black shoe',
  },
  // Week of 2026-12-09 guests.
  hippie: {
    look: 'same long wavy brown hair, woven rainbow headband, short scruffy brown beard, tie-dye t-shirt under faded blue denim bib overalls, brown sandals',
    head: 'the HEAD with his long wavy brown hair, the woven rainbow headband, ears and the short scruffy brown BEARD and moustache, but the face is BLANK: no eyes, no eyebrows, no mouth, no nose — just smooth skin above the beard',
    torso: 'the tie-dye t-shirt with short sleeve stubs under the denim bib overalls (bib, straps and the waist of the overalls)',
    leg: 'faded blue denim overall trouser leg with the cuff rolled and a brown sandal',
  },
  gm: {
    look: 'same sleek dark-brown chin-length bob, light-brown skin, red blazer over a white blouse with a small blank gold name badge, charcoal trousers and black flats; carrying NOTHING',
    head: 'the HEAD with her dark-brown bob hair and ears, but the face is BLANK: no eyes, no eyebrows, no mouth, no nose — just smooth skin',
    torso: 'the red blazer over the white blouse with the small blank gold name badge, short sleeve stubs',
    leg: 'charcoal trouser leg and black flat shoe',
  },
  owner: {
    look: 'same brown fur-lined trapper hat with ear flaps, big bushy brown-and-grey beard, red-and-black buffalo-check flannel shirt under a dark-green puffy vest, brown work trousers and black snow boots',
    head: 'the HEAD with the brown fur-lined trapper hat and ear flaps and the big bushy brown-and-grey BEARD and moustache, but the face is BLANK: no eyes, no eyebrows, no mouth, no nose — just smooth skin above the beard',
    torso: 'the dark-green puffy vest over the red-and-black buffalo-check flannel shirt, short flannel sleeve stubs',
    leg: 'brown work trouser leg and black snow boot',
  },
  pjgirl: {
    look: 'same curly black hair in two puffs, medium-brown skin, light-blue pajamas with small yellow stars, fluffy pink slippers',
    head: 'the HEAD with her curly black hair in two puffs and ears, but the face is BLANK: no eyes, no eyebrows, no mouth, no nose — just smooth skin',
    torso: 'the light-blue pajama top with small yellow stars, short sleeve stubs',
    leg: 'light-blue pajama trouser leg with small yellow stars and a fluffy pink slipper',
  },
  skigirl: {
    look: 'same red knit beanie with a white pom-pom, long straight blonde hair, freckles, teal winter sweater with a white snowflake band, dark-grey snow pants, chunky brown boots',
    head: 'the HEAD with the red knit beanie and white pom-pom, her long straight blonde hair and ears, freckles, but the face is otherwise BLANK: no eyes, no eyebrows, no mouth, no nose',
    torso: 'the teal winter sweater with the white snowflake band, short sleeve stubs',
    leg: 'dark-grey snow pant leg and a chunky brown winter boot',
  },
  // Ep06 "Bedside Manner" (hospital)
  fm: {
    look: 'same grey crew cut, thick dark-grey moustache, light skin, light-grey button-up work shirt with a blank badge and blank lanyard, a black radio on the belt, navy work trousers, black boots',
    head: 'the HEAD with his grey crew cut, ears and thick dark-grey MOUSTACHE, but the face is otherwise BLANK: no eyes, no eyebrows, no mouth, no nose — just smooth skin above the moustache',
    torso: 'the light-grey button-up work shirt with pockets, the blank badge and blank lanyard, short sleeve stubs, and the belt with a small black radio clipped on',
    leg: 'navy work trouser leg and black boot',
  },
  patient: {
    look: 'same short curly silver hair, light skin, fluffy pink bathrobe over a pale-blue hospital gown, grey grippy socks',
    head: 'the HEAD with her short curly silver hair and ears, but the face is BLANK: no eyes, no eyebrows, no mouth, no nose — just smooth skin',
    torso: 'the fluffy pink bathrobe with its belt tied, the pale-blue hospital gown showing at the neck, short robe sleeve stubs; the robe ends at the knee',
    leg: 'thin black stick leg with a grey grippy sock',
  },
}[who];
if (!WHO) throw new Error(`unknown --who=${who}`);

const PROMPT =
  `Using EXACTLY this character (same art style, same colours, same line weight, ${WHO.look}), ` +
  'make a CUT-OUT PUPPET PARTS SHEET for animation. Flat pure white background. Every part drawn ' +
  'LARGE, front view, separated by generous white space, nothing overlapping, nothing cropped, ' +
  'no props, no text, no labels, no shadows:\n' +
  `1. TOP-LEFT: ${WHO.head}.\n` +
  `2. TOP-RIGHT: the TORSO only: ${WHO.torso}. NO head, NO arms. Show a short skin-coloured neck stub inside the collar.\n` +
  `3. BOTTOM-LEFT: the LEFT LEG only: one ${WHO.leg}.\n` +
  `4. BOTTOM-RIGHT: the RIGHT LEG only: the other ${WHO.leg}.\n` +
  'The two legs are exactly the width they are on the character, each straight and vertical.';

fs.mkdirSync(outDir, {recursive: true});
const url = await upload(src);
await Promise.all(Array.from({length: takes}, async (_, i) => {
  const o = await run('google/nano-banana', {prompt: PROMPT, image_input: [url], aspect_ratio: '1:1', output_format: 'png'}, {label: `parts-${i + 1}`});
  console.log('  →', await download(Array.isArray(o) ? o[0] : o, path.join(outDir, `parts-${i + 1}.png`)));
}));
