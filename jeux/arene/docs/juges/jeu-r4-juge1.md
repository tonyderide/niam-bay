# Kagé — jeu complet, tour 4 (final) — juge 1

07/12/2026, 05 h 38 → 05 h 50. Jeu : `jeu/kage.html` (non modifié). Navigateur Brave headless, profil temporaire, carte graphique (ANGLE Vulkan), 390×844 DPR 2 mobile tactile, port 9941, un seul navigateur à la fois.
Script et preuves : `/tmp/claude-1000/-home-tony/2c25ff3c-37a9-4b0e-a8fd-9600199a4cb4/scratchpad/jeu4-juge1/` (`j.mjs`, `robot.out`, `deb.out`, captures `*.png`, `nr/` = captures de non-régression).
Méthode : la page est chargée, la boucle temps réel est gelée (`gele=true`) et le script appelle `pas(1/60)` par blocs de 600 pas (10 s de jeu). Par bloc : tirs dangereux à l'écran (`G.sdV`, même définition que le jeu : rouges + couleur opposée hors furie, dans la caméra), ennemis, tirs, coups reçus (`heroTouche` instrumenté : `h.pv` qui baisse), morts. Fps : je reprends la mesure de l'arbitre (fumee.mjs DETAIL=1 DPR=2, 05 h 07 et 05 h 38 : 60 i/s, 17 ms partout).

## Notes

| | Critère | Note | Preuve |
|---|---|---|---|
| A | Lisibilité balles + héros en pleine action | **4** | Tirs dangereux gros, cernés, halo chartreuse ; traversables cyan petits et pâles (`nr/06-point-impact.png`) ; héros cerné magenta lisible partout, même au boss (`robot-g11-boss.png`). Perd un point : textes de bandeau qui se chevauchent par-dessus l'action (voir problème 2), Dame en aplat rouge saturé qui écrase ses lanternes. |
| B | Fluidité réelle | **5** | Mesure de l'arbitre (60 i/s, pire image 17 ms, tous lieux). Pas de mesure propre. 0 erreur console sur 4 robots + 2 débutants + boss + non-régression. |
| C | Courbe de difficulté | **3** | Voir courbe ci-dessous : rue ≈ 1 tir dangereux en moyenne, puis **plateau** de s1 à s6 (moyenne 3-8, pics 20-30) ; le plafond `sdCap` monte (12 → 36) mais la mesure, elle, ne monte pas salle après salle. Puis **marche ×3-4 au boss** (moyenne 14-20, pics 50-61). s4 dépasse son plafond (pics 47 pour cap 32-36). Le robot finit 4/4 ; le débutant pouce gauche meurt en 2 min contre **un seul** Tofu maudit dans la rue (2/2). Écart énorme entre les deux bouts. |
| D | Cohérence du style | **4** | Héros B, démons r4 et balles dans la même pâte pixel ; décor peint plus doux et flou que les personnages nets (léger décalage, surtout rue de jour), mais palettes tenues, Ombre sombre et charnelle, Jour lumineux. Écrans de fin/mort dans la même typographie. |
| E | Retour de coup | **4** | Arc de taille blanc, giclées et flaques de sang qui restent, chiffres d'or, compteur de série « 17 ×1,25 », secousse ; bilan drôle (« SOIT 2 PISCINES GONFLABLES. BRAVO ? »). Son non évalué (headless). |
| F | Clarté des menaces | **4** | Écran de mort : « TUÉ PAR : TOFU MAUDIT · AU CONTACT », « TUÉ PAR : LA DAME AUX MILLE LANTERNES · AU CONTACT » ; élites à couronne rouge ; consigne de phase « PHASE 1/3 · SOMBRE : FRAPPE EN JOUR ». Manque : le débutant est tué au contact sans comprendre qu'il faut frapper (le conseil arrive après coup). |
| G | Envie de rejouer | **3** | Bilan riche, âmes, autel, « JIN, LE GRAND FRÈRE, DORT ENCORE · 2/300 ÂMES », deux fins (PURIFIÉE / DÉTRUITE). Mais un débutant meurt 2 fois sur 2 avant 2 min 30 dans la première rue, avec 0 kill à lui, et le robot gagne sans mourir 3 fois sur 4 : pas de zone de défi intermédiaire mesurée. |
| H | Non-régression | **5** | Graine 7 de référence : **GAGNÉ en 862 s, 0 mort** (dans 700-910 s). Les 11 adresses de `vues.mjs --non-regression` passent, états courts cohérents (zoom calme 1,00, foule 1,26-1,32 ; 48 animations ; cartes ; titre). Point d'impact, tirs traversables pâles, bascule Ombre : conformes à l'œil. |

