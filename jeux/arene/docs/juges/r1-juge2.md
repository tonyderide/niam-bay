# Tour 1 — juge 2 — héros B « Rônin de braise » (v4-r1.html)

Jugé le 06/12/2026 sur `protos/fluide/v4-r1.html` (identique octet pour octet à `index.html` au moment du jugement), lancé par moi en navigateur sans fenêtre, profil temporaire, carte graphique active (ANGLE Vulkan, Intel Iris Xe). Rapport du constructeur et `v4-notes.md` non lus.

Mes captures sont dans `/tmp/claude-1000/-home-tony/2c25ff3c-37a9-4b0e-a8fd-9600199a4cb4/scratchpad/juge2/` (noms de fichiers cités ci-dessous). Les captures du constructeur (`captures/v4-*.png`) n'ont été regardées qu'après, pour comparer : elles montrent la même chose que les miennes (y compris le défaut n° 1, visible dans `v4-jeu-portrait.png`).

Mesures relevées au passage (pas mon rôle, pour information) : 60 i/s, pire image 17 ms, 0 image lente sur 8 s en portrait 390×844 avec 138 balles ; console sans erreur sur toutes mes exécutions.

## Notes

| # | Critère | Note | Preuve |
|---|---------|------|--------|
| 1 | Lisibilité parmi les balles, ombre | **3** | `ombre-A.png`, `ombre-B.png`, `zoom-ombre.png` |
| 2 | Lisibilité parmi les balles, jour | **4** | `jour-A.png`, `jour-B.png`, `shot-jour.png` |
| 3 | Silhouette en noir pur | **3** | `silh-p1x2.png`, `silh-p4x2.png`, `silh-jeu-1.png` |
| 4 | Aucune couleur confondable avec les balles | **4** | `jour-A.png`, `zoom-jour.png` |
| 5 | Sabre lisible à chaque image | **3** | `seq-roulade.png`, `seq-coupe1.png`, `ombre-B.png` |
| 6 | Fidélité au design B | **3** | `zoom-jour.png`, `zoom-ombre.png` contre `proposition-B.png` |
| 7 | Vie : chaque image diffère | **4** | mesure sur `cat1/` + `seq-course.png` |
| 8 | Animations ~100, distinctes, lisibles sur la planche | **3** | `cat1/0030.jpg`, `cat4/0020.jpg`, `seq-touche.png` |
| 9 | Qualité du pixel art | **3** | `zoom-jour.png`, `zoom-jour10.png`, `zoom-ombre.png` |
| 10 | Charme | **3** | `jour/00010.jpg`, `ombre/00014.jpg` |

**Moyenne : 3,3.** Seuil de réussite (≥ 4 partout, moyenne ≥ 4,3) : non atteint.

## Détail par critère

