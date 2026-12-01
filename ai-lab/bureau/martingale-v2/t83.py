import json
import numpy as np
from sim83 import SPEC, CINQ, charge, simule, ts
PER = {"echantillon": (ts(2024, 2, 1), ts(2025, 11, 30, 23)), "hors_echantillon": (ts(2025, 12, 1), ts(2026, 11, 30, 23))}
N, SEUIL = 2000, 100 - 5 / 11
DATA = {p: charge(p) for p in SPEC}
def ema(x, n):
    a = 2 / (n + 1); o = np.empty_like(x); o[0] = x[0]
    for i in range(1, len(x)): o[i] = a * x[i] + (1 - a) * o[i - 1]
    return o
def rsi(c, n=14):
    d = np.diff(c, prepend=c[0]); u = np.maximum(d, 0); v = np.maximum(-d, 0)
    au, av = np.zeros_like(c), np.zeros_like(c); au[0] = av[0] = 1e-12
    for i in range(1, len(c)): au[i] = (au[i-1]*(n-1)+u[i])/n; av[i] = (av[i-1]*(n-1)+v[i])/n
    return 100 - 100 / (1 + au / np.maximum(av, 1e-12))
def sgn(b): return np.where(b, 1.0, -1.0)
def supertrend(h, l, c, n=10, m=3):
    tr = np.maximum(h - l, np.maximum(abs(h - np.roll(c, 1)), abs(l - np.roll(c, 1)))); tr[0] = h[0] - l[0]
    atr = np.zeros_like(c); atr[0] = tr[0]
    for i in range(1, len(c)): atr[i] = (atr[i-1]*(n-1)+tr[i])/n
    hl = (h + l) / 2; up = hl + m * atr; dn = hl - m * atr; fu, fd = up.copy(), dn.copy(); d = np.ones_like(c)
    for i in range(1, len(c)):
        fu[i] = up[i] if (up[i] < fu[i-1] or c[i-1] > fu[i-1]) else fu[i-1]
        fd[i] = dn[i] if (dn[i] > fd[i-1] or c[i-1] < fd[i-1]) else fd[i-1]
        d[i] = 1 if c[i] > fu[i-1] else (-1 if c[i] < fd[i-1] else d[i-1])
    return d
def signaux(D):
    c, h, l, t = D["c"], D["h"], D["l"], D["t"]
    S = {}
    S["1 EMA9>EMA21"] = sgn(ema(c, 9) > ema(c, 21))
    S["2 >EMA50"] = sgn(c > ema(c, 50))
    S["3 >EMA200"] = sgn(c > ema(c, 200))
    fin4 = (t + 3600) % 14400 == 0                       # bougie qui ferme une 4 h
    e4 = ema(c[fin4], 200); idx = np.cumsum(fin4) - 1    # dernière 4 h fermée
    v = np.where(idx >= 0, e4[np.maximum(idx, 0)], c); c4 = np.where(idx >= 0, c[fin4][np.maximum(idx, 0)], c)
    S["4 >EMA200 4h"] = sgn(c4 > v)
    m = ema(c, 12) - ema(c, 26); S["5 MACD>signal"] = sgn(m > ema(m, 9))
    r = rsi(c); S["6 RSI>50"] = sgn(r > 50); S["7 RSI<50 retour"] = sgn(r < 50)
    S["8 Supertrend"] = supertrend(h, l, c)
    sma = np.convolve(c, np.ones(20) / 20, "full")[:len(c)]; sma[:19] = c[:19]; S["9 <SMA20 retour"] = sgn(c < sma)
    S["10 24h>0"] = sgn(c > np.concatenate([c[:24], c[:-24]]))
    hh = np.array([h[max(0, i-20):i].max() if i else h[0] for i in range(len(c))])
    ll = np.array([l[max(0, i-20):i].min() if i else l[0] for i in range(len(c))])
    d = np.ones_like(c)
    for i in range(1, len(c)): d[i] = 1 if c[i] > hh[i] else (-1 if c[i] < ll[i] else d[i-1])
    S["11 Donchian20"] = d
    return S
SIG = {p: signaux(D) for p, D in DATA.items()}
NOMS = list(SIG["PF_XBTUSD"])
R = {}
for ip, (per, (t0, t1)) in enumerate(PER.items()):
    R[per] = {}; h = np.zeros(N); rows = {}
    for k, (p, D) in enumerate(DATA.items()):
        i0, i1 = int(np.searchsorted(D["t"], t0)), int(np.searchsorted(D["t"], t1))
        rh = simule(D, p, "V5", i0, i1, N=N, sens="hasard", rng=np.random.default_rng(83_000 + 1000 * ip + 100 * k))
        if p in CINQ: h += rh["pnl"]
        rows.setdefault("0 regle actuelle", {})[p] = simule(D, p, "V5", i0, i1)
        for nm in NOMS:
            rows.setdefault(nm, {})[p] = simule(D, p, "V5", i0, i1, sig=SIG[p][nm])
    seuil = float(np.percentile(h, SEUIL))
    for nm, rr in rows.items():
        par = {p: round(float(r["pnl"][0]), 2) for p, r in rr.items()}
        pnl = sum(par[p] for p in CINQ)
        R[per][nm] = x = dict(pnl=round(pnl, 2), paires_pos=sum(par[p] > 0 for p in CINQ),
                              trades=sum(int(rr[p]["trades"][0]) for p in CINQ),
                              gains=round(sum(int(rr[p]["gains"][0]) for p in CINQ) / max(1, sum(int(rr[p]["trades"][0]) for p in CINQ)), 3),
                              centile=round(float(100 * np.mean(h < pnl)), 1), seuil=round(seuil, 2), paires=par)
        print(per, nm, json.dumps({k: v for k, v in x.items() if k != "paires"}), "DOGE", par["PF_DOGEUSD"], flush=True)
json.dump(R, open("t83.json", "w"), indent=1)
