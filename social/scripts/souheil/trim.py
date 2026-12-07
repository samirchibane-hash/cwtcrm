"""Crop a cut-out PNG to its visible pixels (+2% pad) so layout math works on the subject, not the canvas."""
import sys
from PIL import Image
for f in sys.argv[1:]:
    im = Image.open(f).convert('RGBA')
    a = im.getchannel('A').point(lambda v: 255 if v > 24 else 0)
    box = a.getbbox()
    if not box: continue
    pad = int(max(im.size) * 0.02)
    box = (max(0, box[0]-pad), max(0, box[1]-pad), min(im.width, box[2]+pad), min(im.height, box[3]+pad))
    im.crop(box).save(f)
    print(f, im.size, '->', (box[2]-box[0], box[3]-box[1]))
