#!/bin/bash
# Rend tous les sons hors ligne (Brave sans écran) → mesures.json et planche des formes d'onde ondes.png.
D="$(cd "$(dirname "$0")" && pwd)"
node "$D/pilote.js" "file://$D/mesure.html" "document.getElementById('res').textContent.indexOf('EN COURS')<0" "document.getElementById('res').textContent" "$D/ondes.png" 180 \
  | sed 's/^JSON//; s/FINJSON$//' > "$D/mesures.json"
head -c 400 "$D/mesures.json"; echo
