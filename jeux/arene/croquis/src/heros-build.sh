#!/bin/bash
# Assemble une planche autonome (aucune ressource externe) et la capture.
D=/home/tony/projets/tonyderide/niam-bay/jeux/arene/croquis
for n in "$@"; do
  { echo '<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Kagé — croquis du héros '"$n"'</title><style>html,body{margin:0;background:#e9e0cc;overflow:hidden}canvas{display:block}</style></head><body><canvas id="c" width="1600" height="1000"></canvas><script>'
    cat "$D/src/heros-lib.js" "$D/src/heros-poses.js" "$D/src/heros-$n.js"
    echo '</script></body></html>'; } > "$D/heros-$n.html"
  node "$D/src/heros-cap.mjs" "$D/heros-$n.html" "$D/heros-$n.png"
done
