#!/usr/bin/env python3
"""Alerte de retournement (Tony 03/12/2026 « faut être prêt quand ça va se retourner », « relance »). LECTURE SEULE : aucun ordre.
Pour chaque paire, prix de clôture 4 h contre EMA200 4 h (bougies fermées seulement, Kraken Futures public).
Telegram à Tony quand une paire FRANCHIT sa moyenne (dessous -> dessus = « retournement à la hausse », et l'inverse).
AUTO (Tony 03/12 « fait plutôt en auto », « long ») : les martingales lisent ce fichier ; au-dessus -> short fermé et entrées
en long, en dessous -> entrées en short. Ce n'est PAS un signal démontré (PREREG-83 : meilleur des 11 indicateurs, mais non prouvé) : c'est un repère pour décider.
Hors 7h-22h (Paris), les messages attendent 7h. Cron : 3 * * * *. État : ~/martin/garde/retournement.json"""
import json, os, time, urllib.parse, urllib.request
os.environ["TZ"] = "Europe/Paris"; time.tzset()
F = os.path.expanduser("~/martin/garde/retournement.json")
PAIRES = ["PF_XBTUSD", "PF_SOLUSD", "PF_LINKUSD", "PF_ADAUSD", "PF_DOTUSD", "PF_DOGEUSD"]
H4 = 14400


def bougies(p):
    t1 = int(time.time()) // H4 * H4                       # début de la bougie en cours : on l'exclut
    u = f"https://futures.kraken.com/api/charts/v1/trade/{p}/4h?from={t1 - 600 * H4}&to={t1}"
    c = json.load(urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "nb"}), timeout=30))["candles"]
    c = [x for x in c if int(x["time"]) // 1000 < t1]
    return int(c[-1]["time"]) // 1000, [float(x["close"]) for x in c]


def ema(x, n=200):
    a, e = 2 / (n + 1), x[0]
    for v in x[1:]:
        e = a * v + (1 - a) * e
    return e


def envoie(txt):
    tok = open(os.path.expanduser("~/martin/.tg_token")).read().strip()
    urllib.request.urlopen(f"https://api.telegram.org/bot{tok}/sendMessage",
                           data=urllib.parse.urlencode({"chat_id": "6574420846", "text": txt}).encode(), timeout=20)


st = json.load(open(F)) if os.path.exists(F) else {"paires": {}, "attente": []}
nouveaux = []
for p in PAIRES:
    try:
        t, c = bougies(p)
    except Exception as e:
        print(time.strftime("%F %T"), p, "erreur", e); continue
    if len(c) < 250:
        continue
    e = ema(c); dessus = c[-1] > e; nom = p[3:-3]
    old = st["paires"].get(p)
    st["paires"][p] = {"t": t, "close": c[-1], "ema200_4h": round(e, 6), "dessus": dessus, "ecart_pct": round(100 * (c[-1] / e - 1), 2)}
    if old is not None and old["dessus"] != dessus and old["t"] != t:
        nouveaux.append(f"{nom} repasse {'AU-DESSUS' if dessus else 'SOUS'} sa moyenne 4 h (EMA200) : {c[-1]:g} contre {e:.6g}"
                        + (" -> AUTO : short fermé, la martingale passe long" if dessus else " -> AUTO : prochaines entrées en short"))
st["attente"] += nouveaux
h = time.localtime().tm_hour
if st["attente"] and 7 <= h < 22:
    etat = " | ".join(f"{p[3:-3]} {'↑' if v['dessus'] else '↓'} {v['ecart_pct']:+.1f} %" for p, v in st["paires"].items())
    try:
        envoie("🔄 Retournement (EMA200 4 h, repère non prouvé)\n" + "\n".join(st["attente"]) + "\nÉtat : " + etat)
        st["attente"] = []
    except Exception as e:
        print("telegram", e)
json.dump(st, open(F, "w"), indent=1)
print(time.strftime("%F %T"), " ".join(f"{p[3:-3]}:{'dessus' if v['dessus'] else 'dessous'}({v['ecart_pct']:+.1f}%)" for p, v in st["paires"].items()), "alertes:", len(nouveaux))
