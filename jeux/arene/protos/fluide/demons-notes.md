# Proto démons r1 — étape 2 du protocole qualité (07/12/2026, nuit)

Fichier : `protos/fluide/demons.html`. C'est une copie du proto fluide v4-r6, avec le héros B inchangé. `index.html`, les `v*.html` et `jeu/` n'ont pas été touchés.

## Adresses
- Partie : `demons.html?auto=1&scene=jeu`. Un robot joue, et un directeur garde 7 démons autour du héros, avec un tireur d'élite toutes les 15 à 20 s et Gérard toutes les 26 à 34 s. Ajouter `&ombre=1` ou `&ombre=0` pour fixer le monde, et `&charge=1…4` pour mettre plus de démons.
- Tous les démons d'un coup : `?scene=tous&entree=0`.
- Menace isolée, image par image : `?scene=tele&d=0..6&pas=manuel&entree=0`. Le héros est immobile et invulnérable, avec un seul démon en face.
- Catalogue : `?montre=demons&p=1` et `&p=2`, à combiner avec `&ombre=1`. Chaque ligne est un démon, chaque colonne une animation, avec des étiquettes en français : APPARITION, REPOS, MARCHE, PRÉPARE (menace), ATTAQUE (avec ses vrais tirs), TOUCHÉ, MORT.

## Les démons
Le roster et les comportements viennent de `jeu/src/11-demons.js` et `13-maree.js`. Les distances et les vitesses sont mises à l'échelle du proto.

| # | Démon | Attaque | Menace (avant l'attaque) |
|---|---|---|---|
| 0 | Tofu maudit (cube à cornes) | bond au contact | il s'écrase sur lui-même et tremble, ses yeux s'allument, « ! » rouge, flèche rouge pointillée jusqu'à une croix au point de chute (0,6 s) |
| 1 | Lampion (lanterne borgne) | 3 perles claires en éventail | il gonfle, sa gueule déchirée s'allume en cyan, « ! » cyan, 3 traits cyan au sol (0,65 s) |
| 2 | Pébroc (ombrelle à une jambe, langue) | 2 anneaux sombres de 10 | l'ombrelle s'ouvre et tourne de plus en plus vite, son bord s'allume en vert, cercle vert au sol avec les 10 directions (0,75 s) |
| 3 | Goulu (glouton de chair) | charge, ou crachat de 7 tirs sombres (une fois sur trois) | charge : il recule et gratte le sol, gueule ouverte, couloir rouge à chevrons au sol (0,9 s). Crachat : joues gonflées, gueule verte qui suinte, 7 traits verts. Contre un mur, il reste SONNÉ (étoiles) |
| 4 | Cloche (tourelle de bronze) | double spirale claire en continu, plus un anneau sombre | balancier en arrière, bord vert, cercle vert au sol, puis DONG (0,8 s) ; une étincelle cyan sort à chaque tir de spirale |
| 5 | Lampion d'élite (×1,9, couronne rouge) | 3 rideaux troués qui alternent clair et sombre | anneau rouge au sol, couronne qui clignote, le premier rideau dessiné au sol avec son trou encadré de blanc (1 s) |
| 6 | Gérard, roi des tofus (mini-boss ×2,4) | bond royal, puis anneau de 20 tirs à l'atterrissage | il s'accroupit, sa couronne brille, une cible rouge se resserre sur le héros (1 s) |

Les démons 5 et 6 ont une barre de vie.

## Le style, comme pour le héros
- Chaque démon est retramé à **chaque image** à partir de paramètres continus : souffle, sautillement, ouverture, balancier, regard qui suit le héros, lumière du lampion qui vacille d'une image à l'autre, clignements. Les primitives sont des boules, des capsules, des polygones et des tours de révolution, avec un tampon de profondeur et des rampes de 4 tons éclairées en haut à gauche. Les jonctions sont ombrées et le contour fait 1 px.
- Contour sombre en Jour, liseré os-chair pâle en Ombre. Le héros garde son liseré de braise.
- Ombre « démoniaque » : yeux de braise allumés, crocs, veines de sang, cornes plus longues, quatre yeux pour le goulu, papier brûlé du lampion.
- **Aucun cyan ni vert sur un démon**, sauf la lueur de ses propres tirs au moment de la menace : gueule cyan du lampion, bord vert du pébroc et de la cloche, gueule verte du goulu. Le rouge sert au danger de contact.
- Touché : éclair blanc, recul, yeux en croix, éclaboussure.
- Mort : éclair blanc, puis la lame coupe le démon en deux. Les moitiés s'écartent, la coupe saigne, le démon se dissout en trame. Il reste des morceaux colorés et une tache de sang au sol.
- Apparition : il sort du sol au milieu d'une fumée violette.
- Tout passe par un atlas de 128×128 par démon, avec une seule mise à jour de texture par image.

## Mesures
Brave sans écran, profil temporaire, Intel Iris Xe via ANGLE/Vulkan, 390×844 DPR 2.
- `?auto=1&scene=jeu&charge=1`, Jour 15 s : 60,0 i/s, pire image 17 ms, 0 image lente, 122 balles.
- Même scène en Ombre : 60,0 i/s, pire 17 ms, 0 image lente, 130 balles.
- `?scene=tous`, 12 s : 60 i/s, pire 17 ms.
- `charge=4` (environ 23 démons et 209 balles), 20 s : 59,9 i/s, pire 33 ms, 2 images lentes sur 1199.
- Console : 0 erreur sur tous les lancements (partie, scènes, catalogue, séquences pas à pas).

## Captures (`captures/demons-r1-*`)
- `jeu-jour`, `jeu-ombre` : partie robot à 18 s.
- `tous-jour`, `tous-ombre` : les 7 démons.
- `catalogue-p1-jour/ombre` et `catalogue-p2-jour/ombre`.
- `menace-jour` (16 images, 0,13 s entre deux) et `menace-ombre` (12 images) : une rangée par démon, de la marche au tir.
- `morts-jour` : la colonne MORT de la page 1, image par image.

## Défauts connus, à noter par les juges
- Le tofu est petit (26 px), donc son visage est minuscule à taille réelle. La silhouette du cube à cornes reste lisible.
- Les pieds du lampion font un peu « tabouret ».
- La mort coupe sans faire tourner les moitiés : elles glissent et se dissolvent, elles ne basculent pas.
- Le manteau de Gérard est sombre et se lit mal en Ombre.
- Au catalogue, les tirs d'ATTAQUE partent tous du même point et se chevauchent au départ, comme dans le jeu.
- Le robot reste maintenant près de sa position, pour garder la mêlée à l'écran. C'est un changement du robot seulement : les commandes, la caméra et les balles n'ont pas changé.
