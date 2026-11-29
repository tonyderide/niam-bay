# PREREG-79 — Résultat : la martingale réelle contre 4 variantes

Calculé le 29/11/2026 après le commit du pré-enregistrement (`afbd93dc`). Analyse hors ligne : aucun ordre, rien changé sur la VM.
Fichiers : `donnees.py`, `sim79.py`, `fidelite.py` (+ `fidelite.json`, `journal_reel.json`), `t79.py` (+ `t79.json`, `t79.log`),
`info_1728.py` (+ `info_1728.log`, ajouté après coup, information seulement).

## 1. Fidélité : la règle actuelle reproduite contre le journal réel (17/11 → 29/11)
Règle lue dans `martingale4.py` / `martingale_btc.py` (stop −5 %, suiveur 1 % dès +10 %, ×2 et sens inversé après perte, retour à la
base après un gain ou 4 pertes, frais taker 0,05 % par côté, bases 2 $ et 6 $ pour XBT).

| Paire | Sorties réelles | Simulées | Même séquence ? | Réalisé réel | Réalisé simulé |
|---|---|---|---|---|---|
| SOL | 4 | 4 | oui (mêmes sens, mêmes heures à ±2 h) | −1,568 $ | −1,522 $ |
| ADA | 5 | 5 | oui (sorties décalées de 0 à 7 h) | −1,652 $ | −1,623 $ |
| XBT | 2 | 2 | oui (mêmes heures) | −0,957 $ | −0,908 $ |
| LINK | 6 | 5 | 3 premières identiques, puis décalage | −0,205 $ | +0,136 $ |
| DOT | 3 | 5 | 3 premières identiques, puis 2 stops de plus en simulé | −0,138 $ | −1,333 $ |

Écart : 3 paires sur 5 suivent exactement la séquence réelle ; LINK et DOT divergent après 3 trades parce que le simulateur rentre au
prix du stop, alors que le vrai bot rentre au marché une minute plus tard et que ses stops (déclenchés sur le mark) glissent de
0,1 à 0,7 % : les prix d'entrée dérivent, un stop de 5 % tombe à une autre heure, et la suite change. Les pertes simulées sont un peu
plus petites que les réelles (glissement non simulé). Aucun paramètre n'a été changé après ce contrôle.

## 2. Résultats officiels (5 paires XBT/SOL/LINK/ADA/DOT, bougies 1 h Kraken, frais 0,05 %/côté + financement horaire)
Échantillon = 01/12/2025 → 31/08/2026 ; hors échantillon = 01/09/2026 → 29/11/2026 08:00 UTC. Hasard apparié = même mécanique,
sens tiré à pile ou face à chaque entrée, 4 000 tirages.

### Échantillon (9 mois)
| Bras | PnL net | Pire creux | Trades | Taux de gain | PnL / 100 $ échangés | Centile du hasard |
|---|---|---|---|---|---|---|
| A — actuelle | −5,28 $ | 22,77 $ | 327 | 35 % | −0,124 | 37 |
| V1 — EMA200 4 h | −7,22 $ | 21,93 $ | 330 | 34 % | −0,170 | 31 |
| V2 — pause après 2 stops | −5,79 $ | 19,21 $ | 252 | 34 % | −0,181 | 24 |
| V3 — objectif +2 % | −1,71 $ | 7,18 $ | 1 577 | 71 % | −0,015 | 80 |
| V4 — mise fixe | −2,15 $ | 8,00 $ | 327 | 35 % | −0,132 | 34 |

### Hors échantillon (3 mois, contient le 17-28/11)
| Bras | PnL net | Pire creux | Trades | Taux de gain | PnL / 100 $ échangés | Centile du hasard | 99,75e centile du hasard |
|---|---|---|---|---|---|---|---|
| A — actuelle | −0,01 $ | 5,94 $ | 133 | 37 % | −0,001 | 47 | +16,81 $ |
| V1 — EMA200 4 h | +5,14 $ | 11,63 $ | 137 | 40 % | +0,358 | 76 | +16,81 $ |
| V2 — pause après 2 stops | −0,89 $ | 8,71 $ | 101 | 28 % | −0,070 | 49 | +14,26 $ |
| V3 — objectif +2 % | −0,99 $ | 5,97 $ | 625 | 72 % | −0,022 | 83 | +4,43 $ |
| V4 — mise fixe | +1,48 $ | 2,60 $ | 133 | 37 % | +0,228 | 78 | +5,75 $ |