Moyenne 4,0 ; plus bas 3 (C, G). Seuil « ≥ 4 partout » non atteint.

## Robot (auto=1, tactile=1), 4 graines

| Graine | Issue | Temps | Morts | Coups reçus | Coups au boss |
|---|---|---|---|---|---|
| 7 | PURIFIÉE | 862 s | 0 | 14 | 1 |
| 3 | DÉTRUITE | 705 s | 0 | 7 | 0 |
| 11 | PURIFIÉE | 792 s | 0 | 13 | 1 |
| 21 | PURIFIÉE | 975 s | **1 (Dame)** puis REPRISE | 26 | **13** |

## Courbe mesurée — tirs dangereux à l'écran, moyenne par bloc de 10 s (pic médian / pic max)

| Salle | g7 | g3 | g11 | g21 |
|---|---|---|---|---|
| rue | 0,6 (3/12) | 0,9 (0/22) | 1,0 (3/19) | 0,9 (6/21) |
| s1 | 3,3 (13/22) | 5,3 (18/26) | 4,2 (17/23) | 3,9 (14/26) |
| s2 | 5,2 (19/32) | 4,8 (18/25) | 2,8 (16/24) | 2,5 (16/32) |
| s3 | 5,2 (20/28) | 4,6 (22/28) | 4,2 (17/29) | 7,9 (21/33) |
| s4 | 4,1 (19/31) | 3,3 (20/**47**) | 5,1 (20/37) | 4,2 (15/32) |
| s6 | 4,2 (0/30) | 1,6 (2/18) | 2,9 (16/29) | 6,0 (25/44) |
| **boss** | **14,6 (32/52)** | **13,9 (31/51)** | **19,9 (31/50)** | **18,7 (28/61)** |

(La salle est celle du début du bloc ; ennemis simultanés max 13-25 en salle, 3 au boss ; tirs totaux max 80 au boss.) Lecture : montée réelle rue → s1, puis plat ; seul le boss monte, d'un coup.

## Débutant pouce gauche seul (tactile=1, sans robot), graines 7 et 3

Pouce gauche qui erre, s'approche d'un démon une phase sur deux, s'écarte à < 70 px ; pouce droit jamais.
- **Graine 3** : pause guidée déclenchée à t = 101 s (démon à 37 px). Écran voilé mais **jamais vide** : « TU VOIS ? » en grand, « GLISSE LE POUCE DROIT VERS LE DÉMON : TU FRAPPES. », pouce fantôme animé + « ICI » (`deb-g3-guide-b.png`). Le jeu est bien figé (`G.t` immobile, `guide` 8 → 0), reprend seul après 8 s, le katana frappe tout seul et tue (`deb-g3-guide-d.png`). Lisible, rien ne chevauche. Ensuite : mort à 150 s, tué 3 fois par le même Tofu maudit, 2 kills… tous de la démonstration (`tuesA=2`).
- **Graine 7** : **pas de pause guidée**. Le « TU VOIS ? » part à 60 s de combat mais le démon est à plus de 160 px (`h.cibleD`), donc la condition `h.cible&&h.cibleD<160` échoue, puis le code téléporte le démon près du héros juste APRÈS ce test. Seul le bandeau de 2,6 s et le coup automatique (1 kill). Mort à 114 s, 3 coups du Tofu maudit (`deb-g7-mort.png` : « PLANTÉ. TUÉ PAR : TOFU MAUDIT · AU CONTACT », +2 âmes).

## Mort contre la Dame et REPRENDRE (`?lieu=boss&tactile=1`, héros immobile)
Entrée → Dame + point de reprise (`ckBoss`) ; mort en ≈ 30 s ; écran « RAIDE MORT. », « LA DAME T'A EU. ON REPREND À SA PORTE. », bouton REPRENDRE (`boss-mort-b.png`). Une tape au centre → `etat=jeu`, `morts=1`, 4 cœurs, chrono gardé (31 s), Dame présente, bandeau « REPRISE » (`boss-reprise-b.png`). Le flux marche. Le robot g21 l'a aussi pris (1 mort, victoire à 975 s).

## Textes qui se chevauchent (constatés)
1. Écran de mort avec reprise : la ligne « LA DAME T'A EU. ON REPREND À SA PORTE. » (`16-interface.js`, y = 62) est dessinée sur la ligne SÉRIE MAX du tableau (y = 43 + 2×10 = 63) : la valeur de SÉRIE MAX disparaît (`boss-mort-b.png`).
2. En partie : la note de quête du haut « RÉSERVE : COFFRE ENCHAÎNÉ (EN OMBRE) » passe sur le bandeau « VAGUE 1/3 · 7 » (`robot-g21-c45.png`).
3. Boss : le nom de la Dame est écrit deux fois (barre de vie + bandeau d'entrée) et la seconde ligne touche « PHASE 1/3 · SOMBRE : FRAPPE EN JOUR » (`robot-g11-boss.png`).
4. Victoire : « +237 ÂMES » écrit par-dessus le compteur d'or en haut à droite ; la note de quête « RETOURNER VOIR MAMIE TSURU » transparaît sous le titre (`robot-g7-fin.png`). Mineur.

## Les 3 problèmes les plus importants qui restent

1. **Le débutant meurt dans la rue sans jamais avoir frappé (2/2), et la pause guidée ne vient qu'une fois sur deux.** Correctif : dans `majRun` (`13-maree.js`), faire venir le démon (bloc « il vient à lui ») AVANT de tester `h.cible&&h.cibleD<160`, ou prendre le démon téléporté comme cible du pouce fantôme ; tant que `tuesJ()<1`, ne pas laisser un contact enlever plus d'un cœur par 10 s dans la rue (ou rendre le Tofu maudit repoussé par la roulade automatique au premier contact) ; relancer la pause guidée tant que le joueur n'a jamais touché le pouce droit (pas seulement la 1re fois).
2. **Courbe plate puis marche au boss.** Moyenne 3-8 tirs dangereux de s1 à s6 quel que soit le plafond, puis 14-20 (pics 50-61) contre la Dame ; un pic à 47 en s4 au-dessus de `sdCap`. Correctif : faire réellement monter la densité visée par salle (cible de moyenne, pas seulement un plafond : ex. s1 3 → s6 9) et adoucir la phase 1 de la Dame (moyenne ≤ 10, pics ≤ 35) pour que la marche soit ×1,5 et non ×3-4 ; compter les salves d'élite dans `sdCap` (ou les retarder quand `sdV` est déjà au plafond).
3. **Textes superposés sur les écrans clés** (mort avec reprise, bandeau de vague / note de quête, nom de la Dame en double). Correctif : écran de mort — mettre « LA DAME T'A EU… » dans la colonne de droite (vide en reprise, pas d'âmes) ou au-dessus du tableau (y ≈ 34) ; en partie — une seule ligne de texte du haut à la fois (la note de quête attend la fin du bandeau de vague, ou se place sous lui) ; au boss — supprimer le second nom pendant que la barre de vie l'affiche ; victoire — décaler « +N ÂMES » sous le compteur d'or.
