# Démons r1 — juge 1 (aveugle)

Version jugée : `protos/fluide/demons-r1.html` (identique octet pour octet à `demons.html`, vérifié par `cmp`).
Je n'ai lu ni `demons-notes.md`, ni rapport de constructeur, ni autre juge. Toutes les captures sont les miennes, dans
`/tmp/claude-1000/-home-tony/2c25ff3c-37a9-4b0e-a8fd-9600199a4cb4/scratchpad/demons-juge1/` :

- `cat1.png cat2.png cat1o.png cat2o.png` : catalogue 390×844 DPR 2, Jour et Ombre ; `catW1.png catW2.png` : catalogue en 1280×900 (toutes les colonnes) ;
- `tous.png touso.png` : `?scene=tous` Jour / Ombre ; `jeu12.png jeu12o.png jeu30.png` : `?auto=1&scene=jeu` après 12 s et 30 s (DPR 2) ;
- `tele0..6/` + planches `pl0..pl6.png` : 48 images par démon, pas de 4/60 s (≈ 3,2 s), `?scene=tele&d=k&pas=manuel` ;
- `mort0..6/` + `mortA.png mortB.png` : mort forcée (`meurtDem`) puis 24 images à 3/60 s ; `bell.png` : 12 premières images de la cloche ;
- `silh.png` : test noir pur (masque hors-sol) ; `cv1 cv2 cv1l` : images successives du catalogue pour mesurer la vie.
Console : 0 erreur sur toutes les captures. Fps : non mesuré de façon valable (charge machine 5,4 > 4 au moment de la mesure : chiffre écarté).

Démons vus : Tofu maudit, Lampion, Pébroc (ombrelle), Goulu (charge / crachat), Cloche, Lampion d'élite, Gérard roi des tofus.

## Notes

