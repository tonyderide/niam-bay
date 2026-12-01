# PREREG-82 — Quel pourcentage de stop pour la martingale en mise fixe ?

Écrit le 01/12/2026 vers 12:16 CET, AVANT tout calcul. Demande de Tony : « regarde comment on pourrait optimiser avec les % de SL ».
Lecture seule, rien changé sur la VM.

## Ce qui est testé
Réglage actuel = V5 de PREREG-80 (mise fixe, KMAX 1, inversion du sens après une perte), stop à 5 %, suiveur activé à
+2 × stop (10 %) et placé à stop / 5 (1 %) du meilleur prix. Seul le % de stop varie ; activation et suiveur gardent les mêmes
proportions ; mise (notionnel) inchangée.
Valeurs : 1, 2, 3, 4, 5 (témoin), 7, 10, 15, 20 %. Simulateur sim80.py (bougies 1 h, frais 0,05 %, glissement 0,10 % par stop),
5 paires XBT/SOL/LINK/ADA/DOT, DOGE en information. Hasard apparié : même mécanique, sens à pile ou face, 2 000 tirages.

## Critère (8 valeurs testées contre le témoin → seuil corrigé 100 − 5/9 ≈ 99,44e centile)
Une valeur n'est « démontrée » que si, hors échantillon (01/12/2025 → 30/11/2026) : PnL > 0, ≥ 3 paires sur 5 > 0, au-dessus du
99,44e centile de son hasard ; ET PnL > 0 sur l'ancien (01/02/2024 → 30/11/2025).
Sinon on regarde seulement le coût et le risque (perte attendue = moyenne du hasard, pire creux), comme PREREG-80.
Attendu a priori : le sens ne bat pas le hasard (PREREG-80, 81) ; un stop plus large réduit le nombre de trades donc les frais,
mais augmente la perte par trade et le risque de liquidation (levier).
