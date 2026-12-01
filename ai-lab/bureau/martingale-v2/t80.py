"""PREREG-80 : lancement officiel. Usage : .venv/bin/python t80.py  -> t80.json (+ impression)"""
import json, time
import numpy as np
from sim80 import SPEC, CINQ, BRAS, HASARD, charge, simule, ts

PER = {"echantillon": (ts(2024, 2, 1), ts(2025, 11, 30, 23)), "hors_echantillon": (ts(2025, 12, 1), ts(2026, 11, 30, 23)),
       "tout": (ts(2024, 2, 1), ts(2026, 11, 30, 23))}
N = 2000
SEUIL = 100 - 5 / 6
DATA = {p: charge(p) for p in SPEC}
R = {}


def creux(eq):
    e = np.concatenate([[0.0], eq])
    return np.maximum.accumulate(e) - e


for ip, (per, (t0, t1)) in enumerate(PER.items()):
    R[per] = {}
    mois = (t1 - t0) / 86400 / 30
    tot_h = {}
    for hb in sorted(set(HASARD.values())):
        if per == "tout" and hb not in ("A", "V5", "V6"):
            continue
        tot = np.zeros(N); par = {}
        for k, (p, D) in enumerate(DATA.items()):
            i0, i1 = int(np.searchsorted(D["t"], t0)), int(np.searchsorted(D["t"], t1))
            rng = np.random.default_rng(80_000 + 1000 * ip + 100 * k + list(BRAS).index(hb))
            r = simule(D, p, hb, i0, i1, N=N, sens="hasard", rng=rng)
            par[p] = dict(moyenne=round(float(r["pnl"].mean()), 3), cout_moyen=round(float(r["cout"].mean()), 3),
                          volume_moyen=round(float(r["vol"].mean()), 1), trades_moyen=round(float(r["trades"].mean()), 1))
            if p in CINQ:
                tot += r["pnl"]
        tot_h[hb] = tot
        R[per]["hasard_" + hb] = dict(moyenne=round(float(tot.mean()), 3), par_30j=round(float(tot.mean() / mois), 3),
                                      p5=round(float(np.percentile(tot, 5)), 3), p50=round(float(np.percentile(tot, 50)), 3),
                                      p95=round(float(np.percentile(tot, 95)), 3), p99_17=round(float(np.percentile(tot, SEUIL)), 3),
                                      cout_moyen_5=round(sum(par[p]["cout_moyen"] for p in CINQ), 3), paires=par)
    for b in BRAS:
        if per == "tout" and b not in ("A", "V5", "V6"):
            continue
        pnl, eq, tr, ga, vol, cout, par = 0.0, 0, 0, 0, 0.0, 0.0, {}
        for p, D in DATA.items():
            i0, i1 = int(np.searchsorted(D["t"], t0)), int(np.searchsorted(D["t"], t1))
            r = simule(D, p, b, i0, i1)
            par[p] = dict(pnl=round(float(r["pnl"][0]), 3), trades=int(r["trades"][0]), gains=int(r["gains"][0]),
                          volume=round(float(r["vol"][0]), 1), cout=round(float(r["cout"][0]), 3),
                          creux=round(float(creux(r["eq"]).max()), 3))
            if p in CINQ:
                pnl += r["pnl"][0]; eq = eq + r["eq"]; tr += int(r["trades"][0]); ga += int(r["gains"][0])
                vol += r["vol"][0]; cout += r["cout"][0]
        cr = creux(eq)
        x = dict(pnl=round(float(pnl), 3), par_30j=round(float(pnl / mois), 3), pire_creux=round(float(cr.max()), 3), trades=tr,
                 taux_gain=round(ga / tr, 3), volume=round(float(vol), 1), cout_frais_glissement=round(float(cout), 3),
                 pnl_par_100_echange=round(float(100 * pnl / vol), 4), paires_positives=sum(par[p]["pnl"] > 0 for p in CINQ),
                 centile_hasard=round(float(100 * np.mean(tot_h[HASARD[b]] < pnl)), 2),
                 seuil_hasard_99_17=R[per]["hasard_" + HASARD[b]]["p99_17"], p95_hasard=R[per]["hasard_" + HASARD[b]]["p95"], paires=par)
        if per == "tout":
            e = np.concatenate([[0.0], eq]); w = 30 * 24
            f = e[w::24] - e[:-w:24]                                  # fenêtres de 30 jours, pas de 1 jour
            x["fenetres_30j"] = dict(n=len(f), moyenne=round(float(f.mean()), 3), p5=round(float(np.percentile(f, 5)), 3),
                                     pire=round(float(f.min()), 3), p95=round(float(np.percentile(f, 95)), 3),
                                     part_negatives=round(float(np.mean(f < 0)), 3))
            x["part_temps_creux_20"] = round(float(np.mean(cr >= 20)), 4)
            x["part_temps_creux_10"] = round(float(np.mean(cr >= 10)), 4)
        R[per][b] = x

E_, H_ = R["echantillon"], R["hors_echantillon"]
for b in list(BRAS)[1:]:
    x = H_[b]
    c1, c2 = x["pnl"] > 0, x["paires_positives"] >= 3
    c3, c3b = x["pnl"] > x["seuil_hasard_99_17"], x["pnl"] > x["p95_hasard"]
    c4 = E_[b]["pnl"] > 0
    if c1 and c2 and c3 and c4:
        v = "DÉMONTRÉ"
    elif x["pnl"] < 0 and E_[b]["pnl"] < 0:
        v = "PERD"
    elif c1 and c2 and c3b:
        v = "NON DÉMONTRÉ (piste)"
    else:
        v = "NON DÉMONTRÉ"
    x["verdict"] = v; x["criteres"] = dict(positif=bool(c1), trois_paires=bool(c2), bat_99_17=bool(c3), bat_95=bool(c3b), ancien_positif=bool(c4))
R["genere"] = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()); R["N_hasard"] = N
json.dump(R, open("t80.json", "w"), indent=1, ensure_ascii=False)
for per in PER:
    print(f"\n== {per}")
    for b in BRAS:
        if b not in R[per]:
            continue
        x = R[per][b]
        print(f"{b:3s} PnL {x['pnl']:+8.2f} $ ({x['par_30j']:+.2f}/30 j)  creux {x['pire_creux']:6.2f}  trades {x['trades']:4d}  gain {x['taux_gain']:.0%}  "
              f"vol {x['volume']:8.0f}  coût {x['cout_frais_glissement']:6.2f}  /100$ {x['pnl_par_100_echange']:+.3f}  paires+ {x['paires_positives']}/5  "
              f"centile {x['centile_hasard']:6.2f} (p95 {x['p95_hasard']:+.2f}, p99,17 {x['seuil_hasard_99_17']:+.2f})  {x.get('verdict', '')}")
        print("      " + "  ".join(f"{p[3:-3]} {v['pnl']:+.2f}/{v['trades']}" for p, v in x["paires"].items()))
        if "fenetres_30j" in x:
            print("      30 j :", x["fenetres_30j"], "creux>=20 :", x["part_temps_creux_20"], "creux>=10 :", x["part_temps_creux_10"])
    for hb in sorted(set(HASARD.values())):
        if "hasard_" + hb in R[per]:
            y = R[per]["hasard_" + hb]
            print("hasard_" + hb, {k: v for k, v in y.items() if k != "paires"}, "DOGE", y["paires"]["PF_DOGEUSD"]["moyenne"])
