#!/usr/bin/env python3
"""Kagé — mobilier et passants peints (images Gemini du 29/11, style/gemini/decor/) :
détourage sans frange verte, association Jour ↔ Ombre par position, point d'ancrage au sol,
réduction, WebP en data URI → src/03-peint-decor.js (const PDEC, PPAS).

usage (depuis jeux/arene) : ../../.venv/bin/python jeu/outils/decor.py   puis jeu/assemble.sh
Contrôle à l'œil : jeu/captures/decor/planche-pieces.jpg (toutes les pièces sur fond gris, ancrages en rouge).

Détourage : clé de decoupe.py (dominance du vert, rampe douce), puis « démélange » du bord
(la couleur d'un pixel à moitié transparent est corrigée de la part du fond vert qu'il contient),
puis plus aucun pixel n'a plus de vert que max(R, B). Les halos de lumière peints autour des
lanternes et du brasero de l'Ombre (orange sur vert = jaune-vert) sont retirés : le jeu fait
ses propres halos.
"""
import os, sys, io, json, base64
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as ndi
ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ICI, '..', '..', 'proto-peint', 'outils'))
from decoupe import finit

GEM = os.path.join(ICI, '..', '..', 'style', 'gemini', 'decor')
RES = 5.0          # pixels stockés par pixel du monde (≈ zoom 0,95 sur un écran ×2)

def cle(nom):
    a = np.asarray(Image.open(os.path.join(GEM, nom)).convert('RGB')).astype(float)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    d = g - np.maximum(r, b)
    al = np.clip((95.0 - d) / (95.0 - 28.0), 0, 1)
    al = finit(al)
    fond = al < 0.02
    BG = np.median(a[fond], 0)
    # démélange : C = (obs - (1-a)·BG) / a sur le bord
    m = (al > 0.02) & (al < 0.98)
    A = np.maximum(al, 0.15)[..., None]
    un = (a - (1 - A) * BG) / A
    a = np.where(m[..., None], np.clip(un, 0, 255), a)
    a[..., 1] = np.minimum(a[..., 1], np.maximum(a[..., 0], a[..., 2]) + 4)
    return a, al

def composantes(al, mini=2000):
    lab, n = ndi.label(ndi.binary_dilation(al > 0.3, iterations=4))
    out = []
    for i, sl in enumerate(ndi.find_objects(lab)):
        mm = lab[sl] == i + 1
        if (mm & (al[sl] > 0.3)).sum() < mini: continue
        ys, xs = np.nonzero(mm & (al[sl] > 0.3))
        out.append({'lab': i + 1, 'sl': sl, 'c': (sl[1].start + xs.mean(), sl[0].start + ys.mean())})
    return lab, out

def proche(comps, c):
    return min(comps, key=lambda q: (q['c'][0] - c[0]) ** 2 + (q['c'][1] - c[1]) ** 2)

def piece(a, al, lab, labs, halo=False, ote=None, garde=None, brut=None):
    """RGBA recadré des composantes labs (liste), halo de lumière retiré si demandé."""
    mm = np.isin(lab, labs)
    A = al * mm
    if ote is not None: A = A * (1 - ote)
    if garde is not None: A = A * garde
    if halo:
        r, g, b = brut[..., 0], brut[..., 1], brut[..., 2]
        h = (g > b + 50) & (g >= r * 0.72) & (r + g > 250)
        A0 = A
        A = np.where(ndi.binary_dilation(h, iterations=2), 0, A)
        trous = ndi.binary_fill_holes(A > .3) & ~(A > .3)          # le cœur clair de la lanterne n'est pas un halo
        A = np.where(ndi.binary_dilation(trous, iterations=2), A0, A)
        A = ndi.gaussian_filter(A, 0.6) * (A > 0)
        # miettes isolées
        l2, n2 = ndi.label(A > 0.3)
        if n2 > 1:
            t = ndi.sum(A > 0.3, l2, range(1, n2 + 1)); big = 1 + int(np.argmax(t))
            keep = ndi.binary_dilation(l2 == big, iterations=6)
            A = A * keep
    ys, xs = np.nonzero(A > 0.04)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    rgba = np.dstack([a[y0:y1, x0:x1], A[y0:y1, x0:x1] * 255]).clip(0, 255).astype(np.uint8)
    return Image.fromarray(rgba, 'RGBA')

