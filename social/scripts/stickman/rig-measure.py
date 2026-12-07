"""
Stickman rig — propose a CharacterSpec from a character's cut parts (rig-cut.py output), so a
new cast member is rigged in one pass instead of hand-measuring joints.

    python3 scripts/stickman/rig-measure.py public/stickman/cast/<who>

Prints a TypeScript object for src/stickman/rig/Puppet.tsx. Face features are placed by the
house proportions (blank faces have nothing to measure); joints are measured from alpha.
Check the result in a still and nudge by eye — it is a starting point, not gospel.
"""
import json, sys, os
from PIL import Image

d = sys.argv[1]
P = json.load(open(os.path.join(d, 'parts.json')))
A = lambda n: Image.open(os.path.join(d, f'{n}.png')).convert('RGBA')

def span(im, y):
    a = im.load(); w = im.width
    xs = [x for x in range(w) if a[x, y][3] > 128]
    return (xs[0], xs[-1]) if xs else None

def skin(c):
    return c[3] > 128 and c[0] > 200 and c[1] > 160 and c[2] > 110 and c[0] - c[2] > 30

# ── head ──
h = A('head'); hw, hh = h.size; hp = h.load()
cx = hw // 2
col = [y for y in range(hh) if skin(hp[cx, y])]
fy0, fy1 = (min(col), max(col)) if col else (int(hh * .3), int(hh * .8))
# Face skin may continue to the chin (clean-shaven) or stop at a beard/moustache: eyes sit at
# ~45% of the forehead-to-feature span, the mouth just below the lowest non-skin feature.
mid = (fy0 + fy1) // 2
row = [x for x in range(hw) if skin(hp[x, mid])]
fx0, fx1 = (min(row), max(row)) if row else (int(hw * .2), int(hw * .8))
eyeY = int(fy0 + (fy1 - fy0) * 0.42)
# centre on the head's outline at eye level (ears both sides), not on skin (one ear can drag it)
es = span(h, eyeY)
fcx = (es[0] + es[1]) // 2
fw = fx1 - fx0
eyeDX = int(fw * 0.17)
eyeR = int(fw * 0.13)
browY = int(eyeY - eyeR * 1.35)
# mouth: on the face below the eyes; if skin ends early (beard), on the beard below that
mouthY = int(fy0 + (fy1 - fy0) * 0.8) if fy1 > hh * 0.75 else int(fy1 + (hh - fy1) * 0.3)
bottom = max(y for y in range(hh) if span(h, y))
neck = (fcx, int(bottom - hh * 0.12))
skin_rgb = hp[fcx, int(fy0 + (fy1 - fy0) * 0.2)][:3]

# ── torso ──
t = A('torso'); tw, th = t.size
top = next(y for y in range(th) if span(t, y))
bot = max(y for y in range(th) if span(t, y))
ncx = sum(span(t, top + 4)) // 2
tneck = (ncx, int(top + th * 0.12))
waist = (ncx, int(bot - th * 0.06))
ta = t.load()
def hem(side):
    xs = range(0, tw // 4) if side == 'L' else range(tw - tw // 4, tw)
    pts = [(x, y) for x in xs for y in range(th // 5, th * 3 // 4) if ta[x, y][3] > 128]
    ext = min(pts) if side == 'L' else max(pts)             # outermost sleeve point
    near = [p for p in pts if abs(p[0] - ext[0]) < tw * 0.16]  # the sleeve, not the body's side
    low = max(near, key=lambda p: p[1])                     # lowest sleeve point
    mx, my = (ext[0] + low[0]) // 2, (ext[1] + low[1]) // 2
    return (mx + (12 if side == 'L' else -12), my)
shL, shR = hem('L'), hem('R')

# ── trousers ──
T = P['_trousers']
hips = A('hips')
beltTop = next(y for y in range(hips.height) if span(hips, y))
bs = span(hips, beltTop + 6)
beltX = (bs[0] + bs[1]) // 2
def leg_pivot(n):
    im = A(n); y = 4 + (T['crotchY'] - T['legTop'])
    sp = span(im, min(im.height - 1, max(0, y - 30))) or span(im, 10)
    return ((sp[0] + sp[1]) // 2, 40)
lpL, lpR = leg_pivot('legL'), leg_pivot('legR')
sole = T['h'] - 6

who = os.path.basename(d.rstrip('/'))
print(f"""export const {who.upper()}: CharacterSpec = {{
  dir: 'stickman/cast/{who}',
  skin: '#{skin_rgb[0]:02X}{skin_rgb[1]:02X}{skin_rgb[2]:02X}',
  brow: '#5A3A22',
  head: {{w: {hw}, h: {hh}, neck: [{neck[0]}, {neck[1]}], eyes: [[{fcx - eyeDX}, {eyeY}], [{fcx + eyeDX}, {eyeY}]], eyeR: {eyeR}, mouth: [{fcx}, {mouthY}], mouthW: {int(fw * 0.22)}, browY: {browY}}},
  torso: {{w: {tw}, h: {th}, scale: 0.75, neck: [{tneck[0]}, {tneck[1]}], waist: [{waist[0]}, {waist[1]}], shoulders: [[{shL[0]}, {shL[1]}], [{shR[0]}, {shR[1]}]]}},
  trousers: {{scale: 0.8, beltX: {beltX}, soleY: {sole}, beltTopY: {beltTop}, hipsH: {P['hips']['h']}, legTop: {T['legTop']}, splitX: {T['splitX']}, w: {T['w']}, legW: [{P['legL']['w']}, {P['legR']['w']}], legH: {P['legL']['h']}, hips: [[{lpL[0]}, {lpL[1]}], [{lpR[0]}, {lpR[1]}]]}},
  arm: {{upper: 255, fore: 238, width: 34, hand: 52}},
}};""")
