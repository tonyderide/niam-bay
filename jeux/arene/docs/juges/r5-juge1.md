# Tour 5 : juge 1 (aveugle)

Version jugée : `protos/fluide/v4-r5.html`, identique octet pour octet à `index.html` (vérifié avec `cmp`). Je n'ai lu ni notes, ni rapports, ni avis des autres juges, ni captures existantes.
Mes captures (390×844, DPR 2, pas manuel) : `/tmp/claude-1000/-home-tony/2c25ff3c-37a9-4b0e-a8fd-9600199a4cb4/scratchpad/juge1-r5/` (planches de contact dans `planches/`).
Scénarios joués : parties automatiques jour et ombre (10 plein écran + 14 images d'affilée), silhouette en noir pur (attente, 4 directions de course, roulade, coupe), derrière un pilier, touché (5 coups), gros plans du visage dans 5 orientations (attente et course, chapeau incliné en profil), suites de 12 à 16 images (attente, course vers la caméra, course de côté, course vers le haut et en diagonale, roulade, coupes 1-2-3, coupe vers le bas et vers le haut, dos) et les 18 pages du catalogue à 4 instants chacune.
**Console : aucune erreur** sur tous les scénarios.
**i/s : non mesuré** (charge de la machine entre 7,2 et 8,4 au moment de mesurer, d'autres agents tournaient). Le « 60 i/s » du HUD est en pas manuel, il ne prouve rien.

## Notes

| # | Critère | Note | Preuve |
|---|---|---|---|
| 1 | Lisibilité parmi les balles, ombre | **5** | `jeu-ombre-*.png` : le liseré braise et la cape rouge et or ressortent nettement sur le violet. Le héros n'est jamais perdu parmi 100 à 130 balles, même chevauché par une balle cyan (`suite-auto-ombre`). |
| 2 | Lisibilité parmi les balles, jour | **5** | `jeu-jour-*.png` : le chapeau noir à bord doré est la tache la plus sombre de l'écran, donc on le trouve d'un coup d'œil. Derrière le pilier rouge, il reste lisible grâce à la silhouette sombre à liseré orange (`pilier-jour-plein-5`). |
| 3 | Silhouette en noir pur | **4** | Course et coupe excellentes (chapeau, nodachi, cape : `planches/noir-course-droite`, `noir-coupe`). En revanche, au milieu de la roulade (images 4 à 7 de `noir-roulade`), on ne voit qu'une boule informe, sans chapeau ni sabre. |
| 4 | Aucune couleur confondable avec les balles | **5** | Mesure sur le canvas du héros, 660 images (attente, course, roulade, coupe, jour et ombre) : **0 px cyan, 0 px vert**. |
| 5 | Sabre lisible à chaque image | **4** | En ombre, la lame chauffée est parfaite. **De jour, elle est blanc crème avec un contour fin sur un sol beige** (`course-droite-jour`, `suite-auto-jour`) : on la lit, mais beaucoup moins que sur la planche B, où elle est rayée orange et blanc. Elle disparaît aussi pendant le milieu de la roulade. |
| 6 | Fidélité au design B | **4** | Respecté : kasa noir à bord or, cape rouge vers or aux pointes (vue de dos `visage/jour-dos-corps` très proche de B), bras bandés crème, ceinture rouge, liseré braise. Écarts : (a) l'œil de braise n'existe que de face. En profil et de trois quarts, sous le chapeau, il n'y a qu'un vide noir (`planches/visage-ombre`, `corps-jour`), alors que B le montre de trois quarts. (b) Pendant la course de côté, la cape n'est qu'un petit rabat ou des taches rouges sur le dos, pas la longue traîne de flammes horizontale de « COURSE » sur B. (c) Le bandeau rouge du masque de B est réduit à un col. |
| 7 | Vie : chaque image diffère | **5** | Mesure : attente 120 images sur 120 distinctes, course 90 sur 90, roulade 40 sur 40, coupe 40 sur 40, 0 image identique à la précédente. Visuellement, la cape ondule et la pointe or bat (`face-attente-ombre`). |
| 8 | ~100 animations distinctes et lisibles sur la planche | **3** | Le catalogue annonce 106 animations, mais beaucoup sont **indiscernables à l'échelle de la planche** : 25 « époussette l'épaule », 27 « change d'appui », 30 « sautille », 1 « attente », 19, 22 et 32 montrent toutes la même pose de face, sabre bas à gauche. Pire, sur `cat4-p11` (4 instants), **les coupes 1, 2, 4 et 5 ne montrent aucun arc** : elles ressemblent à de l'attente. Seules les coupes 3 et 6 sont lisibles. En jeu, coupe1/2/3 ont bien leurs arcs, donc c'est le catalogue (cadrage ou instants) et l'exagération des poses qui manquent. |
| 9 | Qualité du pixel art | **4** | Contours propres, palette tenue (56 à 60 couleurs, 0 px semi-transparent). Zones en bouillie : la boule rouge de la roulade, la cape fouettée en grands triangles rouges plats sans valeur (`suite-auto-jour` images 5 à 7), et le dos de trois quarts en course, fait de taches rouges et noires difficiles à lire (`visage-ombre`, ligne du bas). |
| 10 | Charme | **4** | Le personnage a une vraie présence : chapeau, flash blanc quand il est touché (`touche-ombre-4`), grand croissant de coupe vers la caméra (`face-coupe-ombre`). Sans regard de côté, il paraît un peu sans visage et moins « rônin vivant » que B. |

Moyenne : **4,3**. Un critère sous 4 (n° 8).

## Les 3 défauts les plus visibles (par ordre)

1. **Animations du catalogue qui se confondent** (critère 8). Les coupes 1, 2, 4 et 5 sans arc visible, et une dizaine d'attentes ou de gestes à la même pose de face, sabre bas.
   Correction : donner à chaque animation une pose clé avec sa propre silhouette, exagérée (bras levé, buste penché, sabre à un autre angle), et la tenir au moins 8 images. Afficher systématiquement l'arc braise sur toutes les coupes, avec une forme propre à chacune (estoc = trait droit, montante = croissant vertical, revers = croissant inversé). Caler les instants du catalogue sur la pose clé.
2. **Visage vide hors vue de face** (fidélité, charme). En profil, de trois quarts et en course, il n'y a qu'un noir sous le bord du chapeau.
   Correction : dans toutes les orientations sauf le dos, dessiner l'œil de braise (2 px orange et jaune) et 1 à 2 px du bandeau rouge sous le bord, décalés vers la direction du regard, comme sur le zoom ×4 de B.
3. **Cape en course de côté et lame de jour** (fidélité, sabre). En course de côté, la cape n'est qu'un petit rabat ou des taches sur le dos, sans la traîne de flammes de B. La lame est blanc crème, avec peu de contraste sur le sable.
   Correction : en course de côté ou en sprint, étirer la cape en traîne horizontale derrière le héros (3 à 4 bandes rouge, orange, or, pointes déchiquetées), avec 2 tons d'ombre pour éviter les aplats plats. De jour, ajouter un liseré sombre de 1 px et un cœur orange à la lame, comme la lame rayée de B.

Moins grave : roulade réduite à une boule sans chapeau ni sabre au milieu du mouvement ; garder le bord du chapeau ou la pointe du sabre visible à chaque image.
