#!/usr/bin/env python3
"""Rapprochement quotidien Kraken <-> martingales (01/12/2026, accord Tony). LECTURE SEULE : aucun ordre, aucune écriture chez Kraken.

Compare, depuis le « départ » de la garde (snapshot.json / etat.json « depart »), la vérité Kraken (journal de compte
/api/history/v3/account-log, comptes, positions, fills) aux cumuls que tiennent les scripts (martingale4-*.json, martingale.json),
par enveloppe séparée : 4 paires (ADA, DOT, LINK, SOL ; limite -20 $), BTC (limite -5 $), DOGE (limite -4 $).
Explique la variation du portefeuille : PnL réalisé, frais, frais de liquidation, financement, latent, conversion EUR->USD,
change EUR/USD (le collatéral est en EUR), autres (résidu).
Écrit ~/martin/garde/rapprochements/AAAA-MM-JJ.json ; message dans ~/nb/controle-boite.jsonl seulement si l'écart Kraken - script
d'une enveloppe se creuse de plus de 0,25 $ depuis le rapport précédent (ou dépasse 0,25 $ au premier rapport).
Cron : 25 0 * * * (après bilan.py). Options : RAPPRO_DEPUIS=AAAA-MM-JJTHH:MM:SSZ (forcer le départ), RAPPRO_ESSAI=1 (n'écrit rien)."""
import base64, calendar, glob, hashlib, hmac, json, os, subprocess, sys, time, urllib.error, urllib.request
from collections import defaultdict

G = os.path.expanduser("~/martin/garde")
BOITE = os.path.expanduser("~/nb/controle-boite.jsonl")
ESSAI = os.getenv("RAPPRO_ESSAI") == "1"
URL = "https://futures.kraken.com"
ENV = {"pf_adausd": "4 paires", "pf_dotusd": "4 paires", "pf_linkusd": "4 paires", "pf_solusd": "4 paires",
       "pf_xbtusd": "BTC", "pf_dogeusd": "DOGE"}
LIMITE = {"4 paires": -20.0, "BTC": -5.0, "DOGE": -4.0}
FICHIERS = {"4 paires": [f"{G}/martingale4-{n}.json" for n in ("ADA", "DOT", "LINK", "SOL")],
            "BTC": [f"{G}/martingale4-XBT.json"], "DOGE": [f"{G}/martingale.json"]}
SEUIL = 0.25


def iso(t):
    return time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime(t))


def ts(s):
    return calendar.timegm(time.strptime(s[:19], "%Y-%m-%dT%H:%M:%S"))


def cles():
    # même helper que martingale4.py / bilan_debut.py : le vrai processus java d'abord, sinon ~/martin/.env
    for pid in subprocess.run(["pgrep", "-f", "java .*backend.jar"], capture_output=True, text=True).stdout.split():
        try:
            env = dict(l.split("=", 1) for l in open(f"/proc/{pid}/environ").read().split("\0") if "=" in l)
            if "KRAKEN_API_KEY" in env:
                return env["KRAKEN_API_KEY"], env["KRAKEN_API_SECRET"]
        except OSError:
            continue
    env = dict(l.strip().split("=", 1) for l in open(os.path.expanduser("~/martin/.env")) if l.startswith("KRAKEN_API_"))
    return env["KRAKEN_API_KEY"], env["KRAKEN_API_SECRET"]


K, SEC = cles()


def get(path, qs=""):
    """GET signé (lecture seule). Signature : sha256(qs + chemin sans /derivatives)."""
    h = hashlib.sha256((qs + path.replace("/derivatives", "")).encode()).digest()
    sig = base64.b64encode(hmac.new(base64.b64decode(SEC), h, hashlib.sha512).digest()).decode()
    req = urllib.request.Request(URL + path + ("?" + qs if qs else ""), headers={"APIKey": K, "Authent": sig})
    return json.load(urllib.request.urlopen(req, timeout=60))


def journal_compte(depuis):
    logs, to = [], None
    for _ in range(50):
        page = get("/api/history/v3/account-log", "count=1000" + (f"&to={to}" if to is not None else "")).get("logs", [])
        logs += page
        if not page or min(ts(e["date"]) for e in page) < depuis:
            break
        to = min(e["id"] for e in page) - 1
    return sorted((e for e in logs if ts(e["date"]) >= depuis), key=lambda e: e["id"])


def public(u):
    return json.load(urllib.request.urlopen(u, timeout=30))


