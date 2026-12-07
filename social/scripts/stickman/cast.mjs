/**
 * Stickman series — character options for "the Canopus guy".
 *
 * Style is matched to the trending flat stickman format (reference frame passed in as
 * a style image). People and sets only: the Canopus unit itself is NEVER generated —
 * it is the CAD render composited in Remotion (see .claude/skills/animations).
 *
 *   node scripts/stickman/cast.mjs <style-ref.png> [--set=ep02] [ids…]
 */
import path from 'node:path';
import {run, upload, download, SOCIAL} from '../souheil/replicate.mjs';

const OUT_FOR = (set) => path.join(SOCIAL, set === 'ep01' ? 'out/stickman/cast' : `out/stickman/${set}/cast`);

const STYLE =
  'Flat 2D cartoon in exactly the same art style as the reference image: big round ' +
  'flesh-coloured head, large round white eyes with small black pupils and thin brows, ' +
  'simple small mouth, thin solid black stick arms and legs with round black hands, clean ' +
  'dark outlines, flat colours with soft cel shading. The body is a blocky clothing torso ' +
  'on stick limbs, just like the reference characters.';

const SHEET =
  'Character turnaround sheet: the same single character shown three times side by side — ' +
  'front view, three-quarter view, and a waving pose. Full body, standing, plain warm beige ' +
  'background, no scenery, no text, no logos, no watermark.';

/** Cast sets by episode. ep01 = the original Nole options; later sets are each episode's guests. */
const SETS = {};
SETS.ep01 = {
  a: 'A friendly bald man (like the judge in the reference, but younger, no glasses) in a ' +
     'well-fitted NAVY BLUE suit jacket and navy trousers, crisp white shirt, bright ORANGE tie. ' +
     'Confident easy smile. Holds a small black tool case in one hand.',
  b: 'A man with short neat dark-brown hair with a side part and light stubble, in a ' +
     'BLACK suit jacket and black trousers, white shirt, bright ORANGE tie and a small orange ' +
     'pocket square. Warm confident expression, slightly raised eyebrow.',
  c: 'A man with medium-brown skin and a short black fade haircut, round black glasses, in a ' +
     'NAVY BLUE suit and white shirt with a bright ORANGE tie, holding a clipboard. ' +
     'Enthusiastic, helpful grin.',
  d: 'A slightly older man with short grey hair and a grey moustache, in a BLACK suit, white ' +
     'shirt and bright ORANGE tie, hands relaxed. Calm, trustworthy, been-there-done-that look.',
};

// Ep02 — a generic burger joint (no real chain's colours, uniform or logo).
SETS.ep02 = {
  mgrA: 'A stressed fast-food restaurant MANAGER, a heavy-set man in his 40s with a black ' +
        'moustache, short black hair, a red short-sleeve polo shirt with a name badge, dark trousers ' +
        'and a red visor cap. Sweating, worried expression.',
  mgrB: 'A fast-food restaurant MANAGER, a woman in her 30s with a curly dark-brown high ponytail ' +
        'and medium-brown skin, a yellow short-sleeve polo shirt with a name badge, a headset ' +
        'microphone, dark trousers. Frazzled but determined expression.',
  crew: 'A teenage fast-food CREW MEMBER, a lanky boy about 17 with messy red hair and freckles, ' +
        'a red-and-white striped uniform shirt, a small paper fast-food hat, holding an empty ' +
        'paper soda cup. Nervous expression.',
  inspector: 'A stern HEALTH INSPECTOR, a thin older woman with grey hair in a tight bun and ' +
        'rectangular glasses, a beige blazer over a white blouse, a lanyard ID badge, holding a ' +
        'clipboard. Unimpressed raised eyebrow.',
};

