import json
import numpy as np
import sim80
from sim80 import SPEC, CINQ, charge, simule, ts
PER = {"echantillon": (ts(2024, 2, 1), ts(2025, 11, 30, 23)), "hors_echantillon": (ts(2025, 12, 1), ts(2026, 11, 30, 23))}
VALS = [0.01, 0.02, 0.03, 0.04, 0.05, 0.07, 0.10, 0.15, 0.20]
N, SEUIL = 2000, 100 - 5 / 9
DATA = {p: charge(p) for p in SPEC}
def creux(eq):
    e = np.concatenate([[0.0], eq]); return float((np.maximum.accumulate(e) - e).max())
R = {}
for ip, (per, (t0, t1)) in enumerate(PER.items()):
    R[per] = {}
    for iv, sl in enumerate(VALS):
        sim80.SL = sl
        h = np.zeros(N); pnl = 0.0; eq = 0; tr = 0; cout = 0.0; par = {}
        for k, (p, D) in enumerate(DATA.items()):
            i0, i1 = int(np.searchsorted(D["t"], t0)), int(np.searchsorted(D["t"], t1))
            r = simule(D, p, "V5", i0, i1)
            rh = simule(D, p, "V5", i0, i1, N=N, sens="hasard", rng=np.random.default_rng(82_000 + 1000 * ip + 100 * k + iv))
            par[p] = dict(pnl=round(float(r["pnl"][0]), 2), trades=int(r["trades"][0]), hasard=round(float(rh["pnl"].mean()), 2),
                          creux=round(creux(r["eq"]), 2))
            if p in CINQ:
                pnl += r["pnl"][0]; eq = eq + r["eq"]; tr += int(r["trades"][0]); cout += float(r["cout"][0]); h += rh["pnl"]
        R[per][f"{sl:.0%}"] = x = dict(pnl=round(pnl, 2), paires_pos=sum(par[p]["pnl"] > 0 for p in CINQ), trades=tr,
            cout=round(cout, 2), creux=round(creux(eq), 2), centile=round(float(100 * np.mean(h < pnl)), 1),
            seuil=round(float(np.percentile(h, SEUIL)), 2), hasard_moy=round(float(h.mean()), 2), paires=par)
        print(per, f"{sl:.0%}", json.dumps({k: v for k, v in x.items() if k != "paires"}), "DOGE", par["PF_DOGEUSD"]["pnl"], flush=True)
json.dump(R, open("t82.json", "w"), indent=1)