def mark_a(sym, t):
    c = public(f"{URL}/api/charts/v1/mark/{sym.upper()}/1m?from={t - 300}&to={t + 60}").get("candles", [])
    c = [x for x in c if int(x["time"]) // 1000 <= t] or c
    return float(c[-1]["close"]) if c else None


def eurusd_a(t):
    r = public(f"https://api.kraken.com/0/public/OHLC?pair=EURUSD&interval=60&since={t - 7200}")["result"]
    rows = [x for k, v in r.items() if k != "last" for x in v if int(x[0]) <= t]
    return float(rows[-1][4]) if rows else None


# ---------- 1. départ ----------
snap = json.load(open(f"{G}/snapshot.json"))
pv0 = float(snap["depart"])
if os.getenv("RAPPRO_DEPUIS"):
    t0 = ts(os.environ["RAPPRO_DEPUIS"])
else:   # garde.py ne date pas son départ : premier point d'équité égal (à 0,5 c près) à la valeur « depart »
    t0 = None
    for l in open(f"{G}/equity.jsonl"):
        e = json.loads(l)
        if abs(e["pv"] - pv0) < 0.005:
            t0 = int(e["t"])
            break
    if t0 is None:
        sys.exit("départ introuvable dans equity.jsonl : utiliser RAPPRO_DEPUIS")

# ---------- 2. Kraken ----------
L = journal_compte(t0)
flex = get("/derivatives/api/v3/accounts")["accounts"]["flex"]
pos = get("/derivatives/api/v3/openpositions")["openPositions"]
fills = [f for f in get("/derivatives/api/v3/fills").get("fills", []) if ts(f["fillTime"]) >= t0]
pv1, u1 = float(flex["portfolioValue"]), float(flex["totalUnrealized"])
cur = flex["currencies"]
r1 = cur["EUR"]["value"] / cur["EUR"]["quantity"] if cur.get("EUR", {}).get("quantity") else None

par = defaultdict(lambda: defaultdict(float))          # enveloppe -> composante -> $
conv_usd = conv_eur = 0.0
solde0, pos0 = {}, {}
n_trades = 0
for e in L:
    a, c, info = e["asset"], e.get("contract"), e["info"]
    d = (e.get("new_balance") or 0) - (e.get("old_balance") or 0)
    if a.startswith("pf_"):
        pos0.setdefault(a, (e.get("old_balance") or 0, e.get("old_average_entry_price")))
        n_trades += info in ("futures trade", "futures partial liquidation", "futures liquidation")
        continue
    solde0.setdefault(a, e.get("old_balance") or 0)
    if info == "conversion":
        if a == "usd":
            conv_usd += d
        elif a == "eur":
            conv_eur += d
        else:
            par["hors enveloppe"]["conversion " + a] += d
        continue
    env = ENV.get(c, "hors enveloppe")
    pnl, fee, liq = e.get("realized_pnl") or 0, -(e.get("fee") or 0), -(e.get("liquidation_fee") or 0)
    fund = e.get("realized_funding") or 0 if info == "funding rate change" else 0
    par[env]["realise"] += pnl
    par[env]["frais"] += fee
    par[env]["liquidation"] += liq
    par[env]["financement"] += fund
    par[env]["autres"] += d - pnl - fee - liq - fund

lat = defaultdict(float)
for p in pos:
    lat[ENV.get(p["symbol"].lower(), "hors enveloppe")] += float(p.get("unrealizedPnl") or 0) + float(p.get("unrealizedFunding") or 0)

# latent au départ : positions ouvertes à t0 (reconstituées depuis le journal) valorisées au mark de t0
u0, u0_det = 0.0, {}
for c, (q, px) in pos0.items():
    if q and px:
        m = mark_a(c, t0)
        if m:
            u0_det[c] = round(q * (m - px), 5)
            u0 += q * (m - px)
r0 = eurusd_a(t0)
eur0 = solde0.get("eur", cur.get("EUR", {}).get("quantity", 0) - conv_eur)
usd0 = solde0.get("usd", cur.get("USD", {}).get("quantity", 0))

# ---------- 3. scripts ----------
script = {}
for env, fs in FICHIERS.items():
    cum = 0.0
    for f in fs:
        if os.path.exists(f):
            cum += sum(t["res"] for t in json.load(open(f)).get("trades", []) if ts(t["t"]) >= t0)
    script[env] = cum

# ---------- 4. décomposition ----------
tot = defaultdict(float)
for env in par:
    for k, v in par[env].items():
        tot[k] += v
fx = eur0 * (r1 - r0) if (r0 and r1) else 0.0
conversion = conv_usd + conv_eur * r1 if r1 else conv_usd
dpv = pv1 - pv0
compo = {"realise": tot["realise"], "frais": tot["frais"], "liquidation": tot["liquidation"], "financement": tot["financement"],
         "latent (variation)": u1 - u0, "conversion EUR->USD": conversion, "change EUR/USD": fx}
compo["autres (résidu)"] = dpv - sum(compo.values())

out = {"t": iso(time.time()), "depart": {"t": iso(t0), "pv": round(pv0, 4), "eur": eur0, "usd": usd0, "eurusd": r0, "latent": round(u0, 5),
                                          "latent_detail": u0_det},
       "maintenant": {"pv": round(pv1, 4), "eur": cur.get("EUR", {}).get("quantity"), "eurusd": r1 and round(r1, 5), "latent": round(u1, 5)},
       "variation": round(dpv, 4), "decomposition": {k: round(v, 4) for k, v in compo.items()},
       "controle": {"lignes_journal": len(L), "executions_journal": n_trades, "fills_api_depuis_depart": len(fills),
                    "conversion_eur": round(conv_eur, 4), "conversion_usd": round(conv_usd, 4)},
       "enveloppes": {}}
lignes = [f"Rapprochement depuis {iso(t0)} : portefeuille {pv0:.2f} -> {pv1:.2f} $ ({dpv:+.2f} $)"]
lignes += [f"  {k:<22} {v:+8.3f} $" for k, v in compo.items()]
lignes.append("Par enveloppe (Kraken réalisé+frais+liq.+financement | script | écart | latent | réel+latent / limite) :")
alertes = []
prec = sorted(glob.glob(f"{G}/rapprochements/*.json"))
prec = json.load(open(prec[-1])) if prec else None
for env in ("4 paires", "BTC", "DOGE", "hors enveloppe"):
    p = par.get(env, {})
    reel = sum(p.values()) if p else 0.0
    if env == "hors enveloppe" and not p and not lat.get(env):
        continue
    ec = reel - script.get(env, 0.0)
    out["enveloppes"][env] = {**{k: round(v, 4) for k, v in p.items()}, "kraken": round(reel, 4), "script": round(script.get(env, 0.0), 4),
                              "ecart": round(ec, 4), "latent": round(lat.get(env, 0.0), 4), "reel_plus_latent": round(reel + lat.get(env, 0.0), 4),
                              "limite": LIMITE.get(env)}
    lim = f" / {LIMITE[env]:.0f}" if env in LIMITE else ""
    lignes.append(f"  {env:<14} {reel:+7.3f} | {script.get(env, 0.0):+7.3f} | {ec:+7.3f} | {lat.get(env, 0.0):+7.3f} | {reel + lat.get(env, 0.0):+7.3f}{lim}"
                  + (f"  (dont liquidation {p.get('liquidation', 0):+.3f})" if p.get("liquidation") else ""))
    avant = (prec or {}).get("enveloppes", {}).get(env, {}).get("ecart", 0.0)
    if env in LIMITE and ec - avant < -SEUIL:
        alertes.append(f"{env} : écart Kraken - script {ec:+.2f} $ (avant {avant:+.2f})" + (f", dont liquidation {p.get('liquidation', 0):+.2f} $" if p.get("liquidation") else "")
                       + f" ; réel+latent {reel + lat.get(env, 0.0):+.2f} $ pour une limite de {LIMITE[env]:.0f} $")
lignes.append(f"  contrôle : {len(L)} lignes de journal, {n_trades} exécutions, {len(fills)} fills (API limitée aux 100 derniers)")
print("\n".join(lignes))
if not ESSAI:
    os.makedirs(f"{G}/rapprochements", exist_ok=True)
    json.dump(out, open(f"{G}/rapprochements/{time.strftime('%Y-%m-%d', time.gmtime())}.json", "w"), ensure_ascii=False, indent=1)
    if alertes:
        with open(BOITE, "a") as f:
            f.write(json.dumps({"from": "rapprochement", "utc": iso(time.time()), "text": "🧮 rapprochement : " + " ; ".join(alertes),
                                "status": "pending"}, ensure_ascii=False) + "\n")
elif alertes:
    print("(essai) message boîte :", " ; ".join(alertes))
