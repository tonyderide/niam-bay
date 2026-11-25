#!/bin/bash
# Mesures de performance. Usage : ./perf.sh [js|gpu|tout] [fichier html] [paramètres d'URL]
#   js   : coût JavaScript et mémoire allouée par image, par poste, sur toute une mission jouée par le robot. Le canvas est réduit
#          (densité 0,25) pour que le remplissage logiciel ne noie pas la mesure : on chronomètre le JavaScript, pas les pixels.
#   gpu  : temps réel par image, navigateur AVEC carte graphique, émulation de téléphone (844×390, densité 2, processeur ralenti ×4), 40 s de jeu
#   tout : les deux (défaut)
# Aucune de ces mesures n'est un téléphone : elles servent à comparer deux versions et à trouver les pics.
D="$(cd "$(dirname "$0")" && pwd)"; quoi=${1:-tout}; f=${2:-index.html}
if [ "$quoi" = js ] || [ "$quoi" = tout ]; then
  echo "── JavaScript et mémoire (sans carte graphique) ──"
  timeout ${DELAI:-300} brave-browser --headless=new --disable-gpu --no-sandbox --window-size=844,390 --force-device-scale-factor=${ECHELLE:-0.25} --enable-precise-memory-info \
    --js-flags=--expose-gc --virtual-time-budget=4000 --dump-dom "file://$D/$f?essai=perf&mission=m01&L=844&${3}" 2>/dev/null | python3 -c "
import sys,re,html
d=sys.stdin.read()
for i in ('err','essais'):
    k=d.rfind('<pre id=\"'+i+'\"')     # la dernière occurrence : dans aria.html le source lui-même contient ce texte
    m=re.match(r'<pre id=\"'+i+r'\"[^>]*>(.*?)</pre>',d[k:],re.S) if k>=0 else None
    if m and m.group(1).strip(): print(html.unescape(m.group(1)))
if 'id=\"essais\"' not in d: print('(aucun résultat : délai dépassé)')
"
fi
if [ "$quoi" = gpu ] || [ "$quoi" = tout ]; then
  echo "── Temps réel avec carte graphique, processeur ralenti ×${FREIN:-4} ──"
  timeout $(( ${DUREE:-40} + 45 )) node "$D/outils/mesure.js" "$f" ${FREIN:-4} ${DUREE:-40} "auto=1&mission=m01&L=844&${3}" || echo "(mesure en temps réel impossible ici : pas de carte graphique ou pas de node)"
fi
