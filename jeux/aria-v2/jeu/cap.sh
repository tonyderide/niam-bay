#!/bin/bash
# Capture d'écran sans fenêtre. Usage : ./cap.sh sortie.png "auto=1&t=8" [échelle 1|2] [fichier html]
# La largeur logique est forcée à 844 (sinon l'avance rapide ?t se joue sur une largeur fausse et ?fige montre un cadre décalé).
D="$(cd "$(dirname "$0")" && pwd)"
case "$2" in *L=*) Q="$2";; *) Q="$2&L=844";; esac
brave-browser --headless=new --disable-gpu --no-sandbox --hide-scrollbars --window-size=844,390 --force-device-scale-factor=${3:-1} \
  --virtual-time-budget=${BUDGET:-6000} --screenshot="$1" "file://$D/${4:-index.html}?$Q" >/dev/null 2>&1
