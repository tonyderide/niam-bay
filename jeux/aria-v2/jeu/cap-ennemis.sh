#!/bin/bash
# Captures d'un instant de combat SANS ?fige (pendant ?t la largeur logique du headless est fausse : voir demandes/ennemis.md).
# Usage : ./cap-ennemis.sh nom "mission=banc-boss" 7.5 [échelle]   → captures/ennemis/nom.png, prise à t (deux ou trois images réelles tournent après l'avance rapide)
cd "$(dirname "$0")"
BUDGET=300 timeout 60 ./cap.sh "captures/ennemis/$1.png" "auto=1&L=844&$2&t=$(python3 -c "print($3-.05)")" ${4:-1}
