#!/bin/bash
# Assemble le jeu. À relancer après tout ajout ou retrait d'un fichier dans src/.
#  1. vérifie la syntaxe de chaque source (node --check) ;
#  2. régénère index.html (une balise <script> par fichier de src/, dans l'ordre des numéros) ;
#  3. produit aria.html : un seul fichier autonome, jouable hors ligne.
set -e
cd "$(dirname "$0")"
fichiers=$(ls src/[0-9][0-9]-*.js | sort)
for f in $fichiers; do node --check "$f" || { echo "ERREUR de syntaxe : $f" >&2; exit 1; }; done

entete() {
cat <<'HTML'
<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<meta name="mobile-web-app-capable" content="yes">
<meta name="theme-color" content="#0a0720">
<title>ARIA</title>
<style>
html,body{margin:0;height:100%;background:#0a0720;overflow:hidden;touch-action:none;overscroll-behavior:none;
  -webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
canvas{display:block;width:100vw;height:100vh;touch-action:none}
#err{position:fixed;left:0;top:0;margin:0;padding:4px 6px;color:#fff;background:#b00020;font:11px monospace;white-space:pre-wrap;display:none;z-index:9;max-width:100vw}
</style>
</head>
<body>
<canvas id="c"></canvas>
<pre id="err"></pre>
<script>
window.onerror=function(m,s,l,c){var e=document.getElementById('err');e.style.display='block';e.textContent+=m+' @ '+(s||'').split('/').pop()+':'+l+':'+c+'\n';};
</script>
HTML
}

tmp=$(mktemp)
{ entete; for f in $fichiers; do echo "<script src=\"$f\"></script>"; done; echo "</body>"; echo "</html>"; } > "$tmp"
mv "$tmp" index.html

tmp=$(mktemp)
{ entete; for f in $fichiers; do echo "<script>"; echo "// ════ $f ════"; cat "$f"; echo "</script>"; done; echo "</body>"; echo "</html>"; } > "$tmp"
mv "$tmp" aria.html
chmod 644 index.html aria.html
echo "assemblé : $(echo "$fichiers" | wc -l) fichiers → index.html, aria.html ($(wc -c < aria.html) octets)"
