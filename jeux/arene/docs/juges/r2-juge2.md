# Tour 2 — Juge 2 — héros B (« Rônin de braise »), `protos/fluide/v4-r2.html`

Jugé le 06/12/2026, en aveugle (ni notes du constructeur, ni rapports du tour 1, ni captures existantes).
Référence : `fable-heros/proposition-B.png`. La taille à l'écran (choix de Tony) n'est pas notée. Les i/s ne sont pas notées (machine chargée).

## Méthode

- Brave sans fenêtre, profil temporaire, carte graphique (ANGLE/Vulkan), pas manuel (`?pas=manuel`, `window.__avance`), 390×844 DPR 2.
- Pilote : `/tmp/claude-1000/-home-tony/2c25ff3c-37a9-4b0e-a8fd-9600199a4cb4/scratchpad/juge2-r2/juge.mjs` ; toutes les preuves sont dans ce même dossier (noté `…/juge2-r2/` ci-dessous).
- Parties automatiques (`?auto=1`) jour et ombre, 100 à 133 balles à l'écran : `jour-balles-0..6.png`, `ombre-balles-0..6.png`, vues taille réelle `reel-jour.png`, `reel-ombre.png`.
- Séquences de 12 à 16 images : repos, course (4 directions), roulade, coupe, touché (`planche-*.png`), avec la toile du héros seule sur gris (`*-brut.png`) et en noir pur (`*-silh.png`).
- Touché **réellement provoqué** : héros immobile jusqu'à ce qu'une balle le frappe (3 fois par monde), `planche-j-touche0..2.png`, `planche-o-touche0..2.png`.
- Héros derrière un pilier, 4 positions × 2 mondes : `zoom-piliers.png`.
- Repos dans les 4 orientations × 2 mondes : `zoom-faces.png`, `zoom-faces-silh.png`.
- Catalogue : les 18 pages regardées, 4 instants par page (`cat-PP-K.png`, `catp-PP.png`) — 106 animations annoncées.
- Console : aucune erreur sur l'ensemble des passes.

## Notes

