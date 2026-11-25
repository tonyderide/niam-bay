#!/bin/bash
# usage : ./capture.sh sortie.png "auto=1&t=4"
D="$(cd "$(dirname "$0")" && pwd)"
brave-browser --headless=new --disable-gpu --no-sandbox --hide-scrollbars --window-size=844,390 --virtual-time-budget=6000 --screenshot="$1" "file://$D/index.html?$2" 2>&1 | grep -iE "error|exception" | head -5
