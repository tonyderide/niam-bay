# Tour 3 — Juge 1 — héros B « Rônin de braise »

Version jugée : `protos/fluide/v4-r3.html`, lancée sans écran (Brave, profil temporaire, carte graphique, avance manuelle `__avance`), 390×844 à densité 2. Je n'ai lu ni les notes du constructeur ni les rapports précédents. Taille du héros non notée (choix de Tony). Fluidité non notée (machine chargée). Console : aucune erreur sur les 11 lancements.

Preuves : `/tmp/claude-1000/-home-tony/2c25ff3c-37a9-4b0e-a8fd-9600199a4cb4/scratchpad/juge1-r3/` (planches `pl-*.png`, catalogue `cat/`, zooms `v34/` et `visage/`).

## Notes

| # | Critère | Note | Preuve |
|---|---|---|---|
| 1 | Lisibilité parmi les balles, ombre | **4** | `pl-jeu-ombre*.png`, `jeu-ombre-4.png` : liseré orange continu, chapeau et lame se détachent du violet à 100–120 balles. Le pantalon gris-noir reste la zone la plus faible ; les balles passent devant le buste et la lame sans la masquer plus d'une image. |
| 2 | Lisibilité parmi les balles, jour | **4** | `pl-jeu-jour*.png`, `jeu-jour-3.png` : très lisible sur les dalles. Deux réserves : la cape rouge devant les piliers rouges (même teinte, seul le liseré sépare) et les balles-losanges rouges collées à la cape (`jeu-jour-3.png`, `pl-touche-jour-1.png`). |
| 3 | Silhouette en noir pur | **4** | `pl-noir.png` : chapeau conique et lame reconnus dans toutes les poses debout. La cape ne se lit pas en attente de face (masse « ourson » compacte) ni en course vers le haut ; la roulade est une boule sans chapeau identifiable. |
| 4 | Aucune couleur confondable avec les balles | **4** | Mesure sur le calque du héros, 580 images (attente, course, roulade, coupe, jour et ombre) : 0 pixel cyan, 0 pixel vert. Je retire un point parce que le jeu tire aussi des losanges rouges à halo rouge, de la teinte exacte de la cape. |
| 5 | Sabre lisible à chaque image | **4** | Lame blanche-orange visible dans toutes les suites debout (`pl-coupe1-jour.png`, `pl-course2-droite-jour.png`, `pl-pilier-*.png` : elle reste claire même derrière le pilier). Perdue ou réduite à un trait de 6–8 px dans 3–4 images de roulade (`pl-roulade-ombre.png`, `pl-c-face-roulade-ombre.png`). |
| 6 | Fidélité au design B | **4** | Kasa noir à liseré or, œil de braise unique, col rouge, avant-bras et guêtres os, ceinture rouge à boucle or, nodachi chauffé à blanc, cape rouge→orange aux pointes : tout y est (`pl-v34-jour.png`). Écarts : personnage plus élancé et raide que le trapu du dessin, pointes de cape orange plutôt qu'or, cape souvent réduite à une languette latérale de face. |
| 7 | Vie : chaque image diffère | **5** | 120/120 images d'attente distinctes, 90/90 en course, 40/40 en roulade, 40/40 en coupe, 0 image identique à la précédente, dans les deux mondes. Cape, bord du chapeau et souffle bougent (`pl-face-attente-jour.png`). |
| 8 | Animations (~100, distinctes, lisibles sur planche) | **4** | 106 annoncées, 18 pages vues à 4 instants (`cat/m*.png`). Coupes 1–6, iaï, chutes, relèves, victoires, provocations nettement différentes. Faiblesse : une dizaine d'attentes (8, 20, 21, 27, 43, 56, 57, 58, 78, 81, 95) sont indiscernables de l'attente n°1 sur une image arrêtée ; il faut les voir bouger. |
| 9 | Qualité du pixel art | **3** | Contours nets, 0 pixel semi-transparent, mais : jambes fondues en un bloc en course de face ; œil dessiné dans le disque du chapeau quand il bascule ; bras arrière en « crochet » gris posé sur la cape en profil gauche (`pl-visage-jour.png`, 3e colonne) ; fantômes de roulade en fil de fer orange brouillons ; coupe verticale dure mi-corps au passage du pilier (`pl-pilier-jour.png`, image 3) ; 56 couleurs sur le héros contre ~24 dans la palette du design. |
| 10 | Charme | **4** | À taille réelle en plein jeu il a de l'allure : chapeau, lame de braise, cape qui claque, coupes avec traînée. La course vers la caméra et la roulade cassent l'envie. |

Moyenne : **4,0**. Seuil « réussi » non atteint (critère 9 sous 4, moyenne sous 4,3).

## Les 3 défauts les plus visibles

### 1. Course vers la caméra : il sautille sur une jambe
`pl-c-face-course-jour.png`, `pl-c-face-course-ombre.png` (14 images consécutives). Les deux cuisses forment un seul bloc noir en « jupe » ; un seul tibia blanc dépasse à la fois ; les bras restent collés aux hanches ; la lame est figée à l'horizontale ; le buste ne tourne pas. C'est la direction la plus fréquente en écran portrait.

Corrections :
- séparer les cuisses par une ligne sombre de 1 px (ou 2 px de sol visible) entre les jambes ;
- genou levé plus bas à l'écran et pied avant grossi de 1–2 px (raccourci), pied arrière remonté et plus petit, les deux visibles ;
- balancer les avant-bras os en opposition (±4 px vertical) ;
- faire osciller la lame de ±8° et le buste de ±1 px latéral au rythme des pas ;
- laisser la cape déborder des deux côtés des épaules, pas seulement à droite.

### 2. Chapeau basculé : l'œil se retrouve « sur » le chapeau, et bras-crochet de profil
`pl-touche-jour-1.png` (images 5 à 10), `pl-touche-jour-5.png`, `pl-v34-jour.png` (3e et 4e vignettes), catalogue 14, 29, 83. Dès que le kasa penche vers la caméra, on voit un disque noir cerclé d'or avec un rectangle jaune au milieu : une poêle avec un œil, plus de tête. En profil gauche, le bras arrière sort en crochet gris sur la cape.

Corrections :
- limiter l'inclinaison du chapeau à ~35° dans les réactions de coup ;
- au-delà d'un seuil, masquer l'œil ou dessiner le bloc visage + col rouge sous le bord, jamais au centre du disque ;
- tracer le bras arrière derrière la cape, ou le rendre en couleur os avec contour pour qu'il se lise comme un bras.

### 3. Roulade : boule illisible entourée de fils orange
`pl-roulade-ombre.png`, `pl-c-face-roulade-ombre.png`, `pl-face-roulade-jour.png`. Les images rémanentes sont des contours filaires fins et tremblés qui s'empilent (jusqu'à 3 superposés) ; le corps devient un disque noir + lambeaux rouges ; la lame disparaît ou pointe au hasard. Le design B montrait une roulade opaque, chapeau en avant, cape en queue et 3 traits de vitesse.

Corrections :
- remplacer les contours filaires par 2 silhouettes pleines aplat rouge sombre (une seule couleur, sans contour), ou par 3 traits de vitesse horizontaux comme sur le design ;
- garder la cape en une seule traîne derrière le corps ;
- plaquer la lame le long du corps avec un reflet blanc de 3 px à chaque image.

Hors classement : les balles-losanges rouges ont la teinte de la cape (critère 4) — les passer en magenta/blanc ou cercler la cape d'or quand une balle rouge est à moins de 30 px.
