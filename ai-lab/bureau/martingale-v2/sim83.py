"""PREREG-80 : simulateur vectorisé (N parcours en parallèle) de la martingale réelle et de six variantes.
Bras : A (actuelle), V1 (stop 2×ATR), V2 (stop 0,5×ATR), V3 (suiveur 5 % dès l'entrée), V4 (sens non inversé après perte),
V5 (mise fixe = KMAX 1), V6 (KMAX 2). sens="regle" ou "hasard" (pile ou face à chaque entrée, même mécanique)."""
import calendar, json, os
import numpy as np

C = os.path.expanduser("~/.cache/banc-honnete/mg80")
FT, SL, GLIS = 0.0005, 0.05, 0.0010
# base $, lot, sens de départ (martingale4.py SPEC / martingale_btc.py / martingale.py)
SPEC = {"PF_XBTUSD": (6.0, 0.0001, 1), "PF_SOLUSD": (2.0, 0.01, 1), "PF_LINKUSD": (2.0, 0.1, -1),
        "PF_ADAUSD": (2.0, 1.0, 1), "PF_DOTUSD": (2.0, 0.1, -1), "PF_DOGEUSD": (3.0, 1.0, 1)}
CINQ = ["PF_XBTUSD", "PF_SOLUSD", "PF_LINKUSD", "PF_ADAUSD", "PF_DOTUSD"]
#        k ATR (None = 5 % fixe), suiveur dès l'entrée, inversion après perte, KMAX
BRAS = {"A": (None, False, True, 4), "V1": (2.0, False, True, 4), "V2": (0.5, False, True, 4), "V3": (None, True, True, 4),
        "V4": (None, False, False, 4), "V5": (None, False, True, 1), "V6": (None, False, True, 2)}
HASARD = {"A": "A", "V1": "V1", "V2": "V2", "V3": "V3", "V4": "A", "V5": "V5", "V6": "V6"}   # mécanique du témoin apparié


def ts(*a):
    return calendar.timegm(tuple(a) + (0,) * (6 - len(a)))


def charge(p):
    b = np.array(json.load(open(f"{C}/{p}_1h.json")), dtype=float)
    f = json.load(open(f"{C}/{p}_funding.json"))
    t = b[:, 0].astype(np.int64)
    fund = np.array([f.get(str(int(x)), 0.0) for x in t])
    # ATR% : moyenne sur les 14 derniers jours UTC terminés de (plus haut - plus bas élargi à la clôture de la veille) / clôture
    jour = t // 86400
    js = np.unique(jour)
    H = np.array([b[jour == j, 2].max() for j in js]); L = np.array([b[jour == j, 3].min() for j in js])
    Cl = np.array([b[jour == j, 4][-1] for j in js])
    tr = np.full(len(js), np.nan)
    tr[1:] = (np.maximum(H[1:], Cl[:-1]) - np.minimum(L[1:], Cl[:-1])) / Cl[1:]
    atrj = np.full(len(js), np.nan)                 # atrj[i] = valeur utilisable PENDANT le jour i (jours i-14..i-1)
    for i in range(15, len(js)):
        atrj[i] = tr[i - 14:i].mean()
    atr = atrj[np.searchsorted(js, jour)]
    return dict(t=t, o=b[:, 1], h=b[:, 2], l=b[:, 3], c=b[:, 4], fund=fund, atr=atr)


