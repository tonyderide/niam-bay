#!/bin/bash
# usage: cap.sh sortie.png "auto=1&t=4&fige=1" [echelle]
D=/home/tony/projets/tonyderide/niam-bay/jeux/aria-v2/protos/peint
brave-browser --headless=new --disable-gpu --no-sandbox --hide-scrollbars --window-size=844,390 --force-device-scale-factor=${3:-1} --virtual-time-budget=3000 --screenshot="$1" "file://$D/index.html?$2" 2>/dev/null >/dev/null
