#!/usr/bin/env python3
"""Découpe des images Gemini : détourage + pièces par composantes connexes.

usage : python decoupe.py image.jpg dossier_sortie [--fond vert|gris] [--min 400] [--colle 3]
Sortie : p00.png, p01.png… (RGBA recadrés, marge 4 px), pieces.json (boîtes dans
l'image source), planche.png (toutes les pièces numérotées, pour vérifier à l'œil).
Dépend de Pillow, numpy, scipy.

Fond vert : clé par « dominance du vert » d = G - max(R, B) (fond ≈ 150-180, sujet ≤ 30) ;
alpha en rampe douce entre deux seuils, puis suppression de la frange (G ramené à
max(R, B) partout où il dépasse : le vert ne survit nulle part), érosion d'un pixel du
bord et léger flou de l'alpha (bord adouci, artefacts JPEG mangés).
Fond gris : remplissage depuis les bords sur les pixels peu saturés proches du gris
du fond (le blanc du tofu reste, protégé par son trait d'encre).
"""
import sys, json, argparse
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as ndi

def alpha_vert(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    d = g - np.maximum(r, b)
    lo, hi = 28.0, 95.0                     # d <= lo : sujet ; d >= hi : fond
    al = np.clip((hi - d) / (hi - lo), 0, 1)
    # despill : aucun pixel ne garde plus de vert que max(R,B) (+ petite tolérance pour les teintes neutres)
    lim = np.maximum(r, b) + 6
    a[..., 1] = np.minimum(g, lim)
    return al

def alpha_gris(a):
    h, w, _ = a.shape
    mx, mn = a.max(2), a.min(2)
    sat = (mx - mn) / np.maximum(mx, 1)
    # modèle du fond : moyenne lissée des pixels de bord, en plan bilinéaire simple
    bord = np.concatenate([a[:8].reshape(-1, 3), a[-8:].reshape(-1, 3), a[:, :8].reshape(-1, 3), a[:, -8:].reshape(-1, 3)])
    ref = np.median(bord, 0)
    dist = np.abs(a - ref).max(2)
    cand = (sat < 0.10) & (dist < 34)
    lab, n = ndi.label(cand)
    ids = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    fond = np.isin(lab, list(ids))
    fond = ndi.binary_opening(fond, iterations=1)
    al = (~fond).astype(float)
    # pixels de bord : alpha partiel selon proximité au gris du fond
    bordure = ndi.binary_dilation(fond, iterations=2) & ~fond
    al[bordure] = np.clip(dist[bordure] / 60.0, 0.25, 1)
    return al

def finit(al):
    # érosion d'un pixel de la zone opaque + flou : bord adouci sans liseré
    dur = al > 0.5
    dur_e = ndi.binary_erosion(dur, iterations=1)
    al = np.where(dur_e, al, al * 0.55)
    al = ndi.gaussian_filter(al, 0.7)
    al[al < 0.04] = 0
    return np.clip(al, 0, 1)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('src'); ap.add_argument('out')
    ap.add_argument('--fond', default='vert'); ap.add_argument('--min', type=int, default=400)
    ap.add_argument('--colle', type=int, default=3, help='dilatation (px) pour recoller les petits bouts voisins')
    o = ap.parse_args()
    import os; os.makedirs(o.out, exist_ok=True)
    im = Image.open(o.src).convert('RGB')
    a = np.asarray(im).astype(float)
    al = alpha_vert(a) if o.fond == 'vert' else alpha_gris(a)
    al = finit(al)
    lab, n = ndi.label(ndi.binary_dilation(al > 0.3, iterations=o.colle))
    objs = ndi.find_objects(lab)
    pieces = []
    rgba = np.dstack([np.clip(a, 0, 255), al * 255]).astype(np.uint8)
    for i, sl in enumerate(objs):
        m = (lab[sl] == i + 1)
        if (m & (al[sl] > 0.3)).sum() < o.min: continue
        y0, y1, x0, x1 = sl[0].start, sl[0].stop, sl[1].start, sl[1].stop
        p = 4; y0, x0 = max(0, y0 - p), max(0, x0 - p); y1, x1 = min(a.shape[0], y1 + p), min(a.shape[1], x1 + p)
        crop = rgba[y0:y1, x0:x1].copy()
        crop[..., 3] = (crop[..., 3] * (lab[y0:y1, x0:x1] == i + 1)).astype(np.uint8)
        k = len(pieces)
        Image.fromarray(crop).save(f'{o.out}/p{k:02d}.png')
        pieces.append({'id': k, 'x': int(x0), 'y': int(y0), 'w': int(x1 - x0), 'h': int(y1 - y0)})
    json.dump(pieces, open(f'{o.out}/pieces.json', 'w'), indent=0)
    # planche de contrôle : pièces sur damier gris foncé + numéros
    pl = Image.new('RGB', im.size, (60, 50, 70))
    d = ImageDraw.Draw(pl)
    for p in pieces:
        pl.paste(Image.open(f"{o.out}/p{p['id']:02d}.png"), (p['x'], p['y']), Image.open(f"{o.out}/p{p['id']:02d}.png"))
        d.rectangle([p['x'], p['y'], p['x'] + p['w'], p['y'] + p['h']], outline=(255, 220, 0))
        d.text((p['x'] + 3, p['y'] + 2), str(p['id']), fill=(255, 255, 0))
    pl.save(f'{o.out}/planche.png')
    print(len(pieces), 'pièces ->', o.out)

if __name__ == '__main__':
    main()