def ancre(im, ax=None):
    """point d'ancrage : milieu des pixels opaques des 3 % du bas (entre les pieds), bas de l'image."""
    A = np.asarray(im)[..., 3] > 120
    h = A.shape[0]
    ys = np.nonzero(A.any(1))[0]; yb = ys.max()
    band = A[max(0, yb - max(2, int(h * .03))):yb + 1]
    xs = np.nonzero(band.any(0))[0]
    return (float(xs.mean()) if ax is None else ax * im.width), float(yb + 1)

def reduit(im, k):
    w, h = max(1, round(im.width * k)), max(1, round(im.height * k))
    return im.resize((w, h), Image.LANCZOS)

def uri(im, q=82):
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()

def poly(shape, pts, flou=1.0):
    m = Image.new('L', (shape[1], shape[0]), 0); ImageDraw.Draw(m).polygon(pts, fill=255)
    if flou: m = m.filter(ImageFilter.GaussianBlur(flou))
    return np.asarray(m).astype(float) / 255

# ---------- le mobilier : nom → (centre approximatif dans objets-jour.jpg, hauteur dans le monde, halo)
OBJ = {
 'lanterne': ((146, 153), 50, 1), 'etal': ((390, 165), 64, 0), 'tonneau': ((666, 143), 21, 0), 'caisse': ((882, 145), 19, 0),
 'jarreB': ((1076, 143), 19, 0), 'jarreG': ((1247, 140), 19, 0), 'brasero': ((136, 411), 29, 1), 'pilierA': ((338, 412), 44, 0),
 'pilierB': ((531, 396), 44, 0), 'coffreA': ((688, 376), 20, 0), 'torii': ((917, 380), 58, 0), 'lantHaute': ((1082, 385), 38, 0),
 'toro': ((1247, 396), 32, 0), 'coffreB': ((153, 637), 20, 0), 'coffreC': ((406, 650), 20, 0), 'torii2': ((688, 612), 58, 0),
 'toro2': ((877, 627), 30, 0), 'banc': ((1073, 650), 21, 0), 'bonsai': ((1263, 640), 24, 0)}
# ---------- les passants : nom → (centres des morceaux de la vue de face, de la vue de profil), hauteur (monde), sens du profil
PAS = {
 'mamie': ([(136, 201)], [(345, 201)], 25, -1), 'nouilles': ([(578, 198)], [(787, 199)], 31, -1),
 'kenta': ([(1061, 214)], [(1261, 214)], 23, -1), 'dame': ([(131, 555)], [(365, 555)], 37, -1),
 'porteur': ([(591, 572)], [(833, 570)], 34, -1), 'fillette': ([(1077, 622), (1003, 482)], [(1276, 625), (1213, 492)], 28, 1)}

