import math, random, sys
from PIL import Image, ImageDraw, ImageChops, ImageFont, ImageFilter

OUT = '/home/tony/projets/tonyderide/niam-bay/jeux/arene/protos/fluide/fable-heros/'
W, H = 96, 72          # toile native du sprite
OX, OY = 48, 60        # pieds

def C(h, a=255):
    h = h.lstrip('#'); return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)
def R(*hs): return [C(h) for h in hs]

# ---------- palettes ----------
PA = dict(
    out=C('140c1e'),
    cloth=R('8f8aa8', 'e9e2d2', 'fffaf0'),       # haut os
    hak=R('23224a', '3a3c7a', '6670c0'),         # hakama indigo
    hood=R('15132a', '26244a', '3d3f78'),
    mask=R('b9ad9c', 'f4ecdc', 'ffffff'),
    red=R('8e1626', 'd92f2a', 'ff6a45'),
    skin=R('a8684e', 'e0a27c', 'f5c9a4'),
    gold=R('9a6a1c', 'e8b33a', 'ffe58a'),
    dark=R('0e0b18', '1d1a2e', '34304e'),
    blade=(C('7f93b8'), C('ffffff')),
    arc=(C('ffffff'), C('ffd9c2'), C('ff6a45')),
    eye=C('140c1e'), rim=None)
PB = dict(
    out=C('07050b'),
    cloth=R('0f0d16', '1e1b2a', '3a3550'),       # corps charbon
    hak=R('0f0d16', '1e1b2a', '3a3550'),
    hat=R('0b0910', '19161f', '3b3442'),
    cape=R('5e0f22', 'a81c26', 'd8362a'),
    cape2=R('a81c26', 'e8542a', 'ff9a3c'),
    cape3=R('e8542a', 'ffb347', 'fff0a8'),
    red=R('8e1626', 'd92f2a', 'ff6a45'),
    skin=R('8a5a48', 'c98f70', 'f0c09c'),
    gold=R('9a6a1c', 'e8b33a', 'ffe58a'),
    dark=R('07050b', '14111c', '2a2536'),
    wrap=R('7d7468', 'cfc4b0', 'f4ecdc'),
    blade=(C('ff8a2a'), C('fffbe8')),
    arc=(C('fffbe8'), C('ffb347'), C('e8542a')),
    eye=C('ffb347'), rim=C('ff8a3a'))

def P(x, y): return (OX + x, OY - y)

