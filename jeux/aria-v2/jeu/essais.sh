#!/bin/bash
# Essais automatiques, sans fenêtre. Renvoie 0 si tout est OK, 1 au premier ÉCHEC.
# Usage : ./essais.sh            → tout (sensation, robot sur m00 à m06, campagne des sept missions, parcours, boss, robot maladroit)
#         ./essais.sh sensation  → les essais de sensation de jeu seulement
#         ./essais.sh robot "mission=m01&maladroit=1"     (maladroit=0.5 : « joueur moyen », distrait la moitié du temps ; &graine=n)
D="$(cd "$(dirname "$0")" && pwd)"
un() {   # $1 = essai, $2 = paramètres
  timeout ${DELAI:-240} brave-browser --headless=new --disable-gpu --no-sandbox --window-size=844,390 --virtual-time-budget=4000 \
    --dump-dom "file://$D/${FICHIER:-index.html}?essai=$1&L=844&$2" 2>/dev/null | python3 -c "
import sys,re,html
d=sys.stdin.read()
e=re.search(r'<pre id=\"err\"[^>]*>(.*?)</pre>',d,re.S)
if e and e.group(1).strip(): print('ERREUR JAVASCRIPT : '+html.unescape(e.group(1)).strip())
k=d.rfind('<pre id=\"essais\"')   # la dernière occurrence : dans aria.html le source lui-même contient ce texte
m=re.match(r'<pre id=\"essais\"[^>]*>(.*?)</pre>',d[k:],re.S) if k>=0 else None
if not m: print('ÉCHEC essai « $1 » : aucun résultat (page non chargée ou délai dépassé)'); sys.exit(1)
t=html.unescape(m.group(1)); print(t)
sys.exit(1 if ('ÉCHEC' in t or (e and e.group(1).strip())) else 0)
"
}
code=0
if [ -n "$1" ]; then un "$1" "$2" || code=1
else
  echo "── sensation de jeu ──";            un sensation "" || code=1
  echo "── robot : m00 ──";                 un robot "mission=m00" || code=1
  echo "── robot : m01 ──";                 un robot "mission=m01" || code=1
  echo "── robot : m02 ──";                 un robot "mission=m02" || code=1
  for m in m03 m04 m05 m06; do echo "── robot : $m ──"; un robot "mission=$m" || code=1; done
  echo "── robot à moto, pouce tenu à droite (visée libre) ──"
  r=$(un robot "mission=m02&pouce=1"); echo "$r" | head -1
  el=$(echo "$r" | grep -o '"elimines":[0-9]*' | head -1 | cut -d: -f2)
  if echo "$r" | grep -q '"fini":true' && [ "${el:-0}" -ge 30 ]; then echo "OK    moto : pouce à droite, ${el} éliminés (30 au moins), mission finie"; else echo "ÉCHEC moto : pouce à droite, ${el:-0} éliminés ou mission non finie"; code=1; fi
  echo "── campagne : titre → m00 … m03 → fin d'acte I → m04 … m06 → fin d'acte II → carte, sauvegarde, atelier, garde-robe ──"
  r=$(DELAI=1500 BUDGET=4000 "$D/dom.sh" "essai=campagne&L=844" flux ${FICHIER:-index.html}); echo "$r" | grep -v '^{'
  if echo "$r" | grep -q 'RATÉ\|ERREUR\|\[err\]' || ! echo "$r" | grep -q 'sauvegarde relue'; then echo "ÉCHEC campagne"; code=1; fi
  echo "── parcours des écrans (50 touchers) ──"
  r=$(DELAI=200 BUDGET=4000 "$D/dom.sh" "ecran=parcours&L=844" parcours ${FICHIER:-index.html}); echo "$r" | grep 'RATÉ\|ERREUR\|\[err\]'; n=$(echo "$r" | grep -c '^ok')
  if echo "$r" | grep -q 'RATÉ\|ERREUR\|\[err\]' || [ "$n" -lt 30 ]; then echo "ÉCHEC parcours ($n ok)"; code=1; else echo "OK    parcours : $n touchers conformes"; fi
  echo "── boss : cadre et ATH ──";         un boss "" || code=1
  echo "── robot maladroit (n'esquive jamais) : il doit mourir ──"
  for m in m01 m02 m03 m04 m05 m06; do
    r=$(un robot "mission=$m&maladroit=1&duree=700"); echo "$r" | head -1
    morts=$(echo "$r" | grep -o '"morts":[0-9]*' | head -1 | cut -d: -f2)
    if [ "${morts:-0}" -ge 2 ]; then echo "OK    danger : le robot qui n'esquive jamais meurt ${morts} fois sur $m"; else echo "ÉCHEC danger : le robot qui n'esquive jamais ne meurt que ${morts:-0} fois sur $m (au moins 2 attendues)"; code=1; fi
  done
fi
[ $code = 0 ] && echo "RÉSULTAT : OK" || echo "RÉSULTAT : ÉCHEC"
exit $code
