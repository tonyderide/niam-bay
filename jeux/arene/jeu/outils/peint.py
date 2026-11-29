#!/usr/bin/env python3
"""Kagé — données peintes du vrai jeu : reprend la découpe des images Gemini du prototype
(proto-peint/outils/construit.py : marionnettes A et B, sept démons) et l'écrit en
src/03-peint-donnees.js (images WebP en data URI, points d'attache des pièces).

usage (depuis jeux/arene) : ../../.venv/bin/python jeu/outils/peint.py   puis jeu/assemble.sh
"""
import os, sys, json
ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ICI, '..', '..', 'proto-peint', 'outils'))
import construit as C          # la découpe se fait à l'import (IMGS, RIGS, DEM)

for r in C.RIGS.values(): r.pop('_o', None)
assets = {k: {'s': C.uri(v, 84), 'w': v.width, 'h': v.height} for k, v in C.IMGS.items()}
out = ('// généré par jeu/outils/peint.py — ne pas modifier à la main\n'
       'const PASSETS=' + json.dumps(assets, separators=(',', ':')) + ';\n'
       'const PRIGS=' + json.dumps(C.RIGS, separators=(',', ':')) + ';\n'
       'const PDEM=' + json.dumps(C.DEM, separators=(',', ':')) + ';\n')
dst = os.path.join(ICI, '..', 'src', '03-peint-donnees.js')
open(dst, 'w', encoding='utf-8').write(out)
print('03-peint-donnees.js', round(len(out) / 1024), 'Ko,', len(assets), 'images')
