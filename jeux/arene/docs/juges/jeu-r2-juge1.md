# Kagé — jeu complet, tour 2, juge 1 (07/12/2026, ~04 h 10 – 05 h 10)

Juge aveugle : je n'ai lu ni `progression-0612.md`, ni `audit-jeu-0612.md`, ni les autres rapports de juges.
Jeu testé : `jeu/kage.html` tel quel (rien reconstruit, rien modifié).
Conditions : Brave headless, profil temporaire, carte graphique (ANGLE Vulkan, `2d_canvas=enabled`), 390×844 DPR 2 en mode téléphone tactile (le jeu se tourne seul en paysage, 422×195 px de jeu, SCL 2).
Mesures et captures : `/tmp/claude-1000/-home-tony/2c25ff3c-37a9-4b0e-a8fd-9600199a4cb4/scratchpad/jeu2-juge1/` (fichiers `*.jsonl`, `reel7-*`, `acc*-*`, `deb*-*`, `sc-*`, `nr/`, `cmp-*`). Les captures `*.r.png` sont tournées en paysage pour la lecture.

## Ce que j'ai fait
- **Partie robot en temps réel** `?auto=1&graine=7` : 818 s de jeu, **GAGNÉE, 0 mort**, niveau 20, 737 démons, 0 erreur console. Fps mesuré par fenêtres de 60 images, charge machine notée toutes les 5 s.
- **Robots accélérés** (simulation pas à pas `pas(1/60)` depuis la page figée, échantillon toutes les 60 images) graines 7, 3, 11, 21 : **4 victoires, 0 mort** (820 / 972 / 1008 / 930 s de jeu). Mesure à chaque seconde : tirs dangereux à l'écran (`d` = rouges + couleur opposée au héros, dans la vue VW×VH), tirs ennemis créés par seconde (`tir()` compté), ennemis à l'écran, position du héros dans la vue.
- **Débutant pouce gauche seul, 3 min temps réel, vrais touchers** (graines 3 et 11) : il fuit ce qui est à moins de 70 px et erre sinon ; jamais de pouce droit.
- Écran de mort réel (débutant), `?montre=mort`, scènes mêlée Jour / Ombre, `fumee.mjs` en 390×844 DPR 2 (avec `DETAIL=1`), fps propre dans s4 et au boss, captures de non-régression (`vues.mjs --non-regression`) comparées à la référence.

## Courbe mesurée (robots accélérés, 4 graines)

Par salle (`d` = tirs dangereux visibles à l'écran, échantillon par seconde de jeu) :

| Salle | d moyen (graines 7/3/11/21) | d p90 | d max | tirs ennemis créés /s | ennemis à l'écran | temps sans aucun tir dangereux visible |
|---|---|---|---|---|---|---|
| rue (≈ 4-7 min) | 1,6 / 1,3 / 0,5 / 1,1 | 3 | 23 | 0,8 | 1,9 | 85 % |
| s1 | 4,8 / 5,6 / 3,8 / 4,2 | 15 | 35 | 4,6 | 5,4 | 51 % |
| s2 | 5,3 / 5,5 / 3,7 / 5,5 | 15 | 35 | 6,0 | 8,4 | 44 % |
| s3 | 8,2 / 4,7 / 6,0 / 4,8 | 15 | 30 | 7,2 | 7,0 | 30 % |
| s4 | 4,5 / 7,1 / 7,7 / 6,0 | 16 | 32 | 8,3 | 8,2 | 29 % |
| s6 (juste avant le boss) | 2,0 / 3,5 / 3,3 / 1,1 | 7 | 33 | 2,2 | 1,5 | 62 % |
| **boss (Dame)** | **19,3 / 16,8 / 19,6 / 18,9** | **32** | **58** | **13,3** | 0,9 | 20 % |

Par minute, graine 7 (d moyen / d max / tirs créés par s) : 0 : 0,1/3/0 · 1 : 2,1/11/2,0 · 2 : 5,9/34/3,9 · 3 : 0,8/20/1,4 · 4 : 5,0/33/5,0 · 5 : 6,6/20/7,1 · 6 : 4,2/33/6,4 · 7 : 0,1/3/0 · 8 : 5,0/30/5,1 · 9 : 9,0/28/8,9 · 10 : 4,6/21/6,1 · 11 : 4,7/18/6,4 · 12 : 14,3/35/10,6 · 13 (boss) : 18,3/46/11,5.

Lecture :
- **La montée salle par salle est réelle et douce** : 4,6 → 6,0 → 7,2 → 8,3 tirs créés par seconde de s1 à s4. Le « au max à chaque fois » de Tony n'est plus vrai dans le donjon.
- **Marche brutale au boss** : la pression moyenne est multipliée par **2,5 à 4** par rapport à s3/s4, et elle arrive **juste après la salle la plus calme du donjon** (s6 : 1-3,5). Contraste 1 → 19 en une porte.
- **Sauts brusques** : hausse de `d` d'au moins +25 en 2 s : 7 / 11 / 8 / 9 fois par partie (graines 7/3/11/21), typiquement 0 → 28-35 dans s1-s4 (rideau d'un tireur à couronne qui arrive sur un écran vide).
- **Creux** : 51 à 60 % du temps de partie sans aucun tir dangereux visible ; plus long calme total (ni tir ni ennemi) 17-19 s. La rue de départ occupe ~4-7 min à 0,5-1,6 tir dangereux visible en moyenne.