class Spr:
    def __init__(s, pal):
        s.im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); s.pal = pal
    def m(s):
        im = Image.new('L', (W, H), 0); return im, ImageDraw.Draw(im)
    def paint(s, mask, ramp, sep=False, flat=False):
        if sep:
            dil = mask.filter(ImageFilter.MaxFilter(3))
            edge = ImageChops.multiply(ImageChops.subtract(dil, mask), s.im.getchannel('A'))
            s.im.paste(s.pal['out'], (0, 0), edge)
        s.im.paste(ramp[1], (0, 0), mask)
        if flat: return
        sh = ImageChops.subtract(mask, ImageChops.offset(mask, -1, -1))
        hl = ImageChops.subtract(mask, ImageChops.offset(mask, 1, 1))
        s.im.paste(ramp[0], (0, 0), sh)
        s.im.paste(ramp[2], (0, 0), hl)
    def limb(s, a, b, wa, wb, ramp, sep=False):
        im, d = s.m()
        n = int(max(abs(b[0] - a[0]), abs(b[1] - a[1])) * 2) + 1
        for i in range(n + 1):
            t = i / n; x = a[0] + (b[0] - a[0]) * t; y = a[1] + (b[1] - a[1]) * t
            r = (wa + (wb - wa) * t) / 2
            px, py = P(x, y)
            d.ellipse([round(px - r), round(py - r), round(px - r) + round(2 * r) - 1, round(py - r) + round(2 * r) - 1], fill=255)
        s.paint(im, ramp, sep)
    def poly(s, pts, ramp, sep=False, flat=False):
        im, d = s.m(); d.polygon([P(*p) for p in pts], fill=255); s.paint(im, ramp, sep, flat)
    def ell(s, cx, cy, rx, ry, ramp, sep=False, flat=False):
        im, d = s.m(); px, py = P(cx, cy)
        d.ellipse([round(px - rx), round(py - ry), round(px + rx), round(py + ry)], fill=255); s.paint(im, ramp, sep, flat)
    def px(s, x, y, c):
        X, Y = P(x, y); X = round(X); Y = round(Y)
        if 0 <= X < W and 0 <= Y < H: s.im.putpixel((X, Y), c)
    def line(s, a, b, c, w=1):
        ImageDraw.Draw(s.im).line([P(*a), P(*b)], fill=c, width=w)
    def trail(s, pts, w0, w1, ramps, sep=False):
        # ruban : suite de segments, largeur w0->w1, rampes successives
        n = len(pts) - 1
        for i in range(n):
            t0, t1 = i / n, (i + 1) / n
            ramp = ramps[min(len(ramps) - 1, int(t0 * len(ramps)))]
            s.limb(pts[i], pts[i + 1], w0 + (w1 - w0) * t0, w0 + (w1 - w0) * t1, ramp, sep and i == 0)
    def finish(s, outc=None):
        a = s.im.getchannel('A').point(lambda v: 255 if v > 128 else 0)
        pal = s.pal
        if pal['rim']:
            rim = ImageChops.subtract(a, ImageChops.offset(a, 1, 1))
            rim = ImageChops.multiply(rim, ImageChops.subtract(a, ImageChops.offset(a, 0, 1)).point(lambda v: 255) if False else rim)
            # liseré braise seulement sur les pixels sombres
            px = s.im.load(); rp = rim.load()
            for y in range(H):
                for x in range(W):
                    if rp[x, y] and sum(px[x, y][:3]) < 260: px[x, y] = pal['rim']
        cross = Image.new('L', (W, H), 0)
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            cross = ImageChops.lighter(cross, ImageChops.offset(a, dx, dy))
        edge = ImageChops.subtract(cross, a)
        res = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        res.paste(outc or pal['out'], (0, 0), edge)
        res.alpha_composite(s.im)
        return res

def ik(a, b, L, bend):
    dx, dy = b[0] - a[0], b[1] - a[1]; d = math.hypot(dx, dy) or .001
    h = math.sqrt(max(0, L * L - (d / 2) ** 2)) * bend
    return ((a[0] + b[0]) / 2 - dy / d * h, (a[1] + b[1]) / 2 + dx / d * h)

def katana(s, hand, ang, length, back=False):
    pal = s.pal; ca, sa = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    hx, hy = hand
    # poignée
    s.limb((hx - ca * 3, hy - sa * 3), (hx + ca * 1.5, hy + sa * 1.5), 2, 2, pal['dark'])
    g = (hx + ca * 2.5, hy + sa * 2.5)
    # lame : dos coloré + fil clair
    a = (g[0] + ca, g[1] + sa); b = (g[0] + ca * length, g[1] + sa * length)
    nx, ny = -sa, ca
    if ny < 0: nx, ny = -nx, -ny
    s.line((a[0] - nx * .8, a[1] - ny * .8), (b[0] - ca * 1.5 - nx * .8, b[1] - sa * 1.5 - ny * .8), pal['blade'][0], 1)
    s.line(a, b, pal['blade'][1], 1)
    s.limb(g, g, 3, 3, pal['gold'])

def saya(s, a, ang, length):
    ca, sa = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    s.limb(a, (a[0] + ca * length, a[1] + sa * length), 2, 2, s.pal['dark'])
    s.px(a[0] + ca * (length - 1), a[1] + sa * (length - 1), s.pal['gold'][1])

