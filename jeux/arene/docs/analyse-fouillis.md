# Pourquoi Kagé fait « fouillis » — analyse de la vidéo du robot (29/11/2026)

Tony, après la vidéo du robot (graine 7, 90 s, caméra rapprochée Z0 = 1,1, déjà désencombrée une fois) : « le jeu fait fouillis ». Puis, pendant l'analyse : « Pixel art je pense que c'est pas une bonne idée. Cartoon serait mieux je pense, avec les balles ça fait des carrés c'est vraiment pas ça ». Le style sera refait en cartoon dans un lot séparé ; cette analyse sert surtout de cahier des charges pour ce lot.

Source : 1 150 images 844×390 (≈13 images/s). Numéros d'images ci-dessous = numéros de fichier de cette vidéo. Vu : une image sur 40 en planches, des suites serrées (600-603, 925-929) et des agrandissements (560, 920). Captures fixes avant/après (même partie, `?auto=1&graine=7&tt=30|50|65|80`, et `&voir=ombre`).

La question posée : un joueur sur téléphone doit voir **où il est**, **ce qui le touche** (tirs, démons) et **de quelle couleur c'est**. Tout le reste doit se taire.

## Les causes, de la plus grave à la moins grave

### 1. Le décor a le même poids visuel que ce qui se joue (le plus grave)
- **Guirlandes de lanternes de la rue** : 11 travées en zigzag × 4 lanternes = 44 lanternes rondes de 11×15 px, dessinées à 60 % *après* la lumière, donc au même niveau que les tirs. Elles quadrillent toute la chaussée (280 : une quarantaine de ronds beiges et orange dans l'écran ; 560 : alignées en diagonales au milieu de la pluie de tirs violets). Côté Ombre elles deviennent des **crânes blancs** (920, captures t30/t50 : une vingtaine de crânes répartis sur tout le sol), exactement de la taille d'un tir ou d'un petit démon.
- **Sol de pavés très contrasté** : joints sombres d'un pixel tous les 7×10 px, plus pétales roses, herbe, dalles dorées (560 agrandie). Une texture à haute fréquence et à fort contraste est le pire fond possible pour des projectiles de 7-11 px.
- **Côté Ombre** : calque rouge saturé (flaques de sang, murs d'os, yeux dans les fenêtres qui bougent, braises additives `BRZ` à 50-100 %), lanternes-crânes aux orbites qui brûlent, cendres. En 920 et dans la suite 925-929, le fond est aussi rouge-orangé que les tirs clairs et que les démons en feu.
- **Passants** (dames à ombrelle, porteurs à chapeau jaune) : aussi saturés et grands que les démons (560, 880, t65) ; l'œil les compte comme des ennemis.

### 2. Les démons sont plus ternes que le décor (au Jour)
`demT` désature les démons au Jour (55 %) et les assombrit : c'est l'inverse de la règle du genre. Sur 560 et t65, le tofu blanc, le goulu brun et les caisses se confondent ; seul l'anneau pointillé sous leurs pieds les distingue. Les **morceaux** (moitiés de tofu blanc et rouge, 880, t65) sont aussi vifs que les démons vivants.

### 3. Les tirs clairs (or) n'ont pas de couleur à eux
Le tir « clair » est un disque or/jaune à cœur blanc. Or tout le Jour est or-beige (lanternes, flammes, pièces, dorures), et côté Ombre les flammes et lanternes sont orange. Pire : **les balles de la sulfateuse du héros étaient elles aussi orange-jaune-blanc** (880 : « SULFATEUSE ! », un ruban de points orange qui part du héros ; 920 : impossible de dire lesquels sont à lui). Les tirs violets, eux, se lisent bien au Jour (560) — mais moins sur le rouge de l'Ombre.

### 4. Trop de textes dans l'aire de jeu, souvent sur le héros
En même temps (600-603) : « OMBRE ÉCONOME ! », « CONTRE-JOUR ! ×4 », « +1 », « ×2 11! », bandeau « SÉRIE DE 12 ! OR ET SANG ×1,25 », plus une bulle de démon. 920 : « DANS LE MUR ! », « LUCARNE ! », « SHOOT ! » ; 960 : « SÉRIE CASSÉE », « FRÔLÉ », « ET HOP » **écrits par-dessus le héros**. Les bulles de passants et de démons ordinaires (« J'AI UNE FAMILLE ! » 925-929, « KYAAAH ! » 880, « PFFFFT… ») restent pendant les vagues les plus denses.

### 5. Particules de décor dessinées par-dessus les tirs
Pétales (44), poussière dorée (22), papillons au Jour ; cendres (64) côté Ombre : dessinés **après** les tirs, sur tout l'écran. Ce sont des points de 1-2 px de couleurs vives qui bougent : du bruit exactement là où l'œil cherche des projectiles.

### 6. Le sang au sol devient une texture
Sur 880 et t65 tout le sol est moucheté de rouge (taches, éclaboussures, empreintes) ; les gouttes de sang à ramasser (rouge vif, petites) se perdent dedans.

### 7. La bascule plein écran clignote
Chaque bascule Jour/Ombre fait passer une onde qui recolore tout l'écran en 0,5 s (600-603 : quatre images, le disque sombre traverse l'écran ; 560, 680, 760). Le robot bascule souvent ; un joueur qui cherche les contre-jours aussi. Le contraste général de l'écran s'inverse plusieurs fois par seconde.

### 8. Le héros pas assez à part
Au Jour il est petit, bleu et blanc, au milieu de passants colorés de même taille. En Ombre son sprite est sombre (960 : on ne le trouve que grâce au liseré). L'anneau et le contour aident, ils ne suffisent pas quand un texte se pose dessus.

### 9. Interface et manettes (moins grave)
Les deux manettes du robot (cercles de ~90 px) sont toujours affichées en `?auto=1` ; en vrai jeu elles n'apparaissent que sous les pouces, donc c'est surtout un défaut de la vidéo. HUD en haut correct ; les deux icônes d'armes en bas au centre mordent sur l'aire de jeu. La mini-carte claire au Jour est le seul gros aplat clair de l'interface.

### Comparaison avec les jeux du genre lisibles
Règle commune (Enter the Gungeon, Nuclear Throne, Vampire Survivors, les danmaku de Cave) : **décor désaturé et peu contrasté, éléments jouables saturés avec contour, tirs les plus brillants de l'écran et d'une couleur que rien d'autre n'utilise, tirs du joueur discrets/translucides, interface minimale collée aux bords, texte rare**. Kagé fait l'inverse sur trois points : décor plus vif que les démons, tirs clairs de la couleur du décor, balles du joueur aussi vives que celles des ennemis.

## Ce qui a été changé (gardé parce qu'indépendant du style)
Changement de direction en cours de lot (cartoon) : les retouches de pixels (sol aplati, démons cernés au Jour, passants et morceaux fondus) ont été essayées, mesurées, puis **retirées** ; seules restent les corrections de quantité, d'ordre et de hiérarchie, qui vaudront aussi en cartoon.
1. Guirlandes : 2 lanternes par travée au lieu de 4 (près des trottoirs), dessinées à 38 % (Jour) / 30 % (crânes de l'Ombre), fil à 30 % et à un point sur deux ; leurs lumières affaiblies (`06-monde.js`, `15-rendu.js`).
2. Particules de décor par-dessus les tirs : pétales 44 → 16, poussière dorée 22/14 → 9/6, cendres de l'Ombre 64/34 → 22/12 (`07-jour.js`, `07-envers.js`).
3. Braises additives de l'Ombre (`BRZ`) : 50-100 % → 28-50 %.
4. Balles de la sulfateuse du héros : pâles (bleu-blanc), fines, à 75 % ; l'or et le violet sont réservés aux tirs ennemis (`15-rendu.js`).
5. Textes flottants : trois au plus à l'écran (les plus récents), et ceux qui tomberaient sur le héros sont reportés au-dessus de sa tête (`16-interface.js`).
6. Bulles : en vague dense (plus de 10 tirs ou 8 démons actifs), seuls le héros, les tireurs d'élite, les mini-boss et la Dame parlent à l'écran.
7. Marques au sol (sang, restes) dessinées à 72 % ; halo violet du héros en Ombre un peu plus fort (22 → 32 %).

Tout est du rendu : la simulation ne change pas (même état à `tt=30/50/65/80`, mêmes textes tirés au hasard — `chiffre` et `pick` sont toujours appelés, seul l'affichage filtre).

Planche avant/après (gauche avant, droite après ; Ombre t30, Jour t65, bascule t80) : `jeu/captures/fouillis/avant-apres.png`. Planche de la vidéo d'origine : `jeu/captures/fouillis/video-avant-planche.jpg`. Pas de nouvelle vidéo MP4 : la direction a changé avant le montage (une vidéo intermédiaire, avec les retouches de pixels depuis retirées, n'a pas été gardée). Honnêtement : avec les seules corrections gardées, le gain est net sur les textes, les guirlandes et les particules, mais **modeste** à l'œil ; le gros du fouillis (causes 1 à 3) tient au dessin lui-même et relève du lot cartoon.

Vérifs : robot `?auto=1&tt=1000` sans erreur JS (rue, Jour, 823 démons tués, 18 vagues). Rendu `?perf=1` (rendu logiciel, 844×390) : mêlée 6,0-6,1 → 6,2-6,3 ms ; robot t=65 6,3-7,5 → 6,2-7,5 ms ; abattoir 5,6-6,6 → 5,6-6,7 ms : dans le bruit.

## Leçons pour le passage au cartoon
Ce qui reste vrai quel que soit le style :
1. **Trois plans de valeur, pas un.** Décor : peu contrasté, désaturé, valeurs moyennes (au Jour clair et doux, en Ombre sombre et rouge éteint — le rouge vif est réservé au sang frais et au danger). Êtres : saturés, cernés d'un trait sombre épais et régulier. Tirs ennemis : les objets les plus lumineux de l'écran. Le décor ne doit jamais avoir de petites formes rondes isolées de la taille d'un tir (lanternes, crânes, fleurs, pièces au sol) dans l'aire de jeu ; les mettre aux bords, en haut des façades, ou les grouper en grandes masses.
2. **Tirs : ronds, lumineux, à contour.** Cœur blanc, anneau de couleur vive, contour sombre net (Jour) ou halo (Ombre), taille plus grande que tout petit détail du décor ; une forme et une couleur par famille (clair = or chaud + cœur blanc, sombre = violet, rouge = rouge) et **aucune autre chose du jeu** de ces couleurs-là à cette taille. Lisibles aussi pour les daltoniens : la forme doit différer (rond plein vs losange/croissant), pas seulement la teinte.
3. **Les tirs du joueur sont discrets** : traits fins, pâles, translucides, d'une teinte froide neutre.
4. **Le héros est l'objet le plus facile à trouver** : silhouette nette, couleur propre qui n'existe nulle part ailleurs, ombre portée/anneau au sol, et rien (texte, bulle, effet) ne se pose sur lui.
5. **Le décor change de couleur, pas de contraste, à la bascule.** L'onde Jour/Ombre doit être rapide et ne pas faire clignoter tout l'écran ; garder des valeurs de décor proches des deux côtés pour que les tirs restent lisibles pendant la bascule.
6. **Passants et restes = décor** : plus pâles (Jour) ou plus sombres (Ombre) que les démons, sans contour fort. Les morceaux et le sang sèchent vite vers la teinte du sol ; les gouttes à ramasser gardent seules le rouge vif et une forme reconnaissable (goutte cernée, qui brille).
7. **Texte rare** : 3 textes flottants au plus, jamais sur le héros ; bulles seulement en accalmie ou pour les personnages qui comptent ; les blagues de mise à mort au bilan plutôt qu'en plein combat.
8. **Interface aux bords, minimale** : rien au centre bas (déplacer les armes dans un coin), manettes visibles seulement sous les pouces, mini-carte sombre et petite des deux côtés.
9. **Particules d'ambiance sous les tirs**, jamais par-dessus, et peu nombreuses en combat.
10. **Tester chaque écran en niveaux de gris** : si les tirs et le héros ne ressortent pas en gris, ils ne ressortiront pas en couleur sur un téléphone en plein soleil.

## Deuxième passe (29/11/2026, après le rendu peint)

Tony : « ajoute ce qui doit être ajouté : zoom, repeindre, désencombrer » ; le Jour lui paraît trop chargé. Regardé : `jeu/captures/peint/apres-rue-combat-jour.png` (le héros se perd dans la foule et les morceaux, quatre textes à la fois : bulle « LE LAMPION EN CHEF », bandeau « GÉRARD, ROI DES TOFUS » sur barre large, « SÉRIE CASSÉE (28) », « BOUCHER DE QUARTIER », « ×2 13! » ; morceaux et sang en tapis sur toute la rue ; armes au centre bas) et `apres-rideau-ombre.png` (un rideau coupé par le haut du cadre, « SÉRIE DE 29 ! OR ET SANG ×1,5 » entre les pouces), puis les mêmes instants refaits et la vidéo du robot.

Ordre de lecture voulu : **le héros, puis les balles, puis les démons**, le reste se tait.
1. **Héros** : liseré magenta épais (2 px du monde, cuit une fois par pièce, `PMAG` dans `03-peint.js`), qui bat légèrement, sous le contour sombre/clair d'avant ; anneau magenta sous les pieds (était or, la couleur du Jour) ; dessiné **après** les tirs (seul le point de touche passe devant). Le magenta n'est utilisé par rien d'autre (tirs cyan/chartreuse, sang et danger rouges, Jour or, Ombre violet).
2. **Décor au Jour** : tout ce qui reste sur `#c` (sol, mobilier, passants, lumière) passe par un filtre CSS de la toile au Jour : saturation −40 %, contraste −22 %, +4 % de clarté, dosé par le côté (l'Ombre ne change pas). Rien à peindre en plus (le filtre est fait par le navigateur) ; le dessin du décor n'est pas touché.
3. **Gore au sol du Jour** : marques au sol (sang, restes posés) à 40 % au lieu de 72 % (l'Ombre garde 72 %) ; un morceau au sol pâlit en 3 s jusqu'à 18 % au Jour (avant : 45 % jusqu'à sa disparition) ; empreintes à moitié. Le sang en vol, les coupes et les morceaux qui volent ne changent pas : c'est toujours sanglant, mais pas en tapis.
4. **Textes** : en combat dense (plus de 10 tirs ou 6 démons actifs) un seul texte flottant (le plus gros, puis le plus récent), taille 1,2 au plus, et jamais les « +N » de sang ni « SÉRIE CASSÉE/PROTÉGÉE » (l'ATH les montre) ; au calme, 3 comme avant, taille 1,5 au plus. Bulles en combat dense : le héros et la Dame seulement. Bannière et note en combat : une ligne, en petit, en haut (sous la vague) ; la bannière d'arrivée d'un mini-boss se tait (son nom est déjà au-dessus de sa barre, elle aussi plus petite : 110 px au lieu de 160). Mesuré sur le robot (graine 7, 0-95 s, une image sur 10 en combat dense, hors boutique) : 1,86 texte hors ATH en moyenne et jusqu'à 6 avant ; 0,97 en moyenne et 2 au plus après (1 texte + 1 bulle du héros ou la note).
5. **ATH** : coins haut gauche et haut droit réduits à 82 % autour de leur coin (zones de toucher comprises, `blocUi`) ; les deux armes passent du centre bas au coin haut gauche, sous le niveau ; série en 1,5 au lieu de 2 ; vignette d'écran lisse (ses 12 paliers dessinaient des cercles sur le sol clair).

Tout est du dessin : `?zoom=0` (caméra d'avant) redonne exactement la partie d'avant.

Mise à jour (29/11, décor repeint, docs/mecanique.md §11) : le voile CSS du point 2 est retiré quand le décor peint est prêt — les sols, murs et façades sont repeints bas contraste et désaturés, le mobilier peint passe un cran sous les personnages (moins saturé, contraste resserré) ; le filtre ne revient que si les images peintes manquent. Planche : `jeu/captures/zoom/planche-avant-apres.jpg` (dernière ligne : même instant, désencombrement seul).
