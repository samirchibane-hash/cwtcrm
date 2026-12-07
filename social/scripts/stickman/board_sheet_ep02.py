"""Ep02 storyboard: composite the real 4 GPM (cut from the CAD hero render) into product beats,
then lay out the board.   python3 scripts/stickman/board_sheet_ep02.py"""
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
B = 'out/stickman/ep02-legion-what/board'

def cut_hero():
    h = Image.open('out/lineup/c-uv200ps-4gpm-hero.png').convert('RGB')
    m = h.copy()
    for c in [(0, 0), (1079, 0), (0, 1079), (1079, 1079), (540, 0), (0, 540), (1079, 540)]:
        ImageDraw.floodfill(m, c, (255, 0, 255), thresh=38)
    mask = ImageChops.difference(m, Image.new('RGB', m.size, (255, 0, 255))).convert('L').point(lambda v: 255 if v > 10 else 0)
    mask = mask.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1))
    u = h.convert('RGBA'); u.putalpha(mask); u = u.crop(mask.getbbox())
    return u.crop((0, 0, u.width, 665))  # drop the SKU chip baked into the hero
unit = cut_hero()

def put(frame, cx, bottom, h, glow=False):
    u = unit.resize((int(unit.width * h / unit.height), h), Image.LANCZOS)
    if glow:  # stand-in for the CAD LED glow — brand beam cyan #7FD8F5
        g = Image.new('RGBA', (u.width + 160, u.height + 160), (0, 0, 0, 0))
        ImageDraw.Draw(g).ellipse((30, 30, g.width - 30, g.height - 30), fill=(127, 216, 245, 170))
        g = g.filter(ImageFilter.GaussianBlur(40))
        frame.alpha_composite(g, (cx - g.width // 2, bottom - h - 80))
    sh = Image.new('RGBA', (u.width, 30), (0, 0, 0, 0)); ImageDraw.Draw(sh).ellipse((10, 5, u.width - 10, 25), fill=(0, 0, 0, 80))
    frame.alpha_composite(sh.filter(ImageFilter.GaussianBlur(5)), (cx - u.width // 2, bottom - 18))
    frame.alpha_composite(u, (cx - u.width // 2, bottom - h))

fb = lambda n: ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf', n)
fr = lambda n: ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf', n)

def tag(frame, box, text):
    d = ImageDraw.Draw(frame); d.rounded_rectangle(box, 14, fill=(25, 25, 28, 255), outline=(255, 140, 0, 255), width=5)
    d.multiline_text(((box[0] + box[2]) // 2, (box[1] + box[3]) // 2), text, font=fb(20), fill='white', anchor='mm', align='center')

F = {i: Image.open(f'{B}/b{i}.png').convert('RGBA') for i in range(1, 9)}
F['1v2'] = Image.open(f'{B}/b1v2.png').convert('RGBA'); F['8v2'] = Image.open(f'{B}/b8v2.png').convert('RGBA')
put(F[4], 378, 872, 200)              # on the counter between Nole's hands and Tony's
put(F[5], 400, 1045, 220, glow=True)  # on the feed line inside the fountain cabinet
tag(F[7], (175, 705, 345, 805), 'LED LIGHT\nENGINE\n(real CAD)')
for i in (4, 5, 7): F[i].convert('RGB').save(f'{B}/b{i}-comp.png')

import sys
V2 = '--v2' in sys.argv
BEATS = [
  ('1v2', '0–3s', 'STOP · open loop', 'Kid goes to drink — clipboard SLAMS on the cup.\nINSPECTOR: "Your soda fountain tested\npositive… for Legionella."\nTONY: "Legion-WHAT?!"'),
  (2, '3–6s', 'STAY · who is this', 'Lower-third: NOLE · CANOPUS\nNOLE: "Somebody call about Legionella?"\nTONY: "Please — tell me you can\nfix this today."'),
  (3, '6–10s', 'BUT… no room', 'TONY: "Last guy wanted to bolt a giant UV\ntank to my wall. I don\'t have the room."\nNOLE: "That\'s the old lamp systems. Watch this."'),
  (4, '10–13s', 'THEREFORE · reveal', 'KID: "That\'s it?"\nNOLE: "Four gallons a minute.\nEnough for the whole fountain."'),
  (5, '13–22s', 'FEEL · flow switch + proof', 'NOLE: flush & sanitize → on the feed → pour:\nlight on · stop: off. 99.99% Legionella card.\nKID: "On, off, on, off" — LED strobes.\nTONY (O.S.): "Kid. Stop playing with it." (NEW)'),
  (7, '22–31s', 'BUT… bulbs? → 5–7 yrs', 'TONY: "So how often am I buying new bulbs?"\nNOLE: "No bulbs. LEDs only run while\nyou pour — 5 to 7 years. Even longer."\nTONY: "SEVEN YEARS?!"  KID: "I\'ll be like 24."'),
  (6, '31–34s', 'the sceptic turns', 'INSPECTOR (reads the card, eyebrow up):\n"Hm. And no chemicals in the drinks."'),
  ('8v2', '34–42s', 'FINISH · loop paid → end card', 'KID finally sips: "…Finally." (NEW)\nIris closes on the sip → white disc:\nlockup · CAD 4 GPM · C-UV200PS chip\n· Beverage dispensers · CanopusWater.co'),
] if V2 else [

  (1, '0–4s',   'HOOK', 'INSPECTOR: "Your soda fountain tested\npositive… for Legionella."\nTONY: "Legion-WHAT?!"'),
  (2, '4–8s',   'NOLE ARRIVES', 'NOLE: "Somebody call about Legionella?"\nTONY: "Tell me you can fix this today."'),
  (3, '8–12s',  'THE DOUBT', 'TONY: "Last guy wanted to bolt a giant\nUV tank to my wall. I don\'t have the room!"\nNOLE: "Old lamp systems. Watch this."'),
  (4, '12–16s', 'THE REVEAL · real 4 GPM', 'KID: "That\'s it?"\nNOLE: "Four gallons a minute.\nEnough for the whole fountain."'),
  (5, '16–23s', 'FLOW SWITCH · CAD glow', 'NOLE: "We flush and sanitize the lines, then\nthis goes on the feed. Pour — light on.\nStop — it shuts off."  KID: "On… off… on…"\n(soda + LED drawn in sync)'),
  (6, '23–27s', 'PROOF', 'Card: inactivates Legionella, E. coli,\nSalmonella by at least 99.99%\nINSPECTOR: "Hm. And no chemicals\nin the drinks."'),
  (7, '27–36s', 'THE LIGHT ENGINE', 'TONY: "So how often am I buying bulbs?"\nNOLE: "No bulbs. The LEDs only run while you\npour — 5 to 7 years, even longer."\nTONY: "SEVEN YEARS?!"  KID: "I\'ll be… 24."'),
  (8, '36–43s', 'IRIS-OUT → BRAND END CARD', 'Kid hands Nole a soda. Iris closes on the cup;\ncircle → white product disc: lockup · CAD 4 GPM\nC-UV200PS chip · "Beverage dispensers ·\nFood service" · CanopusWater.co'),
]
PW, PH, CAP = 384, 672, 210
cols, gap, top = 4, 24, 110
W = cols * PW + (cols + 1) * gap; H = top + 2 * (PH + CAP + gap) + gap
sheet = Image.new('RGB', (W, H), (246, 242, 234)); d = ImageDraw.Draw(sheet)
d.text((gap, 30), 'Canopus Stickman · Ep 02 · "Legion-WHAT?!" · storyboard' + (' V2' if V2 else ''), font=fb(40), fill=(20, 20, 20))
d.text((gap, 76), 'C-UV200PS 4 GPM · fast-food beverage dispenser · 9:16 · ~43s — product is the real CAD render' + ('  ·  built on Stop → Stay → Feel → Finish → Send' if V2 else ''), font=fr(22), fill=(90, 90, 90))
for n, (i, t, name, line) in enumerate(BEATS):
    x = gap + (n % cols) * (PW + gap); y = top + (n // cols) * (PH + CAP + gap)
    sheet.paste(F[i].convert('RGB').resize((PW, PH), Image.LANCZOS), (x, y))
    if i == 5 and V2:
        d.rounded_rectangle((x + 200, y + 40, x + 372, y + 210), 14, fill='white', outline=(20, 40, 90), width=4)
        d.multiline_text((x + 286, y + 125), '≥ 99.99%\nLegionella', font=fb(22), fill=(20, 40, 90), anchor='mm', align='center', spacing=6)
    if i == 6 and not V2:  # proof card stand-in (built in Remotion from EFFICACY)
        d.rounded_rectangle((x + 18, y + 200, x + 210, y + 420), 16, fill='white', outline=(20, 40, 90), width=4)
        d.multiline_text((x + 114, y + 310), '≥ 99.99%\nLegionella\nE. coli\nSalmonella', font=fb(22), fill=(20, 40, 90), anchor='mm', align='center', spacing=8)
    if i in (8, '8v2'):
        d.rectangle((x, y + PH - 150, x + PW, y + PH), fill=(20, 40, 90))
        d.multiline_text((x + PW // 2, y + PH - 75), 'C-UV200PS · 4 GPM\nCanopusWater.co', font=fb(26), fill='white', anchor='mm', align='center')
    d.rounded_rectangle((x + 10, y + 10, x + 62, y + 50), 8, fill=(255, 120, 0)); d.text((x + 36, y + 30), str(n + 1), font=fb(26), fill='white', anchor='mm')
    d.text((x, y + PH + 12), f'{t}  ·  {name}', font=fb(20), fill=(230, 100, 0))
    d.multiline_text((x, y + PH + 44), line, font=fr(18), fill=(25, 25, 25), spacing=6)
o = f'{B}/ep02-storyboard' + ('-v2' if V2 else '') + '.png'; sheet.save(o); print(o, sheet.size)
