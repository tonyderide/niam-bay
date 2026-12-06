# Kagé — audit de départ du jeu complet (06/12/2026)

État de référence de `jeu/kage.html` avant la boucle de nuit (grille « JEU COMPLET » A–H de `docs/protocole-qualite-heros.md`). Juge indépendant : je note, je ne corrige rien. Aucun fichier existant n'a été modifié.

## Verdict en quatre lignes

- **Moyenne 2,5 / 5.** Aucun critère n'atteint 4. Les plus bas : fluidité (B), courbe (C), cohérence du style (D), clarté des menaces (F), tous à 2.
- **La mesure de fluidité de cette nuit n'est pas fiable tant que la machine n'est pas calmée** : deux `cosmic-player` tournent à 100 % d'un cœur chacun depuis 5,6 jours (vidéos de `protos/fluide/capt…`), le processeur est à 91-92 °C et se bride environ 5 s toutes les 27 s. Une page témoin sans le jeu montre le même trou. Le test de fumée officiel échoue dans cet état (fps 20,3, pire image 167 ms).
- **Le robot de référence meurt en temps réel.** `?auto=1&graine=7&tt=1000` donne bien « GAGNÉ 700 s, 0 mort », mais dans les 4 parties jouées image par image ou pas à pas, il meurt dans la rue entre 97 et 111 s, à l'arrivée de Gérard, puis gagne à la deuxième partie.
- **Un débutant meurt en 28 s** : en poussant seulement le pouce gauche vers la droite, il passe devant Mamie, entre dans le donjon sans katana et tombe au niveau 1.

## Conditions de mesure

| | |
|---|---|
| Fenêtre | téléphone portrait 390 × 844, densité 2, tactile émulé ; le jeu se tourne seul en paysage (422 × 195 px de jeu, échelle 2) |
| Navigateur | Brave headless (Chrome 156), profil temporaire, ANGLE Vulkan, `2d_canvas=enabled`, `rasterization=enabled` |
| Carte | Intel Iris Xe (TGL GT2), Mesa 25.1.5 |
| Charge parasite | 2 × `cosmic-player` à 100 % (pas à moi, non touchés), charge moyenne 3,0-3,7 sur 8 fils |
| Partie | `?auto=1&graine=7`, en temps réel (720 s) et rejouée pas à pas (`fige=1` + `pas(1/60)`) pour les comptages |
| Son | coupé (headless) : le critère E est noté sur le code et les images, pas à l'oreille |