1. **Ombre — 3.** Le kasa noir à liseré d'or et le contour orange accrochent tout de suite l'œil : on sait où est le héros. Mais le reste se défait : la cape vire à une grande tache jaune-orange qui pèse plus que le corps (ligne 2 de `ombre-B.png`), le corps charbon se fond dans le violet, et après un coup le héros clignote en demi-transparence (alpha ≈ 38 %) : devant un pilier il devient un fantôme gris dont on ne lit plus ni la cape ni le sabre (ligne 3 de `ombre-B.png`). Les balles traversables passent par-dessus lui à pleine intensité (`ombre/00014.jpg` : une balle verte à la place de la tête).
2. **Jour — 4.** Chapeau noir + corps charbon + cape rouge sur dalles beiges : contraste franc, lecture immédiate sur 24 captures sur 24. Retenu d'un point par la pastille grise posée sur le buste (défaut n° 1) et par la taille : le héros fait ≈ 130 px CSS de haut sur un écran de 390 de large (mesuré sur `silh-jeu-1.png`), soit 4 balles de haut contre 6 à 7 dans la planche B ; il occupe beaucoup de place dans le rideau.
3. **Silhouette — 3.** Chapeau : reconnu dans ≈ 15 cases sur 18 (cône net de face et de profil, simple bosse de dos ou tête baissée). Sabre : un trait net dans ≈ 12 cases sur 18, absent dans les autres (cases 2, 12, 61, 63). Cape : **jamais lisible au repos**, elle colle au torse et donne un bonhomme trapu à jambes courtes, façon ourson, là où la planche B montre une masse de tissu qui part nettement sur le côté.
4. **Couleurs — 4.** Aucun cyan ni vert sur le héros, vérifié à l'agrandissement. Deux réserves : le « point de touche » du monde jour est rouge vif à cœur blanc (`ff3a30` + blanc), c'est-à-dire exactement la recette des balles losange rouges, posé sur le héros ; et les pointes jaune clair de la cape, en ombre, s'approchent du jaune-vert des balles vertes quand elles se superposent.
5. **Sabre — 3.** Très bon quand il est sorti : long, blanc chaud, liseré orange, arc de coupe large et net (`seq-coupe1.png`, 4 à 5 images). Mais il disparaît : pendant toute la roulade (≈ 8 images de suite sans lame dans `seq-roulade.png`), en garde de face avant la coupe 1 (un petit trait blanc à la hanche, 22 images), quand le héros tourne le dos, et il vire au gris sale en demi-transparence après un coup. « À chaque image » n'est pas tenu.
6. **Fidélité B — 3.** Présents : kasa noir à liseré d'or et arête orange, palette charbon / rouge / braise, jambières claires, lame chauffée à blanc, anneau rose au sol. Manquants ou trahis : **l'œil de braise unique est invisible à taille réelle** (aucune de mes 48 captures de jeu ne le montre ; le visage est un trou noir), le foulard rouge sous le visage a disparu, les proportions sont plus tassées, la cape ne fait pas le grand lé qui flotte de la planche, et en ombre elle est jaune-orange au lieu de rouge sombre finissant en or aux pointes.
7. **Vie — 4.** Mesuré sur 29 paires d'images consécutives pour « attente », « garde », « assis » : jamais 0 pixel changé (de 22 à 253 pixels par paire). La cape bouge bien, le chapeau a du retard. Pas 5 parce que l'œil, censé vaciller, ne se voit pas, et que le souffle du torse est imperceptible à taille réelle : la vie vient presque seulement de la cape.
8. **Animations — 3.** 106 cases annoncées, 6 pages, aucune erreur. Mais sur la planche le héros fait ≈ 60 px dans une case de 213×240 : à l'arrêt sur image, les cases 82, 83, 85, 87, 88, 89 (touchés, frôlé, frisson) ressemblent à l'attente, et les coupes 61 à 65 se ressemblent hors des 4 images d'arc. Le « touché de face » (`seq-touche.png`) se résume à 3 clignotements blancs et un petit pas : pas de vraie pose de recul. La roulade et la course, elles, sont franchement lisibles.
9. **Pixel art — 3.** Le chapeau est beau, le contour sombre + liseré orange est propre en jour, les aplats sont tenus. Ce qui casse : la pastille de touche et le clignotement d'invincibilité sont en transparence dans une image en pixels durs (bouillie gris-rose, `zoom-jour.png`) ; en ombre le double contour donne une bordure en pointillé noir autour du liseré orange (`zoom-ombre.png`) ; la cape de dos est un patchwork de rectangles orange sans pli lisible ; main et avant-bras forment un paquet confus.
10. **Charme — 3.** Le chapeau et l'arc de braise donnent envie. Mais sans œil ni visage le personnage est anonyme, la pastille lui salit le buste en permanence dès qu'il y a des balles, et en ombre il devient une boule orange. Il manque le regard qui fait le personnage de la planche B.

## Les 3 défauts les plus visibles