def arc(s, c, r0, r1, a0, a1):
    # croissant de taille : blanc au bord d'attaque, couleur en traîne
    pal = s.pal; cols = pal['arc']
    d = ImageDraw.Draw(s.im)
    steps = 40
    for layer, (ra, rb, col) in enumerate(((r0, r1, cols[2]), (r0 + (r1 - r0) * .35, r1, cols[1]), (r0 + (r1 - r0) * .7, r1, cols[0]))):
        outer, inner = [], []
        for i in range(steps + 1):
            t = i / steps; a = math.radians(a0 + (a1 - a0) * t)
            w = math.sin(t * math.pi) ** .6       # effilé aux deux bouts
            ro = rb; ri = rb - (rb - ra) * w
            outer.append(P(c[0] + math.cos(a) * ro, c[1] + math.sin(a) * ro))
            inner.append(P(c[0] + math.cos(a) * ri, c[1] + math.sin(a) * ri))
        d.polygon(outer + inner[::-1], fill=col)

# ---------- poses ----------
POSES = {
 'attente': dict(hip=(0, 12), chest=(0, 20), head=(1, 27), fF=(4, 0), fB=(-4, 0), hF=(7, 12), hB=(-6, 12), kat=-38, khand='F',
                 tail=[(-2, 22), (-6, 21), (-10, 18), (-13, 19), (-16, 16)], tail2=[(-2, 21), (-5, 18), (-8, 15), (-9, 12)]),
 'course': dict(hip=(0, 11), chest=(4, 18), head=(8, 24), fF=(8, 2), fB=(-9, 5), hF=(9, 14), hB=(-7, 16), kat=168, khand='B', kneeF=1.0, kneeB=.9,
                tail=[(1, 21), (-5, 22), (-10, 20), (-15, 22), (-21, 20)], tail2=[(1, 20), (-5, 19), (-10, 17), (-14, 18)], dust=True),
 'taille': dict(hip=(0, 9), chest=(4, 16), head=(6, 23), fF=(9, 0), fB=(-9, 0), hF=(13, 15), hB=(-3, 13), kat=-22, khand='F', kneeF=1, kneeB=.6,
                tail=[(0, 19), (-5, 22), (-9, 26), (-14, 27), (-18, 30)], tail2=[(0, 18), (-5, 19), (-9, 22), (-13, 21)], arc=True),
 'iai': dict(hip=(-1, 9), chest=(3, 15), head=(6, 21), fF=(8, 0), fB=(-8, 0), hF=(-1, 11), hB=(-5, 10), kat=None, khand=None, kneeF=1, kneeB=.7,
             tail=[(0, 18), (-4, 18), (-8, 15), (-11, 16), (-14, 13)], tail2=[(0, 17), (-4, 14), (-6, 11), (-7, 8)], saya=(-2, 10, 196, 15), glint=True),
 'touche': dict(hip=(-1, 11), chest=(-3, 19), head=(-6, 25), fF=(5, 0), fB=(-4, 2), hF=(6, 22), hB=(-11, 17), kat=62, khand='F', kneeF=.5, kneeB=.8,
                tail=[(-3, 21), (2, 24), (6, 28), (10, 27), (13, 30)], tail2=[(-3, 20), (1, 20), (5, 23), (8, 21)], hit=True),
}

