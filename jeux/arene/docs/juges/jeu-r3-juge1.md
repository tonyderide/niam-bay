# Kagé — jeu complet, tour 3, juge 1

07/12/2026, 05 h 07 à 05 h 25. Version jugée : `jeu/kage.html`, sans reconstruction ni modification. Navigateur Brave headless avec carte graphique (ANGLE Vulkan), profil temporaire, 390×844 en DPR 2, mode mobile avec écran tactile, port 9941. Un seul navigateur ouvert à la fois. Mes outils et toutes les mesures sont dans le scratchpad `jeu3-juge1/` : `outil/robot.mjs` (robot accéléré), `boss.mjs`, `debutant.mjs` et `ana.py`, les journaux, `robot-g*.json` et `cap/*.png`.

**Méthode du robot accéléré.** Pour mesurer, je fige la boucle d'image (`gele=true`) et j'appelle `pas(1/60)` par blocs de 600 pas, soit environ 10 s de jeu. Un relevé est pris toutes les 0,1 s. Un « tir dangereux » est une balle que le héros ne peut pas traverser : losange rouge, ou couleur différente de son monde, hors furie. Je les compte de deux façons :
- **à l'émission** : en interceptant `tir()` ;
- **à l'écran** : en comptant celles qui se trouvent dans `G.cam` + `VW`×`VH`.

Pour les fps, je reprends la mesure de l'arbitre de 05 h 07 (60 i/s au minimum, pire image 17 ms dans toutes les scènes) ; je ne les ai pas mesurés moi-même.

## Notes

