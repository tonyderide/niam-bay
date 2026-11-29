"""PREREG-79 : contrôle de fidélité du bras A contre le journal réel (17/11 → 29/11/2026).
Usage : .venv/bin/python fidelite.py <journal_reel.json>   (liste des sorties réelles extraites des fichiers d'état de la VM)"""
import json, sys, time
import numpy as np
from sim79 import charge, simule, ts

DEPART = {"PF_SOLUSD": (ts(2026, 11, 17, 2), 71.97), "PF_LINKUSD": (ts(2026, 11, 17, 2), 9.133),
          "PF_ADAUSD": (ts(2026, 11, 17, 2), 0.1532), "PF_DOTUSD": (ts(2026, 11, 17, 2), 0.7332),
          "PF_XBTUSD": (ts(2026, 11, 23, 10), 61363.0)}
reel = json.load(open(sys.argv[1]))
out = {}
for p, (t0, e0) in DEPART.items():
    D = charge(p)
    i = int(np.searchsorted(D["t"], t0))
    # entrée réelle pendant la bougie i, testée dès i+1 (comme toute entrée en cours de bougie dans le simulateur)
    r = simule(D, p, "A", i + 1, len(D["t"]) - 1, entree0=e0, journal=True)
    sim = [x for x in r["log"] if not x.get("fin_de_periode")]
    rl = reel[p]
    print(f"\n{p}  réel {len(rl)} sorties, cumul {sum(x['res'] for x in rl):+.3f} $ | simulé {len(sim)} sorties, "
          f"cumul réalisé {sum(x['res'] for x in sim):+.3f} $")
    for k in range(max(len(rl), len(sim))):
        a = rl[k] if k < len(rl) else None; b = sim[k] if k < len(sim) else None
        fa = f"{a['t'][:16]} {a['sens']:+d} {a['entree']:.5g}->{a['sortie']:.5g} {a['res']:+.3f}" if a else "-"
        fb = (f"{time.strftime('%Y-%m-%dT%H', time.gmtime(b['t']))} {b['sens']:+d} {b['entree']:.5g}->{b['sortie']:.5g} "
              f"{b['res']:+.3f}") if b else "-"
        print(f"  {fa:55s} | {fb}")
    out[p] = dict(reel=rl, simule=sim)
json.dump(out, open("fidelite.json", "w"), indent=1, ensure_ascii=False)
