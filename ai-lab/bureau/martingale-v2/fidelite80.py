"""PREREG-80 : contrôle du simulateur (bras A) contre les trades réels du 17/11 → 30/11 (mêmes départs que PREREG-79)."""
import json, time
import numpy as np
from sim80 import charge, simule, ts
import sim80
DEP = {"PF_SOLUSD": (ts(2026, 11, 17, 2), 71.97, -1.568, 4), "PF_LINKUSD": (ts(2026, 11, 17, 2), 9.133, -0.205, 6),
       "PF_ADAUSD": (ts(2026, 11, 17, 2), 0.1532, -1.652, 5), "PF_DOTUSD": (ts(2026, 11, 17, 2), 0.7332, -0.138, 3),
       "PF_XBTUSD": (ts(2026, 11, 23, 10), 61363.0, -2.235, 3)}
for p, (t0, e0, reel, n) in DEP.items():
    D = charge(p); i = int(np.searchsorted(D["t"], t0)) + 1
    D["o"] = D["o"].copy(); D["o"][i] = e0                       # entrée réelle, testée dès la bougie suivante
    r = simule(D, p, "A", i, len(D["t"]) - 1, journal=True)
    s = [x for x in r["log"] if not x.get("fin_de_periode")]
    print(f"{p[3:-3]:5s} réel {n} sorties {reel:+.3f} $ | simulé {len(s)} sorties {sum(x['res'] for x in s):+.3f} $ : " +
          " ".join(f"{time.strftime('%d-%Hh', time.gmtime(x['t']))}{'L' if x['sens'] > 0 else 'S'}{x['res']:+.2f}" for x in s))