// Series lead recast (2026-12-03): an independent water technician from "H2Overlords", the
// dealership that installs Canopus units. a–d keep Nole's face (pass cast-b.png as the ref);
// e–f are alternative leads. Chest patches stay BLANK: the H2Overlords mark is set in code on
// the rig, never drawn by the model (AI lettering drifts from shot to shot).
const NOLE_FACE = 'The SAME man as the reference image: short neat dark-brown hair with a side part, light stubble, same face. ';
SETS.tech = {
  a: NOLE_FACE + 'Now a water-treatment SERVICE TECHNICIAN: a NAVY BLUE short-sleeve work polo with a ' +
     'blank round white patch on the chest, khaki work trousers, a brown leather TOOL BELT with a ' +
     'wrench and a screwdriver, a navy baseball cap, dark work boots. Easy friendly grin.',
  b: NOLE_FACE + 'Now a water-treatment technician in one-piece AQUA-TEAL WORK COVERALLS with the sleeves ' +
     'rolled to the elbow, a blank white rectangular name patch on the chest, a black tool belt, ' +
     'black work boots, a pipe wrench resting on his shoulder. Confident, slightly cocky smile.',
  c: NOLE_FACE + 'Now a water-treatment technician in a LIGHT-BLUE button-up work shirt with rolled sleeves ' +
     'and a blank chest patch, dark-blue jeans, a tool belt, clear safety glasses pushed up on his ' +
     'forehead, a small tablet in one hand. Smart, helpful expression.',
  d: NOLE_FACE + 'Now the OWNER of a water-treatment dealership: a ROYAL-BLUE quarter-zip pullover with a ' +
     'small blank chest patch, charcoal trousers, a tool belt, a royal-blue cap with a tiny GOLD CROWN ' +
     'embroidered on the front. Proud "king of water" swagger, hands on hips.',
  e: 'A burly water-treatment technician in his 40s with a full ginger beard, a navy beanie, a ' +
     'NAVY work polo with a blank chest patch, cargo work trousers, heavy tool belt, work boots. ' +
     'Big warm laugh expression, been-there-fixed-that energy.',
  f: 'A woman water-treatment technician in her 30s with medium-brown skin and dark curly hair in a ' +
     'short ponytail through the back of a teal cap, a TEAL work polo with a blank chest patch, ' +
     'grey work trousers, a tool belt, a flashlight in one hand. Sharp, confident smile.',
};

// The recurring rival: the other local water-treatment dealer Nole keeps running into. A made-up
// shop, never a real company's colours or logo. Blank patches; any name is set in code.
SETS.rival = {
  a: 'A SLICK water-softener SALESMAN in his 40s: big glossy blond pompadour, very white grin, ' +
     'a tight RED polo shirt with a blank chest patch, a thin gold chain, pressed grey slacks, ' +
     'shiny loafers, twirling van keys on one finger. Smug, too-confident expression.',
  b: 'A lanky, twitchy water-treatment tech in his 50s with a droopy grey moustache, a faded ' +
     'ORANGE hi-vis vest over a grey t-shirt, baggy jeans, carrying a cardboard box overflowing ' +
     'with long glass UV lamp tubes. Harried, out-of-breath expression.',
  c: 'A short, stocky bald water-treatment dealer with mirrored sunglasses pushed on top of his ' +
     'head, a BLACK polo shirt with a blank chest patch, black cargo shorts, white socks pulled ' +
     'high, sneakers, holding a clipboard with a long quote. Scheming smirk, one eyebrow up.',
  d: 'A tall, sharp-dressed woman water-treatment dealer in her 40s with a severe black bob, a ' +
     'PURPLE blazer over a purple polo with a blank chest patch, black trousers, pointed boots, ' +
     'a phone pressed to her ear. Competitive, unimpressed expression.',
};


