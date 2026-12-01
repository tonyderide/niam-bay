"""PREREG-81 : miroir (sens opposé, mêmes exécutions) des bras A et V5 de PREREG-80. Miroir = -(net + frais) - frais."""
import json
import numpy as np
from sim80 import SPEC, CINQ, FT, charge, simule, ts
PER = {"echantillon": (ts(2024, 2, 1), ts(2025, 11, 30, 23)), "hors_echantillon": (ts(2025, 12, 1), ts(2026, 11, 30, 23))}
T80 = json.load(open("t80.json"))
DATA = {p: charge(p) for p in SPEC}
R = {}
for per, (t0, t1) in PER.items():
    R[per] = {}
    for b in ("A", "V5"):
        par = {}
        for p, D in DATA.items():
            i0, i1 = int(np.searchsorted(D["t"], t0)), int(np.searchsorted(D["t"], t1))
            r = simule(D, p, b, i0, i1)
            fr = float(r["vol"][0]) * FT; net = float(r["pnl"][0])
            par[p] = dict(regle=round(net, 2), miroir=round(-(net + fr) - fr, 2), frais=round(fr, 2))
        tot = sum(par[p]["miroir"] for p in CINQ)
        seuil = T80[per]["hasard_" + b]["p99_17"] if "hasard_" + b in T80[per] else None
        R[per][b] = dict(regle_5=round(sum(par[p]["regle"] for p in CINQ), 2), miroir_5=round(tot, 2),
                         paires_miroir_pos=sum(par[p]["miroir"] > 0 for p in CINQ), seuil_hasard_99_17=seuil, paires=par)
        print(per, b, json.dumps({k: v for k, v in R[per][b].items() if k != "paires"}), json.dumps(par))
json.dump(R, open("t81.json", "w"), indent=1)
