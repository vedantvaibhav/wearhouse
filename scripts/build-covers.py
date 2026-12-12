"""Turns each folder's cover photo (assets/olio/cover-<id>.jpg: one object on a flat backdrop) into a
mosaic and writes it to js/covers.js. Brand kit has no photo: its object, three colour swatch cards, is
drawn here (see chips below). Every cell that holds part of the object gets one letter: which
of Airbnb's brand colours it is closest to (see INK below, and WH.INK in js/data.js). A capital is a
full cell, a small letter is a cell on the object's edge, a full stop is empty. The app draws sleeves
and the set-up background from these grids.
Usage: python3 scripts/build-covers.py [preview.png]   (needs Pillow)"""
import colorsys, json, os, sys
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
COLS, ROWS = 44, 29          # square cells; the art sits in the lower two thirds of the sleeve
FIT_W, FIT_H = 38, 26        # the object is scaled to fill this many cells, so all eight weigh the same
TOP = 0.30                   # the photo's top third is empty backdrop: skip it
W0 = 352                     # working width, in pixels

# Airbnb's brand colours, by the names Airbnb gave them. C (cream) is only ever a sleeve's ground.
INK = {'R': '#FF5A5F', 'A': '#FC642D', 'Y': '#FFB400', 'T': '#00A699', 'K': '#007A87', 'P': '#7B0051',
       'L': '#3FB34F', 'E': '#FFAA91', 'D': '#484848', 'G': '#767676', 'W': '#FFFFFF', 'C': '#FFF6EA'}

# Each folder: its ground, and how the object's own colours are swapped so it reads on that ground.
# 'tone' draws a one-colour object in three steps of light instead (light, middle, shadow).
CFG = {
    'brand-kit':   dict(ground='C', draw='chips'),
    'images':      dict(ground='R', swap={'R': 'P', 'A': 'Y', 'E': 'W', 'G': 'D'}),
    'videos':      dict(ground='D', swap={'D': 'G', 'P': 'R', 'A': 'Y'}),
    'voice':       dict(ground='T', swap={'T': 'K', 'L': 'K', 'D': 'K', 'G': 'K', 'A': 'Y', 'E': 'W'}),
    'ads':         dict(ground='Y', swap={'Y': 'A', 'E': 'W', 'G': 'D'}),
    'competitors': dict(ground='P', swap={'P': 'E', 'K': 'T', 'L': 'T', 'D': 'E', 'G': 'W', 'R': 'E', 'A': 'Y'}),
    'inspiration': dict(ground='C', swap={'W': 'E', 'G': 'E', 'A': 'R', 'Y': 'E', 'D': 'K', 'T': 'L'}),
    'playbook':    dict(ground='A', swap={'A': 'Y', 'R': 'P', 'E': 'W', 'G': 'D', 'L': 'K', 'T': 'K'}),
}

def name(rgb):
    """The brand colour a photo colour is closest to, by its hue, how strong it is and how light."""
    hh, s, v = colorsys.rgb_to_hsv(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255)
    hue = hh * 360
    if v < 0.24: return 'D'
    if s < 0.30: return 'W' if v > 0.60 else 'G' if v > 0.40 else 'D'
    if v < 0.36: return 'K' if 150 <= hue < 250 else 'P' if 250 <= hue < 340 else 'D'
    if hue < 13 or hue >= 340: return 'R'
    if hue < 27: return 'A'
    if hue < 70: return 'Y' if s > 0.42 or v < 0.8 else 'W'
    if hue < 165: return 'L' if v > 0.42 else 'K'
    if hue < 205: return 'T' if v > 0.5 else 'K'
    if hue < 260: return 'K'
    return 'P'

def stand(out, gw, gh):
    """Centres an object's rows in the grid, standing on its bottom line."""
    left = (COLS - gw) // 2
    out = ['.' * left + row + '.' * (COLS - gw - left) for row in out]
    return ['.' * COLS] * (ROWS - gh) + out

def chips():
    """Brand kit's object: three colour swatch cards pinned side by side. Each is a block of colour over
    a label (outlined cells, with two short lines of 'type')."""
    gw, gh = FIT_W, FIT_H
    g = [['.'] * gw for _ in range(gh)]
    for x0, y0, ink in ((0, 6, 'P'), (13, 0, 'R'), (26, 3, 'A')):
        for r in range(20):
            for c in range(12):
                ch = ink if r < 13 else ink.lower()
                if r == 0 and c in (0, 11): ch = ink.lower()                 # softened top corners
                if (r == 15 and 2 <= c <= 7) or (r == 17 and 2 <= c <= 5): ch = ink
                g[y0 + r][x0 + c] = ch
    return stand([''.join(row) for row in g], gw, gh)

