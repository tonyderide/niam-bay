#!/bin/bash
# Contenu d'un élément de la page après exécution, sans fenêtre. Usage : ./dom.sh "ecran=parcours" parcours [fichier html]
D="$(cd "$(dirname "$0")" && pwd)"
timeout ${DELAI:-180} brave-browser --headless=new --disable-gpu --no-sandbox --window-size=844,390 --virtual-time-budget=${BUDGET:-3000} \
  --dump-dom "file://$D/${3:-index.html}?$1" 2>/dev/null | python3 -c "
import sys,re,html
d=sys.stdin.read()
for i in ('err',sys.argv[1]):
    k=d.rfind('<pre id=\"'+i+'\"')   # la dernière occurrence : dans aria.html le source lui-même contient ce texte
    m=re.match(r'<pre id=\"'+i+r'\"[^>]*>(.*?)</pre>',d[k:],re.S) if k>=0 else None
    if m and m.group(1).strip(): print('['+i+']'); print(html.unescape(m.group(1)))
m=re.search(r'<title>(.*?)</title>',d,re.S); print(html.unescape(m.group(1)) if m else '')
" "$2"
