"""
Contact sheet of an episode from the bundle on the drive: one still per given time, tiled 6 across, labelled.
    python3 scripts/stickman/contact.py <CompId> <out.png> t1:label t2:label …
"""
import os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw

comp, out, *pts = sys.argv[1:]
BUN = '/Volumes/Backup Plus/CWT-Media/tmp/bundle'
tmp = os.path.join(os.path.dirname(os.path.abspath(out)), '_cs')
os.makedirs(tmp, exist_ok=True)
env = {**os.environ, 'TMPDIR': '/Volumes/Backup Plus/CWT-Media/tmp/'}
def still(i_p):
    i, p = i_p
    t = float(p.split(':')[0])
    f = os.path.join(tmp, f'{i:03d}.png')
    subprocess.run(['npx', 'remotion', 'still', BUN, comp, f, f'--frame={round(t * 30)}', '--scale=0.3', '--log=error'], check=True, env=env, cwd=os.path.dirname(os.path.abspath(__file__)) + '/../..')
    return f
with ThreadPoolExecutor(4) as ex:
    files = list(ex.map(still, enumerate(pts)))
W, H = 324, 576
cols = 6
rows = (len(files) + cols - 1) // cols
sheet = Image.new('RGB', (cols * W, rows * (H + 30)), 'white')
d = ImageDraw.Draw(sheet)
for i, (f, p) in enumerate(zip(files, pts)):
    x, y = (i % cols) * W, (i // cols) * (H + 30)
    sheet.paste(Image.open(f).convert('RGB').resize((W, H)), (x, y + 30))
    d.text((x + 6, y + 8), p, fill='black')
sheet.save(out)
print(out)
