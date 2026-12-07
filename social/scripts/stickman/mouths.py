"""Diff-mask donor variants onto their base keyframe so only the mouth/eyes change.
python3 scripts/stickman/mouths.py  → public/stickman/ep01/art/<id>.png + debug sheet"""
import glob, os, sys
from PIL import Image, ImageChops, ImageFilter
BOARD = 'out/stickman/ep01-under-the-sink/board'
ART = 'public/stickman/ep01/art'
dbg = []
# Head regions (x0,y0,x1,y1 at 768x1344) — the diff is only allowed here, so a body the edit
# nudged never jumps when the mouth flaps. Measured off the debug sheet.
HEADS = {
  'b1_kid': [(420, 500, 575, 660)], 'b1_mom': [(100, 510, 280, 690)], 'b2_nole': [(440, 460, 630, 650)],
  'b3_dad': [(90, 470, 290, 680)], 'b3_nole': [(390, 470, 580, 680)], 'b4_shut': [(390, 470, 768, 730)],
  'b5_shut': [(150, 500, 310, 680), (390, 580, 570, 770)], 'b6_blink': [(0, 330, 768, 620)],
  'b6_nole': [(545, 408, 700, 505)], 'b8_dad': [(450, 520, 630, 700)], 'b8_mom': [(350, 560, 510, 700)],
  'b8_nole': [(60, 440, 290, 660)], 'b8_wow': [(340, 450, 768, 780)], 'b9_blink': [(0, 480, 768, 720)],
}
from PIL import ImageDraw
for b in range(1, 10):
    Image.open(f'{BOARD}/b{b}.png').convert('RGB').save(f'{ART}/b{b}.png')
for donor in sorted(glob.glob(f'{ART}/donor/*.png')):
    vid = os.path.basename(donor)[:-4]; base = Image.open(f'{BOARD}/{vid.split("_")[0]}.png').convert('RGB')
    v = Image.open(donor).convert('RGB')
    if v.size != base.size: v = v.resize(base.size, Image.LANCZOS)
    d = ImageChops.difference(base, v).convert('L').point(lambda p: 255 if p > 70 else 0)
    d = d.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(21)).filter(ImageFilter.GaussianBlur(5))
    # Only the feature that should change: the mouth zone (lower half of the head box), or the
    # eye band for blinks. Pupils that drift a few px in the donor otherwise ghost as double eyes.
    box = Image.new('L', base.size, 0)
    for (x0, y0, x1, y1) in HEADS[vid]:
        h = y1 - y0
        zone = (x0, y0 + int(.22 * h), x1, y0 + int(.62 * h)) if 'blink' in vid else (x0, y0 + int(.48 * h), x1, y1)
        ImageDraw.Draw(box).rectangle(zone, fill=255)
    d = ImageChops.difference(base, v).convert('L').point(lambda p: 255 if p > 50 else 0)
    d = d.filter(ImageFilter.MinFilter(3))
    d = ImageChops.multiply(d, box).filter(ImageFilter.MaxFilter(17)).point(lambda p: 255 if p > 0 else 0)
    d = ImageChops.multiply(d, box).filter(ImageFilter.GaussianBlur(1.5))
    out = Image.composite(v, base, d); out.save(f'{ART}/{vid}.png')
    area = sum(1 for p in d.getdata() if p > 128) / (d.width * d.height)
    print(f'{vid:10s} changed {area*100:5.2f}% of frame')
    tint = Image.composite(Image.new('RGB', base.size, (255, 0, 0)), out, d.point(lambda p: p // 2))
    dbg.append(tint.resize((256, 448)))
S = Image.new('RGB', (256 * 7, 448 * 2), 'white')
for i, im in enumerate(dbg): S.paste(im, ((i % 7) * 256, (i // 7) * 448))
S.save(sys.argv[1] if len(sys.argv) > 1 else '/tmp/mouths.png')
