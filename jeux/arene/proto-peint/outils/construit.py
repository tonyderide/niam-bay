#!/usr/bin/env python3
"""Construit proto-peint/index.html : découpe les images Gemini en pièces de marionnette,
les réduit, les encode en WebP et les intègre en data URI avec src/jeu.js.

usage (depuis jeux/arene) : python proto-peint/outils/construit.py
Chaque pièce : image + point d'attache (ax, ay, en pixels de la pièce réduite) + position
de ce point dans le repère de la vue (tx, ty, origine = sol entre les pieds, même échelle).
"""
import os, io, json, base64, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, os.path.dirname(__file__))
from decoupe import alpha_vert, alpha_gris, finit

ICI = os.path.dirname(os.path.abspath(__file__))
PP = os.path.dirname(ICI)
GEM = os.path.join(PP, '..', 'style', 'gemini')
S = 0.5           # réduction des héros (corps ≈ 250 px : assez pour un écran ×3)
SD = 0.42         # réduction des démons

_cache = {}
def keyed(nom, fond='vert'):
    if (nom, fond) in _cache: return _cache[(nom, fond)]
    a = np.asarray(Image.open(os.path.join(GEM, nom)).convert('RGB')).astype(float)
    al = alpha_vert(a) if fond == 'vert' else alpha_gris(a)
    al = finit(al)
    r = np.dstack([np.clip(a, 0, 255), al * 255]).astype(np.uint8)
    _cache[(nom, fond)] = r
    return r

def masque_poly(shape, pts, flou=1.2):
    m = Image.new('L', (shape[1], shape[0]), 0)
    ImageDraw.Draw(m).polygon([tuple(p) for p in pts], fill=255)
    if flou: m = m.filter(ImageFilter.GaussianBlur(flou))
    return np.asarray(m).astype(float) / 255

def masque_ellipse(shape, cx, cy, rx, ry, flou=2.0):
    m = Image.new('L', (shape[1], shape[0]), 0)
    ImageDraw.Draw(m).ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=255)
    m = m.filter(ImageFilter.GaussianBlur(flou))
    return np.asarray(m).astype(float) / 255

def decoupe(src, rect, poly=None, ell=None, fond='vert', ote=None, seul=False):
    """rect = (x0,y0,x1,y1) en coordonnées source ; poly/ell : masque en plus ; ote : polygones retirés."""
    k = keyed(src, fond).copy()
    al = k[..., 3].astype(float) / 255
    if poly is not None: al *= masque_poly(al.shape, poly)
    if ell is not None: al *= masque_ellipse(al.shape, *ell)
    for p in (ote or []): al *= 1 - masque_poly(al.shape, p, 0.8)
    k[..., 3] = (al * 255).astype(np.uint8)
    x0, y0, x1, y1 = rect
    if seul:   # ne garder que la plus grande composante du cadre (les boîtes voisines se chevauchent)
        from scipy import ndimage as ndi
        sub = k[y0:y1, x0:x1, 3] > 50
        lab, n = ndi.label(ndi.binary_dilation(sub, iterations=3), structure=np.ones((3, 3)))
        if n > 1:
            tailles = ndi.sum(sub, lab, range(1, n + 1)); garde = 1 + int(np.argmax(tailles))
            keep = ndi.binary_dilation(lab == garde, iterations=3)
            k[y0:y1, x0:x1, 3] = (k[y0:y1, x0:x1, 3] * keep).astype(np.uint8)
    return Image.fromarray(k[y0:y1, x0:x1]), (x0, y0)

def reduit(im, s):
    w, h = max(1, round(im.width * s)), max(1, round(im.height * s))
    return im.convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA')

def recadre(im, org):
    bb = im.getchannel('A').point(lambda v: 255 if v > 6 else 0).getbbox()
    if not bb: return im, org
    bb = (max(0, bb[0] - 2), max(0, bb[1] - 2), min(im.width, bb[2] + 2), min(im.height, bb[3] + 2))
    return im.crop(bb), (org[0] + bb[0], org[1] + bb[1])

def uri(im, q=86):
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6, alpha_quality=90)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()

IMGS = {}; RIGS = {}; DEM = {}
def piece(rig, nom, im, org, anc, cible, s=S, z=0):
    """anc : point d'attache (coord. source) ; cible : où il va dans le repère de la vue (coord. source de la vue)."""
    im, org = recadre(im, org)
    r = reduit(im, s)
    key = rig['_id'] + '.' + nom
    IMGS[key] = r
    o = rig['_o']
    rig['p'][nom] = {'i': key, 'ax': round((anc[0] - org[0]) * s, 1), 'ay': round((anc[1] - org[1]) * s, 1),
                     'tx': round((cible[0] - o[0]) * s, 1), 'ty': round((cible[1] - o[1]) * s, 1), 'z': z}

