"""Re-set the model number on a flattened label, once per C-UV200 model.

    python3 relabel.py flat.png social/public/brand --prefix usws-label \
        --bar 542,347,1259,393 --bar-color 229,57,55 --crop 6,4,1794,426 \
        --out-size 1800x450 --font Montserrat.ttf --size 40 --weight 700 \
        --text "Model No: {sku}"

Writes <out_dir>/<prefix>-<model-id>.png for every model: the bar repainted in its own
colour, the new text centred on cap height, rounded transparent corners. `--bar` is in
flat.png pixels *before* `--crop`. Override the model list with --models id=SKU ...
Needs only Pillow.
"""
import argparse
from PIL import Image, ImageDraw, ImageFont

MODELS = {
    'c-uv200p-2gpm': 'C-UV200P',
    'c-uv200ps-4gpm': 'C-UV200PS',
    'c-uv200n-6gpm': 'C-UV200n',
    'c-uv200u-10gpm': 'C-UV200u',
    'c-uv200-20gpm': 'C-UV200',
}


def ints(s):
    return [int(v) for v in s.split(',')]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('flat')
    ap.add_argument('out_dir')
    ap.add_argument('--prefix', required=True)
    ap.add_argument('--bar', required=True, type=ints, help='x0,y0,x1,y1 of the text bar')
    ap.add_argument('--bar-color', required=True, type=ints, help='r,g,b sampled inside the bar')
    ap.add_argument('--text-color', default='255,255,255', type=ints)
    ap.add_argument('--crop', type=ints, help='x0,y0,x1,y1 to trim housing off the flat label')
    ap.add_argument('--out-size', help='WxH of the final PNG (sets the aspect the livery uses)')
    ap.add_argument('--radius', type=float, default=0.1, help='corner radius as a fraction of height')
    ap.add_argument('--font', required=True)
    ap.add_argument('--size', type=int, required=True, help='font px — match the original cap height')
    ap.add_argument('--weight', type=int, help='for variable fonts, e.g. 700')
    ap.add_argument('--text', default='Model No: {sku}')
    ap.add_argument('--models', nargs='*', help='id=SKU pairs; default: the five C-UV200 models')
    a = ap.parse_args()

    models = dict(m.split('=', 1) for m in a.models) if a.models else MODELS
    base = Image.open(a.flat).convert('RGB')
    bar = a.bar
    if a.crop:
        base = base.crop(tuple(a.crop))
        bar = [bar[0] - a.crop[0], bar[1] - a.crop[1], bar[2] - a.crop[0], bar[3] - a.crop[1]]

    font = ImageFont.truetype(a.font, a.size * 3)
    if a.weight:
        font.set_variation_by_axes([a.weight])
    out_w, out_h = (int(v) for v in a.out_size.split('x')) if a.out_size else base.size

    for mid, sku in models.items():
        im = base.copy()
        ImageDraw.Draw(im).rectangle(bar, fill=tuple(a.bar_color))
        bw, bh = bar[2] - bar[0], bar[3] - bar[1]
        S = 3  # supersample the type
        t = Image.new('RGBA', (bw * S, bh * S), (0, 0, 0, 0))
        cap = font.getbbox('H', anchor='ls')
        ImageDraw.Draw(t).text(
            (bw * S / 2, bh * S / 2 - (cap[1] + cap[3]) / 2),
            a.text.format(sku=sku), font=font, fill=tuple(a.text_color) + (255,), anchor='ms',
        )
        t = t.resize((bw, bh), Image.LANCZOS)
        im.paste(t, (bar[0], bar[1]), t)
        im = im.resize((out_w, out_h), Image.LANCZOS).convert('RGBA')
        mask = Image.new('L', (out_w * 2, out_h * 2), 0)
        ImageDraw.Draw(mask).rounded_rectangle((0, 0, out_w * 2 - 1, out_h * 2 - 1), radius=a.radius * out_h * 2, fill=255)
        im.putalpha(mask.resize((out_w, out_h), Image.LANCZOS))
        path = f'{a.out_dir}/{a.prefix}-{mid}.png'
        im.save(path, optimize=True)
        print('wrote', path)


if __name__ == '__main__':
    main()
