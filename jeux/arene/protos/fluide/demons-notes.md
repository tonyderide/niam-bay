# Proto démons — étape 2 du protocole qualité (07/12/2026, nuit)

Version actuelle : **r4** (`demons-r4.html` = `demons.html`). Les changements de r2, r3 puis r4 sont décrits plus bas ; la description de r1 suit telle quelle.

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

# r3 — corrections après la notation de r2 (juge 1 : 3,8 ; juge 2 : 3,3)

Contrainte : **la couleur de remplissage des balles est une règle du jeu et ne change pas** (`docs/mecanique.md` l. 149) : cyan = rester en Jour, chartreuse = passer en Ombre, losange rouge.

## 1. À qui appartient la balle
Chaque famille de tireur a sa forme, sa taille et un fin liseré extérieur à sa couleur. Le cœur cyan ou chartreuse ne change pas.

| Tireur | Forme | Taille | Liseré |
|---|---|---|---|
| Lampion | goutte de flamme | petite (×0,78) | violet |
| Pébroc | fleur | normale | lilas |
| Goulu | glaire | normale | chair |
| Cloche | grand anneau percé | ×1,32 | vert-de-gris foncé, plus épais |
| Gérard | mini-tofu carré | normale | argent |
| Élite | hexagone | normale | indigo |

- Le point sous chaque « ! » mesure 5×5 px du monde, soit 10 px à l'écran. Il a la couleur de la balle qui va partir ; il est rouge pour un contact.
- Plus aucune lueur de démon n'est cyan ou chartreuse. La gueule de l'élite et du lampion, le bord de la cloche, celui du pébroc et la gueule du goulu brillent en « blanc chauffé » à nuance violette.

## 2. Couleurs face au héros
- Les marques de menace n'utilisent plus le rose (c'était la couleur de l'anneau au sol du héros) : cœur blanc cerné de rouge sang pour un tir, cœur rouge sang cerné de noir pour un contact. Le « ! » est le même pour tous : blanc cerné de rouge sombre.
- Le portail d'apparition est cerclé de violet.
- **Un démon qui chevauche le héros est toujours dessiné derrière lui**, quelle que soit sa profondeur. Le liseré de braise complet du héros est alors redessiné par-dessus ; il l'est aussi quand au moins 3 balles l'entourent. Le goulu rouge ne se fond plus dans la cape.

## 3. Lisibilité en Jour
- Tofu et lampion passent un cran plus sombres et plus froids : gris-beige au lieu de crème.
- Chaque démon a un liseré intérieur coloré en haut à gauche, comme le liseré de braise du héros : violet (tofu, Gérard), indigo (lampion), lilas (pébroc), violet (goulu), vert pâle (cloche), crème (élite).
- Ombre portée plus dense, en deux tons.
- Un démon noyé sous au moins 3 balles voit son contour redessiné par-dessus les balles. Le petit lampion n'est plus avalé par les hexagones de l'élite.

## 4. Foule
- La séparation minimale entre démons passe de « somme des rayons + 6 » à « + 13 », avec une poussée plus forte.
- Les marques au sol s'évident dans une ellipse de 22×13 px autour du héros.
- Les signes de la cloche sont deux fois plus grands : spirale de 10 à 80 px, cercle de 14 à 64 px, plus un anneau qui pulse autour de la jupe.

## 5. Vie et menace
- **Marche** : corps penché en avant et rebond de 2 px, distincts du repos.
- **Touché** : éclair de 2 images seulement, puis écrasement de 22 %, recul et inclinaison, yeux en croix, sang.
- **Repos** : clignements (tofu, lampion, pébroc, goulu, cloche) et regard qui suit le héros ; au catalogue, les yeux balaient la case.
- **Préparation** : sourcils froncés chez tous ; la cloche montre les dents.
- **Gérard** : dessiné au pixel du héros. Yeux d'un pixel avec sourcils, cornes fines annelées, moustache d'un pixel à pointes relevées, dégradé de la face, plis du manteau, mouchetures d'hermine. Le bruit rouge en Ombre est retiré.
- **Goulu** : grain de peau, plis du ventre, nombril, pli de l'épaule, reflet d'un pixel.
- **Mort du goulu** : il éclate en 6 gros morceaux nets qui s'écartent et tombent, et non plus en nuage de points.

## Mesures r3
Intel Iris Xe, 390×844 DPR 2.
- Le temps d'image a été mesuré en enveloppant les fonctions dans la page, sur une partie à `charge=1` en Ombre : rendu 3,8 ms en moyenne (pire 9,7 ms), dont 2,1 ms pour tramer les démons et 1,0 ms pour le héros. La simulation prend 0,17 ms par pas.
- `fps` à 15 s : 60 i/s et 0 image lente en Jour, en Ombre et à `charge=4`, sur les passes faites quand la machine était libre.
- D'autres passes sont tombées à 43–54 i/s pendant qu'un autre navigateur sans écran (profil `jeu2-juge1`) tournait en même temps (charge machine 2,5 à 5,6). Le même ralentissement touchait r2. Dans le cas mesuré par chronométrage, il touchait aussi le héros seul (12 ms au lieu de 1 ms).
- Console : 0 erreur partout. Héros inchangé : `index.html` reste identique à `v4-r6.html`.

