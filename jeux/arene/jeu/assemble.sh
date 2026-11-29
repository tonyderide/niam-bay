#!/usr/bin/env bash
# KAGÉ — assemble : vérifie chaque fichier de src/ (node --check) puis colle tout
# dans une seule page autonome kage.html (aucune ressource externe ; les images peintes
# sont des data URI WebP dans src/03-peint-donnees.js, générées par outils/peint.py).
set -euo pipefail
cd "$(dirname "$0")"
for f in src/[0-9][0-9]-*.js; do node --check "$f" || { echo "ERREUR de syntaxe : $f" >&2; exit 1; }; done
{
cat <<'HTML'
<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<meta name="mobile-web-app-capable" content="yes">
<title>Kagé</title>
<style>html,body{margin:0;height:100%;background:#05040c;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
#j{position:fixed;left:0;top:0;transform-origin:0 0}canvas{position:absolute;left:0;top:0;touch-action:none}#p{pointer-events:none}</style></head>
<body><div id="j"><canvas id="c"></canvas><canvas id="p"></canvas><canvas id="u"></canvas></div><script>
HTML
for f in src/[0-9][0-9]-*.js; do echo "// ──────── $f"; cat "$f"; echo; done
echo '</script></body></html>'
} > kage.html
# la page entière doit rester du JavaScript valide une fois collée
sed -n '/<script>/,/<\/script>/p' kage.html | sed '1d;$d' > .verif-$$.js; node --check .verif-$$.js; rm -f .verif-$$.js
if grep -nE "https?://|fetch\(|XMLHttpRequest|<img" kage.html >/dev/null; then echo "ATTENTION : ressource externe ou requête réseau détectée" >&2; grep -nE "https?://|fetch\(|XMLHttpRequest" kage.html | head -5 >&2; fi
echo "kage.html : $(wc -c < kage.html) octets, $(ls src/[0-9][0-9]-*.js | wc -l) fichiers source"
