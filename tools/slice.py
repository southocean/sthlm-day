"""Cut a generated grid of comic panels into separate pictures.

Finds the white gutters rather than assuming them: the generator never puts
them at exactly 50 per cent, and a page can be 2x2 or 2x3.
"""
import os, sys
from PIL import Image

def whiteish(vals):
    return sum(1 for v in vals if v[0] > 234 and v[1] > 234 and v[2] > 234) / len(vals)

def widest(arr, lo, hi, thresh=0.96):
    best, run = (0, -1), None
    for i in range(lo, hi):
        if arr[i] > thresh:
            run = (run[0], i) if run else (i, i)
            if run[1] - run[0] >= best[1] - best[0]:
                best = run
        else:
            run = None
    return best

def cut(path, stem, outdir, rows=2, cols=2, first=1, size=680, q=84):
    im = Image.open(path).convert('RGB'); W, H = im.size; px = im.load()
    step = max(1, W // 256)
    rowwhite = [whiteish([px[x, y] for x in range(0, W, step)]) for y in range(H)]
    colwhite = [whiteish([px[x, y] for y in range(0, H, step)]) for x in range(W)]

    def frame(arr, n):
        a = widest(arr, 0, int(n * .06)); b = widest(arr, int(n * .94), n)
        return (a[1] + 1 if a[1] > 0 else 0), (b[0] - 1 if b[0] > 0 else n)

    T, B = frame(rowwhite, H); L, R = frame(colwhite, W)

    def splits(arr, lo, hi, k):          # k-1 gutters inside [lo,hi]
        out, span = [], (hi - lo) / k
        for j in range(1, k):
            c = lo + span * j
            g = widest(arr, int(c - span * .22), int(c + span * .22))
            out.append((g[0], g[1] + 1) if g[1] > g[0] else (int(c), int(c)))
        return out

    ys = [(T, T)] + splits(rowwhite, T, B, rows) + [(B, B)]
    xs = [(L, L)] + splits(colwhite, L, R, cols) + [(R, R)]
    os.makedirs(outdir, exist_ok=True)
    n = first
    made = []
    for r in range(rows):
        for c in range(cols):
            box = (xs[c][1], ys[r][1], xs[c + 1][0], ys[r + 1][0])
            p = im.crop(box); p.thumbnail((size, size), Image.LANCZOS)
            out = os.path.join(outdir, f'{stem}-{n}.webp')
            p.save(out, 'WEBP', quality=q, method=6)
            made.append((out, p.size)); n += 1
    return made

if __name__ == '__main__':
    src, stem, outdir = sys.argv[1], sys.argv[2], sys.argv[3]
    rows = int(sys.argv[4]) if len(sys.argv) > 4 else 2
    cols = int(sys.argv[5]) if len(sys.argv) > 5 else 2
    for out, sz in cut(src, stem, outdir, rows, cols):
        print(f'  {out} {sz[0]}x{sz[1]} {os.path.getsize(out)//1024}KB')