def vue(id, origine):
    RIGS[id] = {'_id': id, '_o': origine, 'p': {}}; return RIGS[id]

AP, AA, BP = 'A-pieces.jpg', 'A-angles.jpg', 'B-pieces.jpg'

# ---------- Héros A, vue trois-quarts face (marionnette complète) ----------
F = vue('AF', (545, 636))
torse = [(492, 212), (520, 198), (560, 192), (600, 198), (614, 222), (607, 262), (601, 300), (612, 330), (624, 360),
         (630, 398), (604, 430), (505, 430), (496, 402), (497, 374), (460, 372), (459, 336), (494, 328), (497, 300), (496, 262)]
im, o = decoupe(AP, (440, 185, 640, 440), poly=torse); piece(F, 'torse', im, o, (555, 415), (555, 415))
im, o = decoupe(AP, (392, 404, 556, 648), poly=[(392, 404), (556, 404), (556, 648), (392, 648)], seul=True)
piece(F, 'jambeG', im, o, (518, 414), (518, 414))
im, o = decoupe(AP, (552, 404, 680, 648), poly=[(552, 404), (680, 404), (680, 648), (552, 648)], seul=True)
piece(F, 'jambeD', im, o, (592, 414), (592, 414))
im, o = decoupe(AP, (100, 210, 246, 400), seul=True); piece(F, 'brasG', im, o, (218, 238), (493, 236))
im, o = decoupe(AP, (275, 215, 376, 402), seul=True); piece(F, 'brasD', im, o, (300, 242), (604, 238))
im, o = decoupe(AP, (525, 12, 603, 133), seul=True); piece(F, 'tete', im, o, (565, 118), (571, 238))
im, o = decoupe(AP, (140, 662, 328, 736), seul=True); piece(F, 'kunai', im, o, (180, 698), (180, 698))

# ---------- Héros A, autres vues : corps sans tête (A-pieces) + tête découpée dans A-angles ----------
def vue_corps(id, rect, origine, hanche_y, fente_x, hanches, tete_ell, tete_anc, cou):
    V = vue(id, origine)
    x0, y0, x1, y1 = rect
    im, o = decoupe(AP, (x0, y0, x1, hanche_y + 18), seul=True); piece(V, 'torse', im, o, (fente_x, hanche_y), (fente_x, hanche_y))
    if hanches:
        im, o = decoupe(AP, (x0, hanche_y - 4, fente_x, y1), poly=[(x0, hanche_y - 4), (fente_x, hanche_y - 4), (fente_x, y1), (x0, y1)], seul=True)
        piece(V, 'jambeG', im, o, hanches[0], hanches[0])
        im, o = decoupe(AP, (fente_x - 2, hanche_y - 4, x1, y1), poly=[(fente_x - 2, hanche_y - 4), (x1, hanche_y - 4), (x1, y1), (fente_x - 2, y1)], seul=True)
        piece(V, 'jambeD', im, o, hanches[1], hanches[1])
    else:
        im, o = decoupe(AP, (x0, hanche_y - 4, x1, y1), seul=True); piece(V, 'jambes', im, o, (fente_x, hanche_y), (fente_x, hanche_y))
    cx, cy, rx, ry = tete_ell
    im, o = decoupe(AA, (cx - rx - 4, cy - ry - 4, cx + rx + 4, cy + ry + 4), ell=tete_ell)
    piece(V, 'tete', im, o, tete_anc, cou)
vue_corps('AP', (684, 192, 860, 650), (762, 636), 392, 765, None, (783, 168, 31, 39), (780, 204), (765, 214))
vue_corps('AQ', (848, 188, 1066, 650), (965, 640), 398, 968, [(935, 404), (1003, 404)], (967, 172, 35, 41), (962, 210), (958, 214))
vue_corps('AK', (1074, 188, 1324, 642), (1190, 632), 398, 1187, [(1150, 404), (1226, 404)], (1197, 171, 31, 41), (1196, 210), (1183, 213))

