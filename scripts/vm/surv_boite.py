#!/usr/bin/env python3
# Contrôle martingale SANS IA (19/11) : lance surv.py ; si PROBLEME, l'écrit dans la boîte de NB (une fois par heure par problème).
# 01/12 (accord Tony) : une ligne « SANS STOP » n'est signalée que si la même paire était déjà sans stop au passage précédent
# (2 passages consécutifs, ~5 min). Fausse alerte du 30/11 19:20:04Z : vue une seconde avant la pose du stop BTC.
# Essai à blanc : SURV_ESSAI=1 SURV_SORTIE=<fichier contenant une sortie de surv.py> SURV_ETAT=<fichier d'état> ; affiche, n'écrit
# pas dans la boîte (l'état d'essai est écrit dans SURV_ETAT pour enchaîner deux passages).
import json, os, subprocess, time

ESSAI = os.getenv("SURV_ESSAI") == "1"
B = os.path.expanduser("~/nb/controle-boite.jsonl")
E = os.getenv("SURV_ETAT") if ESSAI else os.path.expanduser("~/martin/garde/surv_boite.json")
CLE_SS = "_sans_stop"            # paires vues sans stop au passage précédent


def traiter(out, st, t):
    """-> (texte du problème à écrire ou None, nouvel état). Fonction pure, testable."""
    st = dict(st)
    prec = set(st.get(CLE_SS, []))
    if not out.startswith("PROBLEME"):
        st[CLE_SS] = []
        return None, st
    lignes = [l.strip(" -") for l in out.splitlines()[1:]]
    if "ne répond pas" in out.splitlines()[0]:
        sans = prec                     # surv.py n'a pas pu voir les positions : on garde la mémoire telle quelle
    else:
        sans = {l.split()[0] for l in lignes if "SANS STOP" in l}
    st[CLE_SS] = sorted(sans)
    garder = [l for l in lignes if "SANS STOP" not in l or l.split()[0] in prec]
    if lignes and not garder:
        return None, st                 # uniquement des « SANS STOP » vus pour la première fois : on attend le passage suivant
    pb = " ; ".join(garder)[:400] or out[:400]
    cle = pb[:60]
    if t - st.get(cle, 0) < 3600:
        return None, st
    st = {k: v for k, v in st.items() if k == CLE_SS or t - v < 86400}
    st[cle] = t
    return pb, st


if __name__ == "__main__":
    if ESSAI:
        out = open(os.environ["SURV_SORTIE"]).read().strip()
    else:
        out = subprocess.run(["python3", os.path.expanduser("~/martin/scripts/surv.py")], capture_output=True, text=True, timeout=120).stdout.strip()
    try:
        st = json.load(open(E))
    except Exception:
        st = {}
    pb, st2 = traiter(out, st, time.time())
    if st2 != st:
        json.dump(st2, open(E, "w"))
    if pb:
        if ESSAI:
            print("ALERTE :", pb)
        else:
            with open(B, "a") as f:
                f.write(json.dumps({"from": "surv", "utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "text": "⚠️ martingale : " + pb, "status": "pending"}, ensure_ascii=False) + "\n")
    elif ESSAI:
        print("pas d'alerte ; état :", st2.get(CLE_SS))
