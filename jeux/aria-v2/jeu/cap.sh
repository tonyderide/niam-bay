#!/bin/bash
# Capture d'écran sans fenêtre. Usage : ./cap.sh sortie.png "auto=1&t=8" [échelle 1|2] [fichier html]
D="$(cd "$(dirname "$0")" && pwd)"
brave-browser --headless=new --disable-gpu --no-sandbox --hide-scrollbars --window-size=844,390 --force-device-scale-factor=${3:-1} \
  --virtual-time-budget=${BUDGET:-6000} --screenshot="$1" "file://$D/${4:-index.html}?$2" >/dev/null 2>&1