| # | Critère | Note | Preuve |
|---|---|---|---|
| 1 | Lisibilité parmi les balles, ombre | **4** | `reel-ombre.png` : le chapeau noir liseré d'or et le contour orange détachent bien le héros du sol violet ; les balles restent lisibles même posées sur lui. Moins un point : le corps bleu nuit se fond dans le sol dès que la cape n'est pas déployée (vue de face, `zoom-face-cat.png` 3e vignette), et le grand arc de coupe crème/orange masque une balle verte (`reel-ombre.png`, 3e écran). |
| 2 | Lisibilité parmi les balles, jour | **5** | `reel-jour.png`, `jour-balles-2.png` : sombre sur beige, rien à redire à taille réelle, le héros se trouve en une fraction de seconde au milieu de 130 balles. |
| 3 | Silhouette en noir pur | **3** | `zoom-faces-silh.png` : le chapeau est toujours identifiable. Mais au repos, tourné vers le bas ou vers le haut, **le sabre disparaît de la silhouette** (2 orientations sur 4) et la cape devient un bloc ; en roulade c'est une boule (`planche-j-roulade-silh.png`, attendu). Chapeau 5/5, cape 3/5, sabre 2/5. |
| 4 | Aucune couleur confondable avec les balles | **4** | Mesuré sur toutes mes séquences : 71 couleurs, **0 teinte verte ou cyan saturée**. Reste le voisinage rouge : les balles losange rouge-rose et la cape rouge brique sont proches en teinte (`jour-balles-2.png`) ; la forme et le cœur blanc les sauvent, mais ce n'est pas 5. |
| 5 | Sabre lisible à chaque image | **3** | Excellent en course, coupe, roulade (`zoom-course.png`, `zoom-coupe.png`, `zoom-roulade.png`). Insuffisant au repos : tourné vers le bas, la lame se réduit à **un tiret blanc de 6 px posé sur la cape** ; tourné vers le haut, à un moignon à la hanche (`zoom-faces.png`, colonnes 1 et 3 ; `planche-j-repos-lent.png`). Idem pendant le touché vu de dos (`planche-o-touche0.png`). |
| 6 | Fidélité au design B | **4** | Kasa noir liseré d'or, cape rouge → braise aux pointes, lame chauffée à blanc, avant-bras et jambières clairs : tout y est. Écarts : l'« œil de braise sous le bord » est quasi invisible à taille réelle (2 px orange, `zoom-face-cat.png`) ; le foulard est devenu un **ovale orange sur la poitrine qui se lit comme un visage/bec** ; proportions plus élancées que le B trapu ; la cape est une seule langue à droite plutôt qu'un drapé. |
| 7 | Vie : chaque image diffère | **5** | 16 images consécutives au repos : 16 uniques, 90 à 416 px du héros changent entre deux images (jour et ombre) ; course, roulade, coupe : 16/16 uniques. Seul doublon : les 2 premières images du touché (arrêt sur image voulu). Cape, chapeau et braises vivent sans arrêt (`planche-j-repos-lent.png`). |
| 8 | Animations (~100, distinctes) | **4** | 106 cellules, toutes jouent, aucune case vide ou cassée. Attaques, chutes/relèves, roulades, bascule, victoires : nettement distinctes. Moins un point : une quinzaine de repos (« suit une balle du regard », « regarde autour », « change d'appui », « ajuste le chapeau », « fait craquer sa nuque », « bute contre un mur »…) et les 4 « touché » directionnels sont **indiscernables à taille réelle** (`catp-02.png`, `catp-05.png`, `catp-14.png`). |
| 9 | Qualité du pixel art | **4** | Contours nets d'un pixel, palette tenue (71 couleurs flash compris), liseré orange cohérent en ombre, pas de bouillie en pose debout. Défauts : taches procédurales de la cape en rotation (roulade, `zoom-roulade.png`), ovale orange de la poitrine ambigu, tiret blanc du sabre de dos, héros collé **opaque par-dessus** le pilier (`zoom-piliers.png`). |
| 10 | Charme | **4** | La course penchée, la roulade chapeau en bouclier, les arcs de coupe et le flash blanc du touché donnent envie de jouer. Il manque un regard : sans œil lisible, le personnage n'a pas de visage, donc pas encore de caractère. |

**Moyenne : 4,0.** Critères sous 4 : n° 3 (silhouette) et n° 5 (sabre) → le seuil « ≥ 4 partout, moyenne ≥ 4,3 » n'est **pas** atteint pour ce juge.

## Les 3 défauts restants les plus visibles

### 1. Le sabre disparaît au repos dans deux orientations sur quatre (critères 3 et 5)
Constat : `zoom-faces.png` — après un déplacement vers le bas, la lame pointe vers la caméra et ne laisse qu'un tiret blanc sur la cape ; après un déplacement vers le haut, un moignon de 10 px à la hanche. En noir pur il n'y a plus de sabre.
Correction : au repos (et en « touché »), borner l'orientation de la lame pour que sa **longueur projetée à l'écran ne descende jamais sous ~16 px de trame** : quand elle pointerait dans l'axe de vue, la faire pivoter sur le côté (garde basse en diagonale, comme la vue de 3/4 du catalogue, cellule 1). Garder le dégradé blanc → or → orange et le contour sombre sur toute la longueur, y compris quand la lame passe devant la cape, pour qu'elle ne se lise plus comme une étiquette blanche.

### 2. Pas de regard : l'œil de braise est invisible et l'ovale orange fait « bec » (critères 6, 9, 10)
Constat : `zoom-face-cat.png` — sous le bord du chapeau, l'œil est un point orange de 2 px noyé dans le noir ; juste en dessous, un gros ovale orange vif (nœud de foulard) attire tout le regard et se lit comme une tête d'oiseau à taille réelle (`catp-01.png`).
Correction : œil de 3×1 px en jaune très clair (type `#ffe89a`) cerné d'un pixel de noir, avec un halo orange d'un pixel en monde ombre et un clignement ; le rendre visible dans toutes les vues de face et de 3/4, y compris chapeau incliné. Transformer l'ovale en **bande de foulard** rouge sombre en travers du bas du visage (comme sur le B), ou le réduire de moitié et le passer en cramoisi pour qu'il cesse de concurrencer l'œil.

### 3. Derrière un pilier, le héros est collé opaque par-dessus (critère 9, lecture de la profondeur)
Constat : `zoom-piliers.png` — le héros caché est redessiné en pleines couleurs devant le pilier, pieds posés sur le fût ; on croit qu'il est devant. En jour, cape rouge sur pilier rouge : seul le contour sépare les deux.
Correction : dans la zone du pilier, le dessiner en **silhouette plate** (une seule teinte sombre, liseré orange d'un pixel, œil et lame gardés en clair) ou en trame un pixel sur deux, de façon à dire « derrière » sans perdre la position ; ne pas redessiner l'anneau ni les pieds par-dessus le socle.

Secondaire (non classé) : fusionner ou différencier davantage les repos jumeaux du catalogue (un accessoire ou une amplitude de geste lisible à taille réelle), et réduire d'un cran l'arc de coupe en monde ombre pour qu'il ne couvre pas une balle.
