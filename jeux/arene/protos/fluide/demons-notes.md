# Proto démons — étape 2 du protocole qualité (07/12/2026, nuit)

Version actuelle : **r2** (`demons-r2.html` = `demons.html`). Les changements de r2 sont décrits plus bas ; la description de r1 suit telle quelle.

## r1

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

# r2 — corrections demandées par les deux juges (r1 : 3,5 et 3,6 ; plus basse note D6 = 2)

## 1. Qui tire (D6)
- **Une forme de balle par tireur**, avec le code couleur cyan/vert inchangé : perle (lampion), fleur à 4 pétales (pébroc), glaire avec une goutte (goulu), anneau percé (cloche), hexagone (rideaux d'élite), mini-tofu carré (Gérard). Les balles rouges restent des losanges.
- Les balles naissent **au bord du corps** (rayon + 4 px), et non plus en son centre.
- Pendant 0,3 s après un tir, **le tireur est redessiné par-dessus ses balles neuves** (couche du dessus).
- Les « ! » sont toujours sur la couche du dessus.

## 2. Le héros n'est jamais perdu
- Quand un démon passe devant lui (ou vient de tirer par-dessus), le héros est redessiné **en silhouette sombre à liseré de braise**, découpée sur le démon. C'est le même traitement que derrière un pilier.
- Quand au moins 3 balles l'entourent à moins de 30 px, son liseré de braise et son œil sont redessinés par-dessus les balles.
- Gérard **atterrit à 56 px à côté** de sa cible, jamais dessus ; le contact à l'atterrissage passe à 22 px.
- Les démons gardent une séparation minimale (somme des rayons + 6 px, poussée doublée), et ils n'apparaissent plus collés à un autre démon.

## 3. Palette
Le rouge braise, l'orange et l'or sont réservés au héros.
- Lampion : papier washi crème, rayures indigo, flamme violette, gland indigo.
- Lampion d'élite : papier indigo à rayures crème, couronne rouge, **liseré intérieur clair** qui le détache des piliers rouges.
- Cornes : couleur os.
- Cloche : bronze vert-de-gris.
- Couronne et sceptre de Gérard : argent ; sa barre de vie passe en argent.
- Yeux allumés en Ombre : rose démoniaque au lieu de la braise.
- Le cyan et le vert n'apparaissent que dans la lueur de son propre tir, juste avant qu'il parte.

## 4. Menaces
- Les marques au sol ont **leur propre famille de couleurs**. Pour un tir : cœur rose pâle cerné de rose vif. Pour un contact : cœur clair cerné de rouge sang. Elles ne reprennent plus jamais le cyan ou le vert exact des balles.
- Le « ! » d'un tir est blanc cerné de rose, et son point a la couleur de la balle qui va partir. Le « ! » d'un contact est rouge.
- Toute attaque passe par une préparation, avec un balancement du corps et un « ! » :

| Démon | Préparation |
|---|---|
| Tofu | 0,7 s |
| Lampion | 0,72 s |
| Pébroc | 0,85 s |
| Goulu, charge | 0,9 s |
| Goulu, crachat | 0,8 s |
| Cloche | 0,9 s |
| Élite | 1 s |
| Gérard | 1 s |

- **La spirale de la cloche est annoncée.** La cloche alterne SPIRALE (2,1 s de tirs) et ANNEAU (DONG). Chaque salve est précédée de 0,9 s de balancier, d'un « ! » et du bord allumé (cyan pour la spirale, vert pour l'anneau), avec au sol une spirale ou un cercle de points roses.
- Les « ! » qui se chevauchent en mêlée s'empilent : décalage de 16 px vers le haut.

## 5. Animations
- **TOUCHÉ** : éclair, puis recul et inclinaison du corps loin du coup (0,36 s), yeux en croix, éclaboussure de sang sur le corps.
- **APPARITION** : 1 s, portail sombre cerclé de rose qui s'ouvre et se referme ; le démon en sort en oscillant.
- **Une mort par espèce** :

| Démon | Mort |
|---|---|
| Tofu | coupé en 4 dés |
| Lampion et élite | brûlent du bas vers le haut (flamme violette puis cendre) et se froissent |
| Pébroc | l'ombrelle se retourne, se déchire et bascule |
| Goulu | gonfle puis éclate en morceaux |
| Cloche | fendue en deux, sans sang |
| Gérard | décapité : le haut glisse et tombe |

- En Ombre, la flaque de sang est plus vive et cerclée de rose clair (au sol du jeu et au catalogue).
- **Goulu** : charge = tassé, penché en arrière, patte avant qui gratte le sol ; crachat = ballon gonflé sur la pointe des pieds, joues énormes. Les deux silhouettes sont différentes.
- **Tofu** vivant au repos : souffle plus ample, petit saut toutes les 2 s environ, clignement.
- Au catalogue, l'étiquette de colonne et le nom du démon ne se chevauchent plus ; les légendes décrivent la forme des balles et la mort.

## Mesures r2
Intel Iris Xe, ANGLE/Vulkan, 390×844 DPR 2.
- `?auto=1&scene=jeu&charge=1`, Jour et Ombre, 15 s chacun : 60 i/s, pire image 17 ms, 0 image lente.
- `charge=4`, 15 s : 60 i/s, pire 17 ms, 0 image lente.
- Console : 0 erreur partout. Héros inchangé, `index.html` identique à `v4-r6.html`.

Il y a moins de balles au même moment qu'en r1 (70 à 130 au lieu de 120 à 210), parce que la spirale de la cloche n'est plus continue.

## Captures r2 (`captures/demons-r2-*`)
- `jeu-jour`, `jeu-ombre`
- `tous-jour`, `tous-ombre`
- `catalogue-p1/p2-jour/ombre`
- `menace-jour`, `menace-ombre` : 16 images de 0,13 s par démon.
- `morts-jour`, `morts-ombre` : la colonne MORT des deux pages, 16 images par démon.

## Défauts restants connus
- En Jour, le lampion crème sur le dallage beige a un contraste de valeur faible. Le contour sombre le sauve, mais il est moins percutant qu'avant.
- La silhouette du héros recouvert est un aplat sombre : on garde le liseré et l'œil, mais on perd ses couleurs le temps du recouvrement.
- Les rideaux d'hexagones de l'élite couvrent beaucoup d'écran en portrait.
- Au catalogue, la case figée TOUCHÉ tombe parfois sur l'image d'éclair blanc.
