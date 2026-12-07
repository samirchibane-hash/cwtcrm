"""
Stickman rig — cut a puppet parts sheet (from rig-parts.mjs, 2x upscaled) into parts.

Removes the white ground by flood fill from the border (so whites INSIDE the outline, like
eye-whites or a pocket highlight, survive), splits the sheet into connected parts, and
names them by position: head (top-left), torso (top-right), trousers (bottom, the larger of
the two pairs) which are split at the crotch gap into hips + legL + legR.

    python3 scripts/stickman/rig-cut.py <parts-2x.png> <out-dir> [--split=gap]

--split=gap splits the legs at the gap between the boots instead of the inseam line: use it
when the inseam is dashed (jeans: Micky). A solid inseam (Nole's cargos) is the default.

Writes head.png, torso.png, hips.png, legL.png, legR.png and parts.json (each part's size).
"""
import json, sys, os
from collections import deque
from PIL import Image, ImageFilter

args = [a for a in sys.argv[1:] if not a.startswith('--')]  # flags: --split=gap, --legs=separate[:gap]
src, out = args[0], args[1]
USE_GAP = '--split=gap' in sys.argv
os.makedirs(out, exist_ok=True)
im = Image.open(src).convert('RGBA')
W, H = im.size
px = im.load()

def is_bg(c):  # white-ish paper
    return c[0] > 228 and c[1] > 228 and c[2] > 228

# 1. flood the outside white
bg = bytearray(W * H)
q = deque()
for x in range(W):
    for y in (0, H - 1):
        q.append((x, y))
for y in range(H):
    for x in (0, W - 1):
        q.append((x, y))
while q:
    x, y = q.popleft()
    i = y * W + x
    if bg[i] or not is_bg(px[x, y]):
        continue
    bg[i] = 1
    if x > 0: q.append((x - 1, y))
    if x < W - 1: q.append((x + 1, y))
    if y > 0: q.append((x, y - 1))
    if y < H - 1: q.append((x, y + 1))

# 2. alpha: hard mask, softened 1px so the ink edge stays crisp but not jagged
mask = Image.new('L', (W, H), 0)
mp = mask.load()
for y in range(H):
    for x in range(W):
        if not bg[y * W + x]:
            mp[x, y] = 255
mask = mask.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.7))
im.putalpha(mask)

# 3. connected components on the (unsoftened) foreground, at 1/4 res for speed
s = 4
w, h = W // s, H // s
fg = [[not bg[(y * s) * W + x * s] for x in range(w)] for y in range(h)]
seen = [[False] * w for _ in range(h)]
lab = [[-1] * w for _ in range(h)]  # component id per 1/4-res cell, to mask neighbours out of a crop
comps = []
for y in range(h):
    for x in range(w):
        if fg[y][x] and not seen[y][x]:
            q = deque([(x, y)]); seen[y][x] = True
            x0 = x1 = x; y0 = y1 = y; n = 0; cid = len(comps); cells = []
            while q:
                cx, cy = q.popleft(); n += 1; cells.append((cx, cy))
                x0, x1, y0, y1 = min(x0, cx), max(x1, cx), min(y0, cy), max(y1, cy)
                for nx, ny in ((cx+1, cy), (cx-1, cy), (cx, cy+1), (cx, cy-1)):
                    if 0 <= nx < w and 0 <= ny < h and fg[ny][nx] and not seen[ny][nx]:
                        seen[ny][nx] = True; q.append((nx, ny))
            if n > 200:
                for cx, cy in cells:
                    lab[cy][cx] = cid
                comps.append((x0 * s, y0 * s, (x1 + 1) * s, (y1 + 1) * s, n, cid))

# merge boxes that overlap (a part split by a thin gap) and sort
comps.sort(key=lambda c: -c[4])
print('components:', [(c[:4], c[4]) for c in comps])
top = sorted([c for c in comps if c[1] < H * 0.45], key=lambda c: -c[4])[:2]
bottom = sorted([c for c in comps if c[1] >= H * 0.45], key=lambda c: -c[4])
head, torso = sorted(top, key=lambda c: c[0])
pair = max(bottom, key=lambda c: c[4])

