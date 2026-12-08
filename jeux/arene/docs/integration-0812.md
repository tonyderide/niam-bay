# Kagé — intégration du Rônin de braise et des démons r4 dans le vrai jeu (08/12/2026)

Le héros du proto `protos/fluide/index.html` (v4-r6) et les 7 démons de `protos/fluide/demons.html` (r4) sont dessinés dans `jeu/kage.html`.
Copie d'avant : `jeu/kage-avant-integration.html`. `?braise=0` rend l'ancien dessin (marionnette et démons Gemini).

## Principe
- `jeu/src/03-braise.js` : le code des protos, repris tel quel dans une portée fermée `BRAISE` (lignes de `demons.html` : 62-725 héros, 900-903, 1098-1218 trameur des démons, 1313-1534 espèces), suivi d'une « colle » écrite pour le jeu.
- Affichage seulement. La simulation n'est pas touchée : contrôles, caméra, zones de touche, IA, tirs, durées. Le hasard de la trame (clignements, petits gestes) est local. Contrôle : mêmes états courts avant / après pour `?auto=1&graine=7&tt=1000` (PURIFIÉE, 713 démons, 0 mort), `?lieu=melee&auto=1&t=40`, `?essai=maree&auto=1&t=75`.
- Héros : une trame (`rNouveau`) suit le héros du jeu à 60 pas par seconde (`rMaj`) : position, vitesse réelle (allure, cycle des pieds, cape), visée, bascule (fondu tramé de 0,3 s), coups reçus. 184×168 px de trame, 70 px de haut = 34 px du monde (`PHP`, inchangé).
- Démons : chaque démon visible a une case de 128×128 dans un atlas de 64 cases gardées d'une image à l'autre ; au plus 18 démons retramés par image (30 avec ceux qui menacent, tirent ou sont touchés), les calmes et lointains à tour de rôle.
- Moins de 2 px d'écran par px de trame : image lissée ; au-delà : pixels nets.

