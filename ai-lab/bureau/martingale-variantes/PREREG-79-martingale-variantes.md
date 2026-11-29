# PREREG-79 — La martingale réelle contre 4 variantes (tendance, pause, gain proche, mise fixe)

Écrit le 29/11/2026, **avant tout calcul de résultat et avant le téléchargement des bougies**. Test demandé et validé par
Tony. Analyse hors ligne : aucun ordre, aucun changement sur la VM (scripts, crons, config lus seulement).
Code prévu dans ce dossier : `donnees.py` (bougies + financement Kraken publics), `sim79.py` (simulateur), `fidelite.py`
(contrôle contre le journal réel), `t79.py` (lancement). Résultats prévus : `RESULTAT.md`, `t79.json`.

## Pourquoi
Portefeuille 60,06 $ le 17/11 → 53,73 $ le 28/11. Le marché fait des allers-retours d'environ 5 % et la martingale se fait
stopper des deux côtés (ADA : 5 pertes de suite, SOL : 4, LINK : 3 depuis le 17/11). Question : une des 4 retouches proposées
fait-elle mieux que la règle actuelle, **et** mieux que le hasard, sur des données qu'on n'a pas regardées pour la choisir ?

## Famille relue avant d'écrire (registre)
PREREG-24, 28, 29, 30, 31, 34, 67, 68, 76. À retenir : aucune martingale n'y est démontrée ; PREREG-76 (même règle, 1 min,
02/2024-09/2026) : +36 $ sur 32 mois mais −2,53 $ en 2026, 10 % des mélanges font autant, ruine 33 % à 90 j ; PREREG-30 et 31 :
le sens donné par une EMA n'a pas battu le hasard (EMA50 h) ; PREREG-31 : l'inversion battait le hasard en 2024-25, plus en 2026.
Nouveau ici : EMA200 sur 4 h, pause après 2 stops, gain fixe +2 %, mise fixe, sur Kraken (et non Binance), avec financement.

## La règle actuelle (lue dans `~/martin/scripts/martingale4.py` et `martingale_btc.py`, VM, 29/11)
- Paires et mises : SOL, LINK, ADA, DOT base 2 $ (`martingale4.sh` tourne sur les 4, DOT compris) ; XBT base 6 $
  (`martingale_btc.py`, mêmes règles). Sens de départ : SOL +, LINK −, ADA +, DOT −, XBT +.
- Notionnel = base × 2^niveau ; taille arrondie au lot Kraken (SOL 0,01, LINK 0,1, ADA 1, DOT 0,1, XBT 0,0001), minimum 1 lot.
- Stop à −5 % du prix d'entrée (déclenché sur le mark). À +10 % de gain : stop suiveur à 1 % du meilleur prix, ne fait que se
  resserrer. Pas d'objectif fixe.
- Sortie avec résultat > 0 = gain → niveau 0, sens gardé. Sinon perte → sens inversé, niveau +1 ; à la 4e perte d'affilée
  niveau 0 (sens inversé quand même) et compteur remis à 0.
- Frais : taker 0,05 % à l'entrée et à la sortie (`FT = 0.0005` utilisé pour les deux côtés dans le script).
- Nouvelle entrée au marché à la minute suivant la sortie. Arrêts « enveloppe » (−20 $ commun aux 4, −5 $ pour XBT) : **non
  appliqués** dans la simulation (comme PREREG-76) ; le pire creux en tient lieu, pareil pour tous les bras.

## Les bras (paramètres fixés ici, aucun réglage ne sera cherché)
- **A — actuelle** : la règle ci-dessus, exacte.
- **V1 — filtre de tendance** : le sens de chaque nouvelle position est imposé par l'EMA200 des bougies **4 h de la paire
  elle-même** : long si la clôture de la dernière bougie 4 h terminée est au-dessus de son EMA200, short sinon. Mises (doublement,
  retour à la base après un gain ou 4 pertes) inchangées. *Pourquoi 4 h de la paire* : une position dure de quelques heures à
  quelques jours ; 200 bougies de 4 h ≈ 33 jours, l'horizon des allers-retours de 5 % qu'on veut éviter de jouer à contre-sens.
  La paire elle-même parce que chaque martingale est jouée seule et que les altcoins ont leurs propres tendances (le journalier
  du BTC aurait demandé 200 jours de chauffe et un seul signal pour 5 paires). Bougies 4 h construites à partir des 1 h (UTC
  0/4/8/12/16/20 h), seule une bougie entièrement terminée avant l'heure d'entrée est utilisée.
- **V2 — pause après 2 stops** : compteur de pertes consécutives c (remis à 0 seulement par un gain, pas par la 4e perte).
  Après une perte avec c ≥ 2 : pause. Zone = [L, H] = plus bas et plus haut des prix d'entrée et de sortie des 2 dernières
  pertes. Reprise à la clôture de la première bougie 1 h qui clôt au-dessus de H × 1,02 ou au-dessous de L × 0,98 (« nettement »
  = 2 % hors de la zone), entrée à ce prix, avec le sens et le niveau que la règle actuelle avait prévus. Une nouvelle perte
  (c ≥ 2 toujours) redéclenche une pause avec la zone de ses 2 dernières pertes.