def main():
    PDEC, PPAS = {}, {}
    planche = []
    aj, alj = cle('objets-jour.jpg'); ao, alo = cle('objets-ombre.jpg')
    BRUTO = np.asarray(Image.open(os.path.join(GEM, 'objets-ombre.jpg')).convert('RGB')).astype(float)
    labj, cj = composantes(alj); labo, co = composantes(alo)
    for nom, (c, H, halo) in OBJ.items():
        pj = proche(cj, c); po = proche(co, pj['c'])
        ij = piece(aj, alj, labj, [pj['lab']]); io_ = piece(ao, alo, labo, [po['lab']], halo=bool(halo), brut=BRUTO)
        k = H / ij.height * RES
        rec = {'k': 1 / RES}
        for cle_, im in (('j', ij), ('o', io_)):
            r = reduit(im, k); ax, ay = ancre(r)
            rec[cle_] = {'s': uri(r), 'w': r.width, 'h': r.height, 'ax': round(ax, 1), 'ay': round(ay, 1)}
            planche.append((nom + cle_, r, ax, ay))
        PDEC[nom] = rec
    ap, alp = cle('passants.jpg'); labp, cp = composantes(alp, 1200)
    for nom, (cf, cpf, H, sens) in PAS.items():
        rec = {'k': 1 / RES, 'sens': sens}
        k = None
        for cle_, cs in (('f', cf), ('p', cpf)):
            labs = [proche(cp, c)['lab'] for c in cs]
            im = piece(ap, alp, labp, labs)
            if k is None: k = H / im.height * RES
            r = reduit(im, k); ax, ay = ancre(r)
            rec[cle_] = {'s': uri(r), 'w': r.width, 'h': r.height, 'ax': round(ax, 1), 'ay': round(ay, 1)}
            planche.append((nom + cle_, r, ax, ay))
        if nom == 'kenta':
            # Kenta sans son chat (avant la quête), de profil : tout ce qui est devant lui (le chat, ses mains) est retiré,
            # ce que le chat cachait de son kimono est rebouché par diffusion, un trait d'encre ferme le bord
            labs = [proche(cp, cpf[0])['lab']]
            Y, X = np.mgrid[0:alp.shape[0], 0:alp.shape[1]]
            XC = 1238
            devant = (X < XC) & (Y > 128) & (Y < 272)
            r_, g_, b_ = ap[..., 0], ap[..., 1], ap[..., 2]
            fourrure = (np.minimum(np.minimum(r_, g_), b_) > 182) | ((r_ > 135) & (r_ - b_ > 60) & (g_ < r_ * .8)) | ((r_ + g_ + b_ < 260) & (abs(r_ - b_) < 40) & (Y > 205))
            trou = (X >= XC) & (X < 1275) & (Y > 150) & (Y < 240) & fourrure
            trou = ndi.binary_dilation(ndi.binary_opening(trou, iterations=1), iterations=2) & (X >= XC)
            b = ap.copy()
            for it in range(300):
                f = ndi.uniform_filter(b, size=(3, 3, 1))
                b = np.where(trou[..., None], f, b)
            al2 = alp * np.isin(labp, labs) * (~devant)
            al2 = np.where(trou, 1.0, al2)
            bord = (X >= XC) & (X < XC + 4) & (Y > 128) & (Y < 272) & (al2 > .5)
            b = np.where(bord[..., None], np.array([40, 34, 30.]), b)
            # miettes
            l2, n2 = ndi.label(al2 > .3); t = ndi.sum(al2 > .3, l2, range(1, n2 + 1)); al2 = al2 * ndi.binary_dilation(l2 == 1 + int(np.argmax(t)), iterations=3)
            ys, xs = np.nonzero(al2 > .04); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
            im = Image.fromarray(np.dstack([b[y0:y1, x0:x1], al2[y0:y1, x0:x1] * 255]).clip(0, 255).astype(np.uint8), 'RGBA')
            r = reduit(im, k); ax, ay = ancre(r)
            rec['s0'] = {'s': uri(r), 'w': r.width, 'h': r.height, 'ax': round(ax, 1), 'ay': round(ay, 1)}
            planche.append(('kenta-seul', r, ax, ay))
        PPAS[nom] = rec
    out = ('// généré par jeu/outils/decor.py — ne pas modifier à la main\n'
           '// mobilier (Jour j / Ombre o) et passants (face f / profil p) peints, ancre au sol (ax, ay) en pixels de l\'image, k = pixels du monde par pixel\n'
           'const PDEC=' + json.dumps(PDEC, separators=(',', ':')) + ';\n'
           'const PPAS=' + json.dumps(PPAS, separators=(',', ':')) + ';\n')
    dst = os.path.join(ICI, '..', 'src', '03-peint-decor.js')
    open(dst, 'w', encoding='utf-8').write(out)
    print('03-peint-decor.js', round(len(out) / 1024), 'Ko')
    # planche de contrôle
    W = 1500; x = y = 10; rh = 0; pos = []
    for n, r, ax, ay in planche:
        if x + r.width > W: x = 10; y += rh + 24; rh = 0
        pos.append((n, r, x, y, ax, ay)); x += r.width + 12; rh = max(rh, r.height)
    P = Image.new('RGB', (W, y + rh + 30), (128, 124, 120)); d = ImageDraw.Draw(P)
    for n, r, x, y, ax, ay in pos:
        P.paste(r, (x, y + 12), r); d.text((x, y), n, fill=(255, 255, 0)); d.ellipse([x + ax - 2, y + 12 + ay - 2, x + ax + 2, y + 12 + ay + 2], outline=(255, 0, 0))
    P.save(os.path.join(ICI, '..', 'captures', 'decor', 'planche-pieces.jpg'), quality=82)

if __name__ == '__main__':
    main()