Captures : `jeu/captures/audit-0612/` (43 images, plus 11 de non-régression ; elles sont en portrait, le jeu y apparaît tourné d'un quart de tour, comme sur le téléphone tenu droit). Données et scripts de mesure : `jeu/captures/audit-0612/donnees/` (`courbe-g7.csv`, `perf-partie.csv`, `audit.mjs`, `ana.py`, page témoin).

## Notes A–H

| | Critère | Note | Preuve |
|---|---|---|---|
| A | Lisibilité des balles et du héros en pleine action | **3** | Les tirs dangereux se lisent bien, Jour comme Ombre (gros, cernés, halo) : `30-boss-phase2-126-tirs-t546`, `46-melee-jour-t6`, `47-melee-ombre-t6`. Le héros garde son liseré magenta. Mais : manettes posées sur les tirs et un tireur d'élite (`12-vague2-t45`, `30-…`) ; héros enfoui sous un tas de tofus, point d'impact invisible (`46-…`) ; en Ombre, démons sombres sur fond rouge sombre et morceaux partout (`17-gerard-arrive-21-demons-t97`, `25-reserve-foule-gore-t416`) ; l'onde de bascule coupe l'écran en deux (`21-parapluie-onde-bascule-t262`). |
| B | Fluidité réelle (60 i/s, pas d'à-coups) | **2** | Brut sur 720 s : **53,3 i/s en moyenne, pire 1 % = 14,1 i/s**, 1 680 images > 33 ms, 6 > 100 ms. Hors bridage machine (240 s, témoin) : 58,4 i/s, pire 1 % = 28,5 i/s. Coût du jeu par image hors bridage : 7,2 ms en moyenne, p99 20,4 ms ; Marée dense 11,3 ms, 8 % des images au-dessus de 16,7 ms. 60 i/s tenus non démontrés. Détail plus bas. |
| C | Courbe de difficulté (montée progressive) | **2** | Pas progressive : 21 sauts de +12 démons ou plus en 2 s (ex. 6 → 30 à 85 s), 15 sauts de +60 tirs en 2 s (0 → 122 en 1 s à 415 s). Creux au milieu (réserve : 0,4 tir dangereux en moyenne, aucun coup reçu de 210 à 510 s), puis mur au boss (46 en moyenne, 97 au pic). Débutant mort en 28 s (`05-marche-pouce-30s`). |
| D | Cohérence du style | **2** | Trois styles à l'écran : héros et démons peints lisses, décor, passants et manettes en pixel art agrandi et flou, tirs nets vectoriels. La Dame est une masse de pixels floue à côté du héros peint (`29-boss-phase1-t531`, `31-…`). Le héros B du protocole (« Rônin de braise ») n'est pas dans le jeu : `?heros=B` montre l'ancien héros à chapeau (`51-heros-B-melee`). |
| E | Retour de coup | **3** | Code (`10-heros.js:20`) : secousse, éclair blanc, voile rouge, son, anneau, tirs effacés à 46 px, 1,5 s d'invulnérabilité. Mises à mort généreuses (`45-maree-dense-t75`, « ×2 11! »). Mais pas d'arrêt sur image quand on est touché (seulement à la mort), et dans la foule l'instant du coup se perd. Son non entendu. |
| F | Clarté des menaces | **2** | L'écran de mort ne dit pas ce qui a tué (`18-ecran-mort-robot-t113`, `05-…`). La mort du robot vient du contact dans la foule (3 coups en 4 s avec 5 à 13 tirs proches seulement, 30 démons à l'écran). La couleur dangereuse s'inverse à chaque bascule ; la règle n'est donnée que dans un pavé de texte au titre (`01-titre`). Passants déformés aux yeux jaunes pris pour des démons (`17-…`). Bon point : couronne rouge et anneau avant le tir des tireurs d'élite. |
| G | Envie de rejouer | **3** | Bilan drôle, âmes, autel, Jin annoncé, relance en une tape (`18-…`, `42-autel`), cartes et évolutions (`40-cartes-niveau`). Mais chaque partie recommence par Mamie et les quatre mêmes vagues de la rue (≈ 2 min), première mort à 22 âmes pour un premier achat à 25, chrono du bilan qui continue de tourner (0:30 → 0:55 → 1:45 sur `05`, `06`, `08`). |
| H | Aucune régression (`non-regression.md`) | **3** | 9 captures sur 11 identiques au pixel à la référence du 01/12, les 2 autres ne diffèrent que par l'instant d'animation (roulade 2,1 %, titre 0,2 %) : `audit-0612/non-regression/`. Robot `tt=1000` : GAGNÉ 700 s, 903 démons, 1 partie (`ref-robot-tt1000-paysage`). 0 erreur console. Mais `fumee.mjs` **échoue** ce soir (machine bridée, non concluant) et le robot meurt en temps réel. |

Moyenne : (3 + 2 + 2 + 2 + 3 + 2 + 3 + 3) / 8 = **2,5** ; aucun critère ≥ 4.

## Mesures

### Images par seconde

| Mesure | Durée | Moyenne | Pire 1 % | p95 | p99 | Max | > 33 ms |
|---|---|---|---|---|---|---|---|
| Partie robot, brut | 720 s | 53,3 i/s | **14,1 i/s** | 33,4 ms | 50,1 ms | 133 ms | 1 680 |
| Partie robot, brut (2e passe) | 240 s | 49,7 i/s | 11,0 i/s | 49,9 ms | 66,7 ms | 217 ms | 720 |
| Partie robot, hors bridage machine | 240 s (86 % gardé) | 58,4 i/s | **28,5 i/s** | 16,8 ms | 33,4 ms | 83 ms | 8 |
| Marée dense (`?essai=maree&auto=1&t=60`), hors bridage | 60 s | 52,8 i/s | 18,7 i/s | 33,4 ms | 49,9 ms | 83 ms | 30 |
| Boss immortel, hors bridage | 70 s | 59,9 i/s | 50,3 i/s | 16,7 ms | 16,8 ms | 33 ms | 0 |
| `fumee.mjs` officiel (1661 × 650) | 12 s | fps min 20,3 | — | — | — | 167 ms | ÉCHEC |

« Pire 1 % » = cadence moyenne des 1 % d'images les plus lentes.

**Pourquoi « hors bridage ».** Une page témoin sans le jeu (boucle de calcul fixe + 200 rectangles par image) passe de 4,4 ms à 19-39 ms pendant 4 à 6 s, toutes les 27 s environ, et tombe alors à 25 i/s. Le jeu montre le même rythme, y compris dans la simulation seule (`pas` : 0,7 → 6,7 ms). C'est la machine, pas le jeu. Pour séparer les deux, chaque image du profil porte une petite charge témoin ; une image est écartée quand cette charge dépasse deux fois sa médiane (11 à 14 % des images). Ce tri est imparfait sur les bords des trous : les pires images « hors bridage » (53 ms, 41 ms) peuvent encore lui devoir quelque chose.

**Ce que le jeu coûte vraiment** (hors bridage, processeur de portable) :

| Scène | Moyenne | p95 | p99 | Images > 16,7 ms | Répartition |
|---|---|---|---|---|---|
| Partie (rue, 240 s) | 7,2 ms | 14,5 ms | 20,4 ms | 288 / 10 266 (2,8 %) | simulation 0,5 · rendu 6,2 · interface 0,4 |
| Marée dense | 11,3 ms | 18,7 ms | 29,2 ms | 208 / 2 479 (8,4 %) | simulation 0,7 · rendu 9,8 · interface 0,7 |
| Boss | 5,0 ms | 8,2 ms | 11,9 ms | 8 / 3 283 | simulation 0,3 · rendu 4,3 · interface 0,4 |

Le rendu fait 85 % du coût. Sur ce portable il reste une marge de 2 en moyenne et aucune dans la foule ; un téléphone moyen est plus lent. Deux à-coups propres au jeu se voient hors bridage : 30 ms d'interface à l'ouverture de l'écran de mort, 20 ms à l'ouverture des cartes.

**Chargement** : fil principal bloqué 4,1 s d'un seul tenant, première image du jeu à 4,7 s (portable). Ce qui est affiché pendant ce temps n'a pas pu être vérifié (la capture attend la fin du blocage).

### Erreurs console

**0 erreur, 0 avertissement** sur toutes les passes (≈ 35 min cumulées : parties, Marée, boss, menus, titre, mort, 11 scènes de non-régression). Mémoire JS : 18 Mo après 720 s, pas de fuite visible.

### La difficulté monte-t-elle vraiment ?

Non. Comptage chaque seconde de jeu, partie gagnée (573 s, `donnees/courbe-g7.csv`), par tranches de 30 s :

| Temps | Lieu | Démons vivants (moy / max) | Tirs (moy / max) | Tirs dangereux (moy / max) | Coups reçus | Morts / 30 s |
|---|---|---|---|---|---|---|
| 0-30 | rue | 7 / 21 | 3 / 20 | 2 / 20 | 0 | 18 |
| 30-60 | rue | 17 / 29 | 23 / 50 | 12 / 29 | 2 | 29 |
| 60-90 | rue | 19 / 36 | 21 / 73 | 10 / 55 | 0 | 38 |
| 90-120 | rue | 17 / 37 | 42 / 99 | 20 / 57 | 1 | 61 |
| 120-150 | rue | 2 / 10 | 0 | 0 | 0 | 11 |
| 150-180 | vestibule | 12 / 26 | 21 / 68 | 11 / 34 | 2 | 46 |
| 180-210 | vestibule | 8 / 28 | 55 / 163 | 15 / 85 | 1 | 65 |
| 210-240 | salle de la clé | 5 / 20 | 23 / 76 | 9 / 36 | 0 | 28 |
| 240-270 | salle de la clé | 15 / 38 | 28 / 97 | 9 / 47 | 0 | 84 |
| 270-300 | salle de la clé | 10 / 33 | 31 / 106 | 7 / 75 | 0 | 98 |
| 300-360 | galerie, rue | 1 / 6 | 4 / 31 | 1 / 24 | 0 | 16 |
| 360-390 | réserve | 6 / 14 | 10 / 69 | 5 / 65 | 0 | 67 |
| 390-420 | réserve | 8 / 29 | 14 / 123 | **0,4 / 6** | 0 | **229** |
| 420-450 | réserve | 3 / 7 | 0 | 0 | 0 | 7 |
| 450-480 | bains | 8 / 26 | 22 / 121 | 2 / 45 | 0 | 120 |
| 480-510 | bains | 1 / 2 | 2 / 22 | 0 | 0 | 2 |
| 510-540 | boss | 1 | 86 / 163 | **45 / 79** | 1 | 0 |
| 540-570 | boss | 1 | 103 / 179 | **56 / 97** | 1 | 0 |

Ce que disent les chiffres :
- **Pics brutaux à chaque vague.** 21 sauts d'au moins 12 démons en 2 s : 6 → 30 (85 s), 23 → 35 (261 s), 1 → 15 → 26 (398-399 s). 15 sauts d'au moins 60 tirs en 2 s : 60 → 163 (192 s), 0 → 122 (415 s), 0 → 88 (514 s). Cause dans `13-maree.js:31` : 2 à 5 naissances toutes les 0,22 à 0,5 s jusqu'au plafond, puis les tireurs d'élite d'un coup au pic, et le mini-boss « en pleine dernière vague ».
- **La rue est le passage le plus dur du début.** 6 coups reçus sur 8 tombent avant 210 s. Le robot y meurt dans 4 parties sur 4 jouées en temps réel ou pas à pas (une fois à 97 s, trois fois vers 110 s), toujours quand Gérard arrive avec la vague 4.
- **Creux au milieu.** De 210 à 510 s : aucun coup reçu, 0,4 tir dangereux en moyenne dans la réserve, 229 démons tués en 30 s. Le héros (niveau 18-22, 21-25 cartes) écrase tout ; `diffZ` n'ajoute que 8 % par vague.
- **Mur au boss.** La pression en tirs dangereux y est 4 à 100 fois celle des salles précédentes.
- **Une partie sur deux en Ombre** (51-53 % du temps, 86 % dans la réserve et les bains) et une bascule toutes les 4,7 s (153 en 717 s) : le « Jour beau et lumineux » demandé par Tony se voit peu passé la rue.

**Limite du robot comme étalon.** Rejouée deux fois pas à pas, la même graine ne donne pas la même partie (mort à 97 s puis à 110 s) ; seules les adresses `fige=1` / `tt=` sont reproductibles. La cause n'a pas été cherchée. Conséquence : « le robot gagne sans mourir » ne dit rien de la partie réelle, et `morts=0` dans le titre ne détecte pas une mort (remis à zéro à la relance ; `META.parties` ou `window.__runs` la voient).

## Les 10 problèmes les plus visibles, par impact sur le joueur

| # | Problème | Preuve | Étape | Correction proposée |
|---|---|---|---|---|
| 1 | **Ça saccade, et on ne peut pas le mesurer proprement ce soir.** Le rendu coûte 6 à 10 ms sur un portable, 8 % des images de la Marée dense dépassent 16,7 ms ; pire 1 % à 28 i/s même hors bridage. Tony l'a déjà dit le 01/12 (« là c'est saccadé »). | Tableaux ci-dessus ; `fumee.mjs` en échec | intégration | D'abord fermer les deux `cosmic-player` et relancer `fumee.mjs` : sans ça, aucun tour de la nuit ne sera comparable. Ensuite `?perf=1` par étape du rendu, plafonner morceaux et gouttes en foule, viser p99 < 8 ms sur ce portable. Garder la charge témoin de `donnees/audit.mjs` dans la mesure. |
| 2 | **Les monstres arrivent par paquets** : +20 à +24 démons en 2 s à chaque vague, mini-boss et tireurs d'élite au même instant. C'est le « au max à chaque fois, pas joli » de Tony. | `17-gerard-arrive-21-demons-t97` ; sauts listés plus haut | progression | Étaler les naissances sur 8 à 12 s (débit qui monte en ligne droite, 3 par seconde au plus), faire entrer le mini-boss quand il reste moins de la moitié du plafond, les tireurs un par un à 3 s d'écart. Critère de sortie : aucun saut de +12 en 2 s dans `courbe`. |
| 3 | **Le débutant meurt en 28 s sans avoir compris.** Rien ne l'arrête devant Mamie : il entre dans le donjon sans katana, 16 démons et un tireur d'élite au niveau 1. | `03-marche-pouce-6s`, `04-marche-pouce-16s`, `05-marche-pouce-30s` | progression | Fermer la porte du donjon tant que `G.quete < 1`, ou donner le katana au départ. Première vague de la rue à 6 démons sans tireur. |
| 4 | **Trois styles en même temps.** Héros et démons peints, décor et passants en pixels flous, la Dame en gros pixels à côté du héros lisse. Le héros B validé n'est pas intégré. | `29-boss-phase1-t531`, `31-boss-phase2-160-tirs-t565`, `10-debut-t3`, `51-heros-B-melee` | héros, puis démons | Suivre l'ordre du protocole : héros B v4 dans le jeu, puis démons et la Dame redessinés à la même finesse. En attendant, ne pas lisser les sprites en pixels (`image-rendering`). |
| 5 | **En Ombre on ne distingue plus les vivants.** Démons sombres sur sol rouge sombre, passants déformés aux yeux jaunes au milieu de la vague, morceaux de tofu aussi clairs que les tofus vivants. | `17-…`, `25-reserve-foule-gore-t416`, `13-ombre-vague3-t73` | démons, décor | Liseré clair sur les démons vivants en Ombre, morceaux ramenés à 40 % d'opacité en 1 s, passants qui sortent de la zone pendant une vague. |
| 6 | **Les pouces cachent le danger.** Les deux manettes couvrent les coins bas où passent tirs et tireurs d'élite. | `12-vague2-t45` (tireur couronné sous la manette droite), `30-boss-phase2-126-tirs-t546` | intégration | Manettes à 25 % d'opacité en combat dense, cadre de caméra décalé pour que le héros et les tirs proches ne tombent jamais sous les pouces. |
| 7 | **La bascule fait clignoter tout l'écran**, une fois toutes les 4,7 s en moyenne ; pendant l'onde, la moitié de l'écran est dans l'autre monde. | `21-parapluie-onde-bascule-t262`, `14-bascule-en-cours-t77` | décor | Onde en 0,25 s au lieu de 0,5 s, tirs et démons dessinés dans leur couleur finale dès le début de l'onde, contraste du disque réduit. |
| 8 | **On meurt sans savoir de quoi.** Le bilan donne sept chiffres mais pas le tueur ; les morts du robot viennent du contact dans la foule, invisible sous lui. | `18-ecran-mort-robot-t113`, `05-…`, `46-melee-jour-t6` | démons, intégration | Ligne « TUÉ PAR : … » sur le bilan, ralenti de 0,4 s cadré sur le tueur, arrêt sur image court à chaque coup reçu, point d'impact dessiné par-dessus les démons. |
| 9 | **Le milieu de partie n'oppose plus rien, puis le boss est un mur.** 300 s sans un coup reçu, 229 morts en 30 s, puis 46 tirs dangereux en moyenne. | Tableau de la courbe, `26-cloche-du-dimanche-t477` | progression | Faire dépendre `diffZ` et le nombre de tireurs du niveau et des cartes du héros ; phase 1 de la Dame à 20-25 tirs dangereux, montée par phase. |
| 10 | **Textes ratés sur téléphone.** Titre : cinq lignes de règles dont deux d'aide clavier ; « KAGÉ », « RAIDE MORT. » coupés en haut ; « TOUCHE N'IMPORTE OÙ » caché sous les boutons ; bannière « VAGUE 1/3 » en double ; objectif écrit sous la bannière de vague ; chrono du bilan qui tourne après la mort. | `01-titre`, `18-…`, `04-marche-pouce-16s`, `17-…`, `06-immobile-55s` / `08-immobile-105s` | intégration | Aide clavier masquée en tactile, règle des couleurs montrée en jeu au premier tir, marges hautes, figer `G.temps` à la mort, une seule bannière à la fois. |

## Ce qui tient déjà

- Les tirs dangereux eux-mêmes : taille, cerne et halo font le travail dans les deux mondes ; c'est ce que Tony a validé (« les balles sont mieux maintenant »).
- Le zoom automatique : 0,95-1,0 au calme, 1,3-1,4 sous les rideaux, sans à-coup visible.
- Zéro erreur console, mémoire stable, captures de non-régression identiques à la référence.
- Le ton (bilan de mort, noms des mini-boss, Mamie) et la boucle âmes / autel.

## Non vérifié

- Vrai téléphone (toucher, chauffe, cadence réelle) : tout est émulé sur un portable.
- Le son.
- Ce que le joueur voit pendant les 4 s de chargement.
- Les graines autres que 7.
- La cause exacte de l'écart entre le robot `tt=` et le robot en temps réel.