def grid(fid):
    cfg = CFG[fid]
    if cfg.get('draw') == 'chips': return chips()
    im = Image.open(os.path.join(ROOT, 'assets', 'olio', f'cover-{fid}.jpg')).convert('RGB')
    w, h = im.size
    art = im.crop((0, int(h * TOP), w, h)).filter(ImageFilter.GaussianBlur(1.0))
    H0 = round(W0 * art.size[1] / art.size[0])
    px = art.resize((W0, H0), Image.LANCZOS).load()
    med = lambda v: sorted(v)[len(v) // 2]
    d3 = lambda q, g: ((q[0] - g[0]) ** 2 + (q[1] - g[1]) ** 2 + (q[2] - g[2]) ** 2) ** 0.5
    edge = W0 // 16
    dist = [[0.0] * W0 for _ in range(H0)]
    for y in range(H0):
        # the backdrop's colour on this line, read from its left and right margins (over a few lines):
        # a floor, a vignette or a soft shadow that runs across the photo is then not taken for the object
        ys = range(max(0, y - 2), min(H0, y + 3))
        L = tuple(med([px[x, yy][k] for yy in ys for x in range(edge)]) for k in range(3))
        R = tuple(med([px[x, yy][k] for yy in ys for x in range(W0 - edge, W0)]) for k in range(3))
        for x in range(W0):
            q = px[x, y]; t = x / (W0 - 1)
            M = tuple(L[k] + (R[k] - L[k]) * t for k in range(3))
            dist[y][x] = min(d3(q, L), d3(q, R), d3(q, M))
    # how far a pixel is from the backdrop decides whether it is part of the object
    flat = sorted(v for row in dist for v in row)
    top = flat[int(len(flat) * 0.97)]
    lo = max(14, min(30, top * 0.12)); hi = lo + 40
    on = lambda d: max(0.0, min(1.0, (d - lo) / (hi - lo)))
    # the object's box: the columns and lines where enough of it shows
    cols = [sum(1 for y in range(H0) if dist[y][x] > hi) for x in range(W0)]
    lines = [sum(1 for x in range(W0) if dist[y][x] > hi) for y in range(H0)]
    xs = [x for x, n in enumerate(cols) if n > H0 * 0.02]; ys = [y for y, n in enumerate(lines) if n > W0 * 0.02]
    x0, x1, y0, y1 = xs[0], xs[-1] + 1, ys[0], ys[-1] + 1
    k = min(FIT_W / (x1 - x0), FIT_H / (y1 - y0))            # cells per pixel
    gw, gh = max(1, round((x1 - x0) * k)), max(1, round((y1 - y0) * k))
    cover, rgb, lum = [], [], []
    for r in range(gh):
        for c in range(gw):
            ya, yb = y0 + (y1 - y0) * r // gh, max(y0 + (y1 - y0) * r // gh + 1, y0 + (y1 - y0) * (r + 1) // gh)
            xa, xb = x0 + (x1 - x0) * c // gw, max(x0 + (x1 - x0) * c // gw + 1, x0 + (x1 - x0) * (c + 1) // gw)
            pts = [(x, y) for y in range(ya, yb) for x in range(xa, xb)]
            wts = [on(dist[y][x]) for x, y in pts]
            tot = sum(wts)
            cover.append(tot / len(pts))
            q = tuple(sum(px[x, y][i] * a for (x, y), a in zip(pts, wts)) / tot for i in range(3)) if tot else (0, 0, 0)
            rgb.append(q); lum.append(0.299 * q[0] + 0.587 * q[1] + 0.114 * q[2])
    inside = sorted(l for l, m in zip(lum, cover) if m > 0.5) or [0, 255]
    l0, l1 = inside[int(len(inside) * 0.06)], inside[int(len(inside) * 0.94)]
    out = []
    for r in range(gh):
        row = ''
        for c in range(gw):
            i = r * gw + c; m = cover[i]
            near = sum(1 for y in range(max(0, r - 1), min(gh, r + 2)) for x in range(max(0, c - 1), min(gw, c + 2)) if (x, y) != (c, r) and cover[y * gw + x] > 0.4)
            if m < 0.4 or near < 2: row += '.'; continue                      # empty, or a speck
            if 'tone' in cfg:
                t = max(0.0, min(1.0, (lum[i] - l0) / max(1, l1 - l0)))
                ch = cfg['tone'][0 if t > 0.55 else 1 if t > 0.26 else 2]
            else:
                ch = name(rgb[i]); ch = cfg['swap'].get(ch, ch)
            row += ch if m > 0.78 else ch.lower()
        out.append(row)
    return stand(out, gw, gh)

res = {fid: grid(fid) for fid in CFG}
with open(os.path.join(ROOT, 'js', 'covers.js'), 'w') as f:
    f.write('/* Sleeve artwork: generated by scripts/build-covers.py from assets/olio/cover-*.jpg. Do not edit by hand.\n'
            '   Each folder is %d by %d cells. A letter is a colour in WH.INK (js/data.js): a capital is a full cell,\n'
            '   a small letter a cell on the edge of the object, a full stop is empty. */\n' % (COLS, ROWS))
    f.write('window.WH_COVERS = ' + json.dumps(res, indent=1) + ';\n')
for fid in CFG:
    print(fid); print('\n'.join(res[fid]))

if len(sys.argv) > 1:                      # a quick picture of all eight, to check them by eye
    S = 8
    sheet = Image.new('RGB', (4 * (COLS * S + 16), 2 * (ROWS * S + 16)), '#dddddd')
    d = ImageDraw.Draw(sheet)
    for n, fid in enumerate(CFG):
        ox, oy = (n % 4) * (COLS * S + 16) + 8, (n // 4) * (ROWS * S + 16) + 8
        d.rectangle([ox, oy, ox + COLS * S, oy + ROWS * S], fill=INK[CFG[fid]['ground']])
        for r, row in enumerate(res[fid]):
            for c, ch in enumerate(row):
                if ch == '.': continue
                x, y = ox + c * S, oy + r * S
                if ch.isupper(): d.rectangle([x + 1, y + 1, x + S - 1, y + S - 1], fill=INK[ch])
                else: d.rectangle([x + 1, y + 1, x + S - 2, y + S - 2], outline=INK[ch.upper()])
    sheet.save(sys.argv[1])