def hero(var, name, outc=None):
    pal = PA if var == 'A' else PB
    s = Spr(pal)
    if name == 'roulade': return roll(s, var)
    p = POSES[name]
    hip, chest, head = p['hip'], p['chest'], p['head']
    A = var == 'A'
    sh_w = 5 if A else 5
    shF = (chest[0] + sh_w - 1, chest[1]); shB = (chest[0] - sh_w, chest[1])
    hpF = (hip[0] + 2.5, hip[1]); hpB = (hip[0] - 2.5, hip[1])
    kF = ik(hpF, p['fF'], 6.6, p.get('kneeF', 1)); kB = ik(hpB, p['fB'], 6.6, p.get('kneeB', 1))
    eF = ik(shF, p['hF'], 5.2, -1); eB = ik(shB, p['hB'], 5.2, -1)
    neck = (chest[0] - 1, chest[1] + 3)

    # --- derrière : cape (B) / écharpe (A), fourreau, bras arrière, katana arrière
    if A:
        s.trail(p['tail2'], 3, 1.5, [pal['red']])
        s.trail(p['tail'], 4, 1.5, [pal['red']])
    else:
        t = p['tail']; t2 = p['tail2']
        base = (chest[0] - 2, chest[1] + 1)
        long1 = [base] + [(x * 1.0 - 1, y - 6) for x, y in t[1:]]
        long2 = [(chest[0] - 1, chest[1] - 2)] + [(x - 1, y - 9) for x, y in t2[1:]]
        s.trail(long2, 7, 3, [pal['cape'], pal['cape'], pal['cape2']])
        s.trail(long1, 8, 3, [pal['cape'], pal['cape'], pal['cape2'], pal['cape3']])
    if p.get('saya'):
        sx, sy, sa_, sl = p['saya']; saya(s, (sx, sy), sa_, sl + (0 if A else 5))
    elif p['khand']:
        saya(s, (hip[0] - 3, hip[1] + 2), 205, 12 if A else 15)
    if p['khand'] == 'B': katana(s, p['hB'], p['kat'], 17 if A else 23)
    s.limb(shB, eB, 4, 3.5, pal['cloth'] if A else pal['cloth'])
    s.limb(eB, p['hB'], 3, 3, pal['hak'] if A else pal['wrap'])
    s.limb(p['hB'], p['hB'], 2, 2, pal['skin'])

    # --- jambes
    for hp, k, f, front in ((hpB, kB, p['fB'], False), (hpF, kF, p['fF'], True)):
        if A:
            s.limb(hp, k, 6, 6, pal['hak'], sep=front)
            s.limb(k, (f[0], f[1] + 2.5), 6, 7.5, pal['hak'])        # hakama évasé
            s.limb((f[0] - .5, f[1] + 1), (f[0] + 2, f[1] + 1), 2.6, 2.6, pal['mask'])   # tabi clair
        else:
            s.limb(hp, k, 5, 4, pal['cloth'], sep=front)
            s.limb(k, (f[0], f[1] + 2), 4, 3, pal['wrap'])            # bandes aux mollets
            s.limb((f[0] - .5, f[1] + 1), (f[0] + 2.5, f[1] + 1), 2.6, 2.6, pal['dark'])

    # --- torse
    cx, cy = chest; hx_, hy_ = hip
    torso = [(cx - sh_w, cy + 2), (cx + sh_w, cy + 2), (cx + sh_w - .5, cy - 3), (hx_ + 4, hy_ + 1), (hx_ + 4, hy_ - 1), (hx_ - 4, hy_ - 1), (hx_ - 4, hy_ + 1), (cx - sh_w + .5, cy - 3)]
    s.poly(torso, pal['cloth'], sep=True)
    if A:
        # col en V sombre + obi rouge + pan
        s.line((cx + 2, cy + 2), (cx, cy - 3), pal['hood'][1]); s.line((cx - 2, cy + 2), (cx, cy - 3), pal['cloth'][0])
        s.limb((hx_ - 3.5, hy_ + 1.5), (hx_ + 3.5, hy_ + 1.5), 2.6, 2.6, pal['red'])
        s.px(hx_ + 1, hy_ + 2, pal['gold'][2])
    else:
        s.limb((hx_ - 3.5, hy_ + 1.5), (hx_ + 3.5, hy_ + 1.5), 2.6, 2.6, pal['cape'])
        s.px(hx_ + 1, hy_ + 2, pal['gold'][1])
        # épaulière de cape devant
        s.limb((cx - sh_w, cy + 2), (cx + sh_w - 1, cy + 2), 4, 4, pal['cape'])
        s.px(cx + 2, cy + 1, pal['gold'][1])

    # --- tête
    hx, hy = head
    if A:
        s.ell(hx, hy, 5.5, 5, pal['hood'], sep=True)
        # bandeau rouge + nœud
        s.line((hx - 5, hy + 2), (hx + 5, hy + 2), pal['red'][1]); s.line((hx - 4, hy + 3), (hx + 3, hy + 3), pal['red'][2])
        s.limb((hx - 6, hy + 2), (hx - 6, hy + 2), 3, 3, pal['red'])
        # masque os, tourné vers l'avant
        s.poly([(hx - 1, hy + 1), (hx + 5, hy + 1), (hx + 5, hy - 2), (hx + 3, hy - 4.4), (hx, hy - 4.4), (hx - 2, hy - 2)], pal['mask'])
        s.line((hx, hy - 1), (hx + 1, hy - 1), pal['eye']); s.line((hx + 3, hy - 1), (hx + 4, hy - 1), pal['eye'])
        s.px(hx + 2, hy - 3, pal['red'][1])       # marque rouge au menton
    else:
        # visage dans l'ombre, mentonnière, œil de braise
        s.ell(hx, hy - 1, 4.5, 4.5, pal['dark'], sep=True)
        s.poly([(hx - 2, hy - 3), (hx + 4, hy - 3), (hx + 3, hy - 5), (hx - 1, hy - 5)], pal['cape'])   # foulard sur la bouche
        s.line((hx + 1, hy - 1), (hx + 3, hy - 1), pal['eye']); s.px(hx + 3, hy - 1, C('fff0a8'))
        # kasa : large chapeau conique
        s.poly([(hx - 11, hy + 2), (hx + 11, hy + 2), (hx + 9, hy + 4), (hx + 1, hy + 10), (hx - 1, hy + 10), (hx - 9, hy + 4)], pal['hat'], sep=True)
        s.line((hx - 10, hy + 2), (hx + 10, hy + 2), pal['gold'][0]); s.line((hx - 9, hy + 3), (hx - 2, hy + 3), pal['gold'][1])
        s.line((hx - 5, hy + 6), (hx - 1, hy + 9), pal['hat'][2])
        s.px(hx, hy + 10, pal['gold'][2]); s.px(hx, hy + 9, pal['gold'][1])

    # --- bras avant + katana avant
    if p['khand'] == 'F' and p['kat'] is not None and not p.get('arc'):
        katana(s, p['hF'], p['kat'], 17 if A else 23)
    s.limb(shF, eF, 4.5, 4, pal['cloth'], sep=True)
    s.limb(eF, p['hF'], 3.5, 3, pal['hak'] if A else pal['wrap'])
    s.limb(p['hF'], p['hF'], 2.4, 2.4, pal['skin'])
    if p.get('arc'):
        arc(s, (chest[0] + 2, chest[1] - 3), 15 if A else 19, 21 if A else 27, 78, -62)
        katana(s, p['hF'], p['kat'], 17 if A else 23)
        s.limb(p['hF'], p['hF'], 2.4, 2.4, pal['skin'])
    if p.get('glint'):
        gx, gy = p['hF'][0] + 1, p['hF'][1] + 1
        for d in range(-2, 3): s.px(gx + d, gy, C('ffffff')); s.px(gx, gy + d, C('ffffff'))
    if p.get('dust'):
        for dx, dy in ((-13, 1), (-16, 2), (-11, 0), (-18, 1)): s.px(dx, dy, C('d8cbb4', 255))
    res = s.finish(C('ffffff') if p.get('hit') else outc)
    if p.get('hit'):
        d = ImageDraw.Draw(res)
        for (x, y) in ((11, 24), (14, 17), (9, 31)):
            X, Y = P(x, y)
            d.line([X - 2, Y, X + 2, Y], fill=C('ff4a5e')); d.line([X, Y - 2, X, Y + 2], fill=C('ff4a5e')); d.point((X, Y), fill=C('ffffff'))
    return res