## Captures r3 (`captures/demons-r3-*`)
Même jeu que r2 : `jeu-jour/ombre`, `tous-jour/ombre`, `catalogue-p1/p2-jour/ombre`, `menace-jour/ombre`, `morts-jour/ombre`.

# r4 — dernier tour avant l'arrêt de 7 h (r3 : 3,8 et 3,9 ; plus basses notes D2 et D8)

## 1. Vie au repos (D8)
- **Souffle de 2 px** sur environ 1,1 s pour tous les démons au repos (écrasement vertical), avec un léger balancement latéral.
- Les cornes du tofu et de Gérard oscillent nettement (±1,3 px). La mèche du lampion oscille aussi. La cloche se balance deux fois plus au repos, et son battant bouge.
- Le tofu fait un petit saut au repos. **En marche, ce sont de vrais bonds** (jusqu'à 6 px de décollage, corps penché, écrasé puis étiré), nettement différents du repos.
- Les clignements et le regard qui suit le héros sont gardés.

## 2. Ombre (D2)
- Le tofu prend sa propre teinte **gris-bleu froid** ; le lampion n'a plus d'« oreilles » et garde une seule mèche. Les deux ne se confondent plus.
- Les marques de menace en Ombre sont **blanches (tir) ou jaune pâle (contact), cernées de sombre**, et non plus rouges sur un sol veiné de rouge.
- En Ombre, le goulu passe en **chair ocre pâle** au lieu du rose.

## 3. Clarté des menaces
- Les pointillés qui convergeaient sont remplacés par **un trait plein terminé par une pointe de flèche**, une par direction : 1 pour le tofu, 3 pour le lampion, 1 grosse pour la charge du goulu.
- Le crachat du goulu est annoncé par un **secteur plein semi-transparent**, avec son arc et ses deux bords tracés.
- Les marques s'évident dans une ellipse plus grande autour du héros (30×18 px).

## 4. Le héros n'est jamais caché
- Chez les grands démons (goulu, cloche, élite, Gérard), l'éclair de touché devient un **liseré blanc** au lieu d'un aplat. Il est **éteint quand le démon chevauche le héros**.
- Un démon qui chevauche le héros passe derrière lui, et **son contour est redessiné par-dessus** : le tofu au contact reste visible.
- Le liseré de braise complet du héros est redessiné dès que 2 balles passent à moins de 35 px (avant : 3 à moins de 30 px). Les rangées d'hexagones ne l'effacent plus.

## 5. Goulu et lampion d'élite
- **Deux goulus distincts en permanence**, tirés au sort à l'apparition :
  - Le **cracheur** ne fait que cracher. Il a une **bosse dorsale percée** qui suinte, un **goitre** et un ventre couleur glaire éteinte (kaki, jamais le chartreuse des balles). Sa mort est propre : il **se vide en glaire**, se dégonfle, et laisse une flaque de glaire.
  - Le **chargeur** ne fait que charger. Il a des **cornes de bélier** et un front osseux, et il éclate en morceaux à sa mort.
- **Le lampion d'élite ne s'installe plus sous le bandeau du haut.** Il n'apparaît pas dans les 150 px du monde sous le haut de l'écran ; s'il s'y trouve, il descend dans l'arène avant sa première menace.
- **Nouvelle silhouette de l'élite** : lanterne haute et étroite, couronne, et deux glands rouges latéraux. En noir pur, elle ne ressemble plus à la boule du lampion.

## Mesures r4
- Brave sans écran, port de débogage fixe 9911, un seul navigateur à la fois, charge machine environ 1,5.
- `fps` 15 s : en Jour (`charge=1`), en Ombre (`charge=1`) et avec `charge=4` (183 balles), 60 i/s, pire image 17 ms, 0 image lente partout.
- Temps d'image chronométré dans la page (Ombre, `charge=1`) : rendu 3,6 ms en moyenne, dont 1,75 ms pour tramer les démons.
- Console : 0 erreur partout. Héros inchangé : `index.html` reste identique à `v4-r6.html`.

## Captures r4 (`captures/demons-r4-*`)
- `jeu-jour/ombre`, `tous-jour/ombre`, `catalogue-p1/p2-jour/ombre`, `menace-jour/ombre`, `morts-jour/ombre`.
- En plus : `repos-marche-p1/p2` = les colonnes REPOS et MARCHE sur 8 images successives (0,083 s entre deux), pour juger la vie au repos.
