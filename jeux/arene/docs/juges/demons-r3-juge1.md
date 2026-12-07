# Démons r3 — juge 1 (aveugle)

Fichier jugé : `protos/fluide/demons-r3.html` (identique à `demons.html`, vérifié avec `cmp`). Je n'ai lu ni les notes du constructeur ni les rapports des autres juges.
Captures (toutes à moi) : `/tmp/claude-1000/-home-tony/2c25ff3c-37a9-4b0e-a8fd-9600199a4cb4/scratchpad/demons3-juge1/`
- combats 390×844 DPR 2 : `jeu8.png`, `jeu8o.png`, `jeu30.png`, `jeu30o.png` (robot, 8 s et 30 s, Jour et Ombre), `tous.png`, `touso.png`
- catalogue 1300×900 : `cat1/2(.png|o.png)` ; séquences image par image `catv1/`, `catv2/` → planches `p_mort1.jpg`, `p_mort2.jpg`, `p_crache.jpg`
- menaces 390×844, une image tous les 0,1 s : `tele0..6/` → planches `p_tele0..6.jpg`
- silhouettes en noir pur (démons rendus seuls par `dessineDem` puis remplis de noir) : `sil1x2.png`, `sil2x2.png`
- héros recouvert / lampions en Ombre : `zoom_hero.png`

Mesures : 60 i/s (pire image 17 ms, 0 image lente sur 8 s) en combat Jour (charge 1,46), en combat Ombre (charge 1,98) et dans `scene=tous&ombre=1` (charge 2,29, donc un peu au-dessus du seuil de 2 ; à prendre avec prudence). 0 erreur console dans toutes les sessions. Remarque : une capture `tele3` a basculé en cours de route sur une autre page (« PARLER À MAMIE TSURU »), sans doute parce que le port de débogage a été pris par le navigateur d'un autre juge. Je l'ai refaite proprement.

## Notes