def roll(s, var):
    pal = s.pal; A = var == 'A'
    c = (0, 8)
    # traîne en spirale
    sp = [(c[0] + math.cos(a) * r, c[1] + math.sin(a) * r * .9) for a, r in ((2.2, 6), (2.9, 9), (3.6, 11), (4.3, 11), (4.9, 10))]
    ext = [(-9, 14), (-14, 15), (-19, 13), (-23, 14)]
    if A:
        s.trail(ext, 3.5, 1.5, [pal['red']]); s.trail(sp, 3.5, 2.5, [pal['red']])
    else:
        s.trail([(-6, 10), (-12, 12), (-17, 10), (-22, 12)], 8, 3, [pal['cape'], pal['cape2'], pal['cape3']])
    # corps en boule : dos, jambes repliées, tête rentrée
    s.ell(0, 8, 7.5, 7, pal['cloth'])
    s.limb((-3, 4), (4, 2), 6.5, 6, pal['hak'] if A else pal['cloth'], sep=True)
    s.limb((4, 2), (6, 6), 5, 4, pal['hak'] if A else pal['wrap'])
    s.limb((6, 6), (7, 8), 2.6, 2.6, pal['mask'] if A else pal['dark'])
    s.limb((-4, 11), (2, 5), 3.5, 3, pal['hak'] if A else pal['wrap'], sep=True)   # bras qui serre
    s.limb((2, 5), (2, 5), 2.4, 2.4, pal['skin'])
    if A:
        s.limb((-5, 5), (5, 5), 2, 2, pal['red'])
        s.ell(3, 12, 4.5, 4, pal['hood'], sep=True)
        s.line((0, 14), (6, 14), pal['red'][1])
        s.poly([(3, 12), (7, 12), (7, 10), (5, 8.5), (3, 9)], pal['mask'])
        s.line((5, 11), (6, 11), pal['eye'])
    else:
        s.ell(3, 11, 4, 4, pal['dark'], sep=True)
        s.poly([(-5, 12), (11, 12), (9, 14), (4, 18), (2, 18), (-3, 14)], pal['hat'], sep=True)
        s.line((-4, 12), (10, 12), pal['gold'][0]); s.px(3, 18, pal['gold'][2])
        s.line((4, 10), (6, 10), pal['eye'])
    saya(s, (-6, 3), 20, 13 if A else 17)
    res = s.finish()
    d = ImageDraw.Draw(res)
    for y, x0, x1 in ((3, -24, -13), (9, -30, -25), (6, -27, -17), (1, -19, -11)):
        d.line([P(x0, y), P(x1, y)], fill=C('ffffff', 150) if A else C('ffb347', 170))
    return res

