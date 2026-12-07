# Juge 1 — Kagé, jeu complet après la nouvelle courbe de difficulté (07/12/2026)

Juge aveugle : je n'ai lu ni `progression-0612.md`, ni `audit-jeu-0612.md`, ni les rapports de juges. Tout ce qui suit vient de mes mesures et de mes captures.

## Comment j'ai mesuré
- Jeu : `jeu/kage.html` (non modifié). Navigateur Brave headless, profil temporaire, **carte graphique réelle** (ANGLE Vulkan, Intel Iris Xe, `2d_canvas=enabled`), **390×844, DPR 2, téléphone tactile émulé** (le jeu se tourne seul en paysage).
- Script à moi : `scratchpad/jeu-juge1/mesure.mjs`. Chaque seconde, il lit dans la page les ennemis vivants **dans le champ de la caméra** (`ENN` dans `G.cam`+`VW/VH`), les tirs dans le champ (`bX/bY/bC`, `nT`), les **tirs dangereux** (rouges, ou pas de la couleur du héros hors furie, même règle que `majTirs`), les PV, le zoom, la phase de vague, et un compteur rAF (images/s, pire image, images > 25 ms).
- **Partie robot en temps réel** : `?auto=1&graine=7`, du début à l'écran de fin (830 s réelles, 711 s de jeu). Captures du début, de la minute 1, du milieu, du moment le plus dense, du boss et de la fin.
- **Simulation accélérée** (même mesure, `pas(1/60)` en boucle) sur les graines 3, 11, 21, pour voir si la graine 7 est représentative.
- **Débutant au pouce gauche seul** : écran-titre → toucher « JOUER » → 120 s réelles à ne faire que bouger (direction au hasard toutes les 1,5-3 s, réflexe de fuite si un tir dangereux ou un démon est à moins de 70 px). Jamais le pouce droit.
- **Images/s à part** (seul navigateur à moi ouvert, mais 6 navigateurs d'un autre agent tournaient) : 20 s à chaque moment dense (`t=90,320,480,560,645,680,700`, boss `t=30/75`, Marée `t=70`).
- Non-régression : `node jeu/outils/vues.mjs --non-regression` (11 adresses).

Attention : pendant la partie robot en temps réel, mon second navigateur faisait la simulation accélérée (processeur à 100 %) : les chutes d'images/s de cette partie-là ne comptent pas. Seule la mesure à part compte pour B.

## La courbe mesurée

### Partie robot en temps réel, graine 7 (gagnée, 0 mort, 12 coups reçus, 842 démons, niveau 21)
Par minute de jeu (moyenne / 90e centile / max de chaque seconde) :

| min | salles | démons à l'écran | tirs dangereux à l'écran | tirs total moy/max | PV min |
|---|---|---|---|---|---|
| 0 | rue | 2,9 / 8 / 10 | 0,3 / 0 / 3 | 0,3 / 3 | 3 |
| 1 | rue | 5,0 / 9 / 12 | 2,8 / 9 / **26** | 5,0 / 26 | 3 |
| 2 | rue, cache, s1 | 1,2 / 4 / 6 | 1,3 / 5 / 16 | 2,7 / 24 | 2 |
| 3 | s1, s2 | 6,9 / 13 / 18 | 4,6 / 14 / 24 | 10,8 / 40 | 4 |
| 4 | s2 | 9,2 / 16 / 22 | 6,6 / 14 / 24 | 17,8 / 50 | 4 |
| 5 | s2, s5, rue | 1,1 / 3 / 14 | 0,1 / 0 / 6 | 1,7 / 35 | 5 |
| 6 | rue, s1, s3 | 7,2 / 14 / 20 | 5,9 / 16 / 32 | 14,3 / 62 | 4 |
| 7 | s3, s4 | 7,9 / 15 / 21 | 5,1 / 16 / 25 | 17,7 / 56 | 4 |
| 8 | s3, s4 | 14,4 / 24 / **33** | 12,7 / 27 / **49** | 29,3 / 63 | 4 |
| 9 | s4 | 3,1 / 5 / 6 | 14,5 / 24 / 43 | 32,1 / 58 | 4 |
| 10 | s4, s6, boss | 1,0 / 2 / 4 | 14,9 / 33 / 39 | 30,1 / 73 | 3 |
| 11 | boss | 0,8 / 1 / 1 | **27,8 / 51 / 64** | 52,0 / 109 | **1** |

Hausses brutales (+15 tirs dangereux ou plus en une seconde) : **26** ; secondes à ≥ 25 tirs dangereux : 81 sur 797.

### Simulation, trois autres graines (premier essai de chaque graine)
| graine | fin du premier essai | 90e centile des tirs dangereux : min 1 → min 4-10 → boss | max à la min 1 |
|---|---|---|---|
| 3 | **mort au boss** à 785 s | 10 → 20-26 → 30-38 | 26 |
| 11 | **mort au boss** à 804 s, puis 2e essai **mort à 94 s dans la rue** (9 démons, 11 tirs dangereux) | 17 → 20-33 → 37 | 29 |
| 21 | **mort à 160 s dans la rue** (23 tirs dangereux à l'écran), puis gagne le 2e essai (832 s) | 20 → — | 27 |

### Ce que la courbe montre
- **Il y a une vraie montée**, plus de « tout au max tout de suite » : le 90e centile des tirs dangereux va de 0 (min 0) à 14-16 (min 3-7), puis 24-33 (min 8-10). Les accalmies (`calme`, min 2 et 5) font des respirations nettes. La demande de Tony (« les mobs sont au max à chaque fois ») est en grande partie satisfaite.
- **Mais la minute 1 a déjà un pic à 26-29** sur les quatre graines. Exemple en temps réel, graine 7, vague 3 de la rue : **0 → 24 tirs dangereux d'une seconde à l'autre** (76 s de jeu), **sans aucun tireur d'élite** (`el=0`). Ce sont donc les démons ordinaires qui tirent ensemble : la réserve commune `FEU` (`13-maree.js`, plafond 14) ne vérifie que « réserve > 0 » avant chaque salve, puis la creuse. Plusieurs salves partent donc dans la même image et dépassent le plafond. Une graine sur quatre meurt là (graine 21).
- **Le pic hors boss (49 tirs dangereux, 33 démons, à 482 s)** arrive quand le robot passe la porte entre s3 et s4 : la zone affichée saute de l'une à l'autre (`fin3`/`monte3`), et les démons des deux salles tirent en même temps.
- **Le boss double d'un coup la densité** (90e centile 33 → 51, max 64, PV à 1). Deux graines sur trois y meurent au premier essai. C'est la seule marche de l'escalier, et elle est très haute.

## Notes A à H

| | Critère | Note | Preuve |
|---|---|---|---|
| A | Lisibilité balles + héros en pleine action | **3** | Balles chartreuse cerclées très lisibles, contour magenta du héros visible même au pire moment (`robot/04-plus-dense.png`). Mais : **les gouttes de sang à ramasser sont rouges, en forme de goutte, avec un reflet**, et ressemblent aux « losanges rouges : esquive » (au pic, `sr=0` tir rouge, alors que l'écran montre une douzaine de gouttes rouges). Les textes flottants se superposent (« SÉRIE DE 70 ! », « ÉCHAUFFEMENT », « DERNIERS : 1 », « POP ! » dans la même capture). Dans la rue, la caméra bute au bord de la carte : le héros est collé au bord gauche, **sous le pouce gauche** (`robot/02-minute1.png`, `vues/frappe.png`). |
| B | Fluidité réelle (60 i/s GPU) | **4** | Mesure à part, 390×844 DPR 2 : **60 i/s, pire image 17 ms** à s2 t=480 (39 tirs), s3 t=645 (48 tirs, 22 démons), boss t=75 (65 tirs), Marée t=70 (60 démons, 50 tirs). Des à-coups en début de partie : t=90, min 37 i/s, 69 images > 25 ms ; t=320, min 21 i/s, pire 67 ms (sprites cuits ou appris à la volée ?). 0 erreur console dans toutes mes sessions. |
| C | Courbe de difficulté | **3** | Voir les tableaux : la montée existe (0 → 14 → 27 → 51), mais avec un pic à 24-29 dès la minute 1, 26 à 36 hausses brutales (≥ +15 en 1 s) par partie, un pic en passant d'une salle à l'autre, un boss qui double tout. Robot : 1 graine sur 4 meurt à la minute 2, 2 sur 3 au boss. |
| D | Cohérence du style | **3** | Héros et démons en pixel art fin (tofus grimaçants, chauves-souris), mais un décor peint et flou qui ne se marie pas toujours avec eux. La Dame (boss) est en gros pixels plus grossiers et plus flous que le héros (`vues/boss3.png`, `robot/06-boss-combat.png`). Les manettes en pointillés pixel sont un troisième style. Les balles « néon » restent cohérentes entre elles. |
| E | Retour de coup | **4** | Arrêt sur image (`G.gel` 0,06 à 0,3 s), éclair, secousse, sang « à souhait », morceaux, « POP ! », « PASSE ! », série × multiplicateur, bilan drôle (« SOIT 2 PISCINES GONFLABLES. BRAVO ? »). Le son n'est pas jugé : `sonInit` ne fait rien en mode essai, et je suis sans haut-parleur en headless. |
| F | Clarté des menaces | **3** | Bien : élites annoncées (couronne rouge, anneau, nom, `feuSalve`), bannières de vague et de phase de boss, point d'impact, tirs de sa couleur pâles. Moins bien : le pic de la minute 1 vient de démons ordinaires sans annonce ; la confusion entre gouttes de sang et tirs rouges ; au boss, la bannière « PHASE 2 / 3 – SON PHASE 2 FRAPPE EN JOUR » passe **sur** la bulle « MON KIMONO ! » et sur le nom, illisible (`vues/boss3.png`). |
| G | Envie de rejouer | **3** | Pour un joueur qui frappe : niveaux jusqu'à 21, cartes, or, âmes (+267), records, écran de fin drôle et clair (`robot/08-fin.png`). Pour **le débutant au pouce gauche seul** : 120 s avec **un seul démon à l'écran, 0 tir, 0 coup reçu, 0 mort, 0 démon tué**, bloqué sur « VAGUE 1/4 – 1 » (`novice/n-60s.png`, `n9-fin.png`). La protection novice (un démon à la fois tant que `tues<1`) le protège, mais rien ne lui apprend à frapper : l'aide « POUCE DROIT : VISE ET FRAPPE » n'apparaît **que quand il est touché**, et il fuit, donc il n'est jamais touché. Au bout de deux minutes, il s'ennuie. |
| H | Aucune régression (`non-regression.md`) | **4** | Les 11 adresses donnent l'état attendu : onde qui part du héros, Ombre, point d'impact visible, zoom 1,00 au calme et 1,24 dans la foule (doc : ≈ 1,3), 48 animations, cartes, titre. Robot de référence graine 7 : **PURIFIÉE, 0 mort, 711 s** (doc : ≈ 700 s). Sur téléphone, manettes affichées d'emblée avec BOUGER et VISER = FRAPPER. 0 erreur JavaScript. Réserves : l'écran-titre affiche les commandes **clavier** sur téléphone ; je n'ai pas joué la roulade à la main. |

**Moyenne : 3,4.** Aucun critère n'atteint le seuil (≥ 4 partout) ; A, C, D, F et G sont à 3.

## Les 3 problèmes les plus importants qui restent, avec une correction concrète

1. **Les pics de tirs ne sont pas bornés (C, F) : +24 en 1 s à la minute 1, 49 au passage entre deux salles, un boss qui double tout.**
   - Dans `feuOk` (`13-maree.js`), vérifier qu'il reste **toute la salve** (`G.feu >= n`, pas seulement `> 0`), et compter aussi les tirs dangereux déjà à l'écran : refuser la salve si `sd + n` dépasse un plafond par salle (par exemple 10 dans la rue, puis +4 par salle de `ZORD`).
   - Retarder le premier tireur ordinaire de la vague 3 de la rue, ou le limiter à 1.
   - Quand le héros franchit une porte en plein combat, faire taire les démons de la salle quittée (`e.zone !== G.zone.id` → pas de salve), ou ne pas lancer la vague suivante tant que la précédente n'est pas finie.
   - Boss : faire démarrer la phase 1 plus bas (`tirAnneau` 8 + 8q au lieu de 12 + 6q), pour que la marche entre la min 10 (33) et le boss (51) devienne une rampe.
   - Critère de réussite mesurable : 90e centile de la minute 1 ≤ 8, aucune hausse de +15 en une seconde hors salve annoncée, boss ≤ 1,4 × le 90e centile de s4.

2. **Le débutant qui ne fait que bouger ne voit rien se passer et n'apprend jamais à frapper (G).** Mesuré : 120 s, 1 démon, 0 tir, 0 coup, 0 mort. Corrections :
   - Si `tues===0` et qu'un démon est à moins de 120 px depuis 6 s, montrer un **fantôme animé du pouce droit** qui glisse vers le démon, avec la bannière « GLISSE LE POUCE DROIT VERS LUI », sans attendre qu'il soit touché.
   - Ou bien : tant que `tues<1`, le katana frappe tout seul le démon au contact, une fois, avec « TU VOIS ? POUCE DROIT = FRAPPER ». La première mise à mort débloque alors la vraie partie.

3. **Lecture en plein combat sur téléphone (A, F) : des gouttes de sang qui ressemblent à des tirs rouges, des textes qui se chevauchent, et le héros collé au bord de l'écran sous le pouce dans la rue.** Corrections :
   - Dessiner les gouttes à ramasser en bordeaux sombre, plus petites, **sans halo ni reflet**, posées au sol : le rouge vif cerclé reste réservé aux tirs qui touchent toujours.
   - Une seule voie pour les textes : une file `banniere` → `note` → `chiffre`, où la bannière de phase attend la fin de la bulle du boss, et où les compteurs (« SÉRIE », « ÉCHAUFFEMENT ») ne s'affichent pas pendant une bannière.
   - Laisser la caméra dépasser le bord de la carte dans la rue (ou décaler la vue de 15 % vers la droite, en jeu tourné), pour que le héros reste à au moins 25 % du bord de l'écran, hors de la zone du pouce gauche.

## Fichiers de preuve
`/tmp/claude-1000/-home-tony/2c25ff3c-37a9-4b0e-a8fd-9600199a4cb4/scratchpad/jeu-juge1/` :
- `robot/` : `01-debut`, `02-minute1`, `03-mi-partie`, `04-plus-dense`, `05-boss-entree`, `06-boss-combat`, `08-fin` (.png), `robot-7.json` (une ligne par seconde).
- `rapide/rapide-3,11,21.json`.
- `novice/` : `n0-titre`, `n1-depart`, `n-30s`, `n-60s`, `n-90s`, `n9-fin`, `novice-1.json`.
- `vues/` : `frappe`, `boss`, `boss3` ; `nr/` : les 11 captures de non-régression.
- `fps/`, `fps2/` : mesures d'images/s à part.
- `mesure.mjs`, `courbe.js` : les scripts.
