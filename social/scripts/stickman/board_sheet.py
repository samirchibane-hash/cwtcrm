"""Ep01 storyboard: composite the REAL 2 GPM photo into product beats, then lay out the board.
python3 scripts/stickman/board_sheet.py"""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import os
B = 'out/stickman/ep01-under-the-sink/board'
unit = Image.open('public/product/c-uv200p-2gpm.png').convert('RGBA')

def put(frame, cx, bottom, h, glow=False):
    u = unit.resize((int(unit.width * h / unit.height), h), Image.LANCZOS)
    if glow:  # stand-in for the CAD x-ray glow — brand beam cyan #7FD8F5 (REFERENCE.md: how Canopus draws UV)
        g = Image.new('RGBA', (u.width + 160, u.height + 160), (0, 0, 0, 0))
        ImageDraw.Draw(g).ellipse((30, 30, g.width - 30, g.height - 30), fill=(127, 216, 245, 170))
        g = g.filter(ImageFilter.GaussianBlur(40))
        frame.alpha_composite(g, (cx - g.width // 2, bottom - h - 80))
    sh = Image.new('RGBA', (u.width, 30), (0, 0, 0, 0)); ImageDraw.Draw(sh).ellipse((10, 5, u.width - 10, 25), fill=(0, 0, 0, 70))
    frame.alpha_composite(sh.filter(ImageFilter.GaussianBlur(5)), (cx - u.width // 2, bottom - 18))
    frame.alpha_composite(u, (cx - u.width // 2, bottom - h))

def tag(frame, box, text):
    d = ImageDraw.Draw(frame); d.rounded_rectangle(box, 14, fill=(25, 25, 28, 255), outline=(255, 140, 0, 255), width=5)
    f = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf', 22)
    d.multiline_text(((box[0] + box[2]) // 2, (box[1] + box[3]) // 2), text, font=f, fill='white', anchor='mm', align='center')

F = {i: Image.open(f'{B}/b{i}.png').convert('RGBA') for i in range(1, 10)}
put(F[4], 372, 704, 170)          # on the tech's palm
put(F[6], 400, 1110, 230, glow=True)  # inside the open sink cabinet
tag(F[8], (245, 450, 425, 565), 'LED LIGHT\nENGINE\n(real CAD)')
for i in (4, 6, 8): F[i].convert('RGB').save(f'{B}/b{i}-comp.png')

BEATS = [
  (1, '0–4s',   'HOOK', 'MOM: "Another boil water notice?!"\nKID: "Again?"'),
  (2, '4–8s',   'DOOR', 'NOLE: "Hi, I\'m Nole with Canopus.\nYou called about bacteria?"'),
  (3, '8–12s',  'THE DOUBT', 'DAD: "Two dealers said UV won\'t\nfit under a sink."\nNOLE: "They\'re selling the old stuff."'),
  (4, '12–17s', 'THE REVEAL · real unit', 'FAMILY: "THAT\'S it?!"\nKID: "It\'s tiny."'),
  (5, '17–22s', 'THE INSTALL', 'NOLE: "Done."\nDAD: "…Already?"'),
  (6, '22–28s', 'HOW IT WORKS · CAD x-ray', 'NOLE: "LED UV-C light.\nNo chemicals. No mercury."'),
  (7, '28–32s', 'PROOF', 'NOLE: "Inactivates E. coli, Legionella\nand Salmonella by at least 99.99%."'),
  (8, '32–38s', 'THE LIGHT ENGINE', 'MOM: "How often do we replace it?"\nNOLE: "Every 2 years. 20,000 hours, 24/7."\nFAMILY: "TWO YEARS?!"'),
  (9, '38–42s', 'IRIS-OUT → BRAND END CARD', 'Iris closes on the kid\'s sip; the circle becomes\nthe white product disc: lockup · CAD unit (cyan glow)\nC-UV200P chip · Discover LED UV-C at CanopusWater.co'),
]
REDO = {}
PW, PH, CAP = 384, 672, 200
fb = lambda n: ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf', n)
fr = lambda n: ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf', n)
cols, gap, top = 5, 24, 110
W = cols * PW + (cols + 1) * gap; H = top + 2 * (PH + CAP + gap) + gap
sheet = Image.new('RGB', (W, H), (246, 242, 234)); d = ImageDraw.Draw(sheet)
d.text((gap, 30), 'Canopus Stickman · Ep 01 · starring Nole "It Fits Under the Sink" · storyboard', font=fb(40), fill=(20, 20, 20))
d.text((gap, 76), 'C-UV200P 2 GPM · residential · 9:16 · ~42s  —  product shown is the real unit (photo here, CAD render in the film)', font=fr(22), fill=(90, 90, 90))
for n, (i, t, name, line) in enumerate(BEATS):
    x = gap + (n % cols) * (PW + gap); y = top + (n // cols) * (PH + CAP + gap)
    src = F[i] if i in (4, 6, 8) else F[i]
    sheet.paste(src.convert('RGB').resize((PW, PH), Image.LANCZOS), (x, y))
    if i == 7:  # proof card stand-in (real card is built in Remotion from EFFICACY)
        d.rounded_rectangle((x + 18, y + 230, x + 200, y + 430), 16, fill='white', outline=(20, 40, 90), width=4)
        d.multiline_text((x + 109, y + 330), '≥ 99.99%\nE. coli\nLegionella\nSalmonella', font=fb(22), fill=(20, 40, 90), anchor='mm', align='center', spacing=8)
    if i == 9:  # end-card stand-in band
        d.rectangle((x, y + PH - 150, x + PW, y + PH), fill=(20, 40, 90))
        d.multiline_text((x + PW // 2, y + PH - 75), 'C-UV200P · 2 GPM\nCanopusWater.co', font=fb(26), fill='white', anchor='mm', align='center')
    d.rounded_rectangle((x + 10, y + 10, x + 62, y + 50), 8, fill=(255, 120, 0)); d.text((x + 36, y + 30), str(i), font=fb(26), fill='white', anchor='mm')
    if i in REDO:
        d.rounded_rectangle((x + 10, y + PH - 44, x + PW - 10, y + PH - 10), 8, fill=(200, 30, 30)); d.text((x + PW // 2, y + PH - 27), REDO[i], font=fb(18), fill='white', anchor='mm')
    d.text((x, y + PH + 12), f'{t}  ·  {name}', font=fb(20), fill=(230, 100, 0))
    d.multiline_text((x, y + PH + 44), line, font=fr(19), fill=(25, 25, 25), spacing=6)
sheet.save(f'{B}/ep01-storyboard.png'); print(f'{B}/ep01-storyboard.png', sheet.size)