pad = 6
def crop(box):
    """Crop a part's box and clear any OTHER part that pokes into it (a ponytail's box can
    overlap a neighbouring leg)."""
    x0, y0, x1, y1 = box[:4]
    cid = box[5]
    X0, Y0 = max(0, x0 - pad), max(0, y0 - pad)
    c = im.crop((X0, Y0, min(W, x1 + pad), min(H, y1 + pad)))
    cp = c.load()
    for yy in range(c.height):
        ly = min(h - 1, (Y0 + yy) // s)
        for xx in range(c.width):
            l = lab[ly][min(w - 1, (X0 + xx) // s)]
            if l != -1 and l != cid:
                cp[xx, yy] = (0, 0, 0, 0)
    return c

parts = {}
def save(name, img):
    img.save(os.path.join(out, f'{name}.png'))
    parts[name] = {'w': img.width, 'h': img.height}

save('head', crop(head))
def strip_arm_stubs(t):
    """The model tends to draw skin forearm stubs out of the sleeves; in this style stick arms
    leave the sleeve directly. Clear every non-shirt pixel in each stub's box, then re-ink the
    new sleeve edge so the hem keeps its outline."""
    t = t.copy(); p = t.load(); w, h = t.size
    skin = lambda c: c[3] > 128 and c[0] > 200 and c[1] > 160 and c[2] > 120 and c[0] - c[2] > 25
    seen = set(); boxes = []
    for y in range(0, h, 2):
        for x in range(0, w, 2):
            if (x, y) in seen or not skin(p[x, y]): continue
            q = deque([(x, y)]); seen.add((x, y)); x0 = x1 = x; y0 = y1 = y
            while q:
                cx, cy = q.popleft(); x0, x1, y0, y1 = min(x0, cx), max(x1, cx), min(y0, cy), max(y1, cy)
                for nx, ny in ((cx+2, cy), (cx-2, cy), (cx, cy+2), (cx, cy-2)):
                    if 0 <= nx < w and 0 <= ny < h and (nx, ny) not in seen and skin(p[nx, ny]):
                        seen.add((nx, ny)); q.append((nx, ny))
            boxes.append((x0, y0, x1, y1))
    # the neck is the skin blob touching the top; stubs are the big blobs off to the sides
    stubs = [b for b in boxes if b[1] > h * 0.12 and (b[2] - b[0]) * (b[3] - b[1]) > 400 and abs((b[0] + b[2]) / 2 - w / 2) > w * 0.25]
    print('arm stubs', stubs)
    a = t.split()[3]
    for x0, y0, x1, y1 in stubs:
        x0, y0, x1, y1 = x0 - 14, y0 - 14, x1 + 14, y1 + 14
        for y in range(max(0, y0), min(h, y1)):
            for x in range(max(0, x0), min(w, x1)):
                c = p[x, y]
                shirt = c[3] > 128 and c[2] - c[0] > 14 and c[2] > 50   # navy
                if not shirt:
                    p[x, y] = (0, 0, 0, 0)
    # re-ink: a 7px ring outside the new alpha edge, only inside the stub boxes
    a = t.split()[3]
    ring = a.filter(ImageFilter.MaxFilter(9))
    ap, rp = a.load(), ring.load()
    for x0, y0, x1, y1 in stubs:
        for y in range(max(0, y0 - 14), min(h, y1 + 14)):
            for x in range(max(0, x0 - 14), min(w, x1 + 14)):
                if rp[x, y] > 128 and ap[x, y] < 128:
                    p[x, y] = (22, 22, 26, 255)
    return t

save('torso', strip_arm_stubs(crop(torso)))

# 4a. --legs=separate[:gap]: the sheet drew two separate legs (stick legs, or trouser legs
# apart), not one pair. Stand them side by side `gap` px apart (0 for trousers, ~60 for stick
# legs), tops aligned, and build hips from the top strip (Ep02 remake, 2026-12-04).
SEP = next((a for a in sys.argv if a.startswith('--legs=separate')), None)
if SEP:
    gap = int(SEP.split(':')[1]) if ':' in SEP else 0
    l, r = sorted(bottom[:2], key=lambda c: c[0])
    L, R = crop(l), crop(r)
    def tight(img):
        bb = img.split()[3].point(lambda v: 255 if v > 20 else 0).getbbox()
        return img.crop(bb)
    L, R = tight(L), tight(R)
    th = max(L.height, R.height)
    tw = L.width + gap + R.width
    pairimg = Image.new('RGBA', (tw, th), (0, 0, 0, 0))
    pairimg.alpha_composite(L, (0, 0)); pairimg.alpha_composite(R, (L.width + gap, 0))
    hipsH = 60
    save('hips', pairimg.crop((0, 0, tw, hipsH)))
    save('legL', pairimg.crop((0, 0, L.width + gap // 2, th)))
    save('legR', pairimg.crop((L.width + gap // 2, 0, tw, th)))
    parts['_trousers'] = {'w': tw, 'h': th, 'splitX': L.width + gap // 2, 'crotchY': hipsH - 8, 'legTop': 0}
    json.dump(parts, open(os.path.join(out, 'parts.json'), 'w'), indent=2)
    print(json.dumps(parts, indent=2))
    sys.exit(0)

# 4. split the trousers: the crotch is the top of the transparent gap between the legs
tr = crop(pair)
tp = tr.load()
tw, th = tr.size
lum = lambda x, y: sum(tp[x, y][:3]) / 3 if tp[x, y][3] > 128 else 255
# The legs usually touch: there is no gap, only the inseam line. Find it at knee height
# (darkest pixel near the centre), then climb it up to where the fly begins = the crotch.
y = int(th * 0.55)
best = min(range(tw // 2 - 40, tw // 2 + 40), key=lambda x: lum(x, y))
sx = best
crotch = y
while crotch > 0:
    nx = min(range(sx - 3, sx + 4), key=lambda x: lum(x, crotch - 1))
    if lum(nx, crotch - 1) > 90:
        break
    sx, crotch = nx, crotch - 1
# A dashed inseam (jeans) can lose to a crease line. If the boots stand apart, the middle of
# the gap between them is the truer split (--split=gap).
ap = tr.split()[3].load()
gy = th - 30
runs, x = [], tw // 4
while x < 3 * tw // 4:
    if ap[x, gy] < 20:
        x0 = x
        while x < 3 * tw // 4 and ap[x, gy] < 20:
            x += 1
        runs.append((x0, x))
    x += 1
if runs and USE_GAP:
    g = min(runs, key=lambda r: abs((r[0] + r[1]) / 2 - tw / 2))
    print('boot gap', g, '(inseam guess was', best, ')')
    best = (g[0] + g[1]) // 2
print('trousers', tw, th, 'split x', best, 'crotch y', crotch)
hipsH = crotch + 8
save('hips', tr.crop((0, 0, tw, hipsH)))
# legs keep a little overlap above the crotch so a swinging leg never opens a gap
legTop = max(0, crotch - 40)
save('legL', tr.crop((0, legTop, best, th)))   # viewer's left
save('legR', tr.crop((best, legTop, tw, th)))
parts['_trousers'] = {'w': tw, 'h': th, 'splitX': best, 'crotchY': crotch, 'legTop': legTop}

json.dump(parts, open(os.path.join(out, 'parts.json'), 'w'), indent=2)
print(json.dumps(parts, indent=2))
