#!/usr/bin/env python3
"""Martingale avec inversion sur une paire donnée en argument (SOL/LINK/ADA/DOT), copie de martingale.py (DOGE).
Décision du 17/11/2026 (Tony : 50 € ajoutés, « j'attends ta décision ») : base 2 $ par paire, arrêt définitif des 4 si leur
cumul atteint -20 $. Usage : martingale4.py PF_SOLUSD   (MG_ESSAI=1 : décide sans envoyer d'ordre).

Règles (celles de PREREG-67/68 C, à l'échelle de l'enveloppe) :
- position de base 3 $ ; après une perte : position x2 et sens inversé ; après un gain ou 4 pertes d'affilée : retour à 3 $
  (après un gain le sens est gardé) ;
- stop à -5 % du prix d'entrée, posé chez Kraken (reduce-only, déclenché sur le mark) ;
- à +10 % de gain : stop suiveur à 1 % du plus haut (plus bas pour un short), remonté chez Kraken ;
- arrêt définitif si le résultat cumulé atteint -4 $ ; aucune nouvelle position si la garde a tout coupé.
Kraken est piloté directement, signature sans nonce (n'interfère pas avec Martin). MG_ESSAI=1 : décide sans envoyer d'ordre.
"""
import base64, hashlib, hmac, json, os, subprocess, sys, time, urllib.parse, urllib.request

SPEC = {"PF_SOLUSD": (0.01, 2, 0.01, 2, 1), "PF_LINKUSD": (0.1, 1, 0.001, 3, -1),      # lot, décimales lot, tick, décimales tick, sens de départ
        "PF_ADAUSD": (1, 0, 0.00001, 5, 1), "PF_DOTUSD": (0.1, 1, 0.0001, 4, -1)}   # 2 longs + 2 shorts au départ : pas de pari de sens
SYM = sys.argv[1]
LOT, DLOT, TICK, DTICK, SENS0 = SPEC[SYM]
NOM = SYM[3:-3]
BASE, SL, ACT, TRAIL, KMAX, ENVELOPPE, FM, FT = 2.0, 0.05, 0.10, 0.01, 1, 20.0, 0.0002, 0.0005
G = os.path.expanduser("~/martin/garde")
F = f"{G}/martingale4-{NOM}.json"
ESSAI = os.getenv("MG_ESSAI") == "1"


def cumul_total(propre):
    """cumul réalisé des 4 paires (enveloppe commune)"""
    tot = propre
    for n in ("SOL", "LINK", "ADA", "DOT"):
        p = f"{G}/martingale4-{n}.json"
        if n != NOM and os.path.exists(p):
            tot += json.load(open(p)).get("cumul", 0.0)
    return tot
URL = "https://futures.kraken.com"


def now():
    return time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())


def journal(msg, **x):
    e = {"t": now(), "type": "martingale", "paire": SYM, "msg": msg, **x}
    if ESSAI:
        e["essai"] = True
    with open(f"{G}/journal.jsonl", "a") as f:
        f.write(json.dumps(e, ensure_ascii=False) + "\n")
    print(json.dumps(e, ensure_ascii=False))


def cles():
    # le vrai processus java d'abord ; pgrep -f attrape aussi des shells de passage qui disparaissent (plantage du 17/11)
    for pid in subprocess.run(["pgrep", "-f", "java .*backend.jar"], capture_output=True, text=True).stdout.split():
        try:
            env = dict(l.split("=", 1) for l in open(f"/proc/{pid}/environ").read().split("\0") if "=" in l)
            if "KRAKEN_API_KEY" in env:
                return env["KRAKEN_API_KEY"], env["KRAKEN_API_SECRET"]
        except OSError:
            continue
    env = dict(l.strip().split("=", 1) for l in open(os.path.expanduser("~/martin/.env")) if l.startswith("KRAKEN_API_"))
    return env["KRAKEN_API_KEY"], env["KRAKEN_API_SECRET"]


K, S = cles()


def priv(path, post=None):
    """Appel signé sans nonce. path commence par /derivatives/api/v3/..."""
    data = urllib.parse.urlencode(post) if post else ""
    h = hashlib.sha256((data + path.replace("/derivatives", "")).encode()).digest()
    sig = base64.b64encode(hmac.new(base64.b64decode(S), h, hashlib.sha512).digest()).decode()
    req = urllib.request.Request(URL + path, data=data.encode() if post else None, method="POST" if post else "GET",
                                 headers={"APIKey": K, "Authent": sig, "Content-Type": "application/x-www-form-urlencoded"})
    with urllib.request.urlopen(req, timeout=20) as r:
        return json.load(r)