# ---------- Héros B (face seulement, miroir pour la gauche) ----------
Bv = vue('BF', (192, 772))
manteau_haut_ote = [[(30, 255), (104, 258), (112, 300), (106, 425), (30, 425)]]
im, o = decoupe(BP, (36, 184, 350, 486), ote=manteau_haut_ote); piece(Bv, 'torse', im, o, (192, 470), (192, 470))
im, o = decoupe(BP, (36, 452, 350, 750), poly=[(36, 456), (350, 456), (350, 750), (36, 750)]); piece(Bv, 'pans', im, o, (192, 462), (192, 462))
im, o = decoupe(BP, (916, 362, 1043, 647), seul=True); piece(Bv, 'jambeG', im, o, (975, 372), (160, 480))
im, o = decoupe(BP, (1206, 340, 1347, 645), seul=True); piece(Bv, 'jambeD', im, o, (1262, 352), (226, 480))
im, o = decoupe(BP, (737, 32, 844, 361), seul=True); piece(Bv, 'brasG', im, o, (795, 58), (96, 266))
im, o = decoupe(BP, (1220, 27, 1336, 353), seul=True); piece(Bv, 'brasD', im, o, (1262, 52), (282, 270))
im, o = decoupe(BP, (206, 13, 345, 190)); piece(Bv, 'tete', im, o, (275, 178), (192, 232))
im, o = decoupe(BP, (48, 9, 190, 194)); piece(Bv, 'masque', im, o, (118, 178), (192, 232))
im, o = decoupe(BP, (370, 36, 662, 217)); piece(Bv, 'chapeau', im, o, (516, 128), (192, 112))
im, o = decoupe(BP, (769, 628, 1231, 703), seul=True); piece(Bv, 'katana', im, o, (830, 660), (830, 660))

# ---------- Démons ----------
def demon(nom, src, rect, fond='vert', s=SD, teinte='gris'):
    im, o = decoupe(src, rect, fond=fond, seul=True)
    im, o = recadre(im, o)
    a = np.asarray(im).astype(float)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mx = np.maximum(np.maximum(r, g), b); mn = np.minimum(np.minimum(r, g), b)
    sat = (mx - mn) / np.maximum(mx, 1)
    cyan = (g > r + 30) & (b > r + 30) & (sat > 0.28) & (mx > 90)      # cyan réservé aux balles : on l'ôte des démons
    if teinte == 'violet':
        v = mx[cyan]
        a[..., 0][cyan] = v * 0.72; a[..., 1][cyan] = v * 0.38; a[..., 2][cyan] = v * 0.95
    else:
        gr = (r + g + b)[cyan] / 3
        a[..., 0][cyan] = gr * 0.62; a[..., 1][cyan] = gr * 0.62; a[..., 2][cyan] = gr * 0.68
    im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    r_ = reduit(im, s)
    IMGS['d.' + nom] = r_
    DEM[nom] = {'i': 'd.' + nom, 'w': r_.width, 'h': r_.height}

demon('tofu', 'demon-tofu.jpg', (290, 60, 1190, 690), fond='gris', s=0.3)
D6 = 'demons-6.jpg'
demon('parapluie', D6, (612, 7, 910, 375)); demon('lanterne', D6, (39, 30, 541, 317)); demon('onigiri', D6, (974, 60, 1321, 343))
demon('brute', D6, (44, 326, 629, 747)); demon('ombre', D6, (1022, 369, 1350, 737), teinte='violet'); demon('cloche', D6, (654, 380, 1000, 737))

# ---------- Sortie ----------
def sortie():
    for r in RIGS.values(): r.pop('_o')
    assets = {k: {'s': uri(v), 'w': v.width, 'h': v.height} for k, v in IMGS.items()}
    data = 'const ASSETS=' + json.dumps(assets) + ';\nconst RIGS=' + json.dumps(RIGS) + ';\nconst DEM=' + json.dumps(DEM) + ';\n'
    jeu = open(os.path.join(PP, 'src', 'jeu.js'), encoding='utf-8').read()
    gab = open(os.path.join(PP, 'src', 'gabarit.html'), encoding='utf-8').read()
    html = gab.replace('/*DONNEES*/', data).replace('/*JEU*/', jeu)
    open(os.path.join(PP, 'index.html'), 'w', encoding='utf-8').write(html)
    if '--pieces' in sys.argv:
        os.makedirs(os.path.join(PP, 'pieces'), exist_ok=True)
        for k, v in IMGS.items(): v.save(os.path.join(PP, 'pieces', k + '.png'))
    print('index.html', round(len(html) / 1024), 'Ko,', len(IMGS), 'images')

if __name__ == '__main__':
    sortie()
