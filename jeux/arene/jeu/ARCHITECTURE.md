# Kagé — architecture de la tranche jouable (une page)

**Jouer :** ouvrir `kage.html` (page autonome, hors ligne). **Construire :** `./assemble.sh` vérifie chaque `src/NN-*.js` (`node --check`) puis les colle, dans l'ordre des numéros, dans un seul `<script>` de `kage.html`. Tous les fichiers partagent donc le même espace de noms : pas de modules, pas d'import, l'ordre compte seulement pour les `const` exécutées au chargement.

| Fichier | Rôle | Ce qu'on y touche le plus souvent |
|---|---|---|
| `00-base.js` | paramètres d'adresse, hasard à graine (`rnd`), petites fonctions | — |
| `01-pixels.js` | palettes `PAL` (rampes), toile de pixels `Spr` (boule, segment, contour), variantes (miroir, blanc, silhouette), police 5×7 `drawT` | ajouter une rampe de couleurs |
| `02-ecran-entrees.js` | les deux toiles (`#c` scène, `#u` interface), zoom arrière (`ZMAX`), manettes flottantes, clavier, souris, son | l'objet `inp` : tout ordre du joueur passe par lui |
| `03-heros-sprites.js` | le Veilleur : marionnette 3D → pixels, 8 directions, Jour/Ombre, salissure | `ANIMS` + un `case` dans `heroPose` = une animation |
| `04-demons-sprites.js` | cinq démons, la Dame, les gens, chats, moineaux, rats | un `mkXxx(an,fr)` par créature |
| `04-silhouettes.js` | les sept variantes dessinées (éclair, kamikaze, mammouth, volant, rampant, glouton, Gérard) : `VSPR`, `vSpr`/`vSprO` ; un démon qui a `e.sil` est dessiné par elles (`demImage`, 11) | un `mkXxx(an,fr)` + une ligne `sil:` dans `VARS` (13) |
| `05-decor-sprites.js` | maisons, mobilier, donjon, tirs, butin, icônes, morceaux | |
| `06-monde.js` | carte en tuiles de 16 px (`creuse`), zones, sol peint une fois (`SOL`), flaques (`MASQ`), mobilier, lumières fixes (`lum`), portes, naissances (`NAISS`) | agrandir le monde |
| `07-envers.js` | l'Ombre comme envers démoniaque du monde : décor peint une fois, onde de bascule, habitants, démons « chez eux » | `ev(x,y)`, `peindreEnvers`, `construireDeco` |
| `07-jour.js` | le Jour beau et lumineux, repeint une fois par-dessus le monde de nuit : `SOLJ` (sol, façades de plâtre, tuiles, rigole, jardins, dalles dorées, vitraux), `DECJ` (mobilier reteint par `tableJ`/`reteint`, fleuri), habitants `civJSpr`, linge `lingeJ`, flammes `FLAMJ`, tirs cernés `TIRCJ/TIRSJ/TIRRJ` ; dessin `solFond`, `jourSol`, `jourLueurs`, `jourCiel`, `jourRayons` | `peindreSolJour`, `construireDecJ` |
| `07-lumiere.js` | carte de lumière multipliée sur la scène, reflets, ombres portées, éclairs | `addL`, `eclair` |
| `08-effets.js` | réserves fixes : particules (1400), morceaux qui roulent et se shootent (140), empreintes (240), fusées (24) ; sang : `gerbe` (cône du coup), `geyser`, `pluie`, taches au sol / aux murs / sur 48 objets, maille `HUM` (8 px) pour glisser et marquer les pas | `gerbe`, `tache`, `morceau`, `bulle` |
| `09-tirs-armes.js` | tirs ennemis (tableaux typés, 800 max), `ARMES`, frappe de mêlée, projectiles du héros | une ligne dans `ARMES` = une arme |
| `10-heros.js` | déplacement, visée, bascule, contre-jour, bombe, furie, coups reçus, choix de l'animation | |
| `11-demons.js` | `DEM` (caractéristiques), `IA[type]`, peur, glissades, quatre morts (une par arme), la Dame en trois phases | une ligne dans `DEM` + une fonction dans `IA` |
| `12-partie.js` | l'état `G`, butin et raretés, expérience, coffres, clé, interrupteur, salles, quête, boutique, sauvegarde | `BUTIN`, `objectif()` |
| `13-donjon.js` | l'acte 1 : casse-têtes du donjon (dalle du soleil, mur de papier, lanternes à flamme noire, coffre du gardien et sa lanterne, bassin caillé, chaînes de lumière, pont d'ombre, lanterne-sceau), vasques de sang, `mondeBascule` (ce que la bascule change dans le monde), `degage` (plouf), le sang qui sèche (`majSechage`), état `G.dj` | `DJL`, `DJV`, `GOUF`, `majDonjon` |
| `13-maree.js` | la partie principale (« Choix final » de docs/mecanique.md) : vagues par salle `VAGUES` (montée, pic, accalmie), tireurs d'élite et leurs rideaux, 7 variantes `VARS` + 3 mini-boss `MINIS`, gouttes de sang aimantées (`goutteSang`, ressource `h.sang`), série `G.combo`, cartes `CARTES` + évolutions, décor cassable `CASS`, bonus `BONUS`, coffre d'or, âmes et autel `META` (clé `kage-meta-1`), ATH et panneaux (cartes, pause, autel) | une ligne dans `VAGUES`, `CARTES`, `VARS` ou `AUTEL` |
| `13-rue.js` | la rue vivante : passants qui fuient, marchand qui ferme, quête de Kenta et de Princesse (`G.chat`), lanternes de Mio (l'objet du donjon sert en ville) | `ajouteVieRue`, `majRue`, `MIOL` |
| `13-vie.js` | habitants, Mamie Tsuru, marchand, bêtes, pluie, feuilles, vapeur, braises, esprits | répliques |
| `14-robot.js` | le joueur automatique (`?auto=1`) | `botBut` : la liste des objectifs |
| `15-rendu.js` | caméra et dessin de la scène, dans l'ordre : sol, ombres, êtres triés, premier plan, lumière, ce qui brille, pluie | |
| `16-interface.js` | ATH, boutons, panneaux (titre, sac, niveau, boutique, mort, fin), textes du monde | |
| `17-planche.js` | `?planche=1` animations du héros, `?planche=2` bestiaire, `?planche=5` variantes dessinées, `?montre=anims` les 48 animations en boucle (12 × 4, ×2) | |
| `18-boucle.js` | pas fixe de 1/60 s (`pas`), image, démarrage, placements de démonstration, cuisson des animations du héros au démarrage (`CUIS`, 2,5 ms par image) | |
| `19-essais.js` | essai des mécaniques (docs/mecanique.md §4) : Marée, Boucherie, Deux mains, derrière `G.mode` ; appelle `demarre()` en dernier | `MODES`, `NIDPV`, `BOUCH`, `VMAINS` |

## Principes à garder
- **Tout est fabriqué par le code** : aucune image, aucun son, aucune police importés, aucune requête réseau (`assemble.sh` le contrôle).
- **Rien n'est alloué par image** : les sprites sont cuits dans des toiles hors écran et gardés dans le cache `SC` (clé = créature + animation + image) ; particules, tirs, chiffres vivent dans des réserves de taille fixe. Le sol (2016×768) est peint une fois ; le sang et les morceaux y sont peints au fur et à mesure, donc ils restent.
- **Pixel net** : la scène est toujours dessinée à 1 pixel = 1 pixel du monde. Le zoom arrière agrandit la fenêtre dessinée (`VW×VH`, vue normale `Z0` = 1,1, plafond `ZMAX` = 1,4, depuis le 29/11) et le navigateur l'étire au plus proche voisin ; l'interface a sa propre toile, de taille fixe.
- **Caméra** (`majCamera`, 15) : suit le héros en continu (lissage exponentiel), avec une avance douce (`cam.lx/ly`) vers où il court et où il vise ; dans la rue elle ne descend pas sous le trottoir. `majCadre`/`dessineCadre` : hors de la salle du donjon où l'on est (rectangle `bboxZone`, calculé une fois par zone), le monde est assombri ; le rectangle glisse en ≈0,3 s d'une salle à l'autre. Rien de tout ça dans la rue ni dans l'essai.
- **Lisibilité** (29/11, « beaucoup trop fouillis ») : les tirs ennemis sont dessinés en tout dernier (ombre sombre dessous côté Jour) ; un voile sur le sol avant les démons ; guirlandes à 60 % ; une seule bulle à la fois (`bulle`, priorité au héros, tireurs, mini-boss, Dame) ; `chiffre` regroupe les textes identiques, en garde 6 au plus et les empile ; dégâts affichés seulement sur les critiques ; gouttes ×0,45 (`KM`), débris 7 s et 56 au plus, peints en ombre au sol ; sang au sol plus sombre, séchage d'une salle en 0,8 s par passe ; empreintes courtes ; bandeaux, note, série et vague réduits ; l'objectif s'efface 5 s après son apparition tant qu'on se bat.
- **Lumière** : ambiance sombre dans `LM`, halos additifs, puis multiplication. Ce qui doit rester vif (tirs, flammes, lanternes, zone de touche) est dessiné après.
- **Couleurs de jeu** : 0 clair (Jour), 1 sombre (Ombre), 2 rouge. Un tir de la couleur du héros le traverse et nourrit la furie ; un démon de couleur opposée prend double.
- **Le sang** (démons seulement, jamais le héros ni les gens) : mises à mort dans `tue`/`majMort` (11) et `dessineMort` (15) — katana `tranche` (`moities`), chaîne `tete` (`decoupe`) ou `vole`, sulfateuse `crible`, étoiles `cloue`/`ballon`, bombe `pluie` ; blessures `variant(s,'b1'|'b2'|'b3')` ; la Dame perd un bras par phase (`perdMorceau`) ; hasard à part `rv()` pour ne pas déranger `rnd()` ; litres dans `G.sang` (écran de fin).
- **Simulation déterministe** : `pas(1/60)` ne dépend que de `G`, de `inp` et de `rnd()` (graine `?graine=`).

## L'envers (`07-envers.js`) : l'Ombre démoniaque
- Tout est dessin, rien n'est règle : `ev(x,y)` dit si un point du monde est côté Ombre ; pendant la bascule (0,5 s) c'est un cercle qui part du héros (`ENV`, `majEnvers`), et chaque objet, lumière, goutte le demande. Aucun `rnd()`/`rv()` ici : `?auto=1&t=500` donne le même état qu'avant.
- Peint une fois au chargement (`construireEnvers`) : `ENVC` (calque posé sur `SOL` : façades tordues, portes-gueules, paupières, murs d'os, fissures, flaques de sang ; `murTache` y écrit aussi), `BRZ` (braise et veines, ajoutées après la lumière), `DECO` (mobilier possédé, `prop.so`), `DEVANTO` ; puis vivants : yeux des fenêtres (`YEUXF`), mains (`MAINS`), cages, peaux, habitants (`civOSpr`), chat, cendres, ombres qui rampent (`envOmbres`).
- Lumière : deux ambiances suivies (`AMB` Jour, `AMO` Ombre), lumières fixes reteintes par `LCO`, bords mangés par `VIGO`, battement `ENV.coeur`. Démons : `demEtat` (ternes au Jour `demT`, chez eux en Ombre `demO` + `aura`, yeux allumés par `DOMB`). Tirs cernés de noir côté Ombre (`TIRCO`, `TIRSO`, `TIRRO`).
- Voir : `?voir=ombre|jour` force l'apparence sans changer la partie, `?onde=0..1` fige l'onde en route, `?planche=4` montre chaque chose en Jour puis en Ombre ; paires dans `captures/ombre/`.
- Le Jour (`07-jour.js`, `construireJour()` après `construireEnvers()`) : le sol de nuit devient `SOLN` (fond de l'Ombre sous `ENVC`), `SOL` n'est plus qu'un calque transparent de marques (sang, morceaux) commun aux deux mondes ; `solFond` choisit `SOLJ`/`SOLN` selon l'onde.
- Lumière du Jour : ambiance `AJ` presque blanche et dorée (la multiplication ne fait plus que réchauffer), voile et reflets pondérés par `ENV.k` (l'Ombre garde exactement ses valeurs) ; les accents sont des ajouts : puits de lumière, rayons obliques, halos des papiers, poussière dorée.
- Lisibilité côté Jour : tirs cernés de sombre, zone de touche cernée, manettes et boutons cernés (`rondUi` si `ENV.k<.5`), démons ternes qui fument sombre ; plus de pluie ni de brume bleue. Paires Jour/Ombre dans `captures/jour/` ; coût mesuré ≈ +0,2 ms par image (rue 7,1→7,3, mêlée 9,9→10,1).

## Essai des mécaniques (`G.mode`)
- Écran-titre → « ESSAI DES MÉCANIQUES » → trois cartes ; une salle (le parvis, porte fermée), bilan puis Rejouer / Essayer une autre / Retour ; `?essai=maree|boucherie|mains` (avec `?auto=1&t=N`), `?montre=choix`. G.mode vide = tranche inchangée (vérifié : `?auto=1&t=500` donne le même état avant et après).
- Crochets (une ligne chacun) : `pas`, `touchesPanneaux`, `demarre` (18) ; `titre`, `interface_` (16) ; `attaque` (09) ; `effraie`, `majDemons`, `blesse`, `tue` (11) ; tri et mort « tête » à l'échelle `ESC` (15) ; nid et restes ombrés (07, 08) ; robot (14) ; `gagneXp`, `sauver` (12). Le nid est un démon `ty:8` ; les gros portent `e.gros`, leur IA mutilée `e.ia`.
- Le sol du parvis est photographié au premier essai et remis à chaque lancement : le sang de l'essai ne reste pas dans la vraie partie.

## Pour le jeu à deux (chacun son téléphone)
Le héros lit ses ordres dans `h.inp` et `majHeros` ne connaît que `G.h` : il faudra un tableau `G.heros`, une boucle sur ce tableau dans `majHeros`, `majTirs`, `majButins` et la caméra, puis envoyer `inp` (quelques octets par pas) par le réseau. La simulation étant à pas fixe et à graine, un mode « hôte qui simule, invité qui envoie ses ordres et reçoit l'état » est le plus simple.

## Voir sans jouer
`?auto=1` robot · `?t=N` avance de N secondes · `?lieu=rue|cache|donjon|cle|inter|coffre|boss|melee|marchand|plaque|alcove|galerie|galerie2|bassin|reserve|gouffre|sceau|mio|kenta` (acte 1 : chaque nouvelle salle et chaque casse-tête ; avec `&ombre=1` pour le côté Ombre) · `?tt=N` avance jusqu'à N s de chrono · `?montre=anims` · `?planche=5` · `?ombre=1` · `?immortel=1` · `?montre=titre|sac|niveau|mort|mort2|fin` · `?fige=1` · `?perf=1` (temps d'un pas et d'un rendu dans le titre) · `?planche=1|2|3` (3 = blessures, moitiés, têtes) · `?sang=0` raisonnable · `?arme=katana|chaine|sulfateuse|etoiles|bombe` · `?lieu=abattoir` (`&mur=1` près d'un mur) · `?gel=S` fige S s après la 1re mise à mort · `?bulles=0` · `?montre=cartes|pause|autel` (nouveaux écrans) · `?perf=1` donne aussi le temps par étape du rendu dans `window.__info`. L'état court est dans `document.title` ; `window.__fini` passe à vrai quand l'image est prête. En mode démonstration, la sauvegarde (`localStorage`, clé `kage-tranche-1`) n'est ni lue ni écrite.
Capture : `node croquis/src/cap.mjs "jeu/kage.html?auto=1&t=30" sortie.png 844 390`.

## L'acte 1 (docs/mecanique.md §6)
- Carte : alcôve de la clé (78-79 × 3-5), galerie des lanternes s5 (89-102 × 3-10, par l'est de s2), crypte du gouffre s6 (103-121 × 37-45, par l'est de s4) ; gouffre 109-113 × 37-45 (`sol=2`, le pont 40-42 passe à 0 en Ombre) ; portes nouvelles `s2e`, `bains`, `papier` (n'existe qu'en Jour, comme `palis`), `sceau`.
- Ordre de construction : `construire` → `ajouteDecor` → `construireDonjon` (mobilier : lanternes, vasques, lanterne-sceau, lanternes de Mio ; il gagne ensuite ses deux visages) → `construireEnvers` → `construireJour` → `peindreDonjon` (gouffre peint dans `SOLJ` et `SOLN`, calque de l'Ombre effacé dessus).
- Crochets d'une ligne : `pas` (majDonjon, majNoteQ, bannière et note qui s'effacent), `bascule` (`mondeBascule`), `rendu` (`donjonSol`, `pousseDonjon`, `donjonBrille`, chaînes de lumière), `collecteLumieres` (`lumDonjon`), `majZones` (point de reprise, clé derrière le papier), `sauver`/`charger` (`G.dj`, `G.chat`, `mzFinies`).
- Le robot suit `botBut` : il pose `BOT.dur` quand un casse-tête exige un côté (il ne bascule plus pour un tir ou une couleur de démon), va à la vasque la plus proche s'il ne peut pas payer l'Ombre, et ignore les démons de l'autre côté du gouffre.

## Ce qui manque encore (à construire)
Les quatre autres quartiers et leurs grands démons, Jin, les fins, l'arbre de pouvoirs, les six chaînes et huit armes de lancer du document de conception, les animations encore absentes (grappin, câbles, saisie, projection, escalade), la musique, le jeu à deux, les réglages (taille des boutons, gaucher), des cartes de salle plus grandes (le donjon tient encore dans la carte de 126 × 48 tuiles).
