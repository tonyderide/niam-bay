#!/bin/bash
# Assemble les pages autonomes (bibliothèque + planche dans un seul fichier) puis les capture.
D=/home/tony/projets/tonyderide/niam-bay/jeux/arene/croquis
S=$D/src-bestiaire
for n in "$@"; do
  { echo '<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Kagé — bestiaire '$n'/3</title><style>html,body{margin:0;background:#2a2420;overflow:hidden}canvas{display:block}</style></head><body><canvas id="c" width="1600" height="1000"></canvas><script>'
    cat $S/lib.js $S/p$n.js
    echo ';window.__fini=true;</script></body></html>'; } > $D/demons-$n.html
  node $S/cap.js $D/demons-$n.html $D/demons-$n.png
done