| | Critère | Note |
|---|---|---|
| D1 | Lisibles à taille réelle en Jour | 4 |
| D2 | Lisibles en Ombre | 3 |
| D3 | Silhouettes distinctes (noir pur) | 4 |
| D4 | Couleurs non confondables (balles d'autrui, héros) | 4 |
| D5 | Menace claire et assez tôt | 4 |
| D6 | Tirs lisibles et attribuables | 4 |
| D7 | Animations présentes et distinctes | 4 |
| D8 | Vie | 3 |
| D9 | Pixel art, cohérence avec le héros | 4 |
| D10 | Charme / menace | 4 |
| | **Moyenne** | **3,8** |

### Preuves

- **D1 = 4.** En Jour, les 7 démons se lisent à 390 px de large : le tofu fait environ 45 px CSS, le Goulu environ 90 px, Gérard plus de 120 px. Ils ont un contour sombre violet et une ombre portée dense (`jeu8.png`, `jeu30.png`). Ce qui retire un point : dans `jeu30.png`, le flash blanc de Gérard touché est un énorme aplat rose-blanc collé au héros, qui masque la moitié gauche de la mêlée pendant le coup. Par ailleurs, les piliers du décor cachent des démons (lampion derrière le pilier dans `jeu30o.png`).
- **D2 = 3.** En Ombre, tofu et lampion deviennent tous les deux crème pâle, avec deux oreilles-cornes et des touches violettes (`zoom_hero.png`, à droite). Dans un groupe, on les distingue mal à taille réelle : seuls le corps rayé du lampion et ses tentacules les séparent. Les menaces rouges en pointillés (couloir du Goulu, traits du lampion) passent sur un sol veiné de rouge vif, de la même famille de couleur (`jeu8o.png`, `jeu30o.png`). Pébroc, Cloche, Élite et Gérard restent nets.
- **D3 = 4.** Au test du noir pur (`sil1x2.png`, `sil2x2.png`), on obtient 6 formes nettes : cube à cornes, goutte à mèche, aubergine fuselée (qui devient dôme en ombrelle), boule à pattes, cloche, sphère couronnée, grand cube couronné à sceptre. Lampion et Élite partagent la même forme de base (sphère à pattes) : seules la couronne et la taille les séparent. Les deux variantes du Goulu ont une silhouette identique (même démon, seule la menace change). L'ombrelle ouverte du Pébroc rappelle un peu le chapeau conique du héros, mais pas à l'échelle du jeu.
- **D4 = 4.** Aucun corps de démon n'est cyan ni chartreuse. Le liseré de chaque balle reprend la couleur de son tireur, et c'est très bien vu : gouttes cyan cerclées de violet pour le lampion, fleurs chartreuse cerclées de lilas pour le Pébroc, hexagones cerclés de bleu nuit pour l'Élite, anneaux cerclés vert-de-gris pour la Cloche. Le héros (rouge, orange, noir) n'est confondu avec aucun démon. Une seule réserve : en Ombre, le Goulu saumon-rose se rapproche un peu de la cape rouge du héros quand ils se touchent (`jeu30o.png`).
- **D5 = 4.** Les menaces durent entre 0,6 et 1 s (planches `p_tele*`, une image tous les 0,1 s). Tofu : « ! » et flèche rouge, environ 0,5 s. Lampion : bouche blanche et 3 traits, environ 0,6 s. Pébroc : ombrelle qui s'ouvre et cercle qui grandit, environ 0,8 s. Goulu : couloir à chevrons, environ 0,8 s. Cloche : spirale tracée au sol, environ 0,8 s. Élite : anneau et rideau au sol, environ 1 s. Gérard : cible d'atterrissage reliée par une trajectoire, environ 1 s. Le petit carré coloré sous le « ! » annonce déjà la couleur du tir (cyan ou chartreuse) : excellent pour la règle Jour/Ombre. Le défaut : quand plusieurs traits convergent, ils deviennent une bouillie de pixels rouges et blancs. On le voit sur l'éventail du Goulu cracheur (`p_crache.jpg`), sur les 3 traits serrés du lampion et sur le côté gauche de `jeu30.png`.
- **D6 = 4.** Chaque tireur a sa forme de balle : goutte, fleur, glaire en comète, grand anneau, hexagone, carré. On sait qui tire, même au milieu de 70 à 88 balles (`tous.png`, `jeu30.png`). Le tireur reste dessiné au-dessus de ses balles neuves. Dans un combat dense, la rangée d'hexagones passe par-dessus le corps du héros (`zoom_hero.png`, à gauche) : la balle reste lisible, mais le héros disparaît presque.
- **D7 = 4.** Les 7 étapes sont présentes pour chaque démon : apparition dans un portail, repos, marche, préparation, attaque, touché (flash blanc, puis étoiles de sonné pour le Goulu), mort. Les morts sont distinctes et bien faites (`p_mort1/2.jpg`) : tofu coupé en deux, lampion qui brûle jusqu'au charbon, Pébroc retourné, Goulu éclaté en 4 quartiers, Cloche fendue en deux, Élite brûlée (même mort que le lampion), Gérard décapité. Toutes finissent par un fondu tramé et une flaque de sang. Deux limites : la décapitation de Gérard se lit comme une simple tranche horizontale, et dans le catalogue, les colonnes repos et marche ont presque la même silhouette (`sil*.png`).
- **D8 = 3.** Il y a du mouvement : balancement, rebond de marche, joues gonflées du Goulu, pupille du lampion. Mais au repos, les silhouettes noires bougent à peine d'une image à l'autre. Ni la Cloche, ni le cube de Gérard, ni le tofu n'ont de vraie respiration ni de geste secondaire visible à taille réelle.
- **D9 = 4.** Le pixel art est propre : contours d'un pixel, palettes tenues, visages expressifs. Les démons ont la même taille de pixel que le héros. En revanche, le héros a un liseré orange vif et une écharpe animée qui le rendent plus « riche » que le tofu et le cube de Gérard, assez plats et gris.
- **D10 = 4.** Beaucoup de charme : Gérard roi des tofus avec cape et sceptre, Goulu qui bave, Pébroc à long nez rouge. La menace se lit surtout par les dents et les signes « ! ». Tofu, Cloche et Gérard ont un sourire mignon plus que menaçant.

## Les 3 défauts les plus visibles (classés)

1. **En Ombre, tofu et lampion se confondent, et le rouge des menaces se fond dans le sol veiné de rouge** (D2). Correctifs :
   - en Ombre, retirer les oreilles-cornes du lampion, ou au moins lui garder sa mèche pointue unique ;
   - donner au tofu une teinte propre en Ombre (gris-bleu froid par exemple) au lieu du même crème ;
   - dessiner les menaces en Ombre en blanc ou jaune pâle à liseré sombre plutôt qu'en rouge, ou atténuer les veines rouges du sol sous les menaces.
2. **Les menaces en pointillés convergents deviennent de la bouillie rouge** : éventail du Goulu cracheur, 3 traits du lampion, plusieurs couloirs qui se croisent (D5, D1). Correctifs :
   - un seul trait plein et épais avec une pointe de flèche par direction, au lieu de rails tramés ;
   - pour l'éventail, un secteur plein semi-transparent ;
   - limiter le nombre de menaces au sol affichées en même temps près du héros.
3. **Le héros disparaît sous ce qui le recouvre** : flash blanc géant de Gérard touché, rangées d'hexagones, tofu collé (`jeu30.png`, `zoom_hero.png`, `p_tele0.jpg`, où le tofu au contact disparaît entièrement sous le héros) (D1, D6). Correctifs :
   - réduire le flash de touché des grands démons à un liseré blanc, ou à une image sur deux à 50 % d'opacité, et l'éteindre quand il chevauche le héros (`chevaucheHeros` existe déjà) ;
   - dessiner une version contour du héros au-dessus des balles ;
   - pour un démon au contact sous le héros, afficher son contour ou son « ! » décalé sur le côté.
