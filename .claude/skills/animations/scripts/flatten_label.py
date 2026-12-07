"""Perspective-flatten a label from a product photo into a straight-on rectangle.

    python3 flatten_label.py photo.png flat.png --size 1800x430 \
        --corners TLx,TLy TRx,TRy BRx,BRy BLx,BLy

Corners are photo pixels, clockwise from top-left. Rounded label corners: extend the four
straight edges and use their intersections. The photo is upsampled 4x before sampling so
the flattened art stays sharp. Needs only Pillow (no numpy).
"""
import argparse
from PIL import Image


def solve(A, B):
    """Gauss-Jordan with partial pivoting — 8 unknowns, no numpy."""
    n = len(B)
    M = [row[:] + [b] for row, b in zip(A, B)]
    for i in range(n):
        p = max(range(i, n), key=lambda r: abs(M[r][i]))
        M[i], M[p] = M[p], M[i]
        for r in range(n):
            if r != i:
                f = M[r][i] / M[i][i]
                M[r] = [a - f * b for a, b in zip(M[r], M[i])]
    return [M[i][n] / M[i][i] for i in range(n)]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('photo')
    ap.add_argument('out')
    ap.add_argument('--size', required=True, help='WxH of the flat label, e.g. 1800x430')
    ap.add_argument('--corners', nargs=4, required=True, help='x,y for TL TR BR BL')
    ap.add_argument('--upsample', type=int, default=4)
    a = ap.parse_args()

    w, h = (int(v) for v in a.size.split('x'))
    quad = [tuple(float(v) for v in c.split(',')) for c in a.corners]
    dst = [(0, 0), (w, 0), (w, h), (0, h)]
    A, B = [], []
    for (x, y), (u, v) in zip(dst, quad):
        A.append([x, y, 1, 0, 0, 0, -u * x, -u * y]); B.append(u)
        A.append([0, 0, 0, x, y, 1, -v * x, -v * y]); B.append(v)
    c = solve(A, B)

    k = a.upsample
    im = Image.open(a.photo).convert('RGB')
    im = im.resize((im.width * k, im.height * k), Image.LANCZOS)
    coeffs = [v * k for v in c[:6]] + c[6:]
    im.transform((w, h), Image.PERSPECTIVE, tuple(coeffs), Image.BICUBIC).save(a.out)
    print(f'wrote {a.out} ({w}x{h})')


if __name__ == '__main__':
    main()