| # | Critère | Note | Preuve |
|---|---|---|---|
| D1 | Lisibilité taille réelle, Jour | **4** | En jeu (`jeu12/jeu30`, `tous.png`) les démons font 25 à 60 px CSS, contour sombre net, tous identifiables. Moins bons : la Cloche or/ocre sur dallage beige (faible contraste de valeur), le Tofu blanc cassé sur dalle claire, le Lampion d'élite rouge collé aux piliers rouges du décor (`mortB.png` ligne 2 : il se fond dans le pilier). |
| D2 | Lisibilité taille réelle, Ombre | **4** | Les variantes Ombre sont réussies (yeux de braise, sang, liseré clair : `cat1o/cat2o`). Le Goulu rose et le Tofu ressortent très bien sur le violet. Restent : Cloche olive sur violet un peu terne ; les menaces au sol rouges (flèche du Tofu, couloir du Goulu) concurrencent les fissures rouges du sol Ombre (`cat1o.png`, ligne 1 et 4). |
| D3 | Silhouettes distinctes (noir pur) | **4** | `silh.png` : cube à cornes, boule, feuille fermée, blob à pattes, cloche trapèze — cinq familles immédiatement distinctes, aucune ne ressemble au kasa + nodachi du héros. Mais les élites reprennent la silhouette de base (Tofu → Gérard, Lampion → Lampion d'élite) et ne se distinguent qu'à la taille + couronne ; et en groupe les silhouettes fusionnent (`jeu30.png` : trois Lampions superposés en une seule masse). |
| D4 | Couleurs non confondables (balles, héros) | **3** | Aucun corps de démon cyan ni vert : bien. Mais (a) les lampions rouge-orangé à bandes reprennent exactement la cape rouge/braise du héros ; (b) les signes de menace utilisent le vert et le cyan EXACTS des balles (anneau pointillé vert du Pébroc et de la Cloche, traits cyan du Lampion : `pl1`, `pl2`) — en mêlée, un trait cyan se lit d'abord comme une rafale déjà tirée (`jeu12o.png`, Lampion en bas à droite). |
| D5 | Télégraphe clair et assez tôt | **3** | Le système est bon : « ! » coloré + signe au sol propre à chaque démon (flèche, traits, cercle, couloir en échelle, cible rouge). Durées mesurées : Pébroc ≈ 0,8 s (ouverture de l'ombrelle + cercle, excellent), Goulu ≈ 1 s, Gérard ≈ 1,6 s de cible sur le héros, Lampion ≈ 0,65 s. Défauts : la **Cloche commence sa spirale cyan ≈ 0,2 s après son arrivée sans aucun « ! »** (`bell.png`, images 3–7), le « ! » n'apparaît qu'ensuite pour l'anneau vert et il est **caché sous ses propres balles** ; le Tofu ne prévient que ≈ 0,5 s ; en jeu, plusieurs « ! » simultanés se recouvrent (`jeu30.png`). |
| D6 | Tirs lisibles et attribuables | **2** | Tous les démons tirent les deux mêmes sprites (anneau cyan / anneau vert) : la Cloche, le Lampion d'élite et Gérard tirent même les deux couleurs. Rien dans la balle ne dit qui l'a tirée ; seule l'origine le dit, or les balles sont dessinées PAR-DESSUS le tireur : la Cloche disparaît sous sa spirale (`pl4`, `jeu12.png`), Gérard sous son anneau (`pl6` dernière ligne). Le « crachat » du Goulu (« 7 tirs sombres ») est le même anneau vert que l'ombrelle. |
| D7 | Animations présentes et distinctes | **3** | Les 7 états existent (`catW1/catW2`). Très bons : préparation (ombrelle qui s'ouvre, Goulu gueule béante, Gérard qui saute et retombe), mort tranchée en deux + fondu tramé + flaque (`mortA/mortB`), « sonné » du Goulu. Faibles : TOUCHÉ = REPOS + un flash d'une ou deux images (sur la planche fixe, indiscernable) ; APPARITION identique au repos sur la planche ; MARCHE à peine différente du repos pour Tofu et Cloche ; la mort est la même recette pour les sept démons. |
| D8 | Vie (chaque image varie) | **4** | Mesure sur images successives du catalogue (`cv1/cv2`) : Lampion, Pébroc, Cloche, Lampion d'élite et Gérard changent à chaque 1/60 s ; Goulu 4 images sur 7. Le Tofu au repos ne bouge pas sur 7 images de suite (0/7) et seulement de quelques pixels sur 0,8 s (`cv1l`) : il paraît figé. |
| D9 | Qualité pixel art, cohérence avec le héros | **4** | Contours propres, ombrages en 2–3 tons, même densité de pixel que le héros, palette tenue, variantes Ombre cohérentes avec le monde Ombre du héros. Bémols : balles et halos lissés (non pixel) qui jurent à côté ; bouches/dents du Lampion d'élite un peu en bouillie à taille réelle ; étiquettes du catalogue qui se chevauchent (« APPARITIONREPOS ») et catalogue coupé à 390 px. |
| D10 | Charme / menace | **4** | Bestiaire de yōkai drôle et original (tofu cornu, kasa-obake qui tire la langue, lampion cyclope, cloche goguenarde, « Gérard roi des tofus » à sceptre) : on a envie de les trancher. La menace vient surtout du monde Ombre (sang, yeux) ; en Jour ils sont plus mignons qu'inquiétants. |

**Moyenne : 3,5 / 5** — plus bas : D6 (2).

## Les 3 défauts les plus visibles (par ordre)

1. **Les tirs ne disent pas qui tire et recouvrent le tireur (D6, D5).** Deux sprites de balle pour tout le bestiaire, dessinés au-dessus des démons : la Cloche et Gérard disparaissent sous leurs propres salves, et le joueur ne sait pas quel démon tuer en priorité.
   *Correction* : garder le code couleur cyan/vert (mécanique) mais donner une FORME par tireur (perles du Lampion, gouttes de l'ombrelle, anneaux de bronze de la Cloche, glaires du Goulu, mini-tofus de Gérard) ; dessiner le démon au-dessus de ses balles pendant leurs ~0,3 premières secondes (ou faire naître les balles à 50 % d'opacité) ; « ! » toujours sur la couche la plus haute.

2. **Une attaque sans télégraphe et des préavis trop courts (D5).** La spirale cyan de la Cloche part ≈ 0,2 s après son apparition sans « ! » ni balancier visible (`bell.png`) ; le Tofu bondit après ≈ 0,5 s ; en mêlée les « ! » se chevauchent.
   *Correction* : TOUTE attaque passe par l'état PRÉPARE ≥ 0,6 s (0,8 s pour une salve en spirale), balancier de la cloche visible ; une seule attaque en préparation à la fois par zone d'écran, ou décaler les « ! » qui se recouvrent.

3. **Occlusion du héros et empilement des démons (D1, D3).** Gérard retombe sur le héros et le masque totalement (`jeu30.png` : on ne voit plus que le tofu blanc, le héros est dessous) ; trois Lampions superposés forment une seule masse illisible ; le Lampion d'élite rouge se perd devant les piliers rouges.
   *Correction* : séparation minimale entre démons (répulsion douce) ; héros toujours dessiné au-dessus, ou contour/silhouette du héros visible à travers un démon qui le recouvre ; Gérard rebondit à côté de la cible au lieu de rester posé dessus ; liseré clair autour des démons rouges en Jour.

Remarques secondaires : signes de menace aux couleurs exactes des balles (passer à blanc/rouge, ou pointillé non rond) ; lampions de la même teinte que la cape du héros ; TOUCHÉ et APPARITION à rendre lisibles sur une planche fixe (recul + écrasement, fumée d'apparition) ; catalogue illisible à 390 px de large.
