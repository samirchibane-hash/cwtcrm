/**
 * New camera angles of an existing set, so a house stays one house across shots
 * (lesson 2026-12-03: more angles, fewer line-ups). nano-banana edit of a reference set.
 *
 *   node scripts/stickman/sets.mjs <ref-set.png> <name…>   → public/stickman/sets/<name>.png
 */
import path from 'node:path';
import {SOCIAL, upload, run, download} from '../souheil/replicate.mjs';

const STYLE =
  'Same flat 2D cartoon illustration style, same colours, same line weight and the SAME location ' +
  '(same materials, wall colours and floor) as the reference image. Vertical 9:16. ' +
  'EMPTY room: no people, no characters, no hands, no text, no letters, no logos, no brand names.';

/** A NEW location in the series' style (the reference is a style reference only). Keys in NEW. */
const STYLE_NEW =
  'Same flat 2D cartoon illustration style, same colour palette, same thick black line weight and ' +
  'flat shading as the reference image, but a NEW location described below. Vertical 9:16. ' +
  'EMPTY scene: no people, no characters, no hands, no text, no letters, no logos, no brand names.';
const NEW = new Set(['campsite', 'farm-yard', 'hotel-hall', 'lodge-great', 'hosp-hall']);

const ANGLES = {
  // Week of 2026-12-09. Generate farm-yard / hotel-hall / lodge-great first (style ref: campsite.png),
  // then each location's other angles from its first plate.
  'farm-yard':
    'A sunny small family farm: a white clapboard farmhouse on the left, a red barn in the back, a small ' +
    'weathered wooden PUMP HOUSE shed with its door open on the right, a vegetable garden with ' +
    'sunflowers, a wooden fence, rolling green fields. No animals. Eye-level camera, dirt and grass ' +
    'fill the bottom third.',
  'pump-house':
    'Inside this farm\'s small wooden pump house: plank walls, a blue well pressure tank on the floor, ' +
    'copper and white PVC pipes running up the back wall with a shut-off valve, an OLD rusty long ' +
    'stainless steel tube mounted horizontally on the wall with a grey electrical box beside it, and ' +
    'empty wall space beside the pipes. A dusty window with light coming in. Eye-level camera, the ' +
    'plank floor fills the bottom third.',
  'pump-door':
    'Closer angle on the narrow wooden door of this pump house, wide open, seen from inside: the ' +
    'door frame, plank walls on both sides, the sunny farm yard and fields visible through the ' +
    'doorway. Eye-level camera, the plank floor fills the bottom third.',
  'farm-kitchen':
    'Inside this farmhouse: a rustic kitchen with a white farmhouse sink and a chrome faucet under a ' +
    'window looking out on green fields, potted herbs on the sill, open wooden shelves with jars, ' +
    'a woven macrame plant hanger, butcher-block counter. Eye-level camera, the wooden floor fills ' +
    'the bottom third.',
  'hotel-hall':
    'A mid-range hotel corridor: patterned teal-and-gold carpet, beige walls with wall sconces, numbered ' +
    'room doors on the right without readable numbers, and on the left an ICE MACHINE alcove: a ' +
    'stainless steel commercial ice machine with a bin door below, and a vending machine beside it. ' +
    'Eye-level camera, the carpet fills the bottom third.',
  'hotel-ice':
    'Close angle on the ice machine alcove of this hotel corridor: the stainless steel commercial ice ' +
    'machine centred, its bin door flipped open showing a heap of ice cubes, a plastic ice scoop on a ' +
    'hook, the same wall and carpet. Eye-level camera, the carpet fills the bottom third.',
  'hotel-elevator':
    'The elevator landing of this hotel corridor: two brushed-steel elevator doors, closed, a call ' +
    'button panel, a small potted plant, the same patterned carpet and beige walls. Eye-level camera, ' +
    'the carpet fills the bottom third.',
  'hotel-behind':
    'Close-up behind this ice machine, pulled out from the wall: the back wall of the alcove with a ' +
    'blue water supply line, a small shut-off valve and a drain pipe, the steel side of the ice ' +
    'machine at the left edge, and empty wall space to mount something. Camera at waist height.',
  'lodge-great':
    'The great room of a cosy log-cabin SKI LODGE: log walls, a big stone fireplace with a fire, a ' +
    'wooden counter with a hot-cocoa station (a kettle, a stack of mugs, a jar of marshmallows), ' +
    'tall windows showing snowy mountains and ski slopes, a pair of crossed wooden skis on the wall. ' +
    'Eye-level camera, the wooden floor fills the bottom third.',
  'lodge-mech':
    'The basement mechanical room of this ski lodge: log and concrete walls, a big blue pressure tank, ' +
    'a water heater, copper pipes running along the wall with valves, a work light hanging from a ' +
    'beam, a wooden crate on the floor, empty wall space beside the pipes. Eye-level camera, the ' +
    'concrete floor fills the bottom third.',
  'lodge-door':
    'The back door of this ski lodge seen from inside, wide open: snow falling outside, a snowy path, ' +
    'a boot mat and a coat rack with a scarf beside the door, log walls. Eye-level camera, the ' +
    'wooden floor fills the bottom third.',
  'lodge-ext':
    'Outside this log-cabin ski lodge in deep snow: the lodge front with a heavy snow-loaded roof on ' +
    'the left, a cleared parking area in front, pine trees heavy with snow, ski slopes and mountains ' +
    'behind, light snow falling. No vehicles. Eye-level camera, the snowy ground fills the bottom ' +
    'third.',
  // Ep06 "Bedside Manner" (2026-12-06): a hospital floor. hosp-hall first (style ref: hotel-hall.png), then the rest from it.
  'hosp-hall':
    'A clean, bright HOSPITAL corridor on a patient floor: pale mint-green walls with a wooden handrail along them, a ' +
    'glossy speckled vinyl floor, ceiling light panels. On the LEFT wall a stainless steel wall-mounted DRINKING ' +
    'FOUNTAIN. On the RIGHT wall a pair of brushed-steel ELEVATOR doors, closed, with a call button. At the far end a ' +
    'pair of wide swinging double doors with small round windows. A hand-sanitiser dispenser on the wall. Eye-level ' +
    'camera, the floor fills the bottom third.',
  'hosp-elevator':
    'Closer angle on the brushed-steel elevator doors of this hospital corridor, closed, the call button panel beside ' +
    'them, the same mint-green wall, handrail and glossy vinyl floor. Eye-level camera, the floor fills the bottom third.',
  'hosp-fountain':
    'Close angle on the stainless steel wall-mounted drinking fountain of this hospital corridor, centred, the same ' +
    'mint-green wall with the wooden handrail, the glossy vinyl floor. Eye-level camera, the floor fills the bottom third.',
  'hosp-under':
    'Close-up inside the open cabinet under a hospital patient-room sink: the white sink basin bottom at the top, a ' +
    'chrome P-trap and two angle stop valves with braided supply lines, a white cabinet interior with the doors swung ' +
    'open, empty space on the back wall to mount something. Camera at cabinet height.',
  // Ep03 (2026-12-04): the RV at a campground on an on-site well. Generate `campsite` first from
  // any series set (style ref), then the rest from campsite.png (same location).
  campsite:
    'A sunny campground site: a white-and-tan travel trailer RV parked on gravel on the right half ' +
    'of the frame, its entry door with two metal steps facing camera, a green garden hose running ' +
    'from the RV to a short grey water hookup post with a spigot on the left, a picnic table, pine ' +
    'trees and other campers far in the background. Eye-level camera, gravel ground fills the ' +
    'bottom third.',
  'rv-galley':
    'Inside this RV: a compact galley kitchen, a small stainless sink with a faucet on a light ' +
    'laminate counter, overhead cabinets with rounded corners, a small window with a curtain ' +
    'showing pine trees, a narrow vinyl floor. Eye-level camera, the floor fills the bottom third.',
  'rv-bay':
    'Close-up of an open exterior utility compartment on the side of this RV, the hatch door ' +
    'swung up: inside, a small water pump, white PEX water lines with a shut-off valve, a city-' +
    'water inlet, and empty space on the back wall to mount something. Gravel at the bottom. ' +
    'Camera at compartment height.',
  'rv-door':
    'Closer angle on the entry door of this RV, open, with the two metal steps down to the gravel, ' +
    'a grab handle beside the door, the RV wall around it. Eye-level camera, gravel fills the ' +
    'bottom third.',
  'camp-neighbor':
    'The neighbouring campsite of this campground: a smaller camper van on gravel, two folding ' +
    'lawn chairs, a small charcoal grill, string lights, pine trees. Eye-level camera, gravel ' +
    'fills the bottom third.',
  'kitchen-stove':
    'Reverse angle: the OPPOSITE wall of this kitchen. A plain white stove with an oven and a range ' +
    'hood, a tall fridge on the left, a short run of the same wood cabinets and countertop, a ' +
    'calendar on the wall. Eye-level camera, the floor fills the bottom third of the frame.',
  'kitchen-doorway':
    'Closer angle on the side door of this kitchen: the same wooden door, closed, centred-right, ' +
    'with the end of the counter on the left edge and a coat hook beside the door. Eye-level ' +
    'camera, the floor fills the bottom third of the frame.',
  'kitchen-floor':
    'Very low camera angle from floor level looking along the beige floor toward the bottom of ' +
    'the same wood base cabinets and their kick plate. The floor fills the bottom 60% of the ' +
    'frame, cabinet doors fill the top. Nothing on the floor.',
  // Ep02 remake: the burger joint (ref: public/stickman/ep02/art/b3.png or b1.png). Generic —
  // no real chain's colours, uniform or logo.
  'diner-fountain':
    'Eye-level view of a self-serve soda fountain machine on a short steel counter against the ' +
    'red-and-white checkered tile wall: six blank coloured drink buttons with nozzles, a drip ' +
    'tray, a stack of paper cups beside it, menu boards with burger, fries and drink icons above. ' +
    'The floor fills the bottom third of the frame.',
  'diner-counter':
    'Eye-level view of the order counter of this burger restaurant: a steel and red counter ' +
    'running across the frame at waist height, a cash register, menu boards with burger icons ' +
    'above, red-and-white checkered tile wall behind. The floor fills the bottom third.',
  'diner-door':
    'Eye-level view of the glass front entrance door of this burger restaurant, closed, with a ' +
    'steel push bar, sunny parking lot visible through the glass, checkered tile wall beside it. ' +
    'The floor fills the bottom third.',
  'diner-kitchen':
    'Reverse angle: the kitchen BEHIND the counter of this burger restaurant: a flat-top grill, ' +
    'a deep fryer, a steel prep table, a heat lamp order window, steel wall panels and red tile. ' +
    'The floor fills the bottom third.',
  'diner-under':
    'Close-up of the open steel cabinet UNDER a soda fountain: both cabinet doors swung open, ' +
    'inside a blue water feed line with a shut-off valve rising up the back wall, a small steel ' +
    'carbonator box and bundled clear drink tubes. Empty space on the back wall to mount ' +
    'something. Camera at cabinet height.',
};

const [ref, ...names] = process.argv.slice(2);
if (!ref) throw new Error('usage: sets.mjs <ref-set.png> [names…]');
const refUrl = await upload(ref);
await Promise.all((names.length ? names : Object.keys(ANGLES)).map(async (n) => {
  const out = await run('google/nano-banana', {
    prompt: `${NEW.has(n) ? STYLE_NEW : STYLE}\n\n${ANGLES[n]}`,
    image_input: [refUrl],
    aspect_ratio: '9:16',
    output_format: 'png',
  }, {label: n});
  const url = Array.isArray(out) ? out[0] : out;
  console.log('  →', await download(url, path.join(SOCIAL, 'public/stickman/sets', `${n}.png`)));
}));
