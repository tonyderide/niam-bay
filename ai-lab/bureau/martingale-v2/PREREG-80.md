# PREREG-80 — Martingale v2 : six réglages mécaniques contre l'actuelle et contre le hasard

Écrit le 01/12/2026, **avant tout calcul de simulation et avant le téléchargement des bougies de ce test**. Demande de Tony
(01/12) : « vérifie la martingale, ce qu'on peut améliorer grâce au calcul et ce qui s'est passé ces deux semaines, fais les
ajustements nécessaires pour être gagnant ». Analyse hors ligne : aucun ordre, rien n'est modifié sur la VM (lecture seule).
Code prévu ici : `donnees80.py`, `sim80.py`, `t80.py` ; résultats : `RESULTAT.md`, `t80.json`, `t80.log`, `reel.md`.

## Ce qui a été regardé AVANT d'écrire (réel seulement, aucune simulation)
Les fichiers d'état et journaux de la VM (17/11 → 01/12 02:15 UTC), 6 martingales (SOL, LINK, ADA, DOT base 2 $ ; XBT base
6 $ depuis le 23/11 ; DOGE base 3 $) : 25 trades clos, 4 gains, 21 stops, réalisé −6,56 $ ; par niveau : niveau 0 −0,41 $
(11 trades), niveau 1 −1,37 $ (7), niveau 2 −3,11 $ (5), niveau 3 −1,67 $ (2). **Glissement mesuré sur les 21 stops réels :
moyenne 0,103 % du prix du stop, médiane 0,078 %, max 0,29 %** (0,15 $ en tout). Écart entre l'entrée suivante et la sortie
précédente : moyenne 0,00 % (25 cas). Ces deux chiffres fixent le coût d'exécution ci-dessous.

## Famille relue (registre) avant d'écrire
PREREG-24, 28, 29, 30, 31, 34, 67, 68, 76, 79. Aucune martingale n'y est démontrée. PREREG-79 (29/11, mêmes 5 paires, Kraken
1 h, 12/2025 → 11/2026) : la règle actuelle est au 37e/47e centile du hasard ; EMA200 4 h, pause après 2 stops, objectif +2 %,
mise fixe : NON DÉMONTRÉ. Le **sens par la tendance** a déjà été jugé trois fois (EMA50 1 h : PREREG-30, 31 ; EMA200 4 h :
PREREG-79 V1) sans battre le hasard : je ne le reteste pas une quatrième fois avec un autre réglage (ce serait de la fouille).
Nouveau ici : stop proportionnel à la volatilité (large et serré), suiveur dès l'entrée, sens **non** inversé après une perte,
KMAX plus bas, coût de glissement réel, historique plus long (2024-2025 jamais regardé sur Kraken pour cette famille).
Mise fixe est rejugée (déjà vue sur 12/2025-11/2026 dans PREREG-79, sans glissement) parce que c'est la candidate principale à
une réduction de perte ; je le signale : pour A et V5 la période de jugement n'est pas vierge.

## La règle actuelle (A), lue dans `martingale4.py`, `martingale_btc.py`, `martingale.py` (VM, 01/12)
Notionnel = base × 2^niveau, arrondi au lot (minimum 1 lot) ; stop −5 % de l'entrée ; à +10 % : suiveur à 1 % du meilleur prix ;
gain → niveau 0, sens gardé ; perte → sens inversé, niveau +1 ; à la 4e perte d'affilée (KMAX = 4) niveau 0. Frais taker
0,05 % par côté. Bases : SOL, LINK, ADA, DOT 2 $ ; XBT 6 $. Sens de départ : SOL +, LINK −, ADA +, DOT −, XBT +.

