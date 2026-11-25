#!/bin/bash
# Temps par image mesuré sur toute une mission jouée par le robot. Usage : ./perf.sh [échelle 1|2] [fichier html] [paramètres]
# Rendu logiciel d'un ordinateur de bureau, sans carte graphique : sert à comparer et à trouver les pics, pas à prédire un téléphone.
D="$(cd "$(dirname "$0")" && pwd)"
timeout 600 brave-browser --headless=new ${GPU---disable-gpu} --no-sandbox --window-size=844,390 --force-device-scale-factor=${1:-2} --enable-precise-memory-info \
  --js-flags=--expose-gc --dump-dom "file://$D/${2:-index.html}?essai=perf&mission=m01&L=844&${3}" 2>/dev/null | python3 -c "
import sys,re,html
d=sys.stdin.read()
for i in ('err','perf'):
    m=re.search(r'<pre id=\"'+i+r'\"[^>]*>(.*?)</pre>',d,re.S)
    if m and m.group(1).strip(): print(html.unescape(m.group(1)))
"