| Critère | Note | Preuve principale |
|---|---|---|
| A. Lisibilité balles + héros | **4** | Les balles chartreuse cernées avec halo se distinguent bien des cyans pâles traversables, même avec 50 balles dangereuses à l'écran contre la Dame (`robot-g21-t766-boss.png`). Le héros reste repérable grâce à son liseré magenta. En revanche, les textes de combat (« SHOOT ! », « TRANCHÉ ×10 », « PAF ») et les anneaux des manettes recouvrent l'action (`robot-g7-t194-s2.png` ; `robot-g3-t193-s1.png`, où un tireur d'élite passe sous l'anneau droit). |
| B. Fluidité | **5** | Mesure de l'arbitre (fumee DETAIL=1, DPR 2) : 60 i/s au minimum et pire image de 17 ms partout. Aucune erreur console sur mes 4 parties robot, la Dame et les 2 parties débutant. |
| C. Courbe de difficulté | **3** | Ça monte bien de salle en salle, mais la partie compte de longs creux et quelques sauts brutaux (tableau ci-dessous). |
| D. Cohérence du style | **3** | Les démons peints cartoon-gore, le décor peint et la Dame s'accordent bien. Le héros en pixel art avec un contour magenta néon, l'interface en police pixel et les anneaux pointillés pixel forment une troisième famille visuelle. Le jeu est en français mais affiche « SHOOT ! » (`08-effets.js:110`). |
| E. Retour de coup | **4** | Arrêts sur image (`G.gel` 0,06 à 0,3 s), 39 secousses, gerbes de sang, compteurs « ×2,9 ! » et « TRANCHÉ ×10 », sons synthétisés (tir, dong, bombe, ploc…). Je n'ai pas pu écouter le son en headless. |
| F. Clarté des menaces | **4** | L'écran de mort dit ce qui a tué (« TUÉ PAR : LA DAME AUX MILLE LANTERNES - BALLE VERTE », « TOFU MAUDIT - AU CONTACT ») et donne un conseil. Les tireurs d'élite portent une couronne rouge et le point d'impact est visible. Deux défauts : « ACCALMIE 4 » s'affiche alors que plus de 20 balles vertes sont encore à l'écran (`robot-g3-t193-s1.png`), et « PHASE 1/3 - SOMBRE : FRAPPE EN JOUR » demande un temps de lecture en plein combat. |
| G. Envie de rejouer | **3** | Points forts : âmes, autel, jauge « Jin dort encore 52/300 », records, et le point de reprise à la porte de la Dame **fonctionne** (voir plus bas). Points faibles : environ 3,5 min de rue presque vide au début de chaque partie, un débutant qui n'utilise que le pouce gauche meurt 4 fois en 6 min face à un seul tofu, et les écrans de fin et de mort ont des textes superposés ou faux (« SALLES PURIFIÉES 7 / 5 »). |
| H. Non-régression | **4** | Robot GAGNÉ avec 0 mort sur les graines 7, 3, 11 et 21 (761, 815, 822 et 840 s ; la graine 7 est un peu sous la fourchette annoncée de 780 à 910 s). `vues.mjs --non-regression` en GPU : les 11 états sont cohérents (bascule, onde, Marée, point d'impact, cartes, titre, 48 animations). Petit écart : `08-zoom-auto-foule` donne zoom=1,20, contre ≈1,3 dans `non-regression.md`. |

**Moyenne : 3,75. Plus basses notes : C, D et G à 3.** Le seuil de réussite n'est pas atteint.

## Courbe mesurée (robot, 4 graines cumulées)

| Salle (ordre de passage) | Temps cumulé | Tirs dangereux émis / 10 s (moyenne) | Idem, fenêtres actives seulement | Pic / 10 s | À l'écran, moyenne | À l'écran, pic | Coups reçus |
|---|---|---|---|---|---|---|---|
| rue | 850 s | 3,5 | 14 | 50 | 0,7 | 26 | 2 |
| s1 | 380 s | 21 | 27 | 57 | 4,7 | 32 | 4 |
| s2 | 570 s | 26 | 30 | 78 | 5,4 | 33 | 9 |
| s5 | 80 s | 4 | 11 | 23 | 0,6 | 17 | 1 |
| s3 | 410 s | 29 | 36 | 76 | 5,2 | 33 | 7 |
| s4 | 620 s | 34 | 38 | 85 | 4,6 | 40 | 18 |
| s6 | 140 s | 14 | 21 | 56 | 2,1 | 25 | 2 |
| **boss** | 330 s | **61** | 72 | 101 | **14,3** | 53 | 9 |

- **Ce qui va bien** : la progression de s1 à s4 est régulière (21 → 26 → 29 → 34). Le robot reçoit au total 8 à 15 coups par partie et ne meurt jamais.
- **Silences** (au moins 30 s sans aucun tir dangereux) :
  - g7 : t=10 à 40, puis t=374 à 433 ;
  - g3 : t=443 à 523 (80 s) ;
  - g11 : t=134 à 184, puis t=428 à 488 ;
  - g21 : t=181 à 291 (**110 s**), puis t=408 à 468.

  Le retour par la rue vers s3, autour de t≈380 à 440, produit 50 à 80 s creuses **à chaque graine**. La rue représente à elle seule environ 210 s par partie, soit un quart de la partie, à 3,5 tirs par 10 s.
- **Sauts** (au moins +35 tirs par 10 s d'une fenêtre à la suivante) :
  - g7 : 13 → 50 (s3), 3 → 39 (s4), **0 → 51** (Dame) ;
  - g3 : 0 → 39, 0 → 52, 24 → 59, 0 → 43, 51 → 88 ;
  - g11 : 23 → 78 (s2), 20 → 70 (s3) ;
  - g21 : 6 → 52, 3 → 50.
- **La Dame face aux salles précédentes** : elle émet 1,8 fois plus de tirs que s4 et en montre 3 fois plus à l'écran (14,3 contre 4,6). Pourtant, le robot n'y prend pas plus de coups par minute (1,6 contre 1,7 en s4). Le pic est donc spectaculaire sans être injuste. La marche d'escalier reste toutefois très haute pour un humain.

## Point de reprise de la Dame (tapes tactiles réelles)

J'ai lancé `?lieu=boss`, avancé à droite pendant 3 s puis laissé le héros immobile.
- **1re mort** au bout de 36,7 s, l'écran de mort apparaît, puis une tape réelle sur REJOUER : le héros repart dans la salle du boss, x=97,6 (la porte), avec tous ses PV (4/4), et la Dame est présente.
- **2e mort** au bout de 30,3 s : même résultat. **Le point de reprise fonctionne.**

Deux défauts :
- la bannière « REPRISE - À LA PORTE DE LA DAME » est aussitôt remplacée par l'intro de la Dame, si bien que le joueur ne lit jamais qu'il a été épargné ;
- le chrono `G.temps` repart de 0, ce qui fausse le TEMPS du bilan de fin.

Sur l'écran de mort, « SALLES PURIFIÉES 7 / 5 » est un vrai bug : `ZORD` contient 7 salles, mais le dénominateur 5 est écrit en dur à `16-interface.js:125`.

## Débutant, pouce gauche seul (temps réel, 3 min, graines 3 et 11)

Le personnage erre, se rapproche ou s'éloigne du démon le plus proche, et ne pose jamais le pouce droit. Le démarrage passe par le bouton JOUER, bien lisible.
- Le jeu guide beaucoup :
  - « KATANA… POUCE DROIT : VISE ET FRAPPE » ;
  - « AÏE ! CE COUP-LÀ EST OFFERT » ;
  - « TU VOIS ? » avec la démonstration automatique (une mise à mort), et une pause guidée de 8 s qui est bien observée ;
  - « PLUS QU'UN CŒUR ! ».
- Résultat : **4 morts en 6 min**, toutes face à **un seul tofu au contact** (t=74 et 58 s pour la graine 3, t=44 et 86 s pour la graine 11), avec 0 démon compté. REJOUER renvoie au début de la rue.
- Verdict : la leçon « il faut le pouce droit » est bien enseignée. En revanche, mourir quatre fois contre un tofu sans jamais voir de balle est rude comme première impression.

## Superpositions de texte relevées

- `robot-g7-t68-rue.png` : la ligne de quête « QUÊTE : RETROUVER PRINCESSE (DERRIÈRE LA PALISSADE…) » passe par-dessus la bulle de dialogue de Mamie.
- `robot-g7-t194-s2.png` : « SHOOT ! », « DANS LE MUR ! » et « PAF » s'empilent au même endroit.
- `robot-g3-fin.png` : « +228 ÂMES » chevauche le compteur d'or, et la ligne de quête « RETOURNER VOIR MAMIE TSURU » transparaît derrière le titre « LA DAME EST PURIFIÉE. ». « SOIT 2 PISCINES… » touche le bouton CONTINUER.
- `boss-reprise1.png` : le nom de la Dame apparaît deux fois (barre de vie et bannière, l'une sous l'autre).
- `boss-mort1.png` et `deb-g3-mort1.png` : « RAIDE MORT. » et « PLANTÉ. » touchent la ligne « TUÉ PAR ».
- Titre : le sprite du héros passe sous la ligne d'aide « POUCE GAUCHE… ».

## Les 3 problèmes restants les plus importants

1. **Courbe : un quart de la partie sans danger, puis des marches de 0 à 50.**
   - Constat : rue à 3,5 tirs par 10 s pendant environ 210 s, trajet retour rue vers s3 à vide pendant 50 à 80 s à chaque graine, entrées en s3/s4 et chez la Dame qui passent de 0 à plus de 50 tirs par 10 s en une fenêtre, Dame à 3 fois l'écran de s4.
   - Correctifs :
     - raccourci ou porte s5 vers s3 (ou retour par l'autel) ;
     - une petite patrouille, un tofu et un tireur faible, sur les trajets déjà faits ;
     - première vague de chaque salle plafonnée (environ 25 tirs par 10 s pendant les 10 premières secondes) ;
     - phase 1 de la Dame ramenée vers 40 tirs par 10 s, au plus environ 30 à l'écran, et la densité actuelle gardée pour la phase 3.
2. **Textes qui se chevauchent ou se contredisent.**
   - Constat : la liste ci-dessus, plus « 7 / 5 », « ACCALMIE » au milieu d'un rideau de balles et la bannière REPRISE écrasée.
   - Correctifs :
     - un seul gestionnaire de textes à l'écran, avec des priorités et un seul message par zone à la fois ;
     - ligne de quête et HUD cachés sous les dialogues et les écrans de fin ;
     - `ZORD.length` à la place du 5 écrit en dur ;
     - balles d'élite estompées ou effacées au début de l'accalmie, ou bien le mot « ACCALMIE » remplacé ;
     - intro de la Dame non rejouée après une REPRISE ;
     - chrono conservé dans `ckBoss`.
3. **Style à deux vitesses.**
   - Constat : un héros pixel art au contour magenta néon et une interface pixel, dans un monde peint et cartoon ; « SHOOT ! » en anglais ; anneaux des manettes opaques sur l'aire de jeu.
   - Correctifs :
     - contour du héros plus fin et dans la palette braise ou rouille. Je le garde contrasté pour la lisibilité, mais il faut vérifier que le critère A ne baisse pas ;
     - anneaux à environ 15 % d'opacité tant que le pouce n'est pas posé ;
     - « SHOOT ! » remplacé par « BANG ! » ou « TCHAC ! » ;
     - icônes et cadres de l'interface repassés dans la même pâte que les démons.