## Les six variantes (paramètres fixés ici ; aucun réglage ne sera cherché)
Chaque variante change **une** chose par rapport à A. ATR% = moyenne, sur les 14 derniers jours UTC entièrement terminés, de
(plus haut − plus bas du jour, élargi à la clôture de la veille) / clôture du jour, calculée sur les bougies 1 h de la paire.
- **V1 — stop large selon la volatilité** : distance du stop d = 2 × ATR% (bornée à [1 % ; 25 %]) fixée à l'entrée ; suiveur
  activé à 2d, à d/5 du meilleur prix (mêmes proportions qu'aujourd'hui : 10 % = 2 × 5 %, 1 % = 5 %/5) ; notionnel = base ×
  2^niveau × (5 % / d) pour que la perte en dollars à chaque stop reste celle d'aujourd'hui. *Raison mécanique* : un stop à 5 %
  vaut à peu près un jour de bruit sur un altcoin ; s'il saute « par bruit », l'éloigner du bruit doit aider.
- **V2 — stop serré selon la volatilité** : pareil avec d = 0,5 × ATR%. *Raison* : l'hypothèse inverse (couper vite, gagner gros
  relativement au risque) ; les deux sens sont testés pour ne pas choisir après coup.
- **V3 — suiveur dès l'entrée** : le stop suit le meilleur prix à 5 % dès l'ouverture (ne fait que se resserrer) ; plus de seuil
  +10 % ni de suiveur à 1 %. *Raison* : aujourd'hui un trade monté à +9 % peut finir à −5 % ; ici il finirait à ≈ +4 %.
- **V4 — sens NON inversé après une perte** : après un stop on rentre dans le **même** sens (mise doublée comme A) ; le sens
  n'est inversé qu'au retour au niveau 0 après KMAX pertes ; après un gain, sens gardé. *Raison* : si le marché oscille dans une
  bande de ±5 % (ce que les deux semaines suggèrent), inverser après chaque stop achète le haut et vend le bas.
- **V5 — mise fixe** : niveau toujours 0 (équivaut à KMAX = 1). *Raison* : 73 % de la perte réelle vient des niveaux 2 et 3.
- **V6 — KMAX = 2** : mises 1×, 2×, puis retour à la base. *Raison* : intermédiaire entre A et V5.
- **Référence « arrêt »** : 0 $ par définition (pas un test).
- **Témoin hasard, apparié à chaque bras** : exactement la mécanique du bras (stop, suiveur, mises, lots, frais, glissement),
  mais le sens de **chaque** nouvelle position est tiré à pile ou face ; 2 000 tirages par bras, par paire et par période
  (graine fixée). A et V4 partagent le même témoin.

## Données et périodes
- Bougies **1 h « trade » Kraken Futures** (API publique `api/charts/v1/trade/<paire>/1h`) : PF_XBTUSD, PF_SOLUSD, PF_LINKUSD,
  PF_ADAUSD, PF_DOTUSD, du 01/01/2024 au 30/11/2026 23:00 UTC. Janvier 2024 chauffe l'ATR. Si Kraken ne sert pas l'historique
  aussi loin pour une paire, l'échantillon ancien commence, pour toutes, 31 jours après la première bougie commune disponible
  (dit dans le résultat) ; la période de jugement ne bouge pas.
- Financement horaire Kraken (`historicalfundingrates`) appliqué là où il existe, 0 ailleurs (même traitement pour tous).
- **Échantillon ancien** : 01/02/2024 → 30/11/2025 (22 mois). **Hors échantillon (jugement)** : 01/12/2025 → 30/11/2026
  (12 mois). Aucun paramètre n'étant ajusté, l'ancien sert à vérifier que le résultat tient ailleurs.
- PF_DOGEUSD (base 3 $, lot 1, sens +) est simulé **pour information** (il tourne en réel) mais ne compte pas dans le critère.
- Chaque période part d'un état neuf ; position ouverte en fin de période fermée à la dernière clôture, frais compris.