def mark():
    t = json.load(urllib.request.urlopen(f"{URL}/derivatives/api/v3/tickers/{SYM}", timeout=15))["ticker"]
    return float(t["markPrice"])


def position():
    r = priv("/derivatives/api/v3/openpositions")
    if r.get("result") != "success" or "openPositions" not in r:      # réponse douteuse (panne Kraken) : ne jamais conclure « à plat »
        raise RuntimeError(f"openpositions illisible : {str(r)[:200]}")
    for p in r["openPositions"]:
        if p["symbol"] == SYM:
            return (1 if p["side"] == "long" else -1) * float(p["size"]), float(p["price"])
    return 0.0, 0.0


def ordre(**o):
    if ESSAI:
        journal(f"(essai) ordre {o}")
        return {"order_id": "essai", "status": "placed"}
    r = priv("/derivatives/api/v3/sendorder", o)
    st = r.get("sendStatus", {})
    if st.get("status") not in ("placed", "untouched"):
        journal(f"ordre refusé {o} : {st.get('status')} {r.get('error')}")
    return st


def annuler(oid):
    if oid and oid != "essai" and not ESSAI:
        try:
            priv("/derivatives/api/v3/cancelorder", {"order_id": oid})
        except Exception:
            pass


def tick(p):
    return round(round(p / TICK) * TICK, DTICK)


def poser_stop(st, prix):
    annuler(st.get("stop_id"))
    cote = "sell" if st["sens"] > 0 else "buy"
    r = ordre(orderType="stp", symbol=SYM, side=cote, size=st["taille"], stopPrice=tick(prix),
              reduceOnly="true", triggerSignal="mark")
    ok = r.get("status") in ("placed", "untouched")
    st["stop_id"], st["stop"] = (r.get("order_id") if ok else None), tick(prix)


def sens_ema():
    """Sens donné par l'EMA200 4 h de la paire (retournement.py ; Tony 03/12 « fait plutôt en auto si jamais tu vois que ça
    change », « long »). +1 au-dessus, -1 en dessous ; None si le fichier manque ou date de plus de 4 h 30 (on garde l'inversion)."""
    try:
        e = json.load(open(f"{G}/retournement.json"))["paires"][SYM]
        if time.time() - (e["t"] + 14400) < 4 * 3600 + 1800:
            return 1 if e["dessus"] else -1
    except Exception:
        pass
    return None


st = json.load(open(F)) if os.path.exists(F) else {"sens": SENS0, "niveau": 0, "pertes_suite": 0, "cumul": 0.0,
                                                    "en_position": False, "arret": None, "trades": []}
kill = (json.load(open(f"{G}/etat.json")).get("kill") if os.path.exists(f"{G}/etat.json") else None)
q, entree_k = position()
px = mark()
SENS_EMA = sens_ema()
# retournement à la hausse : la paire repasse au-dessus de son EMA200 4 h alors qu'on est short -> on sort tout de suite
# (ordre au marché reduce-only) ; la sortie est comptée juste en dessous, et la prochaine entrée se fait long.
if st["en_position"] and q != 0.0 and SENS_EMA is not None and SENS_EMA != st["sens"] and not ESSAI:
    # Tony 03/12 : « si jamais retournement tu passes tout en long, reste en short pour le moment » -> dans les deux sens
    annuler(st.get("stop_id"))
    r = ordre(orderType="mkt", symbol=SYM, side=("buy" if st["sens"] < 0 else "sell"), size=abs(q), reduceOnly="true")
    if r.get("status") in ("placed", "untouched"):
        journal(f"RETOURNEMENT : prix {'au-dessus' if SENS_EMA > 0 else 'en dessous'} de l'EMA200 4 h, "
                f"{'short' if st['sens'] < 0 else 'long'} fermé, la prochaine entrée sera {'long' if SENS_EMA > 0 else 'short'}")
        time.sleep(2)
        q, entree_k = position()
    else:
        st["stop_id"] = None   # le stop sera reposé plus bas
