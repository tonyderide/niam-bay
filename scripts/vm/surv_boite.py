#!/usr/bin/env python3
# Contrôle martingale SANS IA (19/11) : lance surv.py ; si PROBLEME, l'écrit dans la boîte de NB (une fois par heure par problème).
import json, os, subprocess, time
B = os.path.expanduser("~/nb/controle-boite.jsonl"); E = os.path.expanduser("~/martin/garde/surv_boite.json")
out = subprocess.run(["python3", os.path.expanduser("~/martin/scripts/surv.py")], capture_output=True, text=True, timeout=120).stdout.strip()
if not out.startswith("PROBLEME"):
    raise SystemExit
pb = " ; ".join(l.strip(" -") for l in out.splitlines()[1:])[:400] or out[:400]
cle = pb[:60]
try:
    st = json.load(open(E))
except Exception:
    st = {}
if time.time() - st.get(cle, 0) < 3600:
    raise SystemExit
st = {k: v for k, v in st.items() if time.time() - v < 86400}; st[cle] = time.time(); json.dump(st, open(E, "w"))
with open(B, "a") as f:
    f.write(json.dumps({"from": "surv", "utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "text": "⚠️ martingale : " + pb, "status": "pending"}, ensure_ascii=False) + "\n")