### 1. La pastille « point de touche » translucide posée sur le buste (et le fantôme d'invincibilité)
Dès que le rideau se resserre (soit presque tout le temps en partie automatique), un disque de 11 px en demi-transparence est peint dans l'image du héros, à hauteur de poitrine : gris-rose baveux en jour, mauve en ombre. Il couvre le visage ou le col selon l'angle, il est rouge à cœur blanc comme les balles losange, et c'est le seul élément flou d'un personnage en pixels durs. Même famille : après un coup, tout le héros passe à ≈ 38 % d'opacité une image sur deux.
Preuves : `zoom-jour.png`, `zoom-jour10.png`, `zoom-ombre.png`, `sans.png` (le disque disparaît quand on cache la toile du héros : il vient bien de son image), ligne 3 de `ombre-B.png`.
**Correction :** dans `trameHeros` (bloc « point de touche », lignes 602-604), supprimer l'alpha progressif : soit rien, soit des pixels opaques. Dessiner un petit joyau dur de 5×5 (contour sombre 1 px, cœur blanc 1 px, anneau or-braise `ffd86a`, ni rouge ni mauve), affiché seulement au-delà d'un seuil (`pdense > 0.6`), et placé de façon à ne jamais recouvrir la tête (le caler sur le nœud de ceinture, ou le sortir du héros et le poser au sol au centre de l'anneau rose). Pour l'invincibilité (ligne 605), remplacer l'alpha `0x60` par un clignotement plein : une image sur deux en contour blanc seul, ou en palette éclaircie, opaque.

### 2. L'œil de braise invisible et la cape qui colle au corps : le personnage de la planche B n'est pas là
À taille réelle on ne voit jamais l'œil (visage = aplat noir), le foulard rouge manque, et la cape au repos se confond avec le torse : en silhouette noire il reste un petit bonhomme trapu à chapeau. En ombre, à l'inverse, la cape devient une masse jaune-orange plus lumineuse que tout le reste.
Preuves : `zoom-jour.png`, `zoom-ombre.png`, `silh-p1x2.png`, `silh-p4x2.png`, ligne 2 de `ombre-B.png`, à comparer au zoom ×4 de `proposition-B.png`.
**Correction :** (a) œil : le peindre en dernier, après le contour et la pastille, sur 3×2 pixels d'image (barre or clair `ffe9a0` + 1 pixel orange dessous), dès que la tête est tournée vers la caméra à ± 120°, en assouplissant le test de profondeur de la ligne 591 qui l'élimine presque toujours ; réserver sous le bord du kasa une bande d'ombre de 3 px de haut pour qu'il ait sa place. (b) Ajouter le foulard rouge de 2 px sous le visage. (c) Cape : lui donner une position de repos écartée du corps (vent permanent léger, points d'attache aux épaules élargis de 3 à 4 px, pointe qui dépasse d'au moins 6 px sur un côté) pour qu'elle existe en noir pur. (d) En ombre, garder le rouge sombre sur les deux tiers hauts et ne laisser l'or qu'aux 3 à 4 derniers pixels des pointes ; allonger les jambes de 2 à 3 px pour retrouver la stature de B.

### 3. Le sabre disparaît dans plusieurs états
Roulade entière sans lame, garde de face où la lame se réduit à un trait à la hanche, héros de dos, et lame grisée après un coup ou derrière un pilier. Or c'est le troisième signe du personnage et le critère dit « à chaque image ».
Preuves : `seq-roulade.png` (ligne 3), `seq-coupe1.png` (lignes 1 et 2), `silh-p4x2.png` (cases 61 et 63), ligne 3 de `ombre-B.png`.
**Correction :** peindre le nodachi dans une passe finale « toujours visible » : quand le corps le masque, garder au moins le fil clair de la lame (1 px blanc chaud + 1 px orange) par-dessus le corps sur toute sa longueur ; en garde de face, le tenir en diagonale devant ou derrière l'épaule de façon à ce qu'il dépasse du corps d'au moins 10 px ; pendant la roulade, le laisser tourner autour de la boule (trait plein, 1 image sur 1) ; ne jamais lui appliquer la transparence d'invincibilité ni celle du pilier.

## Défauts secondaires (hors des trois)
- Planche des animations : héros trop petit dans sa case pour juger ; l'afficher à ×2 dans chaque case et figer chaque action sur son image clé quand la boucle attend.
- « Touché » : ajouter une vraie pose de recul (buste en arrière, chapeau qui décolle, cape projetée vers l'avant) tenue 4 à 6 images, au lieu du seul clignotement blanc.
- Contour en pointillé noir autour du liseré orange en ombre : choisir un contour plein ou pas de second anneau.
- Taille à l'écran en portrait (≈ 130 px CSS de haut, 4 balles) : à comparer à la planche B (6 à 7 balles) ; question pour l'arbitre, puisque la caméra ne doit pas changer.