# ---------- décors ----------
def floor(w, h, dark, seed=3):
    rnd = random.Random(seed)
    im = Image.new('RGBA', (w, h)); d = ImageDraw.Draw(im)
    if dark: base = ['3d1838', '461c40', '361533', '4c2046']; joint = '26102a'; crack = 'b3202c'
    else: base = ['c7ab80', 'd2b78c', 'bfa278', 'd9c097']; joint = '9c8260'; crack = '8f7656'
    bh, bw = 22, 48
    for r in range(h // bh + 1):
        off = (r % 2) * bw // 2
        for c in range(-1, w // bw + 2):
            x, y = c * bw - off, r * bh
            d.rectangle([x, y, x + bw - 1, y + bh - 1], fill=C(rnd.choice(base)))
            d.rectangle([x, y, x + bw - 1, y], fill=C(joint)); d.rectangle([x, y, x, y + bh - 1], fill=C(joint))
            if rnd.random() < (.5 if dark else .3):
                px_, py_ = x + rnd.randint(6, bw - 8), y + rnd.randint(4, bh - 6)
                for _ in range(rnd.randint(4, 10)):
                    nx_, ny_ = px_ + rnd.randint(-3, 3), py_ + rnd.randint(-2, 2)
                    d.line([px_, py_, nx_, ny_], fill=C(crack)); px_, py_ = nx_, ny_
    px = im.load()
    for _ in range(w * h // 9):
        x, y = rnd.randrange(w), rnd.randrange(h); r_, g_, b_, a_ = px[x, y]; k = rnd.choice((-7, 7))
        px[x, y] = (max(0, min(255, r_ + k)), max(0, min(255, g_ + k)), max(0, min(255, b_ + k)), 255)
    return im

def bullet(scene, x, y, green=False, r=6):
    glow = Image.new('RGBA', scene.size, (0, 0, 0, 0)); d = ImageDraw.Draw(glow)
    col = '9dff3a' if green else '35e6ff'
    for rr, a in ((r + 5, 28), (r + 3, 55), (r + 1, 110)):
        d.ellipse([x - rr, y - rr, x + rr, y + rr], fill=C(col, a))
    scene.alpha_composite(glow)
    d = ImageDraw.Draw(scene)
    d.ellipse([x - r, y - r, x + r, y + r], fill=C(col))
    d.ellipse([x - r + 2, y - r + 2, x + r - 2, y + r - 2], fill=C('f2ffe0' if green else 'eaffff'))
    d.ellipse([x - r + 4, y - r + 4, x + r - 4, y + r - 4], fill=C('2c5a10' if green else '0b4a63'))

def stamp(scene, spr, x, y, k, ring=True, dark=True):
    """pose le sprite, pieds en (x,y), k = px écran par px natif"""
    d = ImageDraw.Draw(scene, 'RGBA')
    rw = 9 * k
    d.ellipse([x - rw, y - rw * .42, x + rw, y + rw * .42], fill=(0, 0, 0, 120 if dark else 80))
    if ring:
        t = max(1, k // 2)
        d.ellipse([x - rw * 1.15, y - rw * .5, x + rw * 1.15, y + rw * .5], outline=C('ff3ea5'), width=t)
    big = spr.resize((W * k, H * k), Image.NEAREST)
    scene.alpha_composite(big, (int(x - OX * k), int(y - OY * k)))

# ---------- planche ----------
def font(sz, bold=True):
    return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else ''), sz)

def sheet(var, titre, sous, notes):
    SW = 1080
    parts = []
    # titre
    t = Image.new('RGBA', (SW, 150), C('0b0910')); d = ImageDraw.Draw(t)
    d.text((30, 22), titre, font=font(46), fill=C('f4ecdc')); d.text((30, 86), sous, font=font(25, False), fill=C('ff8a6a' if var == 'A' else 'ffb347'))
    parts.append(t)
    # 1. taille réelle (logique 360 px de large, x3)
    def scene(dark, seed):
        sc = floor(360, 200, dark, seed)
        bl = [(60, 40, 0), (110, 120, 0), (300, 60, 0), (250, 150, 0), (205, 60, 1), (150, 170, 1), (40, 150, 1), (320, 130, 0), (215, 118, 0), (140, 70, 1)]
        for x, y, g in bl: bullet(sc, x, y, g)
        stamp(sc, hero(var, 'attente'), 120, 110, 2, dark=dark)
        stamp(sc, hero(var, 'course'), 255, 105, 2, dark=dark)
        bullet(sc, 138, 92, 0); bullet(sc, 262, 82, 1)
        return sc.resize((1080, 600), Image.NEAREST)
    for dark, lab in ((True, 'TAILLE RÉELLE · monde OMBRE (image en pleine largeur = téléphone)'), (False, 'TAILLE RÉELLE · monde JOUR')):
        sc = scene(dark, 5 if dark else 8); d = ImageDraw.Draw(sc)
        d.rectangle([0, 0, SW, 38], fill=(11, 9, 16, 255)); d.text((16, 6), lab, font=font(22), fill=C('f4ecdc'))
        parts.append(sc)
    # 2. zoom x4 (24 px image par px natif... réduit à 16 pour tenir : indiqué)
    z = floor(270, 190, True, 11).resize((1080, 760), Image.NEAREST)
    stamp(z, hero(var, 'attente'), 330, 640, 16)
    stamp(z, hero(var, 'taille'), 760, 640, 12, ring=False)
    d = ImageDraw.Draw(z); d.rectangle([0, 0, SW, 38], fill=(11, 9, 16, 255)); d.text((16, 6), 'ZOOM · attente ×4 (détail des pixels) et taille ×3', font=font(22), fill=C('f4ecdc'))
    y0 = 52
    for n in notes:
        d.text((640, y0), n, font=font(20, False), fill=C('f4ecdc'), stroke_width=3, stroke_fill=C('0b0910')); y0 += 27
    parts.append(z)
    # 3. poses clés
    names = [('attente', 'ATTENTE'), ('course', 'COURSE'), ('taille', 'COUP DE KATANA'), ('roulade', 'ROULADE (opaque)'), ('touche', 'TOUCHÉ'), ('iai', 'GARDE IAÏ (dégainé)')]
    for row in range(2):
        r = Image.new('RGBA', (SW, 430))
        for i in range(3):
            nm, lab = names[row * 3 + i]
            dark = (row * 3 + i) % 2 == 0 if row == 0 else (i % 2 == 1)
            cell = floor(120, 143, dark, 20 + row * 3 + i).resize((360, 430), Image.NEAREST)
            stamp(cell, hero(var, nm), 180 - (30 if nm == 'taille' else 0) + (30 if nm in ('course', 'roulade') else 0), 345, 7 if (var == 'B' and nm == 'taille') else 8, dark=dark)
            dd = ImageDraw.Draw(cell); dd.rectangle([0, 0, 360, 34], fill=(11, 9, 16, 255)); dd.text((12, 6), lab, font=font(19), fill=C('f4ecdc'))
            dd.rectangle([0, 0, 359, 429], outline=C('0b0910'), width=2)
            r.paste(cell, (i * 360, 0))
        parts.append(r)
    # palette
    pal = PA if var == 'A' else PB
    pr = Image.new('RGBA', (SW, 110), C('0b0910')); d = ImageDraw.Draw(pr)
    d.text((30, 12), 'PALETTE', font=font(20), fill=C('f4ecdc'))
    x = 30
    keys = ['hood', 'hak', 'cloth', 'mask', 'red', 'gold'] if var == 'A' else ['hat', 'cloth', 'wrap', 'cape', 'cape2', 'cape3', 'gold']
    for k in keys:
        for c in pal[k]:
            d.rectangle([x, 46, x + 40, 92], fill=c); x += 40
        x += 14
    parts.append(pr)
    Ht = sum(p.height for p in parts)
    out = Image.new('RGB', (SW, Ht), (11, 9, 16)); y = 0
    for p in parts: out.paste(p.convert('RGB'), (0, y)); y += p.height
    out.save(OUT + 'proposition-%s.png' % var)
    print(var, out.size)

if __name__ == '__main__':
    sheet('A', 'PROPOSITION A · « Kagé clair-obscur »', 'v3 raffiné : haut os, hakama indigo, masque blanc, écharpe vermillon',
          ['tête 1/3 du corps, masque lisible', 'hakama évasé = triangle stable', 'écharpe à 2 pans = sens du mouvement', 'lame blanche, dos bleu acier', 'aucun cyan sur le héros'])
    sheet('B', 'PROPOSITION B · « Le Rônin de braise »', 'silhouette forte : grand kasa noir, cape rouge→braise, nodachi chauffé à blanc',
          ['chapeau large = forme unique vue de haut', 'liseré braise (complément du cyan)', 'cape en dégradé rouge → or aux pointes', 'un seul œil de braise sous le bord', 'nodachi long : lame chaude'])
