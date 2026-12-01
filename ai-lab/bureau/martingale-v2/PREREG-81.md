# PREREG-81 — Et si on avait fait l'inverse ? (miroir de la martingale)

Écrit le 01/12/2026 vers 08:57 CET, AVANT tout calcul. Demande de Tony : « regarde kraken et regarde si on avait fait l'inverse de ce
qu'on fait actuellement on aurait gagné combien ? ». Lecture seule, aucun ordre.

## Définition du miroir
Mêmes instants, mêmes tailles, mêmes prix d'exécution, **sens opposé** à chaque exécution.
- PnL miroir = −(PnL de prix réalisé + latent) − frais (payés pareil, même volume) + financement de signe opposé.
- Pas de frais de liquidation pour le miroir (sa position était gagnante), fermée au même prix.
- Le change EUR/USD du collatéral ne dépend pas du sens : identique dans les deux cas, montré à part.
Limite connue : un vrai robot « inverse » ne ferait pas exactement les mêmes exécutions (ses stops deviennent des prises de
bénéfice, le doublement suivrait ses gains, pas ses pertes). Le miroir mesure seulement « le sens opposé, à mise égale ».

## Deux calculs
1. **Réel, Kraken** : fills depuis le départ de la garde (17/11/2026 02:03 UTC) + positions ouvertes au prix actuel, par
   enveloppe (4 paires, BTC, DOGE).
2. **Long terme, simulé** (sim80.py, bras A et V5, mêmes périodes que PREREG-80) : miroir = −(net + frais) − frais, frais = vol × 0,05 %.

## Critère (identique à PREREG-80)
Le miroir ne serait « démontré » que s'il est > 0 hors échantillon (12 mois), > 0 sur 3 paires sur 5, > 0 sur l'ancien (22 mois).
Les deux semaines réelles seules ne prouvent rien (25 trades).
Attendu a priori : PREREG-80 a montré que le sens de la règle ne bat pas une pièce ; le miroir devrait donc perdre lui aussi
ses coûts sur la durée, et un gain sur deux semaines serait de la chance.