## Coûts et conventions (identiques pour tous les bras et leurs témoins)
- Frais taker **0,05 %** à l'entrée et à la sortie.
- **Glissement : 0,10 % défavorable sur toute sortie par stop ou suiveur** (mesure réelle ci-dessus). Entrée au prix de sortie
  précédent, sans glissement (mesuré : 0,00 % en moyenne).
- Dans une bougie : stop testé sur le plus bas/haut ; exécuté au prix du stop, ou à l'ouverture si la bougie ouvre au-delà,
  moins le glissement. Meilleur prix et suiveur mis à jour en fin de bougie, actifs à la bougie suivante.
- Prix de trade (le vrai stop se déclenche sur le mark) ; marge, liquidation et arrêts « enveloppe » non simulés.

## Mesures
Par bras, période et paire : PnL net ($), nombre de trades, taux de gain, volume échangé, PnL par 100 $ échangés, pire creux de
la courbe combinée des 5 paires, centile du PnL (somme des 5 paires) dans le témoin apparié.

## Critère de succès (décidé ici)
Une variante est **DÉMONTRÉE** seulement si, sur le **hors-échantillon**, tout est vrai :
1. PnL net total > 0 après frais, glissement et financement ;
2. PnL net > 0 sur **au moins 3 des 5 paires** ;
3. PnL net total au-dessus du **99,17e centile** de son témoin hasard (95e centile corrigé de Bonferroni pour 6 variantes) ;
4. PnL net total > 0 aussi sur l'échantillon ancien (sinon : instable).
Si 1-3 passent sans correction (95e centile) mais pas tout : « piste, NON DÉMONTRÉ ». PnL net total < 0 dans les deux périodes :
**PERD**. Sinon : **NON DÉMONTRÉ**. Aucun réglage ne sera proposé à Tony comme « gagnant » s'il n'est pas DÉMONTRÉ.

## Si rien ne passe : chiffrer la réduction de perte (décidé ici aussi)
Recommandation par défaut : **l'arrêt** (perte attendue 0). À côté, coût de continuer pour A, V5, V6, sur les 34 mois réunis,
5 paires + DOGE à part : PnL moyen par 30 jours de la règle et de son témoin hasard (le hasard est la meilleure estimation de
la « perte attendue », puisque le sens actuel ne le bat pas), 5e centile des fenêtres de 30 jours glissantes (pas de 1 jour) de
la règle, pire creux, part du temps avec un creux ≥ 20 $ (l'enveloppe). Décomposition du coût attendu en frais + glissement
(volume × 0,05 % × 2 + stops × 0,10 %). Demi-base : coûts proportionnels (÷ 2) pour les 4 altcoins ; impossible pour XBT (le lot
minimum 0,0001 BTC vaut déjà ≈ 6 $). Ces chiffres décrivent un risque ; ils ne démontrent aucun avantage.

## Relecture d'équité (faite avant de calculer)
Mêmes paires, périodes, bougies, frais, glissement, convention intra-bougie et état de départ pour tous ; chaque bras est
comparé à un hasard de même mécanique, donc seul le choix du sens est jugé contre le hasard ; V1/V2 gardent le même risque en
dollars par stop que A (au lot près : le lot minimum peut forcer une mise plus grosse, surtout XBT et SOL — rapporté par le
volume) ; V5/V6 engagent moins que A : leur creux est mécaniquement plus faible, le PnL par 100 $ échangés est donné pour ne
pas confondre « moins exposé » et « meilleur ». V1 et V2 testent les deux sens d'une même idée : aucun n'est favorisé.

## Limites connues d'avance
Bougies 1 h (le bot regarde chaque minute) : l'ordre stop/plus haut dans l'heure est inconnu, ce qui pèse plus sur V2 (stop
serré) et V3 ; 5 paires corrélées ; le hors-échantillon de A et V5 a déjà été vu ; 12 mois = quelques centaines de trades, un
succès resterait un échantillon. Un historique simulé ne garantit jamais un résultat futur.
