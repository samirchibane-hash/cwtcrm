"""Stickman mouths: erase the original mouth of each speaker with a skin patch sampled from
that face, so a drawn mouth (src/stickman/EpNN.tsx) can animate on top. Only the patch
changes — nothing else in the frame can move. Every mouth listed for a beat in
src/stickman/<ep>-mouths.json is erased into one plate, hd/<beat>_e.png. An optional `top`
(768 px) clips the patch so nothing above it is touched (Tony's moustache, Ep02).

python3 scripts/stickman/erase.py [ep01|ep02]"""
import json, sys
from PIL import Image, ImageDraw, ImageFilter
EP = sys.argv[1] if len(sys.argv) > 1 else 'ep01'
M = {k: v for k, v in json.load(open(f'src/stickman/{EP}-mouths.json')).items() if not k.startswith('_')}
HD = f'public/stickman/{EP}/art/hd'
K = 2  # hd art is 2x the 768 measurement space

def skin(im, x, y, rx, ry):
    """Median of bright, non-ink pixels in a ring around the mouth (skips stubble/outline)."""
    px = []
    for dy in range(-2 * ry, 2 * ry + 1, 2):
        for dx in range(-2 * rx, 2 * rx + 1, 2):
            e = (dx / (1.4 * rx)) ** 2 + (dy / (1.4 * ry)) ** 2
            if 1.05 < e < 1.6 and 0 <= x + dx < im.width and 0 <= y + dy < im.height:
                p = im.getpixel((x + dx, y + dy))
                # Skin only: warm (r−b > 48 rejects the beige wall), r−g < 40 rejects wood cabinets,
                # bright rejects ink/stubble. Ring stays close so small faces don't sample the set.
                if sum(p) / 3 > 175 and p[0] - p[2] > 48 and 8 < p[0] - p[1] < 40 and p[1] >= p[2]: px.append(p)
    px.sort(key=sum)
    return px[len(px) // 2]

for beat, who in M.items():
    im = Image.open(f'{HD}/{beat}.png').convert('RGB')
    for w, m in who.items():
        x, y = m['x'] * K, m['y'] * K
        rx, ry = int((m['w'] / 2 + 5) * K), int((max(m['h'], 10) / 2 + 5) * K)
        c = skin(im, x, y, rx, ry)
        mask = Image.new('L', im.size, 0)
        ImageDraw.Draw(mask).ellipse((x - rx, y - ry, x + rx, y + ry), fill=255)
        if 'top' in m: ImageDraw.Draw(mask).rectangle((0, 0, im.width, m['top'] * K), fill=0)
        mask = mask.filter(ImageFilter.GaussianBlur(3))
        im = Image.composite(Image.new('RGB', im.size, c), im, mask)
    im.save(f'{HD}/{beat}_e.png')
    print(beat, 'ok', list(who))