// Week of 2026-12-09 (Bulb Busters Ep. 04–07): the guests. Blank badges; no logos.
SETS.wk2 = {
  hippie: 'A laid-back young HIPPIE FARMER in his late 20s: long wavy brown hair to his shoulders held by a ' +
     'woven cloth headband, a short scruffy brown beard, a bright TIE-DYE t-shirt (orange, purple and ' +
     'teal swirls) under faded blue denim bib OVERALLS, brown sandals. Relaxed, peaceful half-smile.',
  gm: 'A stressed HOTEL GENERAL MANAGER, a woman in her 40s with a sleek dark-brown chin-length bob and ' +
     'light-brown skin, a BURGUNDY blazer over a white blouse, a small blank gold name badge, charcoal ' +
     'trousers and black flats. Frazzled, wide-eyed expression.',
  owner: 'A burly SKI LODGE OWNER in his 50s with a big bushy brown-and-grey beard, a brown fur-lined ' +
     'TRAPPER HAT with ear flaps, a red-and-black buffalo-check flannel shirt under a dark-green puffy ' +
     'vest, brown work trousers and snow boots. Gruff but warm expression.',
  // The kids are cast per episode too (Samir 2026-12-06: don't cycle one character through different roles).
  pjgirl: 'A little GIRL about 7, a hotel guest in her PAJAMAS: light-blue pajama top and pants with small ' +
     'yellow stars, fluffy pink slippers, curly black hair in two puffs, medium-brown skin. Sleepy, curious face.',
  skigirl: 'A GIRL about 10, the ski lodge owner\'s daughter: a red knit beanie with a white pom-pom over long ' +
     'straight blonde hair, freckles, a teal winter sweater with a white snowflake band, dark-grey snow pants and ' +
     'chunky brown winter boots. Eager, cheeky grin.',
  // Ep06 "Bedside Manner" (hospital). The patient is rigged standing; the wheelchair + cast leg is a prop in front.
  fmA: 'A HOSPITAL FACILITIES MANAGER, a man in his 50s with a grey crew cut and a thick dark-grey moustache, light ' +
     'skin, rectangular reading glasses on a cord, a light-grey button-up work shirt with a blank badge clipped to the ' +
     'pocket, a blank lanyard, a black two-way RADIO on his belt, navy work trousers, black boots. Tired, no-nonsense look.',
  fmB: 'A HOSPITAL FACILITIES MANAGER, a broad man in his 50s with dark-brown skin, a short grey beard and a bald head, ' +
     'a navy quarter-zip work pullover with a blank chest badge, a blank lanyard, a black two-way RADIO on his belt, khaki ' +
     'work trousers, black boots. Calm but stressed, been-through-it expression.',
  patientA: 'A hospital PATIENT, a woman in her 60s with short curly silver hair and light skin, a pale-blue hospital gown ' +
     'under a fluffy pink bathrobe, a white hospital ID wristband, grey grippy socks. Grumpy, thirsty, sharp-tongued look.',
  patientB: 'A hospital PATIENT, a man in his 30s with messy black hair, olive skin and stubble, a pale-blue hospital gown ' +
     'under a navy-and-grey plaid bathrobe, a white hospital ID wristband, grey grippy socks. Bored, thirsty, deadpan look.',
};

const args = process.argv.slice(2);
const setArg = args.find((a) => a.startsWith('--set='));
const set = setArg ? setArg.slice(6) : 'ep01';
const [ref, ...only] = args.filter((a) => !a.startsWith('--'));
if (!ref) throw new Error('usage: cast.mjs <style-ref.png> [--set=ep02] [ids…]');
const CAST = SETS[set];
const OUT = OUT_FOR(set);
const refUrl = await upload(ref);
const ids = only.length ? only : Object.keys(CAST);

await Promise.all(ids.map(async (id) => {
  const out = await run('google/nano-banana', {
    prompt: `${STYLE}\n\nCharacter: ${CAST[id]}\n\n${SHEET}`,
    image_input: [refUrl],
    aspect_ratio: '16:9',
    output_format: 'png',
  }, {label: `cast-${id}`});
  const url = Array.isArray(out) ? out[0] : out;
  console.log('  →', await download(url, path.join(OUT, `cast-${id}.png`)));
}));