## Notes

| Critère | Note | Preuve |
|---|---|---|
| **A. Lisibilité balles + héros** | **4** | Jour : les chartreuses dangereuses (grosses, cernées, halo) se détachent nettement des cyan pâles traversables (`sc-melee-sang.r.png`, `acc7-pic-d34-s1-t140.r.png`). Ombre : cyan vifs sur sol rouge sombre, très lisibles (`sc-ombre-melee.r.png`). Losanges rouges = centre blanc + bord rouge : forme différente des gouttes de sang à ramasser (larmes rouge sombre, ~10 px), pas de confusion à taille réelle ; mais en Ombre les gouttes rouge sombre se perdent sur le sol rouge et les éclats de papier blanc/rouge (morceaux) font un bruit qui ressemble à de la mitraille. Héros toujours cerné de magenta, repérable. Marée dense (`cmp-05-rideau-dense.png`) : la nappe de sang couvre le héros. |
| **B. Fluidité réelle** | **4** | `fumee.mjs` 390×844 DPR 2, machine libre (charge 2,5) : **FUMÉE OK**, partie 60 i/s, pire image 17 ms ; `DETAIL=1` : mêlée Jour/Ombre, boss, t=300 à 60 i/s, Marée dense 53 i/s (pire 50 ms) ; rendu 5-6,6 ms/image sur PC. Machine libre, s4 et boss en temps réel : 60 i/s, 3 fenêtres sur 50 avec une image de 33-50 ms. Partie complète temps réel : médiane 60 i/s mais fenêtres à 12-28 i/s (pire 183-283 ms) **dès que la charge monte** (autre agent + mes robots) : sur un téléphone moyen, la marge est faible au boss et en Marée. 0 erreur console. |
| **C. Courbe de difficulté** | **3** | Montée progressive dans le donjon (tableau) — mais marche ×2,5-4 au boss juste après un creux, 7-11 sauts 0 → 30 en 2 s par partie, plus de la moitié du temps sans danger visible, début de partie très long et vide. Robots : 0 mort sur 5 parties ; débutant pouce gauche : 1 mort en 3 min (graine 3, tué par un seul tofu à 1:36), 1 cœur restant (graine 11). |
| **D. Cohérence du style** | **3** | Héros fin pixel art, démons tofu/chauves-souris peints façon cartoon gore, décor peint : ça tient ensemble. La **Dame (boss)** jure : gros bloc rouge en pixels agrandis, escaliers visibles (`acc7-boss-debut-t739.r.png`, `reel7-boss-debut.r.png`), à côté d'un héros net. Manettes et cadres en pixels gros grain, textes lisses : deux résolutions à l'écran. |
| **E. Retour de coup** | **4** | Sang à souhait, morceaux, « FRÔLÉ », « PASSE ! », « CONTRE-JOUR ! ×n », compteur de série ×1,25/×1,5, gel 0,06 s, chiffres de dégâts, flash. Son non vérifiable en headless (oscillateurs présents dans le code). Les chiffres s'empilent parfois en bouillie (« ×2 8! » sur la tête de la Dame). |
| **F. Clarté des menaces** | **4** | Écran de mort réel : « TUÉ PAR : TOFU MAUDIT - AU CONTACT » + leçon « POUCE DROIT : VISE ET FRAPPE. ILS NE MEURENT PAS SEULS. » (`deb3-mort1.r.png`) — utile et juste. Conseils dédiés par cause (losange rouge, balle claire/sombre, couronne), trait vers l'agresseur 0,7 s, premier coup offert avec bannière. Défaut : « BALLE CLAIRE / SOMBRE » ne correspond pas à ce que le joueur voit (cyan / vert-chartreuse). Boss : bannière de phase claire (« SOMBRE : FRAPPE EN JOUR »). |
| **G. Envie de rejouer** | **3** | Fin de partie riche (âmes, records, autel, barre de Jin, build). Mais un débutant passe ses 3 premières minutes dans la rue (graine 3 : 100 % du temps en rue ; graine 11 : entrée au donjon vers 2:40) avec « PARLER À MAMIE TSURU (À DROITE) » ; ~4-7 min avant la première vraie salle pour le robot. Le cœur du jeu (rideaux, bascule) arrive tard. |
| **H. Non-régression** | **5** | Les 11 captures de `vues.mjs --non-regression` reproduisent la référence du 01/12 (même état court ; `cmp-05`, `cmp-06`, `cmp-08`) ; robot de référence graine 7 : GAGNÉ, 0 mort (818 s, la liste dit ≈ 700 s) ; zoom auto 1,00 calme / 1,22-1,53 foule ; 0 erreur console ; fumée OK machine libre. (Une première capture 06 a montré le proto démons de l'autre agent : collision de port de débogage entre navigateurs, pas un défaut du jeu ; refaite, conforme.) |

Moyenne : **3,75**. Plus bas : C, D, G à 3.

## Autres constats
- **Héros loin du bord** : robots 0 % du temps à moins de 12 % d'un bord de la vue ; 3-9 % du temps dans le quart bas. Débutant dans la rue : 12 à 34 % du temps au-delà de 75 % de la hauteur (caméra bloquée au bas de la carte de la rue, `deb3-150s.r.png`) — acceptable, pas sous le pouce.
- **Textes qui se chevauchent** : (1) entrée du boss : la bannière « LA DAME AUX MILLE LANTERNES » s'écrit **par-dessus** la ligne « PHASE 1/3 - SOMBRE : FRAPPE EN JOUR » (`acc7-boss-debut-t739.r.png`) ; (2) écran de mort : « TOUCHE N'IMPORTE OÙ » coupé par le bas de l'écran, collé sous REJOUER (`deb3-mort1.r.png`) ; (3) « NIVEAU 6 ! » translucide sur un démon (`acc7-pic-d34-s1-t140.r.png`) ; (4) chiffres de série superposés (« ×2 8! »).
- Débutant pouce gauche seul : la bannière « AÏE ! ILS MORDENT » et l'écran de mort lui disent exactement quoi faire : bon tutoriel par la douleur.

## Les 3 problèmes les plus importants
1. **Marche du boss (×2,5-4) précédée d'un creux.** s6 = 1-3,5 tirs dangereux visibles, puis Dame = 17-20 en moyenne, p90 32, pics 44-58.
   *Correctif* : phase 1 de la Dame calée sur le p90 de s4 (≈ 10-12 visibles, ≈ 8 tirs/s), phase 2 ≈ 14, la phase 3 actuelle seulement en dernier tiers ; et une vague de montée dans s6 (ou le couloir) pour que la courbe arrive au boss à ~10, pas à 2.
2. **Sauts 0 → 30 en 2 s et moitié du temps vide.** Les rideaux des tireurs à couronne tombent sur un écran calme ; 51-60 % du temps sans danger, rue de départ quasi vide pendant 4-7 min.
   *Correctif* : file d'attente des tireurs d'élite (un rideau à la fois, densité qui monte sur 2-3 s, pas de rideau si `d` est déjà > 15 ni comme premier tir de la salle) ; remplir les couloirs avec 1 tireur simple ; raccourcir la rue (première salle de combat avant 2 min, quête Mamie Tsuru plus près du départ).
3. **Finition de l'écran : textes superposés + Dame en gros pixels.** Bannière du boss sur la ligne de phase, « TOUCHE N'IMPORTE OÙ » coupé, chiffres empilés, boss au grain grossier à côté du héros fin.
   *Correctif* : une seule case de bannière en haut avec file (la ligne de phase attend la fin du titre ou passe sous la barre de vie) ; décaler verticalement les chiffres qui se recouvrent ; remonter « TOUCHE N'IMPORTE OÙ » au-dessus des boutons ; repeindre la Dame à la résolution du héros (ou la lisser comme les démons peints). En plus : écrire « BALLE CYAN / BALLE VERTE » au lieu de « CLAIRE / SOMBRE » sur l'écran de mort.
