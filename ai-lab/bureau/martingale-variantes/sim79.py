"""PREREG-79 : simulateur vectorisé (N parcours en parallèle) de la martingale de martingale4.py et de ses variantes.
Bras : A (actuelle), V1 (sens = EMA200 4 h de la paire), V2 (pause après 2 pertes), V3 (objectif +2 %, sans suiveur),
V4 (mise fixe). sens="regle" (celui du bras) ou "hasard" (pile ou face à chaque entrée, même mécanique)."""
import calendar, json, os
import numpy as np

C = os.path.expanduser("~/.cache/banc-honnete/mg79")
FT, SL, ACT, TRAIL, KMAX, TP3 = 0.0005, 0.05, 0.10, 0.01, 4, 0.02
# base $, lot, sens de départ (martingale4.py SPEC / martingale_btc.py)
SPEC = {"PF_XBTUSD": (6.0, 0.0001, 1), "PF_SOLUSD": (2.0, 0.01, 1), "PF_LINKUSD": (2.0, 0.1, -1),
        "PF_ADAUSD": (2.0, 1.0, 1), "PF_DOTUSD": (2.0, 0.1, -1)}


def ts(*a):
    return calendar.timegm(tuple(a) + (0,) * (6 - len(a)))


def charge(p):
    b = np.array(json.load(open(f"{C}/{p}_1h.json")), dtype=float)
    f = json.load(open(f"{C}/{p}_funding.json"))
    t = b[:, 0].astype(np.int64)
    fund = np.array([f.get(str(int(x)), 0.0) for x in t])
    # EMA200 sur bougies 4 h construites depuis les 1 h (UTC 0/4/8/...), utilisable après la fin de la bougie 4 h
    c4t, c4 = [], []
    for i in range(len(t)):
        if (t[i] // 3600) % 4 == 3:                 # dernière heure de la bougie 4 h : clôture 4 h = clôture de cette heure
            c4t.append(t[i] + 3600); c4.append(b[i, 4])
    ema = np.empty(len(c4)); a = 2 / 201
    ema[0] = c4[0]
    for i in range(1, len(c4)):
        ema[i] = a * c4[i] + (1 - a) * ema[i - 1]
    tend = np.zeros(len(t))
    j = -1
    for i in range(len(t)):
        while j + 1 < len(c4t) and c4t[j + 1] <= t[i]:   # bougie 4 h terminée au plus tard au début de l'heure i
            j += 1
        if j >= 199:
            tend[i] = 1.0 if c4[j] > ema[j] else -1.0
    return dict(t=t, o=b[:, 1], h=b[:, 2], l=b[:, 3], c=b[:, 4], fund=fund, tend=tend)


def simule(D, p, bras, i0, i1, N=1, sens="regle", rng=None, entree0=None, journal=False):
    """Bougies i0..i1 incluses. Entrée initiale à l'ouverture de i0 (ou entree0), testée dès i0.
    Retourne dict(pnl[N], trades[N], gains[N], eq (si N==1), log)."""
    base, lot, s0 = SPEC[p]
    o, h, l, c, fund, tend, t = D["o"], D["h"], D["l"], D["c"], D["fund"], D["tend"], D["t"]
    d = np.full(N, float(s0)); niv = np.zeros(N, int); ps = np.zeros(N, int); cc = np.zeros(N, int)
    inpos = np.zeros(N, bool); qty = np.zeros(N); ent = np.zeros(N); stop = np.zeros(N); best = np.zeros(N)
    tp = np.zeros(N); eb = np.full(N, i0 - 1); cum = np.zeros(N); ntr = np.zeros(N, int); ngain = np.zeros(N, int)
    pause = np.zeros(N, bool); zl = np.zeros(N); zh = np.zeros(N)
    lastloss = [[] for _ in range(N)] if bras == "V2" else None
    eq = np.zeros(i1 - i0 + 1) if N == 1 else None
    log = []

    def ouvre(m, prix, k):
        idx = np.nonzero(m)[0]
        if len(idx) == 0:
            return
        if sens == "hasard":
            d[idx] = rng.choice([-1.0, 1.0], size=len(idx))
        elif bras == "V1":
            d[idx] = tend[k] if tend[k] != 0 else d[idx]
        nv = niv[idx] if bras != "V4" else 0
        notion = base * 2.0 ** nv
        px = prix[idx] if np.ndim(prix) else np.full(len(idx), prix)
        q = np.maximum(lot, np.round(notion / px / lot) * lot)
        inpos[idx] = True; qty[idx] = q; ent[idx] = px; best[idx] = px; eb[idx] = k
        stop[idx] = px * (1 - SL * d[idx]); tp[idx] = px * (1 + TP3 * d[idx])

    ouvre(np.ones(N, bool), entree0 if entree0 is not None else o[i0], i0 - 1)
    for k in range(i0, i1 + 1):
        act = inpos & (eb < k)
        if act.any():
            cum[act] -= d[act] * qty[act] * c[k] * fund[k]           # financement de l'heure tenue
            lg = act & (d > 0); sh = act & (d < 0)
            hit = (lg & (l[k] <= stop)) | (sh & (h[k] >= stop))
            px = np.where(lg, np.minimum(o[k], stop), np.maximum(o[k], stop))
            if bras == "V3":
                th = ~hit & ((lg & (h[k] >= tp)) | (sh & (l[k] <= tp)))
                px = np.where(th, tp, px); hit = hit | th
            if hit.any():
                idx = np.nonzero(hit)[0]
                res = d[idx] * qty[idx] * (px[idx] - ent[idx]) - qty[idx] * (ent[idx] + px[idx]) * FT
                cum[idx] += res; ntr[idx] += 1
                g = res > 0; ngain[idx] += g
                if journal:
                    for jj, r in zip(idx, res):
                        log.append(dict(t=int(t[k]), sens=int(d[jj]), taille=float(qty[jj]), entree=float(ent[jj]),
                                        sortie=float(px[jj]), res=float(r), niveau=int(niv[jj])))
                gi, pi = idx[g], idx[~g]
                niv[gi] = 0; ps[gi] = 0; cc[gi] = 0
                ps[pi] += 1; cc[pi] += 1; d[pi] = -d[pi]
                four = ps[pi] >= KMAX
                niv[pi] = np.where(four, 0, niv[pi] + 1); ps[pi] = np.where(four, 0, ps[pi])
                inpos[idx] = False
                reent = np.zeros(N, bool); reent[idx] = True
                if bras == "V2":
                    for jj in pi:
                        lastloss[jj] = (lastloss[jj] + [ent[jj], px[jj]])[-4:]
                    for jj in gi:
                        lastloss[jj] = []
                    pp = pi[cc[pi] >= 2]
                    for jj in pp:
                        zl[jj], zh[jj] = min(lastloss[jj]), max(lastloss[jj])
                    pause[pp] = True; reent[pp] = False
                ouvre(reent, px, k)
            # suiveur (pas pour V3), actif dès la bougie suivante
            if bras != "V3":
                st = act & ~hit & inpos
                best[:] = np.where(st & (d > 0), np.maximum(best, h[k]), np.where(st & (d < 0), np.minimum(best, l[k]), best))
                on = st & (d * (best / np.where(ent > 0, ent, 1) - 1) >= ACT)
                cible = best * (1 - TRAIL * d)
                stop[:] = np.where(on & (d > 0), np.maximum(stop, cible), np.where(on & (d < 0), np.minimum(stop, cible), stop))
        if bras == "V2" and pause.any():
            rep = pause & ((c[k] > zh * 1.02) | (c[k] < zl * 0.98))
            if rep.any():
                pause[rep] = False
                ouvre(rep, c[k], k)
        if eq is not None:
            eq[k - i0] = cum[0] + (d[0] * qty[0] * (c[k] - ent[0]) if inpos[0] else 0.0)
    # fermeture en fin de période
    idx = np.nonzero(inpos)[0]
    if len(idx):
        px = c[i1]
        res = d[idx] * qty[idx] * (px - ent[idx]) - qty[idx] * (ent[idx] + px) * FT
        cum[idx] += res; ntr[idx] += 1; ngain[idx] += res > 0
        if journal:
            for jj, r in zip(idx, res):
                log.append(dict(t=int(t[i1]), sens=int(d[jj]), taille=float(qty[jj]), entree=float(ent[jj]), sortie=float(px),
                                res=float(r), niveau=int(niv[jj]), fin_de_periode=True))
        if eq is not None:
            eq[-1] = cum[0]
    return dict(pnl=cum, trades=ntr, gains=ngain, eq=eq, log=log)
