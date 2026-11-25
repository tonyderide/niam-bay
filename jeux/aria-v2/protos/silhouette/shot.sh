#!/bin/bash
# usage: shot.sh sortie.png "query" [largeur hauteur]
D=/home/tony/projets/tonyderide/niam-bay/jeux/aria-v2/protos/silhouette
W=${3:-844}; Hh=${4:-390}
brave-browser --headless=new --disable-gpu --no-sandbox --window-size=$W,$Hh --force-device-scale-factor=${5:-1} --virtual-time-budget=6000 --screenshot=$D/$1 "file://$D/index.html?$2" 2>&1 | grep -iE "error|uncaught" | head -5