- **V3 — gain proche** : objectif fixe à **+2 %** (stop toujours −5 %), suiveur supprimé ; doublement / inversion / retour
  inchangés. Frais taker aussi sur l'objectif (même frais pour tous, même si un ordre limite paierait 0,02 %).
- **V4 — mise fixe** : niveau toujours 0 (base 2 $ ou 6 $), inversion après perte, sens gardé après gain, stop et suiveur
  inchangés.
- **Témoin hasard, apparié à chaque bras** : même mécanique que le bras, mais le sens de **chaque** nouvelle position tiré à
  pile ou face. 4 000 tirages par bras et par période → distribution du PnL net. (Pour A et V1 le témoin est le même : sens au
  hasard + doublement.)

## Données et périodes
- Bougies **1 h « trade » de Kraken Futures** (API publique `api/charts/v1/trade/<paire>/1h`), PF_XBTUSD, PF_SOLUSD,
  PF_LINKUSD, PF_ADAUSD, PF_DOTUSD, du 01/10/2025 au 29/11/2026 08:00 UTC. Octobre-novembre 2025 sert à chauffer l'EMA200 4 h.
- **Financement** : taux horaire relatif Kraken (`derivatives/api/v4/historicalfundingrates`), disponible depuis le 26/11/2025.
  À chaque heure tenue : −sens × taille × clôture × taux (les longs paient quand il est positif).
- **Échantillon (ancien)** : 01/12/2025 00:00 → 31/08/2026 23:00 UTC (9 mois).
- **Hors échantillon (récent)** : 01/09/2026 00:00 → 29/11/2026 08:00 UTC (≈ 3 mois, contient le 17-28/11).
- Chaque période part d'un état neuf (niveau 0, sens de départ du script), entrée à l'ouverture de la première bougie. Une
  position ouverte en fin de période est fermée à la dernière clôture (frais compris).

## Simulation (mêmes règles pour tous les bras)
- Entrée après une sortie : au prix de sortie (le vrai bot rentre une minute après), testée à partir de la bougie suivante.
- Dans une bougie, le **stop est testé avant l'objectif** (si les deux sont touchés, c'est le stop). Stop exécuté à son prix, ou à
  l'ouverture si la bougie a sauté par-dessus ; objectif exécuté à son prix.
- Suiveur : après le test du stop, meilleur prix = plus haut (long) / plus bas (short) de la bougie ; si le meilleur atteint
  +10 %, stop = meilleur × 0,99 (× 1,01 en short), actif **à partir de la bougie suivante** (prudent : en réel il sortirait plus tôt).
- Prix de trade et non le mark ; pas de glissement ajouté ; marge et liquidation non simulées (signalé).

## Mesures
Par bras et par période, somme des 5 paires : **PnL net en $** (frais et financement compris), **pire creux** de la courbe
combinée (réalisé + latent aux clôtures horaires), nombre de trades, taux de gain. Position du PnL dans la distribution du
témoin hasard apparié (centile).

## Critère de succès (décidé ici)
Une variante est **DÉMONTRÉE meilleure** seulement si, **hors échantillon** :
1. son PnL net est supérieur à celui de A **et** son pire creux n'est pas plus profond que celui de A ;
2. son PnL net dépasse le **99,75e centile** de son témoin hasard apparié (99e centile, corrigé de Bonferroni pour 4 variantes :
   1 % / 4).
Sinon : **NON DÉMONTRÉ** (jamais « impossible »). L'échantillon ancien est rapporté pour information et pour la cohérence ; s'il
contredit le hors-échantillon, je le dis. A est aussi placé contre son hasard (info, pas de critère).

## Contrôle de fidélité (avant de juger)
Rejouer A sur la période réelle (SOL/LINK/ADA/DOT dès le 17/11 02:03 UTC aux prix d'entrée réels, XBT dès le 23/11 10:34) et
comparer à la séquence d'ouvertures/sorties du journal `martingale4.cron.log` / `martingale_btc.cron.log` : nombre de sorties,
sens, résultats. L'écart est rapporté tel quel ; il ne change aucun paramètre.

## Relecture d'équité (faite avant de calculer)
Mêmes 5 paires, mêmes périodes, mêmes bougies, même financement, mêmes frais (0,05 % par côté partout, y compris l'objectif de
V3 qui serait moins cher en ordre limite — ce qui désavantage un peu V3), même convention intra-bougie (stop d'abord) pour tous,
même état de départ. Chaque bras est comparé à un hasard qui partage exactement sa mécanique, pour que seul le choix du sens
soit testé contre le hasard. V4 engage beaucoup moins d'argent que A : son pire creux sera mécaniquement plus faible ; je
rapporte aussi le PnL par dollar échangé pour ne pas confondre « moins risqué » et « meilleur ».

## Limites connues d'avance
3 mois hors échantillon, 5 paires corrélées : peu de trades (quelques dizaines) ; un succès resterait un échantillon, pas une
preuve. Bougies 1 h (le bot regarde chaque minute). Prix de trade, pas le mark.
