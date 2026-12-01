# PREREG-80 — Résultat : martingale v2, six réglages contre l'actuelle et contre le hasard

Calculé le 01/12/2026 après le commit du pré-enregistrement (`b8de0020`). Analyse hors ligne : aucun ordre, rien changé sur la VM.
Fichiers : `PREREG-80.md`, `reel.md` (les deux semaines réelles, trade par trade), `donnees80.py` (+ `donnees80.log`),
`sim80.py`, `fidelite80.py` (+ `fidelite80.log`), `t80.py` (+ `t80.json`, `t80.log`).

## En une phrase
**Aucun réglage n'est démontré gagnant.** Cinq variantes sur six perdent dans les deux périodes, la sixième (stop large) n'est
pas distinguable du hasard et perd lourdement sur la période ancienne. La seule chose que le calcul sait faire, c'est
**réduire ce que la martingale coûte** : arrêter (0), ou mise fixe (≈ 3 fois moins de perte attendue et de risque).

## 0. Données et fidélité
Bougies 1 h Kraken Futures, 6 paires, 01/01/2024 → 30/11/2026 23:00 UTC, 25 560 bougies par paire, aucun trou ; financement
horaire disponible depuis le 26/11/2025 seulement (appliqué sur le hors-échantillon, 0 avant). Frais 0,05 % par côté,
glissement 0,10 % sur chaque stop (mesuré sur 21 stops réels, voir `reel.md`).
Fidélité du bras A contre le réel 17/11 → 30/11 : SOL 4 sorties −1,55 $ simulé / −1,57 $ réel ; ADA 5 / −1,66 $ / −1,65 $ ; XBT
3 / −2,20 $ / −2,24 $ (mêmes séquences) ; LINK (+0,11 $ contre −0,20 $) et DOT (−1,36 $ contre −0,14 $) divergent après 3 trades,
comme dans PREREG-79 (bougies 1 h contre minute réelle).

## 1. Résultats (5 paires XBT/SOL/LINK/ADA/DOT ; hasard apparié = même mécanique, sens à pile ou face, 2 000 tirages)

### Hors échantillon — jugement (01/12/2025 → 30/11/2026, 12 mois)
| Bras | PnL net | Pire creux | Trades | Gains | Frais + glissement | Paires > 0 | Centile du hasard | Seuil 99,17e | Moyenne du hasard |
|---|---|---|---|---|---|---|---|---|---|
| A — actuelle | −5,41 $ | 23,98 $ | 474 | 34 % | 5,88 $ | 2/5 | 52 | +25,91 $ | −5,88 $ |
| V1 — stop 2 × ATR | +2,53 $ | 11,44 $ | 81 | 47 % | 0,64 $ | 3/5 | 62 | +15,07 $ | −0,27 $ |
| V2 — stop 0,5 × ATR | −87,28 $ | 93,56 $ | 1 523 | 34 % | 56,69 $ | 1/5 | 29 | +6,84 $ | −69,43 $ |
| V3 — suiveur dès l'entrée | −13,91 $ | 27,72 $ | 903 | 35 % | 11,54 $ | 1/5 | 47 | +17,75 $ | −12,68 $ |
| V4 — sens non inversé | −1,60 $ | 21,05 $ | 465 | 36 % | 5,97 $ | 3/5 | 62 | +25,91 $ | −5,88 $ |
| V5 — mise fixe | −3,82 $ | 8,83 $ | 474 | 34 % | 2,27 $ | 0/5 | 36 | +7,61 $ | −2,42 $ |
| V6 — KMAX 2 | −5,12 $ | 11,89 $ | 474 | 34 % | 3,10 $ | 1/5 | 39 | +10,12 $ | −3,43 $ |

### Échantillon ancien (01/02/2024 → 30/11/2025, 22 mois)
| Bras | PnL net | Pire creux | Trades | Frais + glissement | Paires > 0 | Centile du hasard |
|---|---|---|---|---|---|---|
| A — actuelle | −5,27 $ | 31,98 $ | 1 389 | 16,79 $ | 3/5 | 67 |
| V1 — stop 2 × ATR | −25,34 $ | 38,93 $ | 217 | 2,12 $ | 2/5 | 2 |
| V2 — stop 0,5 × ATR | −30,61 $ | 46,29 $ | 2 893 | 87,77 $ | 2/5 | 91 |
| V3 — suiveur dès l'entrée | −26,30 $ | 39,23 $ | 2 542 | 30,51 $ | 1/5 | 58 |
| V4 — sens non inversé | −10,77 $ | 53,63 $ | 1 356 | 17,53 $ | 3/5 | 59 |
| V5 — mise fixe | −7,21 $ | 13,21 $ | 1 389 | 6,55 $ | 0/5 | 46 |
| V6 — KMAX 2 | −7,50 $ | 16,03 $ | 1 389 | 8,99 $ | 1/5 | 58 |

