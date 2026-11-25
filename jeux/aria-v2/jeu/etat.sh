#!/bin/bash
# État du jeu en JSON, sans fenêtre. Usage : ./etat.sh "auto=1&mission=m01&t=120" [fichier html]
D="$(cd "$(dirname "$0")" && pwd)"
timeout ${DELAI:-120} brave-browser --headless=new --disable-gpu --no-sandbox --window-size=844,390 --virtual-time-budget=${BUDGET:-1500} \
  --dump-dom "file://$D/${2:-index.html}?$1" 2>/dev/null | grep -o '<title>.*</title>\|<pre id="err"[^<]*<\|<pre id="parcours"[^<]*<' | sed 's/<pre id="err"><$//'
