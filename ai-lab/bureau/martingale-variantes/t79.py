"""PREREG-79 : lancement officiel. Usage : .venv/bin/python t79.py  -> t79.json (+ impression)"""
import json, time
import numpy as np
from sim79 import SPEC, charge, simule, ts

PER = {"echantillon": (ts(2025, 12, 1), ts(2026, 8, 31, 23)), "hors_echantillon": (ts(2026, 9, 1), ts(2026, 11, 29, 8))}
BRAS = ["A", "V1", "V2", "V3", "V4"]
HASARD = {"A": "A", "V1": "A", "V2": "V2", "V3": "V3", "V4": "V4"}   # mécanique du témoin apparié
N = 4000
DATA = {p: charge(p) for p in SPEC}
R = {}
for per, (t0, t1) in PER.items():
    R[per] = {}
    for b in BRAS:
        pnl, eq, tr, ga, vol, par = 0.0, 0, 0, 0, 0.0, {}
        for p, D in DATA.items():
            i0, i1 = int(np.searchsorted(D["t"], t0)), int(np.searchsorted(D["t"], t1))
            r = simule(D, p, b, i0, i1, journal=True)
            pnl += r["pnl"][0]; eq = eq + r["eq"]; tr += int(r["trades"][0]); ga += int(r["gains"][0])
            vol += sum(x["taille"] * (x["entree"] + x["sortie"]) for x in r["log"])
            par[p] = dict(pnl=round(float(r["pnl"][0]), 3), trades=int(r["trades"][0]), gains=int(r["gains"][0]))
        creux = float(np.max(np.maximum.accumulate(np.concatenate([[0.0], eq])) - np.concatenate([[0.0], eq])))
        R[per][b] = dict(pnl=round(float(pnl), 3), pire_creux=round(creux, 3), trades=tr, taux_gain=round(ga / tr, 3) if tr else None,
                         volume=round(vol, 1), pnl_par_100_echange=round(100 * pnl / vol, 4) if vol else None, paires=par)
    for hb in sorted(set(HASARD.values())):
        tot = np.zeros(N)
        for k, (p, D) in enumerate(DATA.items()):
            i0, i1 = int(np.searchsorted(D["t"], t0)), int(np.searchsorted(D["t"], t1))
            rng = np.random.default_rng(79_000 + 100 * k + BRAS.index(hb) + (0 if per == "echantillon" else 50))
            tot += simule(D, p, hb, i0, i1, N=N, sens="hasard", rng=rng)["pnl"]
        R[per]["hasard_" + hb] = dict(moyenne=round(float(tot.mean()), 3), p1=round(float(np.percentile(tot, 1)), 3),
                                      p50=round(float(np.percentile(tot, 50)), 3), p99=round(float(np.percentile(tot, 99)), 3),
                                      p99_75=round(float(np.percentile(tot, 99.75)), 3), _tot=tot)
    for b in BRAS:
        tot = R[per]["hasard_" + HASARD[b]]["_tot"]
        R[per][b]["centile_hasard"] = round(float(100 * np.mean(tot < R[per][b]["pnl"])), 2)
        R[per][b]["p99_75_hasard"] = R[per]["hasard_" + HASARD[b]]["p99_75"]
    for hb in set(HASARD.values()):
        R[per]["hasard_" + hb].pop("_tot")

H = R["hors_echantillon"]
for b in BRAS[1:]:
    x = H[b]
    c1 = x["pnl"] > H["A"]["pnl"] and x["pire_creux"] <= H["A"]["pire_creux"]
    c2 = x["pnl"] > x["p99_75_hasard"]
    x["verdict"] = "DÉMONTRÉ" if (c1 and c2) else "NON DÉMONTRÉ"
    x["critere_bat_A"], x["critere_bat_hasard"] = c1, c2
R["genere"] = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()); R["N_hasard"] = N
json.dump(R, open("t79.json", "w"), indent=1, ensure_ascii=False)
for per in PER:
    print(f"\n== {per}")
    for b in BRAS:
        x = R[per][b]
        print(f"{b:3s} PnL {x['pnl']:+8.2f} $  creux {x['pire_creux']:6.2f}  trades {x['trades']:4d}  gain {x['taux_gain']:.0%}  "
              f"vol {x['volume']:8.0f}  /100$ {x['pnl_par_100_echange']:+.3f}  centile hasard {x['centile_hasard']:6.2f}  "
              f"(p99,75 {x['p99_75_hasard']:+.2f})  {x.get('verdict', '')}")
        print("      " + "  ".join(f"{p[3:-3]} {v['pnl']:+.2f}/{v['trades']}" for p, v in x["paires"].items()))
    for hb in sorted(set(HASARD.values())):
        print("hasard_" + hb, R[per]["hasard_" + hb])