## Animations du jeu → actions de la trame
| Jeu (`ANIMS`) | Trame |
|---|---|
| attente, attente2, attente3, parle | attente qui respire + 25 petits gestes au hasard ; garde de combat si un démon est à moins de 110 px ; garde basse et boiterie au dernier cœur |
| marche, course, sprint | allure selon la vitesse réelle (marche / course / sprint), pieds calés sur la distance parcourue |
| reculons, pasCote | recul et pas chassés (angle visée / déplacement) |
| arret, demiTour | frein, pivot |
| roulade · ruee (Ombre) · saut · atterrit | roulade avant · plongeon · bascule sautée · réception |
| katana1, katana2, katana3 | coupes 1, 2, 3 |
| fouet, fouetRetour, moulinet | estoc, montante, tornade (le Rônin n'a que sa lame : la chaîne reste dessinée par le jeu) |
| etoiles, eventail, lancerCourse | lancer, lancer revers |
| sulfateuse, sulfChauffe | pose de charge tenue |
| bascule, basculeJ, basculeO · contreJour | bascule · parade réussie |
| bombe · furie | tornade · rire |
| touche · toucheLourd · plouf | touché · genou à terre · chute avant |
| coffre, brandit, victoire · niveau · victoire2 | lame levée · lame plantée · saut vrillé |
| mort1..4 | chute arrière, avant, vrillée (tenues au sol) |
| assis · dort | en tailleur · à genoux (+ « z ») |
| ramasse · pousse | réception basse · appui contre le mur |

## Démons du jeu → démons du proto
| Jeu (`11-demons.js`, `13-maree.js`) | Proto | Hauteur dessinée (px du monde) |
|---|---|---|
| TOFU MAUDIT (ty 0) | 0 Tofu | 15 |
| TOFU-ÉCLAIR (`eclair`) | 0 Tofu, plus petit | 13 |
| TOFU KAMIKAZE (`kami`) | 0 Tofu + mèche allumée du jeu | 15 |
| TOFU-MAMMOUTH (`mammouth`) | 0 Tofu ×2,1 | 27 |
| LAMPION (ty 1), LAMPION VOLANT (`volant`) | 1 Lampion (le volant garde sa hauteur de vol) | 21 |
| PÉBROC (ty 2) | 2 Pébroc | 27 |
| MADAME PARAPLUIE (mini) | 2 Pébroc agrandi + couronne du jeu | ≈ 38 |
| GOULU (ty 3) | 3 Goulu chargeur (cornes) ; il prend la pose du cracheur quand il crache | 27 |
| GOULU RAMPANT (`rampant`) | 3 Goulu chargeur aplati | 20 |
| GOULU GLOUTON (`glouton`) | 3 Goulu cracheur (goitre, cheminées dorsales) | 32 |
| CLOCHE (ty 4) | 4 Cloche | 28 |
| LA CLOCHE DU DIMANCHE (mini) | 4 Cloche agrandie + couronne du jeu | ≈ 36 |
| tout tireur d'élite (`e.elite`) | 5 Lampion d'élite | 40 |
| GÉRARD, ROI DES TOFUS (`roi`) | 6 Gérard | 31 |
| nid (ty 8), la Dame (ty 9) | inchangés (pixels) | |

États : `nait` → sort du sol ; `marche` ; `ant` → préparation ; `tir` ; `crache` → préparation puis crachat ; `dos`, `vomi` → sonné ; `peur` → marche.
Morts : celles du jeu (une par arme) rejouées sur le démon tramé ; le katana (`tranche`) joue la mort propre à l'espèce du proto. Morceaux : aplats de chair.

## Relevé des juges, traité pendant l'intégration
- **Tirs traversables petits et pâles** : c'était déjà la règle du jeu (×0,85, pâles, sans halo), et le héros est dessiné par-dessus tous les tirs. Rien changé aux tirs (formes, tailles, couleurs).
- **Entrée de l'élite et de Gérard** : grand portail cerclé de rouge (or pour Gérard), colonne de lumière, anneau pointillé qui se resserre, puis onde au sol pendant 0,7 s.
- **Goulu cracheur** : trois cheminées dorsales (silhouette distincte en noir).
- **Liserés** : un par famille — tofu violet, lampion rose, pébroc indigo, goulu chair, cloche laiton, élite ivoire, Gérard argent. Aucun cyan ni chartreuse.
- **Signes de menace** : « ! » dessiné après les tirs (au-dessus), plus grand (≈ 16 px du monde, ×1,5 pour les gros, ×0,8 pour les tofus en meute) ; son point a la couleur du tir qui va partir (rouge = contact, blanc = tireur d'élite). Flèche au sol pour le bond du tofu et la charge du goulu (blanc / jaune pâle en Ombre).
- **Annonce du tofu ≥ 0,8 s** : l'annonce du jeu dure 0,32 s et n'a pas été changée (ce serait la logique). À l'affichage, le tofu se tasse, tremble et montre son « ! » dès que son bond est prêt à moins de 52 px (jusqu'à 0,48 s avant), soit 0,8 s en tout quand le héros reste à portée. Si le héros arrive dans les 40 px alors que le bond était déjà prêt, l'annonce reste de 0,32 s.
- **Œil de braise** : une lueur et un point clair posés sur l'œil tramé. **Lame en Jour** : cerne sombre de 2 px hors du corps.

## Pas fait
- Formes de balles par famille (goutte, fleur, glaire, anneau, hexagone, mini-tofu) : les tirs du jeu n'ont pas de famille, il faudrait un tableau de plus dans `09-tirs-armes.js`.
- Marques au sol des tireurs (éventail du lampion, cercle du pébroc et de la cloche, rideau de l'élite) : seulement le « ! ».
- La chaîne, les étoiles et la sulfateuse du jeu n'ont pas d'arme dessinée dans la main du Rônin (il garde sa lame).
- Le sélecteur « HÉROS : KAGÉ / LE RÔNIN » du menu pause est masqué ; `?planche=1`, `?planche=2`, `?planche=5` et `?montre=peint` montrent encore les anciens dessins.
- Écran de mort, cartes, interface : inchangés.

## Tour 2 (09/12, juges aveugles : 2,9 et 3,25 / 5)
Affichage seul, comme au tour 1 : mêmes états courts avant / après (robot graine 7 : PURIFIÉE, 713 démons, 0 mort).
- **Rien ne ressemble à une balle.** Le sang à ramasser, le sang en vol et les morceaux de démons sont des taches plates brun-bordeaux (`pTache`, 15-peint.js) : forme de flaque irrégulière, ni reflet ni contour. Les morceaux au sol s'effacent plus vite (opacité 0,5 au plus, nulle 2,5 s avant leur fin). Le sang peint au sol (`SGC`, 08-effets.js) passe du rouge vif au brun-bordeaux sombre. Les balles ne sont pas touchées. La durée de vie du sang à ramasser n'a pas changé (c'est de la logique).
- **Gestionnaire de textes** (`txDebut`, `txPlace`, 16-interface.js) : bulles et chiffres flottants demandent un rectangle ; zones interdites = ATH (cœurs, niveau, armes, mini-carte, série, boutons, manettes), colonne du haut, héros ; un texte dont la place est prise se décale (au-dessus, à côté) ou attend. Un même texte n'est affiché qu'une fois. La colonne du haut est empilée par un curseur (`TXH`) : objectif, vague, mini-boss, puis bannière ou note. « VAGUE n / m » n'est plus répété par la bannière (elle garde sa seconde ligne).
- **Héros dégagé** : aucun chiffre ni bulle dans un rectangle autour du héros (27 px du monde de rayon, 34 en Marée) ; une seule bulle de démon à la fois, tronquée à 20 caractères, et seulement sa dernière seconde en essai ; 4 chiffres au plus en essai, taille 1,2 au plus.
- **Planche `?montre=anims`** : fonds, puis héros, puis étiquettes sur cartouche sombre (plus d'étiquette coupée).
- Captures : `jeu/captures/integ2-*.png`, non-régression `jeu/captures/integ2-nonreg/`.

## Tour 3 (09/12, juges aveugles au tour 2 : 3,6 et 3,5 / 5)
Affichage seul : robot graine 7 PURIFIÉE, 713 démons, 12 coups reçus, 0 mort, comme avant.
- **Sang au sol plafonné** (`SGD`, `solEstompe`, 08-effets.js) : le calque des marques compte les pixels peints par case de 8 px (toutes les sources passent par le même garde) ; une case pleine ne reçoit plus rien (≈ 8 % en essai, 25 % en partie). Trois fois par seconde de jeu, si la zone autour du héros est trop couverte, tout le calque pâlit, et un disque de 46 px sous le héros est éclairci. Les tirages au hasard de `tache()` et la glisse (`HUM`, `sangT`) ne changent pas.
- **Nid sombre** : sa lanterne est reteinte en violet d'Ombre (`nidTeinte`, 19-essais.js) ; le cyan reste aux tirs.
- **Héros en mêlée** : à moins de 32 px du héros, deux « ! » au plus (ceux qui frappent le plus tôt), poussés vers l'extérieur ; dès que deux démons le collent, liseré clair autour de toute sa silhouette (`rDessin(…, lis)`).
- **Textes** : « FURIE ! » à droite de sa barre ; sous un panneau à titre (cartes, niveau) la colonne du haut se tait ; chiffres flottants avec plus de marge (« PASSE ! » / « +1 CŒUR », « CONTRE-JOUR ! » / « CHAÎNE PERDUE ») ; notes et bannières reviennent à la ligne au lieu de passer sous le bouton pause ou les manettes ; « ×N CHAÎNE » sur cartouche sombre.
- **Ombre** : « ! » à cerne noir doublé d'un filet clair, clignotement jaune pâle ; anneau pointillé des tireurs d'élite en clair.
- **Planche** : étiquettes raccourcies à la largeur de la case, dernière rangée entière.
- Noté sans y toucher : le héros collé au bord droit sous le pouce (caméra).
- Captures : `jeu/captures/integ3-*.png`, `jeu/captures/integ3-nonreg/`.

## Tour 4 (09/12, juges aveugles au tour 3 : 3,6 et 3,6 / 5 ; mêlée jugée excellente, reste la Marée)
Affichage seul : robot graine 7 PURIFIÉE, 713 démons, 12 coups reçus, 0 mort.
- **Sol de la Marée** : en essai, les morceaux ne sont plus peints ni montrés au sol (visibles seulement en vol, plus pâles), le sang en vol est plus petit et disparaît en touchant le sol, le plafond de sang passe à ≈ 5 % par case.
- **Messages en essai** : « +1 CŒUR », « CHAÎNE PERDUE », « PASSE ! »… (tout chiffre flottant qui contient un mot) vont dans une file (`TXQ`, 16-interface.js) : un seul à la fois, 0,9 s, à un emplacement fixe sous « NID … », trois en attente au plus. Les nombres restent flottants. La bannière d'essai (« CHAÎNE-FOUET ! À TOI… ») descend sous la ligne du nid ; le cadre jaune de l'arme s'élargit à son texte.
- **Bulles** : dessinées après les chiffres, opaques.
- **Nid** : dessiné sur la toile nette (`#p`), pixels francs, à 38 % d'opacité quand le héros est dessous.
- **Ombre** : liseré clair permanent (plus fin) autour du héros côté Ombre ; il s'épaissit quand deux démons le collent.
- **Petits** : pas de héros sous le texte de l'écran-titre ; numéro des cartes rentré dans son cadre ; un « ! » ne se dessine plus sous un texte de la colonne du haut ou de la note du bas.
- Captures : `jeu/captures/integ4-*.png`, `jeu/captures/integ4-nonreg/`.