## 3. Verdicts (critère pré-enregistré, hors échantillon : battre A en PnL sans creux plus profond, ET dépasser le 99,75e centile du hasard)
- V1 (filtre de tendance EMA200 4 h) = NON DÉMONTRÉ : +5,14 $ contre −0,01 $ pour A, mais creux presque double (11,63 $ contre 5,94 $),
  76e centile du hasard ; et dans l'échantillon il fait pire que A (−7,22 $ contre −5,28 $).
- V2 (pause après 2 stops) = NON DÉMONTRÉ : pire que A dans les deux périodes (−0,89 $ hors échantillon), 49e centile du hasard.
- V3 (objectif +2 % pour stop −5 %) = NON DÉMONTRÉ : −0,99 $ contre −0,01 $, 83e centile du hasard ; perd moins que A sur 9 mois
  (−1,71 $ contre −5,28 $, creux 7 $ contre 23 $), mais reste négatif dans les deux périodes.
- V4 (mise fixe) = NON DÉMONTRÉ : seule variante qui bat A en PnL et en creux dans les deux périodes (+1,48 $ / creux 2,60 $), mais
  78e centile du hasard, loin du seuil (+5,75 $). Par dollar échangé elle vaut A dans l'échantillon (−0,132 contre −0,124) : elle perd
  moins parce qu'elle engage moins, pas parce qu'elle choisit mieux.
- Témoin : la martingale actuelle (A) est au 37e centile du hasard sur 9 mois et au 47e sur 3 mois : **son choix de sens (inverser
  après une perte) ne fait pas mieux qu'une pièce de monnaie**, et sur 12 mois elle perd (−5,29 $) avant même les arrêts réels.

## 4. Information seulement (pas un critère) : la fenêtre 17/11 → 29/11
Les 5 bras rejoués sur la seule fenêtre qui a motivé la question (état neuf, XBT démarré le 17 comme les autres) :
A −7,81 $ (creux 9,38) · V1 +5,10 $ (2,87) · V2 −3,17 $ (4,74) · V3 +2,07 $ (0,75) · V4 −2,16 $ (2,96).
C'est la période qu'on a choisie *parce qu'elle était mauvaise pour A* : qu'une variante y fasse mieux était attendu et ne prouve rien.
V1 et V3, qui y brillent, ne passent pas le hors-échantillon complet.

## 5. Limites
- 3 mois hors échantillon, 5 paires corrélées entre elles ; 101 à 625 trades : la dispersion du hasard (1er-99e centile ≈ ±15 $ pour
  A) est plus large que tous les écarts entre bras. Un succès aurait été un échantillon, pas une preuve ; l'échec non plus n'est pas
  une preuve que ces variantes ne valent rien — seulement qu'on ne voit rien qui les distingue du hasard.
- Bougies 1 h (le bot regarde chaque minute), prix de trade et non le mark, pas de glissement : le simulateur est un peu optimiste
  pour tous les bras (voir les pertes réelles un peu plus fortes au §1).
- Marge et liquidation non simulées ; arrêts « enveloppe » (−20 $ / −5 $) non appliqués.
- V3 paie 0,05 % sur son objectif (un ordre limite paierait 0,02 %) : avec 0,02 % sur les ~72 % de sorties à l'objectif, V3 récupérerait
  environ 0,03 % × 4 100 $ ≈ +1,2 $ sur l'échantillon et ≈ +0,5 $ hors échantillon (≈ −0,5 $), loin du seuil du hasard (+4,43 $).
- Le choix de l'EMA200 sur 4 h de la paire (écrit avant) n'est qu'un réglage parmi d'autres ; aucun autre n'a été essayé.
