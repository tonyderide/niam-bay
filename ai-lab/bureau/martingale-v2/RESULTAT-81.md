# PREREG-81 — Résultat : le miroir (sens opposé, mêmes exécutions)

Calculé le 01/12/2026 vers 08:58 CET après le commit du pré-enregistrement (6a3b310d). Lecture seule.

## 1. Réel Kraken, 17/11 02:03 UTC → 01/12 ~08:05 UTC (68 fills, positions ouvertes au prix de marque)
| Enveloppe | PnL de prix (règle) | Frais | Liquidation | Règle | Miroir |
|---|---|---|---|---|---|
| 4 paires (ADA, SOL, DOT, LINK) | −4,20 $ | −0,11 $ | 0 | −4,30 $ | **+4,09 $** |
| BTC | −4,15 $ | −0,07 $ | −1,20 $ | −5,42 $ | **+4,09 $** |
| DOGE | +0,09 $ | −0,03 $ | 0 | +0,05 $ | −0,12 $ |
| **Total** | −8,26 $ | −0,21 $ | −1,20 $ | **≈ −9,7 $** | **≈ +8,1 $** |
Financement (−0,02 $) inversé pour le miroir ; change EUR/USD (−0,54 $) identique dans les deux cas, non compté.
DOGE : la position courte de 50 DOGE déjà ouverte au départ n'est pas valorisée (quelques centimes).
Écart règle / miroir sur deux semaines : ≈ 17,8 $.

## 2. Long terme (simulé, 5 paires, critère de PREREG-80)
| Bras | Période | Règle | Miroir | Paires miroir > 0 | Seuil hasard 99,17e |
|---|---|---|---|---|---|
| A (KMAX 4) | ancien 22 mois | −5,27 $ | −11,54 $ | 2/5 | +38,05 $ |
| A (KMAX 4) | hors échantillon 12 mois | −5,41 $ | −0,51 $ | 2/5 | +25,91 $ |
| V5 (mise fixe, réglage actuel) | ancien 22 mois | −7,21 $ | +0,64 $ | 2/5 | +11,77 $ |
| V5 (mise fixe, réglage actuel) | hors échantillon 12 mois | −3,82 $ | +1,54 $ | 4/5 | +7,61 $ |

## Verdict
- Miroir de A = PERD (−11,54 $ et −0,51 $).
- Miroir de V5 = NON DÉMONTRÉ : légèrement positif (+2,18 $ en 34 mois, ≈ +0,06 $ par mois) mais loin du seuil du hasard
  et 2 paires sur 5 seulement sur l'ancien.
- Les +8 $ des deux semaines sont de la chance de sens : sur 34 mois, faire l'inverse ne gagne pas plus qu'une pièce, comme
  la règle elle-même. Ce qui coûte, ce sont les frais et le glissement, payés dans les deux sens.