def simule(D, p, bras, i0, i1, N=1, sens="regle", rng=None, journal=False, sig=None):
    """Bougies i0..i1 incluses. Entrée initiale à l'ouverture de i0, testée dès i0."""
    base, lot, s0 = SPEC[p]
    katr, chand, inv, kmax = BRAS[bras]
    o, h, l, c, fund, atr, t = D["o"], D["h"], D["l"], D["c"], D["fund"], D["atr"], D["t"]
    d = np.full(N, float(s0)); niv = np.zeros(N, int); ps = np.zeros(N, int)
    inpos = np.zeros(N, bool); qty = np.zeros(N); ent = np.zeros(N); stop = np.zeros(N); best = np.zeros(N)
    ds = np.full(N, SL); eb = np.full(N, i0 - 1); cum = np.zeros(N); ntr = np.zeros(N, int); ngain = np.zeros(N, int)
    vol = np.zeros(N); nstop = np.zeros(N, int); cout = np.zeros(N)
    eq = np.zeros(i1 - i0 + 1) if N == 1 else None
    log = []

    def ouvre(m, prix, k):
        idx = np.nonzero(m)[0]
        if len(idx) == 0:
            return
        if sens == "hasard":
            d[idx] = rng.choice([-1.0, 1.0], size=len(idx))
        elif sig is not None:
            d[idx] = sig[max(k - 1, 0)]
        dist = SL if katr is None else float(np.clip(katr * atr[max(k, i0)], 0.01, 0.25))
        notion = base * 2.0 ** niv[idx] * (SL / dist)
        px = prix[idx] if np.ndim(prix) else np.full(len(idx), prix)
        q = np.maximum(lot, np.round(notion / px / lot) * lot)
        inpos[idx] = True; qty[idx] = q; ent[idx] = px; best[idx] = px; eb[idx] = k; ds[idx] = dist
        stop[idx] = px * (1 - dist * d[idx])

    ouvre(np.ones(N, bool), o[i0], i0 - 1)
    for k in range(i0, i1 + 1):
        act = inpos & (eb < k)
        if act.any():
            cum[act] -= d[act] * qty[act] * c[k] * fund[k]           # financement de l'heure tenue
            lg = act & (d > 0); sh = act & (d < 0)
            hit = (lg & (l[k] <= stop)) | (sh & (h[k] >= stop))
            if hit.any():
                idx = np.nonzero(hit)[0]
                brut = np.where(d[idx] > 0, np.minimum(o[k], stop[idx]), np.maximum(o[k], stop[idx]))
                px = brut * (1 - GLIS * d[idx])                     # glissement défavorable mesuré sur les vrais stops
                fr = qty[idx] * (ent[idx] + px) * FT
                res = d[idx] * qty[idx] * (px - ent[idx]) - fr
                cum[idx] += res; ntr[idx] += 1; nstop[idx] += 1
                vol[idx] += qty[idx] * (ent[idx] + px); cout[idx] += fr + qty[idx] * brut * GLIS
                g = res > 0; ngain[idx] += g
                if journal:
                    for jj, r, x in zip(idx, res, px):
                        log.append(dict(t=int(t[k]), sens=int(d[jj]), taille=float(qty[jj]), entree=float(ent[jj]),
                                        sortie=float(x), res=float(r), niveau=int(niv[jj])))
                gi, pi = idx[g], idx[~g]
                niv[gi] = 0; ps[gi] = 0
                ps[pi] += 1
                retour = ps[pi] >= kmax
                if inv:
                    d[pi] = -d[pi]
                else:
                    d[pi] = np.where(retour, -d[pi], d[pi])
                niv[pi] = np.where(retour, 0, niv[pi] + 1); ps[pi] = np.where(retour, 0, ps[pi])
                inpos[idx] = False
                pxa = np.zeros(N); pxa[idx] = px
                ouvre(hit, pxa, k)
            st = act & ~hit
            best[:] = np.where(st & (d > 0), np.maximum(best, h[k]), np.where(st & (d < 0), np.minimum(best, l[k]), best))
            if chand:
                on, cible = st, best * (1 - ds * d)
            else:
                on = st & (d * (best / np.where(ent > 0, ent, 1) - 1) >= 2 * ds)
                cible = best * (1 - ds / 5 * d)
            stop[:] = np.where(on & (d > 0), np.maximum(stop, cible), np.where(on & (d < 0), np.minimum(stop, cible), stop))
        if eq is not None:
            eq[k - i0] = cum[0] + (d[0] * qty[0] * (c[k] - ent[0]) if inpos[0] else 0.0)
    idx = np.nonzero(inpos)[0]                                       # fermeture en fin de période
    if len(idx):
        px = c[i1]
        fr = qty[idx] * (ent[idx] + px) * FT
        res = d[idx] * qty[idx] * (px - ent[idx]) - fr
        cum[idx] += res; ntr[idx] += 1; ngain[idx] += res > 0; vol[idx] += qty[idx] * (ent[idx] + px); cout[idx] += fr
        if journal:
            for jj, r in zip(idx, res):
                log.append(dict(t=int(t[i1]), sens=int(d[jj]), taille=float(qty[jj]), entree=float(ent[jj]), sortie=float(px),
                                res=float(r), niveau=int(niv[jj]), fin_de_periode=True))
        if eq is not None:
            eq[-1] = cum[0]
    return dict(pnl=cum, trades=ntr, gains=ngain, vol=vol, stops=nstop, cout=cout, eq=eq, log=log)
