# PREREG-83 — Les indicateurs peuvent-ils donner le sens à la martingale ?

Écrit le 01/12/2026 vers 19:05 CET, AVANT tout calcul. Demande de Tony : « et avec mes indicateurs on ne peut pas deviner le
sens ? » puis « regarde les différents indicateurs ». Lecture seule, rien changé sur la VM.

## Ce qui est testé
Mécanique actuelle (V5 de PREREG-80 : mise fixe, stop 5 %, suiveur à +10 % / 1 %, frais 0,05 %, glissement 0,10 % par stop,
bougies 1 h, 5 paires XBT/SOL/LINK/ADA/DOT, DOGE en information). Seule change la façon de choisir le sens à chaque entrée :
au lieu de « inverser après une perte », le sens est donné par l'indicateur lu sur la DERNIÈRE bougie fermée avant l'entrée.
11 indicateurs (+1 = long, −1 = short) :
1. EMA9 > EMA21 (1 h)            2. clôture > EMA50 (1 h)          3. clôture > EMA200 (1 h)
4. clôture > EMA200 en 4 h        5. MACD(12,26,9) > signal         6. RSI14 > 50 (élan)
7. RSI14 < 50 → long (retour)     8. Supertrend(10,3)               9. clôture < SMA20 → long (retour, milieu de Bollinger)
10. rendement 24 h > 0 (élan)     11. Donchian 20 : dernier franchissement (haut → long, bas → short)
VWAP non testable ici (pas de volume dans ces données ; déjà testé : PERD, voir vwap-ema9).

## Critère (11 indicateurs → seuil corrigé 100 − 5/11 ≈ 99,55e centile du hasard apparié, 2 000 tirages)
Démontré seulement si : hors échantillon (01/12/2025 → 30/11/2026) PnL > 0, ≥ 3 paires sur 5 > 0, au-dessus du seuil ; ET
PnL > 0 sur l'ancien (01/02/2024 → 30/11/2025). Témoin : la règle actuelle (inversion), −7,21 $ et −3,82 $.
Attendu a priori : PERD ou NON DÉMONTRÉ (PREREG-02, 03, 06, 09, 30, 79 : aucun indicateur n'a battu le hasard).
