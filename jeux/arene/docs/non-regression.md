# Kagé — liste de non-régression des mécaniques

À relire avant chaque livraison, avec `jeu/outils/fumee.mjs` (carte graphique, fps) et le robot de référence.

**Captures de comparaison :** `node jeu/outils/vues.mjs --non-regression [dossier]` (depuis `jeux/arene/`, 1661×650, profil temporaire) écrit une image par mécanique dans `jeu/captures/non-regression/` (référence du 01/12) et imprime l'état court (`document.title`) de chacune. Pour comparer une version : la lancer vers un autre dossier, puis regarder les paires côte à côte ; l'état court doit être identique tant que la simulation n'a pas été touchée (ennemis, tirs, zoom, animation).

| # | Mécanique | Ce qui doit rester vrai | Adresse de démonstration | Capture |
|---|---|---|---|---|
| 1 | Bascule Jour / Ombre | Espace (ou bouton soleil-lune, ou tape brève à droite) change de monde ; le décor, les démons, les habitants et les tirs changent d'apparence ; la bascule coûte du sang hors essai | `?lieu=melee&t=2&fige=1` puis `&ombre=1` | `01-bascule-jour`, `02-bascule-ombre` |
| 2 | Onde de bascule | La bascule part du héros en cercle (0,5 s) ; chaque meuble change quand l'onde le touche | `?lieu=melee&t=2&onde=.45&fige=1` | `03-bascule-onde` |
| 3 | Traverser les tirs de sa couleur | Un tir de la couleur du héros (clair = cyan au Jour, sombre = chartreuse en Ombre) le traverse et nourrit la furie ; ces tirs sont dessinés petits et pâles, sans halo ; les autres sont gros, cernés, avec halo ; rouge (losange) touche toujours | `?lieu=melee&immortel=1&t=6&fige=1` | `06-point-impact` (cyan pâles = traversables, chartreuse = dangereux) |
| 4 | Rideaux de balles | Les tireurs d'élite (couronne rouge) tirent des rideaux avec une brèche ; la Marée enchaîne montée, pic, accalmie | `?essai=maree&auto=1&t=40&fige=1`, `t=75` | `04-…`, `05-rideau-dense` |
| 5 | Point d'impact visible | Disque de 3 px en (h.x, h.y−11), affiché dès que plus de 4 tirs dangereux sont à moins de 85 px ; même taille à l'écran quel que soit le zoom | `?lieu=melee&immortel=1&t=6&fige=1` | `06-point-impact` |
| 6 | Zoom automatique | 0,95-1,0 au calme, recule avec la foule et les balles menaçantes (≤ 1,6), se rapproche seulement après 1,3 s de calme ; `zoom=` dans l'état court | `?lieu=rue&t=3&fige=1` (≈1,0) et `?lieu=melee&auto=1&t=12&fige=1` (≈1,3) | `07-zoom-auto-calme`, `08-zoom-auto-foule` |
| 7 | Roulade | Maj (ou clic droit, tape brève à gauche, bouton du bas à droite) : roulade avec invulnérabilité courte et temps de recharge (bouton pâle pendant `roulCd`) ; la marionnette roule sur elle-même | `?montre=anims` (les 48 animations, roulade comprise) | `09-roulade` |
| 8 | Cartes de niveau | À la montée de niveau, trois cartes au choix (touches 1-3 / clic / toucher), évolutions des armes | `?montre=cartes` | `10-cartes-niveau` |
| 9 | Écran-titre | Titre lisible, rien de tactile sur ordinateur | `?montre=titre` | `11-titre` |
| 10 | Manettes tactiles | Sur ordinateur (souris/clavier) : aucune manette affichée tant qu'aucun doigt n'a touché l'écran ; sur téléphone (pointeur grossier) : montrées d'emblée avec « BOUGER » / « VISER = FRAPPER » ; au premier toucher elles réapparaissent partout ; `?tactile=1|0` force | `MOBILE=1 [TOUCHE=1] node jeu/outils/vues.mjs dossier 844 390 nom='?lieu=rue&t=1'` | `jeu/captures/tactile/` |

## Contrôles automatiques à lancer aussi
- `node jeu/outils/fumee.mjs` : statique (correctif `willReadFrequently`), carte graphique réelle, fps ≥ 50, pire image ≤ 100 ms, page qui répond, aucune relecture `getImageData` sur une toile en mémoire graphique. `DETAIL=1` ajoute les coûts par lieu.
- Robot de référence : `kage.html?auto=1&graine=7&tt=1000` doit finir **GAGNÉ** (≈ 700 s de jeu, 0 mort) : `node croquis/src/cap.mjs "jeu/kage.html?auto=1&graine=7&tt=1000" /tmp/robot.png 844 390` puis lire l'état (titre `fin`, `morts=0`).

## Ce que les captures ne prouvent pas
Une image figée ne montre ni la sensation (inertie, durée de la roulade, temps de recharge), ni le toucher réel d'un téléphone : à jouer quelques secondes à la main après chaque changement de `10-heros.js`, `02-ecran-entrees.js` ou `13-maree.js`.
