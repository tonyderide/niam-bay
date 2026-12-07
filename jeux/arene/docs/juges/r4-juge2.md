# Tour 4 — Juge 2 (aveugle) — `protos/fluide/v4-r4.html`

Captures (les miennes uniquement) : `/tmp/claude-1000/-home-tony/2c25ff3c-37a9-4b0e-a8fd-9600199a4cb4/scratchpad/juge2-r4/`
- taille réelle 390×844 DPR 2 parmi 103–118 balles : `ombre1.png`, `ombre2.png`, `jour1.png`, `jour2.png`, `reel.png` (côte à côte, échelle 1)
- séquences en jeu, 24 images autour du héros : `gO_c.png` (ombre), `gJ_c.png` (jour)
- sprite brut du héros (toile `hctx`) et silhouette noire pure : `sheet9.png`/`sil9.png`, `sheet5.png`/`sil5.png`
- derrière le pilier central : `pil.png` ; touché (40/120/260/500 ms) : `hits.png`
- visages (face, 3/4, chapeau incliné, dos) : `faces.png`
- planche : `catL1..18.png` (les 18 pages, 106 animations), montages `plL1..6.png` ; séquences de 16 images : `s1_*.png` (attente), `run.png`, `roll.png` + `roll_zoom.png`, `cut1.png`, `hitface.png`

Note : la taille du héros à l'écran n'est pas notée (choix de Tony). Les i/s ne sont pas notés.

## Notes

| # | Critère | Note | Preuve |
|---|---|---|---|
| 1 | Lisibilité taille réelle, ombre | **5** | `ombre1/2.png`, `reel.png` : le liseré braise de 1 px détache le héros du sol violet, même avec 118 balles. Les balles vertes passent devant le chapeau sans le cacher (`gO_c.png`). |
| 2 | Lisibilité taille réelle, jour | **4** | Chapeau noir et hakama sur dalle beige : contraste fort (`jour2.png`). Mais en jour il n'y a pas de liseré : la cape rouge se fond dans le pilier rouge et or (`reel.png`, à droite), et la lame blanc-jaune devient pâle sur le beige. |
| 3 | Silhouette en noir pur | **4** | `sil9.png`, `sil5.png` : le kasa conique se reconnaît toujours, la cape fait des triangles nets et la lame dépasse dans 12 images sur 16. Dans 2 à 4 images, la lame verticale disparaît dans le torse ou devient un bâton planté dans le chapeau. Derrière le pilier, la silhouette plate avec liseré braise et lame claire se lit bien (`pil.png`). |
| 4 | Couleurs du héros confondables avec les balles | **4** | Le héros n'a ni cyan ni vert (aucune confusion avec les anneaux). Le seul voisinage est avec les losanges rouges à cœur blanc : rouge de la cape, pointe blanc chaud de la lame et étincelles orange de 2 px. La forme et la lueur des losanges les séparent quand même (`ombre1.png`, `hits.png`). |
| 5 | Sabre lisible à chaque image | **3** | La lame est lisible dans la plupart des images, mais pas à chaque image. Elle est cachée par la cape (`gJ_c.png`, rangée 2 n° 6 ; planche n° 10 « réajuste la cape »). Une lame verticale blanche traverse le chapeau (`gJ_c.png`, rangée 3 n° 5 ; `hits.png`, en haut à droite). Sur le beige du jour, la lame a peu de contraste. |
| 6 | Fidélité au design B | **3** | Points fidèles : kasa noir à bord or, œil unique de braise, masque noir, manches et jambières crème, nodachi chauffé à blanc, arc de coupe braise. Écarts : (a) la **cape** est rouille ou orange uni, sans le dégradé rouge → orange → or aux pointes ni les reflets jaunes du design. En ombre elle tire franchement sur l'orange, pas sur le rouge. (b) Le kasa est à peu près large comme les épaules, alors que dans B il domine et déborde largement. (c) Les proportions sont élancées, pas trapues et « chibi » comme dans B. (d) La bande rouge du visage est réduite à un col. |
| 7 | Vie (chaque image diffère) | **4** | En attente, sur 16 images, la cape ondule et change à chaque image, la respiration et l'éclat du bord du chapeau varient (`s1_0.png`). Le chapeau bouge peu et l'œil ne cligne pas visiblement dans l'échantillon. |
| 8 | Animations (~100, distinctes, lisibles sur la planche) | **4** | 106 animations sur 18 pages, toutes rendues sans erreur console. Les séquences de course, roulade (chapeau qui bascule en disque), 6 coupes, chutes et victoires sont vraiment distinctes. Mais sur une image fixe, environ 15 idles (« garde », « regarde autour », « change d'appui », « roule les épaules », « inspecte la lame »…) se ressemblent beaucoup. |
| 9 | Qualité du pixel art | **3** | La grille est homogène et les contours sont propres en pose. Trois défauts : (a) l'ombrage de la cape fait des bandes diagonales parallèles, un aspect de « rendu 3D aplati » (`run.png`, `gJ_c.png`). (b) La roulade en milieu de mouvement devient de la bouillie : disque de chapeau, cape et membres emmêlés, deux ellipses noires superposées (`roll_zoom.png`). (c) La traînée de coupe a des blocs orange en forme de couperet (`cut1.png`, images 4 et 13). |
| 10 | Charme | **4** | Le rônin a de la prestance : la cape qui claque, le flash blanc quand il est touché (`hits.png`), le chapeau qui roule. On a envie de le jouer, mais il est plus « garde rouge sobre » que la braise flamboyante de B. |

**Moyenne : 3,8.** Critères sous 4 : 5, 6, 9.

## Les 3 défauts les plus visibles (par ordre)

1. **Cape trop terne et pas assez « braise », écart avec B (critères 6 et 10).** La cape est rouille uniforme, sans dégradé et avec des pointes sombres. En ombre elle vire à l'orange.
   *Correction :* rampe de 4 tons dans l'ordre racine → pointes : rouge `#8e2818` → `#c8401c` → orange `#f08a2a` → or `#ffd34a` sur les 2 ou 3 derniers px des pointes, plus un reflet jaune clair sur le pli supérieur. Garder la teinte rouge de la racine identique en ombre et en jour.

2. **La lame se perd ou se plante dans le chapeau (critère 5).** Quand la lame est verticale, elle passe devant le kasa (un trait blanc sur le chapeau) ou derrière la cape.
   *Correction :* en profondeur, dessiner toujours le chapeau par-dessus la lame quand celle-ci entre dans sa zone. Quand le recouvrement par la cape dépasse 50 %, tracer la partie cachée de la lame avec un liseré sombre (contour 1 px `#2a0e0a`) par-dessus la cape. En jour, ajouter un contour sombre d'1 px à la lame pour qu'elle reste lisible sur le beige.

3. **Pixel art en mouvement : bandes de la cape, roulade en bouillie, traînée en couperet (critère 9).**
   *Corrections :*
   - Réduire l'ombrage de la cape à 2 aplats (clair et sombre) avec un seul pli, au lieu des bandes diagonales.
   - Pour la roulade, remplacer les images du milieu par une boule dessinée : chapeau en disque, cape enroulée, sans membres visibles.
   - Lisser la traînée de coupe en un croissant continu, sans les blocs carrés en bout d'arc.
   - En bonus, élargir le kasa de 4 à 6 px de chaque côté pour retrouver la domination du chapeau dans B.
