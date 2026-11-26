#!/bin/bash
# assemble une page autonome par planche et la capture
cd "$(dirname "$0")"; OUT=..
for n in "$@"; do
  f=$(ls scenes$n*.js 2>/dev/null)
  { echo '<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Kagé — croquis du monde '"$n"'</title></head><body><script>'; cat lib.js props.js $f monde-$n.js; echo '</script></body></html>'; } > $OUT/monde-$n.html
  node cap.mjs $OUT/monde-$n.html $OUT/monde-$n.png
done
