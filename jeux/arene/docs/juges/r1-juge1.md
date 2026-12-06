# Tour 1 — juge 1 — héros B « Rônin de braise » (v4-r1.html)

Jugé à l'aveugle (ni v4-notes.md ni rapport du constructeur lus). Version figée `protos/fluide/v4-r1.html`, lancée par moi en headless, profil temporaire, carte graphique active (ANGLE Vulkan, Intel Iris Xe, `2d_canvas=enabled`), console : aucune erreur sur toutes mes exécutions.

Mes captures (toutes dans `/tmp/claude-1000/-home-tony/2c25ff3c-37a9-4b0e-a8fd-9600199a4cb4/scratchpad/juge1/`) :
- `jour-large/` et `ombre-large/` : 36 images chacune, portrait 390×844 DPR 2, partie automatique, une image toutes les 0,67 s (≈ 24 s de jeu, 52 à 135 balles à l'écran). Planches : `jour-large-planche.png`, `ombre-large-planche.png` ; recadrages du héros : `jour-heros-x1.png`, `ombre-heros-x1.png`.
- `jour-dense/`, `ombre-dense/` : 48 images toutes les 0,05 s (mouvement) ; planche `jour-dense-heros.png`.
- `anims-p1.png` … `anims-p6.png` : catalogue 1280×720 DPR 2.
- `strip-p1/ -p2/ -p4/ -p5/` : catalogue image par image ; bandes `bande-p1-idles.png`, `bande-p2.png`, `bande-p4-coupes.png`, `bande-p5.png` ; silhouette seuillée en noir `silhouette-p1.png` (seuillage approximatif fait par moi, pas un rendu du jeu).

Limites de mon jugement : je n'ai pas mesuré les i/s (rôle de l'arbitre ; mes séquences sont en pas manuel). Je n'ai regardé en mouvement que 16 animations sur 106 (4 par page sur les pages 1, 2, 4, 5) ; les autres sont jugées sur une image fixe par animation.

## Notes

| # | Critère | Note | Preuve |
|---|---|---|---|
| 1 | Lisibilité parmi les balles, ombre | **4** | `ombre-heros-x1.png` : le liseré orange détache bien le corps noir du sol violet, les balles vertes et cyan passent devant sans se confondre. Perd un point : derrière un pilier le héros devient un fantôme translucide brun sur brun (images 19 à 23 sur 36, voir `ombre-large/00019.jpg`). |
| 2 | Lisibilité parmi les balles, jour | **3** | `jour-heros-x1.png` : très bon à découvert, mais 8 images sur 36 (28 à 35) le montrent à demi effacé sous le pilier rouge — cape rouge sur pilier rouge, on ne sait plus où il est alors que les balles continuent d'arriver. |
| 3 | Silhouette en noir pur | **3** | `silhouette-p1.png` : sabre net, chapeau reconnaissable mais petit (à peine plus large que les épaules). La cape à l'arrêt n'est qu'une languette sur un côté. De dos ou penché, le chapeau devient un disque qui avale la tête (`jour-heros-x1.png`, images 1 et 10). |
| 4 | Aucune couleur confondable avec les balles | **4** | Aucun cyan ni vert sur le héros dans mes 168 images de jeu. Réserves : l'éclair « touché » jaune pâle (`ombre-heros-x1.png`, image 27) est proche du cœur des balles vertes ; les grands arcs de coupe blanc-crème recouvrent des balles entières (`ombre-heros-x1.png`, images 6 et 12). |
| 5 | Sabre lisible à chaque image | **3** | Lisible et long quand il est sorti, mais absent ou masqué par le corps/la cape dans environ 1 image de jeu sur 5 (`ombre-heros-x1.png` images 14, 16, 18, 26 ; `jour-heros-x1.png` images 5, 14, 23). Un fourreau sombre à la hanche se lit comme un second bâton (`jour-heros-x1.png`, image 16). |
| 6 | Fidélité au design B | **3** | Palette, liseré or du kasa, cape braise, lame chauffée : présents. Mais proportions changées (personnage élancé aux longues jambes au lieu du petit trapu de `proposition-B.png`), kasa nettement plus petit que sur le design (où il déborde tout le corps), œil de braise jamais visible à taille réelle, anneau au sol en tirets fins au lieu de l'anneau rose plein. |
| 7 | Vie : chaque image diffère | **4** | `bande-p1-idles.png` : la cape bat, le chapeau penche, le buste bouge d'une image à l'autre. La respiration seule (ligne 1) reste très discrète, l'œil ne participe pas. |
| 8 | Animations ~100 distinctes et lisibles | **3** | 106 annoncées et affichées (`anims-p1..p6.png`). Sur la planche fixe, beaucoup sont indiscernables : 19-21, 25-27, 31-33 (`anims-p2.png`), 56-58 (`anims-p4.png`), 103-105 (`anims-p6.png`) montrent la même pose debout. En mouvement, les coupes se distinguent bien par leurs arcs (`bande-p4-coupes.png`), les attentes beaucoup moins (`bande-p2.png`). |
| 9 | Qualité du pixel art | **3** | Contour et palette tenus à découvert. Défauts : pastille grise translucide plaquée en permanence sur le torse (toutes les images de `jour-heros-x1.png`), transparence lissée sous les piliers qui fait de la bouillie, anneau au sol vectoriel fin mêlé à des pixels épais, jambes en « boudins » sans genoux lisibles. |
| 10 | Charme | **4** | En mouvement la cape et les arcs de braise donnent envie (`jour-dense-heros.png`). Il manque un visage : sans l'œil de braise et avec un petit chapeau, le personnage est plus « bonhomme générique à cape » que rônin. |

**Moyenne : 3,4** — critère d'arrêt non atteint (six critères sous 4).

## Les 3 défauts les plus visibles

1. **Le héros s'efface derrière les piliers** (critères 1, 2, 9). 8 images sur 36 en jour, 5 sur 36 en ombre.
   Correctif : ne plus rendre le héros translucide. Soit dessiner le héros opaque par-dessus le pilier quand il passe derrière, soit rendre le pilier translucide (≈ 35 % d'opacité dans un rayon autour du héros) et garder le héros, son liseré orange et l'anneau à 100 %. Vérifier avec une séquence qui traverse un pilier dans chaque monde.

2. **Chapeau trop petit et visage absent : la silhouette n'est pas celle du design B** (critères 3, 6, 10).
   Correctif : élargir le kasa à environ 1,6 fois la largeur des épaules (comme `proposition-B.png`), raccourcir les jambes d'environ 20 % pour retrouver le gabarit trapu, et poser l'œil de braise (2×1 pixels orange vif + 1 pixel clair) visible de face et de trois quarts. Donner à la cape un volume au repos (jusqu'à mi-cuisse, des deux côtés) au lieu de la languette latérale.

3. **Sabre masqué une image sur cinq, et pastille grise sur le torse** (critères 5, 9).
   Correctif : dessiner la lame en dernier (par-dessus cape et corps) avec son contour sombre d'un pixel, dans toutes les poses, y compris de dos ; raccourcir ou supprimer le fourreau de hanche tant que la lame est sortie. Retirer la pastille translucide du torse, ou la remplacer par un point net de 2×2 pixels d'une couleur de la palette, affiché seulement quand c'est utile (zone de touche).

Secondaire : fusionner ou différencier franchement les attentes quasi identiques (19-21, 25-27, 31-33, 56-58, 103-105) par une pose-clé exagérée lisible sur une seule image ; éloigner l'éclair « touché » du jaune-vert (blanc pur ou rouge).
