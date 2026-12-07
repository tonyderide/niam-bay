# Démons — tour 4 — juge 1 (aveugle)

Fichier jugé : `protos/fluide/demons-r4.html` (identique à `demons.html`, vérifié par `cmp`).
Captures (390×844, DPR 2, Brave headless avec carte graphique Intel/Vulkan, port 9921) dans
`/tmp/claude-1000/-home-tony/2c25ff3c-37a9-4b0e-a8fd-9600199a4cb4/scratchpad/demons4-juge1/` :
`jeuJ.png`, `jeuJ2.png` (mêlées Jour, graines 7 et 3), `jeuO.png`, `jeuO2.png` (mêlées Ombre), `tous.png`,
`cat1/2(.o).png` (catalogue en portrait), `catW1.png`, `catW2o.png` (catalogue en grand), `tele0..6.jpg` (30 images,
pas de 4/60 s, menace puis tir de chaque démon), `idle1/2.jpg` (12 images de repos), `mort1/2.jpg` (16 images de mort),
`sil.png` (silhouettes en noir pur, tirées de l'atlas des démons). Console : 0 erreur sur toutes les captures.
Fps non mesuré : charge machine 3,5 à 9 pendant la session (consigne : seulement si < 2). Le HUD a affiché 29 i/s
sur `jeuO2` : à revérifier machine au repos, je ne le compte pas.

## Notes

| | Critère | Note | Preuve |
|---|---|---|---|
| D1 | Lisible en Jour, taille téléphone | **4** | Contour sombre violet + ombre portée dense : tous les démons se détachent des dalles beiges (`jeuJ`, `jeuJ2`, `tous`). Point faible : le lampion simple, blanc-lilas rayé, est le moins contrasté sur le dallage clair et petit (~45 px CSS). |
| D2 | Lisible en Ombre | **4** | Lampions éclaircis (presque blancs) très lisibles sur le sol chair, Gérard gris-bleu net (`jeuO`, `jeuO2`). La cloche vert-de-gris est plus terne sur le violet ; le goulu crachat devient beige moucheté, un peu « bouillie » (`catW2o`). |
| D3 | Silhouettes en noir pur | **4** | `sil.png` : cube à cornes, boule à houppe, fuseau/ombrelle, gros dos rond, cloche, lanterne couronnée à bras, gros cube à épines — sept formes distinctes. Mais **goulu charge et goulu crachat ont exactement la même silhouette** (lignes 3 et 5 de `sil.png`) pour deux attaques opposées. |
| D4 | Couleur démon ≠ balles qu'il ne tire pas, ≠ héros | **4** | Aucun corps cyan ni chartreuse ; les carrés cyan/chartreuse au-dessus des têtes annoncent volontairement la couleur du tir à venir. La cloche vert-de-gris est à mi-chemin cyan/vert mais tire les deux. Le rouge de la couronne et des mains du lampion d'élite rappelle la cape du héros (mineur, échelles très différentes). |
| D5 | Menace claire et tôt | **4** | `tele*.jpg` : tofu ≈ 0,67 s (« ! », ligne rouge vers le héros), lampion ≈ 1,2 s (flèche), goulu crachat ≈ 1,2 s (cône rouge-blanc très net, `g16.png`), cloche ≈ 1,3 s (spirale pointillée), élite ≈ 1,2 s (anneau + rideau au sol), Gérard ≈ 1,5 s (cible d'atterrissage + trajectoire). Défaut : en mêlée les signes sont dessinés sous/au milieu des rideaux (`jeuO2` : anneau blanc de la cloche mangé par les carrés verts), et le tofu, le plus proche, a la menace la plus courte et la plus fine. |
| D6 | Tirs attribuables | **4** | Une forme par tireur : goutte (lampion), fleur (pébroc), glaire (goulu), grand anneau (cloche), hexagone (élite), carré (Gérard). Mais trois liserés de la même famille violette (gouttes, hexagones, fleurs) et deux corps violets (pébroc, lampions) : dans `tous.png` les fleurs du pébroc passent sur le corps de l'élite, l'attribution ne tient plus qu'à la forme. Tirs dont le tireur est hors champ (carrés de `jeuO2`) : impossible à relier. |
| D7 | Animations (apparition, repos, marche, menace, attaque, touché, mort) | **4** | Les sept colonnes existent pour les huit lignes et diffèrent (`catW1`, `catW2o`). Morts toutes propres au démon (`mort1/2.jpg`) : en dés, brûle, ombrelle retournée qui s'effrite, éclate en quartiers, se dégonfle, fendue en deux, carbonisée, décapité. Réserves : « touché » = surtout un flash blanc identique pour tous (sauf goulu sonné) ; lampion et élite partagent la même mort carbonisée. |
| D8 | Vie (repos jamais figé) | **5** | Mesure sur 12 images de repos à 20 Hz, colonne REPOS, 8 lignes : chaque image change (56 à 2 220 pixels modifiés d'une image à l'autre, jamais 0). Clignements, balancement, houppe, langue du pébroc (`idle1.jpg`). |
| D9 | Qualité du pixel art, cohérence avec le héros | **4** | Contours propres, palette tenue, ombrages lisibles, même gros pixel que le décor. Le héros, lui, est plus lisse et plus détaillé (lignes fines, dégradés de cape) : les démons paraissent d'une famille un cran plus « chunky ». Mouchetis bruités sur le goulu (surtout en Ombre). |
| D10 | Charme / menace | **4** | Beaucoup de charme (tofu boudeur, pébroc à langue, Gérard couronné), gueules à dents qui s'ouvrent à la menace. Menace réelle surtout pour goulu et élite ; tofu et lampion restent mignons plus qu'inquiétants. |

Moyenne : 4,1. Aucun critère sous 4.

## Les 3 défauts les plus visibles

1. **Goulu charge et goulu crachat indiscernables avant la menace** (même silhouette, même brun, `sil.png`, `catW1` ligne 4 vs `catW2o` ligne 1) alors que l'un fonce et l'autre crache 7 glaires : le joueur ne peut pas choisir sa réaction avant le signe.
   *Correction* : un trait de forme permanent pour le cracheur (poche de gorge gonflée verte, bave chartreuse qui pend, ou corps plus haut que large), visible aussi en noir pur.

2. **Liserés violets partagés par trois tireurs** (gouttes du lampion, hexagones de l'élite, fleurs du pébroc) sur des démons eux-mêmes violets : en mêlée (`tous.png`, `jeuJ2`) seule la forme permet d'attribuer.
   *Correction* : un liseré par famille — garder lilas pour le pébroc, brun-cuivre pour le lampion simple, rouge-couronne pour l'élite — sans toucher au remplissage cyan/chartreuse.

3. **Signes de menace noyés dans les rideaux denses** (`jeuO2` : anneau blanc de la cloche sous les carrés verts ; « ! » + carré de couleur ≈ 6 px CSS) et menace du tofu courte (≈ 0,67 s) et fine.
   *Correction* : dessiner « ! », anneaux et lignes de menace après les balles, « ! » ×1,5 avec contour sombre ; tofu ≥ 0,8 s avec une ligne de 2 px plus contour.

Remarques hors grille : le catalogue `?montre=demons` est coupé à 390 px de large (colonnes APPARITION, MARCHE, TOUCHÉ, MORT hors écran) et le texte d'aide de `?scene=tous` déborde à droite ; fps à remesurer machine au repos (29 i/s vu une fois en Ombre sous charge 9).