if st["en_position"]:
    if q == 0.0:
        # sortie (stop ou suiveur) : résultat calculé sur le prix de sortie réel (dernier fill) ou, à défaut, le stop
        sortie = st.get("stop") or px
        try:
            fills = [f for f in priv("/derivatives/api/v3/fills").get("fills", []) if f["symbol"].upper() == SYM]
            fills.sort(key=lambda f: f["fillTime"])
            if fills:
                sortie = float(fills[-1]["price"])
        except Exception:
            pass
        brut = st["sens"] * st["taille"] * (sortie - st["entree"])
        frais = st["taille"] * (st["entree"] * FT + sortie * FT)
        res = brut - frais
        st["cumul"] += res
        gagne = res > 0
        st["trades"].append({"t": now(), "sens": st["sens"], "taille": st["taille"], "entree": st["entree"], "sortie": sortie,
                             "res": round(res, 5), "niveau": st["niveau"]})
        st["trades"] = st["trades"][-200:]
        st["en_position"] = False
        st["stop_id"] = None
        if gagne:
            st["niveau"], st["pertes_suite"] = 0, 0
        else:
            st["pertes_suite"] += 1
            st["sens"] = -st["sens"]
            st["niveau"] = 0 if st["pertes_suite"] >= KMAX else st["niveau"] + 1
            if st["pertes_suite"] >= KMAX:
                st["pertes_suite"] = 0
        journal(f"{'GAIN' if gagne else 'PERTE'} {res:+.4f} $ (sortie {sortie}) ; cumul {st['cumul']:+.4f} $ ; "
                f"prochaine : {'long' if st['sens'] > 0 else 'short'} {BASE * 2 ** st['niveau']:.0f} $", res=round(res, 5), cumul=round(st["cumul"], 5))
        if cumul_total(st["cumul"]) <= -ENVELOPPE and not st["arret"]:
            st["arret"] = f"enveloppe commune de {ENVELOPPE} $ perdue ({cumul_total(st['cumul']):+.3f} $)"
            journal(f"ARRÊT DÉFINITIF : {st['arret']}")
    else:
        # suiveur : à +10 %, stop à 1 % du meilleur prix, ne fait que se resserrer
        gain = st["sens"] * (px / st["entree"] - 1)
        st["meilleur"] = max(st.get("meilleur", st["entree"]), px) if st["sens"] > 0 else min(st.get("meilleur", st["entree"]), px)
        if gain >= ACT:
            cible = st["meilleur"] * (1 - TRAIL) if st["sens"] > 0 else st["meilleur"] * (1 + TRAIL)
            if (st["sens"] > 0 and cible > st["stop"] * 1.0005) or (st["sens"] < 0 and cible < st["stop"] * 0.9995):
                poser_stop(st, cible)
                journal(f"suiveur : stop remonté à {st['stop']} (gain {gain:+.1%})")
        if not st.get("stop_id"):
            poser_stop(st, st["entree"] * (1 - SL) if st["sens"] > 0 else st["entree"] * (1 + SL))

elif not st["arret"] and not kill and q == 0.0 and cumul_total(st["cumul"]) > -ENVELOPPE:
    if SENS_EMA is not None:
        st["sens"] = SENS_EMA       # sens de l'EMA200 4 h (PREREG-83, meilleur des 11 indicateurs, non prouvé)
    notionnel = BASE * 2 ** st["niveau"]
    taille = round(max(LOT, round(notionnel / px / LOT) * LOT), DLOT)
    taille = int(taille) if DLOT == 0 else taille
    cote = "buy" if st["sens"] > 0 else "sell"
    r = ordre(orderType="mkt", symbol=SYM, side=cote, size=taille)
    if r.get("status") in ("placed", "untouched"):
        time.sleep(2)
        q2, e2 = position() if not ESSAI else (st["sens"] * taille, px)
        st.update(en_position=True, taille=taille, entree=e2 or px, meilleur=e2 or px, stop=None, stop_id=None, ouvert=now())
        poser_stop(st, st["entree"] * (1 - SL) if st["sens"] > 0 else st["entree"] * (1 + SL))
        journal(f"OUVERTURE {'long' if st['sens'] > 0 else 'short'} {taille} {NOM} ≈ {taille * px:.2f} $ à {st['entree']} "
                f"(niveau {st['niveau']}, stop {st['stop']})")
elif q != 0.0 and not st["en_position"]:
    journal(f"position {NOM} inattendue ({q}) : la martingale ne la touche pas")

st["maj"] = now()
st["prix"] = px
if not ESSAI:
    json.dump(st, open(F + ".tmp", "w"), ensure_ascii=False)
    os.replace(F + ".tmp", F)
