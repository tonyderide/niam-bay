"""PREREG-79, information seulement (ajouté APRÈS le résultat officiel, aucun critère) : les 5 bras du 17/11 02:00 au 29/11 08:00 UTC,
état neuf, entrée à l'ouverture de la première bougie (XBT n'a démarré en réel que le 23/11 : ici il part le 17/11 comme les autres)."""
import numpy as np
from sim79 import SPEC, charge, simule, ts
t0, t1 = ts(2026, 11, 17, 2), ts(2026, 11, 29, 8)
for b in ["A", "V1", "V2", "V3", "V4"]:
    pnl, tr, ga, eq = 0.0, 0, 0, 0
    for p in SPEC:
        D = charge(p); i0, i1 = int(np.searchsorted(D["t"], t0)), int(np.searchsorted(D["t"], t1))
        r = simule(D, p, b, i0, i1); pnl += r["pnl"][0]; tr += int(r["trades"][0]); ga += int(r["gains"][0]); eq = eq + r["eq"]
    e = np.concatenate([[0.0], eq]); creux = float(np.max(np.maximum.accumulate(e) - e))
    print(f"{b:3s} PnL {pnl:+6.2f} $  creux {creux:5.2f}  trades {tr:3d}  gains {ga}")
