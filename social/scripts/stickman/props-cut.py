"""
Stickman — cut a props sheet (flat white ground) into one transparent PNG per prop.

    python3 scripts/stickman/props-cut.py <sheet.png> <out-dir> [name ...] [--group=2,4,5=name ...]

Props are found as connected parts (small specks merged into the nearest big part, so a
cracked tube's shards stay with it), ordered left→right, top→bottom. With names, the i-th
prop is saved as <name>.png; without, as prop-<i>.png plus a labelled contact sheet to pick
names from.
"""
import sys, os
from collections import deque
from PIL import Image, ImageDraw, ImageFilter

args = [a for a in sys.argv[1:] if not a.startswith('--')]
groups = [a[8:] for a in sys.argv[1:] if a.startswith('--group=')]
src, out, *names = args
os.makedirs(out, exist_ok=True)
im = Image.open(src).convert('RGBA')
W, H = im.size
px = im.load()
bg = bytearray(W * H)
q = deque([(x, y) for x in range(W) for y in (0, H - 1)] + [(x, y) for y in range(H) for x in (0, W - 1)])
while q:
    x, y = q.popleft(); i = y * W + x
    if bg[i]: continue
    c = px[x, y]
    if not (c[0] > 228 and c[1] > 228 and c[2] > 228): continue
    bg[i] = 1
    if x > 0: q.append((x - 1, y))
    if x < W - 1: q.append((x + 1, y))
    if y > 0: q.append((x, y - 1))
    if y < H - 1: q.append((x, y + 1))
mask = Image.new('L', (W, H), 0); mp = mask.load()
for y in range(H):
    for x in range(W):
        if not bg[y * W + x]: mp[x, y] = 255
im.putalpha(mask.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.6)))

s = 3; w, h = W // s, H // s
fg = [[not bg[(y * s) * W + x * s] for x in range(w)] for y in range(h)]
seen = [[False] * w for _ in range(h)]
lab = [[-1] * w for _ in range(h)]
comps = []
for y in range(h):
    for x in range(w):
        if fg[y][x] and not seen[y][x]:
            q = deque([(x, y)]); seen[y][x] = True; b = [x, y, x, y]; n = 0; cid = len(comps)
            while q:
                cx, cy = q.popleft(); n += 1; lab[cy][cx] = cid
                b = [min(b[0], cx), min(b[1], cy), max(b[2], cx), max(b[3], cy)]
                for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
                    if 0 <= nx < w and 0 <= ny < h and fg[ny][nx] and not seen[ny][nx]:
                        seen[ny][nx] = True; q.append((nx, ny))
            comps.append([b[0] * s, b[1] * s, (b[2] + 1) * s, (b[3] + 1) * s, n, {cid}])
big = [c for c in comps if c[4] > 120]
for c in comps:
    if c[4] > 120: continue
    # a speck (shard, bead) joins the nearest big part if it is close
    cx, cy = (c[0] + c[2]) / 2, (c[1] + c[3]) / 2
    near = min(big, key=lambda b: max(b[0] - cx, cx - b[2], 0) + max(b[1] - cy, cy - b[3], 0))
    if max(near[0] - cx, cx - near[2], 0) + max(near[1] - cy, cy - near[3], 0) < 90:
        near[:4] = [min(near[0], c[0]), min(near[1], c[1]), max(near[2], c[2]), max(near[3], c[3])]
        near[5] |= c[5]
big.sort(key=lambda c: (round(c[1] / (H / 5)), c[0]))
sheet = Image.new('RGB', (W, H), 'white'); sheet.paste(im, mask=im.split()[3]); d = ImageDraw.Draw(sheet)
def cut(box, ids):
    """Crop a box keeping only the given parts' pixels (neighbours poking in are cleared)."""
    X0, Y0 = max(0, box[0] - 6), max(0, box[1] - 6)
    p = im.crop((X0, Y0, min(W, box[2] + 6), min(H, box[3] + 6))); pp = p.load()
    for yy in range(p.height):
        ly = min(h - 1, (Y0 + yy) // s)
        for xx in range(p.width):
            l = lab[ly][min(w - 1, (X0 + xx) // s)]
            if l != -1 and l not in ids:
                pp[xx, yy] = (0, 0, 0, 0)
    return p

for i, c in enumerate(big):
    name = names[i] if i < len(names) else f'prop-{i}'
    if name != '-':
        cut(c, c[5]).save(os.path.join(out, f'{name}.png'))
    d.rectangle(c[:4], outline='red', width=3); d.text((c[0] + 4, c[1] + 4), str(i), fill='red')
    print(i, name, c[2] - c[0], c[3] - c[1])
for g in groups:
    idx, name = g.split('=')
    members = [big[int(i)] for i in idx.split(',')]
    box = [min(m[0] for m in members), min(m[1] for m in members), max(m[2] for m in members), max(m[3] for m in members)]
    cut(box, set().union(*[m[5] for m in members])).save(os.path.join(out, f'{name}.png'))
    print('group', name, idx)
sheet.save(os.path.join(out, '_sheet.png'))
