"""PREREG-80 : bougies 1 h « trade » et financement horaire Kraken Futures (API publiques), mis en cache.
python3 donnees80.py  -> ~/.cache/banc-honnete/mg80/<paire>_1h.json, <paire>_funding.json"""
import calendar, json, os, time, urllib.request

PAIRES = ["PF_XBTUSD", "PF_SOLUSD", "PF_LINKUSD", "PF_ADAUSD", "PF_DOTUSD", "PF_DOGEUSD"]
DEBUT = calendar.timegm((2024, 1, 1, 0, 0, 0))
FIN = calendar.timegm((2026, 11, 30, 23, 0, 0))
C = os.path.expanduser("~/.cache/banc-honnete/mg80")


def get(u):
    for k in range(5):
        try:
            return json.load(urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "bench"}), timeout=30))
        except Exception:
            time.sleep(2 + 3 * k)
    raise RuntimeError(u)


def bougies(p):
    out, t = {}, DEBUT
    while t < FIN:
        d = get(f"https://futures.kraken.com/api/charts/v1/trade/{p}/1h?from={t}&to={FIN}")
        c = d["candles"]
        if not c:
            break
        for x in c:
            out[x["time"] // 1000] = [float(x[k]) for k in ("open", "high", "low", "close")]
        nt = c[-1]["time"] // 1000 + 3600
        if nt <= t:
            break
        t = nt
        time.sleep(0.3)
    return [[k] + v for k, v in sorted(out.items()) if DEBUT <= k <= FIN]


def financement(p):
    d = get(f"https://futures.kraken.com/derivatives/api/v4/historicalfundingrates?symbol={p}")
    return {calendar.timegm(time.strptime(r["timestamp"], "%Y-%m-%dT%H:%M:%SZ")): r["relativeFundingRate"] for r in d["rates"]}


if __name__ == "__main__":
    os.makedirs(C, exist_ok=True)
    for p in PAIRES:
        b = bougies(p)
        json.dump(b, open(f"{C}/{p}_1h.json", "w"))
        f = financement(p)
        json.dump(f, open(f"{C}/{p}_funding.json", "w"))
        trous = sum(1 for a, b2 in zip(b, b[1:]) if b2[0] - a[0] != 3600)
        print(p, len(b), time.strftime("%Y-%m-%d %H", time.gmtime(b[0][0])), time.strftime("%Y-%m-%d %H", time.gmtime(b[-1][0])),
              "trous", trous, "financement", len(f), time.strftime("%Y-%m-%d", time.gmtime(min(f))))
