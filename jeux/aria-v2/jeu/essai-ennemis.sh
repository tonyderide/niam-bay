#!/bin/bash
# Journal d'un combat joué par le robot : chaque changement d'état du boss (ou de l'ennemi ?suivi=id), ses PV, la vie du joueur.
# Usage : ./essai-ennemis.sh "mission=banc-boss&t=120"
#         VOIR=x.png ./essai-ennemis.sh "…"   → le journal est incrusté dans une capture (les temps du mode capture diffèrent : voir demandes/ennemis.md)
cd "$(dirname "$0")"
python3 - "${VOIR:+block}" <<'PY'
import sys
voir = sys.argv[1] or 'none'
js = r'''<pre id="jr" style="position:fixed;left:0;top:0;margin:0;font:7px monospace;color:#fff;background:rgba(0,0,0,.82);columns:5;width:100vw;display:VOIR"></pre>
<script>(function(){const m=Ennemis.maj;let d="",n=0;Ennemis.maj=function(dt){m.call(this,dt);let b=null;for(const e of this.actifs)if(e.boss||U.params.suivi===e.def.id)b=e;
const s=b?b.etat+(b.mort?"+MORT":""):"(aucun)";if(s!==d&&n<400){d=s;n++;document.getElementById("jr").textContent+=Monde.t.toFixed(1)+" "+s+" pv="+(b?Math.round(b.pv):0)+" J="+Math.round(Joueur.pv)+"+"+Math.round(Joueur.bouclier)+" morts="+Joueur.stats.morts+"\n";}};})();</script></body>'''.replace('VOIR', voir)
open('_essai.html', 'w').write(open('index.html').read().replace('</body>', js))
PY
if [ -n "$VOIR" ]; then
  timeout 90 brave-browser --headless=new --disable-gpu --no-sandbox --hide-scrollbars --window-size=844,390 --force-device-scale-factor=2 --virtual-time-budget=300 --screenshot="$VOIR" "file://$PWD/_essai.html?auto=1&$1" >/dev/null 2>&1
else
  timeout 90 brave-browser --headless=new --disable-gpu --no-sandbox --window-size=844,390 --virtual-time-budget=${BUDGET:-2500} --dump-dom "file://$PWD/_essai.html?auto=1&$1" 2>/dev/null | python3 -c "
import sys,re,html
d=sys.stdin.read()
for k in ('err','jr'):
    m=re.search('<pre id=\"'+k+'\"[^>]*>(.*?)</pre>',d,re.S); print(k+':', html.unescape(m.group(1)) if m else '?')
m=re.search('<title>(.*?)</title>',d); print(m.group(1)[:400] if m else '')
"
fi
rm -f _essai.html