Détail par paire dans `t80.log`. DOGE (information) : A +2,85 $ puis −4,73 $ ; V5 +2,28 $ puis −1,66 $.

## 2. Verdicts (critère pré-enregistré : hors échantillon > 0, ≥ 3 paires sur 5 > 0, au-dessus du 99,17e centile du hasard, et > 0 sur l'ancien)
- V1 (stop large 2 × ATR) = NON DÉMONTRÉ : +2,53 $ et 3 paires sur 5 hors échantillon, mais 62e centile du hasard (seuil
  +15,07 $) et −25,34 $ sur l'échantillon ancien (2e centile du hasard, creux 38,93 $, XBT −23,05 $). Signe instable.
- V2 (stop serré 0,5 × ATR) = PERD : −87,28 $ et −30,61 $ ; 3 à 5 fois plus de trades, les frais et le glissement (56,69 $ et
  87,77 $) mangent tout, et le lot minimum du XBT force de grosses mises (XBT −70,41 $ hors échantillon).
- V3 (suiveur à 5 % dès l'entrée) = PERD : −13,91 $ et −26,30 $ ; deux fois plus de trades que A, donc deux fois plus de frais.
- V4 (sens non inversé après une perte) = PERD : −1,60 $ et −10,77 $ ; 62e et 59e centile du hasard, creux 53,63 $ sur
  l'ancien. Jouer « la bande » ne bat pas le hasard non plus.
- V5 (mise fixe) = PERD : −3,82 $ et −7,21 $, 0 paire positive sur 5 dans les deux périodes ; 36e et 46e centile du hasard.
  Elle perd **moins en risque** (creux 8,83 $ et 13,21 $ contre 23,98 $ et 31,98 $) parce qu'elle engage 2,6 fois moins.
- V6 (KMAX 2) = PERD : −5,12 $ et −7,50 $ ; entre A et V5 pour le risque.
- Témoin : l'actuelle (A) perd −5,41 $ et −5,27 $, au 52e et 67e centile de son hasard : **le sens choisi par l'inversion ne se
  distingue pas d'une pièce de monnaie**, comme dans PREREG-79. La moyenne du hasard est égale, à quelques centimes près, aux
  frais + glissement payés : sans avantage sur le sens, la martingale perd ses coûts d'exécution, et le doublement ne fait
  qu'augmenter le volume (donc les coûts) et la dispersion.

## 3. Rien ne passe : ce que coûte de continuer (34 mois réunis, 02/2024 → 11/2026)
« Perte attendue » = moyenne du témoin hasard (meilleure estimation, puisque le sens ne bat pas le hasard). Risque = courbe de
la règle elle-même. 5 paires ; DOGE ajouté dans la colonne « avec DOGE ».

| Option | Perte attendue / 30 j (5 paires) | avec DOGE | PnL de la règle / 30 j | 5e centile sur 30 j | Pire 30 j | Pire creux | Temps avec creux ≥ 20 $ |
|---|---|---|---|---|---|---|---|
| **Arrêt** | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| A — actuelle (KMAX 4) | −0,68 $ | −0,91 $ | −0,18 $ | −10,23 $ | −20,33 $ | 31,98 $ | 11 % |
| V6 — KMAX 2 | −0,38 $ | −0,50 $ | −0,23 $ | −4,44 $ | −8,57 $ | 16,68 $ | 0 % |
| V5 — mise fixe (KMAX 1) | −0,27 $ | −0,35 $ | −0,21 $ | −3,68 $ | −5,46 $ | 14,37 $ | 0 % |

- Décomposition : la perte attendue du hasard (A : −23,47 $ sur 34 mois) ≈ frais + glissement payés (22,23 $) ; même chose
  pour V5 (−9,26 $ contre 8,64 $) et V6 (−12,99 $ contre 11,79 $).
- Par paire (hasard, A, 34 mois) : XBT −5,43 $, LINK −5,39 $, SOL −4,96 $, ADA −4,33 $, DOT −3,36 $, DOGE −7,82 $ : aucune paire
  n'est « la mauvaise » ; retirer une paire retire sa part de coût (≈ 1/6), pas plus. Pire creux par paire de la règle A : XBT
  22,63 $, DOGE 14,92 $, SOL 12,48 $ ; en mise fixe : XBT 6,28 $, DOGE 4,77 $, SOL 4,07 $.
- Demi-base (1 $ sur les 4 altcoins, 1,5 $ sur DOGE) : coûts et risque ÷ 2 sur ces paires ; impossible sur XBT (le lot minimum
  0,0001 BTC vaut ≈ 6 $).
- Les deux semaines réelles (−7,1 $ en 14 jours) sont compatibles avec la queue simulée de A (5e centile sur 30 jours : −10,23 $,
  pire −20,33 $) : un mauvais passage de cette taille fait partie de ce que la règle produit, ce n'est pas une panne.
- Sur un compte de 51 $, le pire creux simulé de A (31,98 $) représente 63 % du compte ; celui de la mise fixe (14,37 $) 28 %.

## 4. Recommandation
Aucune variante ne passe le critère : **pas de réglage « gagnant » à appliquer.** Option (b), par ordre de préférence :
1. **Arrêter les nouvelles entrées** (perte attendue 0). Les 6 positions ouvertes gardent leur stop Kraken. Moyen : mettre
   `"arret": "décision du 01/12"` dans `~/martin/garde/martingale4-{SOL,LINK,ADA,DOT,XBT}.json` et `martingale.json` (le script ne
   rouvre rien si `arret` est rempli mais continue de gérer stop et suiveur de la position ouverte) ; écrire entre deux passages
   du cron (vers la seconde 30). Positions ouvertes au 01/12 02:15 : latent −0,56 $ ; si les 6 stops sautent : ≈ −5,3 $ depuis
   leurs entrées (XBT short 46 $ : −2,4 $ ; DOGE long 24 $ : −1,3 $ ; LINK short 16 $ : −0,85 $ ; DOT 8 $ : −0,42 $ ; ADA −0,2 $ ;
   SOL −0,1 $). Les fermer tout de suite coûte le latent + ≈ 0,05 $ de frais ; ni garder ni fermer n'a d'avantage démontré.
2. **Si Tony veut continuer à jouer : mise fixe.** `KMAX` 4 → **1** dans la ligne de constantes de `martingale4.py` (l. 21),
   `martingale_btc.py` (l. 20) et `martingale.py` (l. 14). Effet immédiat : après la sortie des positions actuelles, toutes les
   mises reviennent à la base (2 $, 6 $ XBT, 3 $ DOGE). Coût attendu ≈ −0,35 $ par mois (6 paires) au lieu de ≈ −0,91 $, pire mois
   simulé −5,5 $ au lieu de −20,3 $, pire creux 14 $ au lieu de 32 $. **Ce n'est pas gagner : c'est perdre environ 3 fois moins.**
3. À ne pas faire : resserrer le stop ou le suiveur (V2, V3 : plus de trades = plus de frais), ni garder le sens après une
   perte (V4), ni élargir le stop en espérant gagner (V1 : signe instable, −25 $ sur 2024-2025).

## 5. Limites
- Bougies 1 h (le bot regarde chaque minute) ; l'ordre stop/plus haut dans l'heure est inconnu, ce qui pèse surtout sur V2 et V3.
- Prix de trade et non le mark ; marge, liquidation et arrêts « enveloppe » (−20 $ / −5 $ / −4 $) non simulés : en réel
  l'enveloppe aurait arrêté A avant ses pires creux.
- Financement absent avant le 26/11/2025 (0 pour tous les bras sur l'échantillon ancien).
- Le hors-échantillon de A et de V5 avait déjà été vu dans PREREG-79 (sans glissement). 5 paires corrélées.
- V1/V2 : le lot minimum (surtout XBT) empêche de garder exactement le même risque en dollars par stop.
- « Perte attendue » est une moyenne de simulations passées : le mois prochain peut être bien meilleur ou bien pire (5e-95e
  centile de A sur 30 jours : −10,2 $ à +8,2 $).
