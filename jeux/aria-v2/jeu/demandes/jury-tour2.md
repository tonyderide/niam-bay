# Jury du tour 2 (25/11)


## Critique jeu — note 7.5 — achèterait : non

Tour 2 : 7,5 sur 10. J'y jouerais, mais je ne paierais pas encore 5 € : le jeu dure environ 11 minutes et personne ne l'a tenu en main.

J'ai pris et regardé 44 captures : titre, menu, carte, atelier, garde-robe, fin, écran de mort, choix de m03, m00, 14 instants de m01 dont le boss, 7 de m02, 8 de m03. J'ai aussi lu l'état du robot et lancé essais.sh robot sur m01, m02 et m03. Je n'ai rien modifié dans le jeu.

**Le saut depuis le tour 1 est réel.**
- **Héros :** il est stylé, adulte, dans le même style que ses ennemis. Le reproche de Tony est levé.
- **Mission 1 :** c'est un vrai run-and-gun dense, avec 3 ennemis ou plus à l'écran 42 % du temps, cinq types d'ennemis et un boss qui rend des chiffres et finit en boule de feu.
- **Contenu :** les missions 2 et 3 existent, se finissent, et la 3 a un duel et un choix moral qui donnent envie de la suite.
- **Image :** elle tient le niveau d'un jeu payant partout, sauf le bas de la gare.

**Ce qui m'empêche d'acheter.**
- **Durée :** 11 minutes de campagne au rythme du robot. À 5 €, j'attends au moins un deuxième acte.
- **Mission 2 :** jolie mais creuse. Aucun ennemi à l'écran 53 % du temps, 0 PV perdu par le robot, même décor sur mes sept captures, pas de final.
- **Mise en main :** rien n'a été joué au doigt. Dureté, fluidité et son restent des inconnues, et je ne les ai pas mesurés non plus.
- **Finitions visibles :** combats encore contre le bouton ARME, mot « MAINTENIR » qui clignote en permanence, Valcourt qui saute sur le score, gains flottants gris en fin de vie, tunnel presque noir.

Ordre de correction conseillé : la mission 2 et l'essai sur téléphone d'abord (défauts 2 et 3), puis les défauts 4 à 8, qui se règlent en une journée. Le défaut 1 (acte II) est celui qui décide du prix. Avec ces points traités, je passe à 8,5 et je paie.

Mes captures sont dans /tmp/claude-1000/-home-tony/2c25ff3c-37a9-4b0e-a8fd-9600199a4cb4/scratchpad/t2j/


### reussites

- L'image est au niveau d'un jeu payant sur les quatre missions : toits sous la pluie, rue aux néons, quais du canal la nuit, verrière de la gare à l'aube, toit du train.
- Les deux boss ont une identité : le Contrôleur (requin sur rail, zone rouge annoncée, rail qui cède) et Valcourt (pompier blindé, lance-flammes, tunnel, choix moral à la fin).
- m01 est devenue un vrai run-and-gun : à t=40 et t=160, quatre ennemis de trois types, traits de visée et boules orange lisibles, série ×78.
- Écrans hors jeu soignés : fin de mission (rapport, étoiles, note S, défis, médaille), atelier à six armes et paliers, garde-robe à trois tenues, carte de Paris.
- Écriture : les répliques d'ARIA, de Solal et de Valcourt donnent envie de connaître la suite.

### corrigesDuTour1

- Héros : corrigé. Silhouette adulte, anguleuse, capuche, masque à fente et cape, même style que les ennemis, en jeu comme sur le titre, le menu et la garde-robe. Il a de l'allure, ce n'est plus un cartoon.
- Silhouette du titre : corrigée, c'est le vrai Solal en grand avec la perle d'ARIA (e-titre.png).
- Contenu : m02 (moto, canal) et m03 (gare du Nord, boss Valcourt, choix épargner/achever) existent et le robot les finit. La carte annonce « 4 missions sur 4 » et « à venir », plus de mission verrouillée à jamais. Un mode Boucle apparaît au menu (non joué).
- Densité de m01 : corrigée et mesurée (essais.sh robot). 143 éliminés en 219 s contre 47 en 154 s ; 3 ennemis ou plus à l'écran 42 % du temps (maximum 9) ; tir ennemi en vol 57 % du temps.
- Variété des ennemis de m01 : vue sur mes captures. Tireurs, porte-bouclier, matraqueur, bélier, drones-flèches, guetteur.
- Danger : corrigé pour m01. Le robot qui esquive perd 139 PV ; celui qui n'esquive jamais meurt 6 fois et n'a pas fini à 360 s.
- Boss de m01 : chiffres de dégâts à chaque coup, score qui monte pendant le combat (26 505 → 29 165), barre segmentée centrée, boss entier dans le cadre sur mes 5 captures.
- Explosion finale du boss : boule de feu orange, fumée, débris, « +15000 » en or. Plus de tache blanche.
- Morts d'ennemis : explosions avec fumée pour les machines, corps projetés pour les vigiles.
- Rue Dénoyez : refaite. Vitrines, néons, tags, rideaux de fer, chaussée mouillée avec reflets, scooters et vélos en avant-plan. Le tiers bas n'est plus mort dans m01 et m02.
- Écran de mort : il existe (SIGNAL PERDU, séquence, numéro de reprise, réplique d'ARIA, toucher pour reprendre, abandonner), héros à terre visible.
- Surcharge : bouton dédié près du pouce droit quand la jauge est pleine (m02-100, m02-180).
- Bulle d'ARIA : ligne fine en haut pendant le combat dans m01 et m03.
- Gains flottants : blancs cernés et or pour la ferraille à l'apparition. Le fondu reste à revoir (défaut 7).
- Héros coupé par le bord en arène : plus vu sur 35 captures de jeu.

### defauts

- 1. DURÉE (bloquant pour 5 €). Le robot finit m00 en 53 s, m01 en 219 s, m02 en 207 s, m03 en 176 s : environ 11 minutes de campagne. À faire : écrire l'acte II (au moins 3 missions, fichiers src/78-… et suivants, avec leurs décors), ou annoncer « Acte I » et un prix en rapport. Dans src/83-ecrans-carte.js, montrer le nombre total d'actes prévus pour que la fin ne tombe pas à sec.
- 2. MISSION 2 CREUSE ET SANS DANGER (mesuré). Aucun ennemi à l'écran 53 % du temps, 53 éliminés en 207 s, 0 PV perdu par le robot, jamais plus de 4 ennemis. Mes 7 captures (t=5 à 200) montrent le même décor : façades haussmanniennes, arbres orange, même quai, alors que les séquences s'appellent quai, écluses, meute, pont. Pas de boss ni de final. À faire dans src/76-mission2-canal.js : doubler les vagues de motards (2 ou 3 de front, un devant et un derrière), obstacles plus serrés, poursuivant final (fourgon ou drone lourd) dans la séquence « pont », viser 30 à 60 PV perdus par le robot. Dans src/62-decor-canal.js : un changement visible par séquence (portes d'écluse et passerelle de fer, voûte en tunnel avec lumières qui défilent, pont tournant).
- 3. JAMAIS MIS EN MAIN (non vérifié). La dureté est réglée au robot seulement (ARCHITECTURE.md le dit). Je n'ai pas lancé perf.sh, pas entendu le son, pas tenu les commandes. Avant tout autre réglage : une partie complète sur le téléphone de Tony avec ?fps=1, noter images/s, morts par mission et appuis ratés, puis ajuster degatsEnnemis (src/75, 76, 77).
- 4. COMBATS ENCORE COLLÉS AUX BOUTONS DE DROITE. m01 t=40 : héros à x≈660/844, contre le bouton ARME, « MAINTENIR » écrit sur sa tête. m03 t=150 : héros coincé entre Valcourt et ARME. m02 t=140 : motard sous ARME. m03 t=115 : Valcourt à moitié derrière ARME. À faire : src/15-joueur.js ligne 11, margeAreneD 150 → 210 ; src/10-ennemis.js ligne 9, MARGE_D 150 → 200 ; src/55-ennemis-valcourt.js, borner ses cibles à maxX − 200 ; src/76, interdire aux motards de stationner à moins de 220 du bord droit ; src/08-monde.js, en arène, caler la vue pour que le centre du combat soit vers x écran 380.
- 5. « MAINTENIR » AFFICHÉ EN PERMANENCE. Le mot clignote au-dessus d'ARME sur presque toutes mes captures de m00 à m03, par-dessus ennemis, héros et décor (m01 t=6, 20, 40, 62 ; m02 ; m03). Le robot ne lance jamais le spécial, donc je ne sais pas s'il disparaît chez un joueur. À faire dans src/02-entrees.js ligne 164 : l'afficher 6 s au plus, trois fois par partie au maximum, jamais quand un personnage est dessous ; l'enseigner par une étape de m00 (src/60-mission-m00.js) et mémoriser dans la sauvegarde.
- 6. BOSS SUR L'ATH. m03 t=30 : Valcourt saute dans le coin haut droit, sur le score, la série et le bout de sa propre barre, avec des éclats de verre sur le score. À faire dans src/55-ennemis-valcourt.js : plafonner le sommet du saut à y écran ≥ 70 et à x ≤ L − 230, ou cadrer l'entrée par un plan dédié sans ATH. m01 t=215, 228, 234 : le chariot et le rail du Contrôleur passent sur le libellé d'arme suivante, juste sous la barre du boss. À faire : src/54-ennemis-controleur.js, descendre le rail à y ≥ 78 ; src/85-ecrans-hud.js, masquer la ligne « > arme suivante » tant qu'un boss est actif.
- 7. TEXTES FLOTTANTS FANTÔMES. La moitié des gains capturés sont gris translucides sur le décor (m01 t=6 « +195 », t=62 « +100 », t=90 « +300 », t=200 « +200 » ; m03 t=5 « +130 », « +100 »). « TUNNEL », « PAVOIS », « RASÉ +25 » sont gris-brun, illisibles. « PARFAIT+12 » est coupé par le bord gauche et collé à l'ATH (m01 t=90). À faire dans src/05-particules.js (Particules.texte) : alpha 1 pendant 70 % de la vie puis fondu de 0,15 s ; borner x à [70, largeur − 230] et y écran ≥ 140 ; couleur propre aux mots d'état (PAVOIS orange, TUNNEL nacre, RASÉ or).
- 8. GARE DU NORD : BAS D'ÉCRAN VIDE ET TUNNEL ILLISIBLE. m03 t=5, 30, 60 : sous le quai, un aplat violet uni sur 30 % de la hauteur, sans reflet ni matière. À faire dans src/63-decor-garenord.js : dallage brillant avec reflets des lampes et des panneaux, bord de quai, voie et ballast en avant-plan, ambiance.reflets > 0. m03 t=135 : écran presque noir, héros sombre sur noir, Valcourt seul lisible. À faire : lampes de tunnel qui défilent toutes les 0,6 s et éclairent les deux personnages, liseré du héros renforcé, lueur des flammes au sol.
- 9. TITRE DE L'ÉCRAN DE MORT ILLISIBLE. Sur ma capture (mort26.png), « SIGNAL PERDU » est dédoublé par l'effet de brouillage. À faire dans src/87-ecrans-fin.js lignes 327-328 : limiter le brouillage aux 0,25 premières secondes puis texte net. Vérifier aussi la constante DELAI = 2,6 (ligne 247) : le toucher doit être accepté dès l'ouverture. Non mesuré de mon côté.
- 10. GROSSE BULLE D'ARIA ENCORE EN PLEIN DANGER. m02 t=60 : la bulle du bas (55 % de la largeur) est affichée avec une zone rouge de frappe au sol ; le texte s'y tape lettre à lettre, tronqué. Même bulle à m02 t=5 et à la fin de m01. À faire dans src/85-ecrans-hud.js : forme fine du haut dès qu'un ennemi, un tir ou une zone de danger (EN.zones) est actif, moto comprise ; grande bulle réservée aux moments sans menace.
- 11. LISERÉ « AUTOCOLLANT » HORS JEU. Dans la garde-robe et sur le titre, le trait cyan fait encore tout le tour du héros, devant des jambes compris, alors que la règle « Signal » le veut sur le haut et le dos. À faire : src/04-lumiere.js (Lumiere.silhouette) ou l'appel dans src/82-ecrans-titre.js et src/86-ecrans-menus.js, utiliser le liseré directionnel du jeu, épaisseur divisée par deux à cette échelle.
- 12. MENU À 844 DE LARGE. Le canon de l'arme du héros passe sous le panneau CONTINUER / MISSIONS (menu2.png). À faire dans src/82-ecrans-titre.js : décaler le héros de 70 points vers la gauche quand le menu est ouvert, ou réduire sa hauteur à 60 % de l'écran.
- 13. POINTS BLANCS DANS LE CIEL AVANT LE BOSS. m01 t=200 : le semis de points en perspective couvre encore tout le ciel pendant la nasse, il brouille drones et traits de visée. À faire dans src/75-mission1-belleville.js ou src/54-ennemis-controleur.js (dessin du filet) : opacité ≤ 20 %, ou une bande de 60 points derrière le rail seulement.
- 14. DÉTAILS. Carte : les numéros d'arrondissement 9 et 2 sont barrés par le tracé du parcours (src/83-ecrans-carte.js, masquer les numéros sous la zone couverte). Outil : ?ecran=mort ouvre le début de m00 au lieu de l'écran de mort (src/89-ecrans-essai.js). m02 : le bouton SURCHARGE recouvre un tiers d'ARME et son libellé touche le sol (src/02-entrees.js, l'écarter de 20 points vers le haut-gauche).

## Direction artistique — note 7.5 — achèterait : non

Le saut est réel : du 6 du tour 1, je passe à 7,5. Mais je n'achèterais pas encore, à un tour près. Le héros est gagné sur les écrans fixes et pas encore en action ; la mission 2 est très en dessous des deux autres.

Jugement fondé sur une quarantaine de captures prises par moi et regardées une à une (planches du héros et des ennemis, titre, menu, garde-robe, carte, fin, m00, m01 à 10 instants dont le boss, m02 à 8 instants, m03 à 7 instants, séquence de mort). Rien n'a été modifié dans le jeu. Je n'ai vu que des images fixes : je juge des poses, pas du mouvement, donc « animations superbes » n'est pas certifié.

**Le héros est-il stylé et plus « cartoon » ? Oui, sur planche et sur les écrans.** Capuche, masque d'os à fente vermillon, cape doublée de rouge, jambes claires, aplats anguleux sans contour d'encre : c'est un personnage d'affiche, adulte, cohérent avec les vigiles, les machines et les deux boss. Le titre et la garde-robe sont au niveau d'un jeu payant. Les trois tenues sont distinctes et crédibles.

**En jeu, il perd une bonne part de ce gain.** Il mesure environ 78 points de haut sur 390, soit 20 % de l'écran, moins que le tireur et nettement moins que le porte-bouclier. À l'échelle réelle du téléphone, le masque n'est plus qu'un point clair. Vêtu de noir sur des façades sombres, il est le personnage le moins lisible du cadre, alors que les ennemis ont l'orange. En glissade parfaite, il disparaît sous son propre halo, le texte « PARFAIT » et les traits de visée.

**Tour 1 : ce qui est réellement corrigé (vu).**
- Densité : 4 à 6 ennemis et plusieurs tirs à l'écran sur m01 (137 éliminations à t = 177 s contre 47 sur toute la mission au tour 1), ennemis variés.
- Rue Dénoyez refaite : vitrines, néons, chaussée mouillée à reflets, deux-roues.
- Textes de combat lisibles : PARFAIT cyan, gains or cernés.
- Explosions en boule de feu avec fumée.
- Boss 1 tenu sous l'ATH, barre recentrée, chiffres de dégâts, grille de points disparue.
- Bulle d'ARIA repliée en ligne fine en combat, bouton SURCHARGE près du pouce, pose « à terre » visible, missions 2 et 3 présentes.

**Tour 1 : ce qui ne l'est pas ou seulement à moitié.**
- Combats encore sous les boutons de droite.
- Ligne de sol toujours à 67 % et personnages non agrandis.
- Petits textes de l'ATH encore à 5–6 px à l'échelle 1.
- Liseré cyan sur tout le pourtour du héros (effet autocollant, visible sur planche, titre et garde-robe).
- Écran de mort : `?ecran=mort` montre le début de m00, et avec le robot je n'ai vu aucun bandeau « SIGNAL PERDU », seulement la pose à terre puis un héros translucide.

**Missions.**
- **m01** est la vitrine : belle, dense, variée.
- **m03** a deux bons boss (Valcourt est le meilleur dessin du jeu), mais un tiers bas vide dans la gare, des bandes verticales qui ressemblent à un bogue sur le train, et une phase tunnel illisible.
- **m02** est une jolie carte postale immobile : sur 8 captures, 4 montrent la moto seule ; 16 éliminations en 93 s ; aucune sensation de vitesse dans l'image ; obstacles qui arrivent sous le bouton ARME.

Les défauts 1 à 4 sont ceux qui décident de l'achat. Les tailles et positions chiffrées dans les corrections sont mes propositions, à régler à l'œil.

Mes captures sont dans /tmp/claude-1000/-home-tony/2c25ff3c-37a9-4b0e-a8fd-9600199a4cb4/scratchpad/da2/


### reussites

- Héros « Signal » : silhouette adulte, anguleuse, trois couleurs, sans contour d'encre ; plus rien de cartoon sur planche, titre et garde-robe (planche.png, titre.png, garderobe.png)
- Écran titre et menu : le vrai héros en grand, perle d'ARIA, toits de Paris ; première image digne d'un jeu payant
- Famille graphique cohérente : tireur, porte-bouclier, bélier, bourdon, guetteur, tourelle, Contrôleur et Valcourt dans le même langage d'aplats et de liseré orange (ennemis.png)
- Rue Dénoyez refaite : vitrines éclairées, néons verticaux, chaussée mouillée avec reflets, scooters et vélos (m01-5, m01-30, m01-48)
- Densité d'action de m01 : 4 à 6 ennemis, tirs croisés, essaims de bourdons, tourelle, matraqueur (m01-95, m01-160, m01-200)
- Textes de combat : PARFAIT cyan cerné, gains or avec losange, POINT FAIBLE jaune, chiffres de dégâts sur les boss
- Boss Contrôleur sous l'ATH avec barre recentrée et segmentée ; Valcourt rouge et blanc, très lisible, meilleur dessin du jeu (boss1-12, m03-s2-45)
- Écrans de fin, carte et garde-robe sobres et propres ; bouton SURCHARGE à portée du pouce
- Moto et pilote bien dessinés, décor du canal élégant (arbres d'automne, immeubles, eau)

### corrigesDuTour1

- Héros non conforme et cartoon : corrigé (nouveau héros Signal, proportions adultes)
- Silhouette trapue du titre : corrigée (vrai squelette du héros, cape et arme)
- Deux styles dans le même cadre : corrigé pour les aplats et l'absence de contour d'encre ; reste le liseré cyan périphérique du héros
- Action clairsemée sur m01 : corrigée (137 éliminations à 177 s, 4 à 5 ennemis vivants relevés)
- Un seul ennemi répété : corrigé (matraqueur, bourdons, tourelle, bélier, porte-bouclier vus)
- Rue Dénoyez pauvre et bas d'écran noir : corrigé dans la rue (chaussée à reflets) ; non corrigé dans la gare de m03
- Textes de gain ternes et illisibles : corrigés
- Explosion étoile ou tache blanche : corrigée sur les ennemis (boule de feu orange et fumée) ; explosion finale du boss non vue
- Boss sur l'ATH, grille de points, score figé : corrigés (boss1-12, boss1-30)
- Bulle d'ARIA envahissante : corrigée en combat (ligne fine en haut) ; la grande bulle du bas revient hors combat
- Surcharge hors de portée : corrigée (bouton à droite)
- Contenu : m02 et m03 existent, carte à 4 missions
- Pose à terre visible à la mort : corrigée ; écran ou bandeau de mort non vu
- NON corrigé : combats et entrées d'ennemis sous les boutons de droite
- NON corrigé : ligne de sol à 67 % et taille des personnages
- NON corrigé : petits textes de l'ATH à 5–6 px à l'échelle 1
- NON vérifié : appuis perdus pendant l'arrêt sur image, 60 images/s sur téléphone, son

### defauts

- 1. HÉROS TROP PETIT ET TROP SOMBRE EN JEU. Mesuré sur m01-48 et m01-70 : environ 78 points de haut sur 390 (20 %), plus petit que le tireur et le porte-bouclier ; à l'échelle 1 (echelle1.png) le masque est un point. À faire : dans src/01-ecran.js passer ZM de 1,25 à environ 1,45 et SOL de 262 à environ 292 (sol à 75 % au lieu de 67 %), puis recontrôler les cadrages de boss et les sauts ; dans src/20-persos-essai.js (gabarit de solal, echelle 1.06) monter à 1,12 pour qu'il égale le tireur ; éclaircir d'un cran l'aplat de la capuche et du buste (vers #2a2c44) et élargir la fente vermillon du masque pour qu'elle reste visible à 40 px.
- 2. HÉROS ILLISIBLE DANS L'ACTION DENSE. m01-17, boss1-30, m03-25 : en glissade parfaite, le héros est recouvert par son cercle d'esquive, un halo cyan plein, le mot PARFAIT et les traits de visée ; m03-ph3 : il est dessiné dans le corps de Valcourt ; m02-s2 : le gain « +9 » s'écrit sur sa tête. À faire : dans src/15-joueur.js réduire le halo d'esquive à un simple anneau fin (alpha ≤ 0,35, pas de remplissage) ; dessiner le héros après les ennemis et après les traits de visée (ordre de rendu dans src/99-jeu.js) ; dans src/05-particules.js, interdire aux textes flottants un rectangle de 60 × 90 autour du joueur (les pousser au-dessus) ; dans src/55-ennemis-valcourt.js, repousser le joueur hors de la boîte du boss pendant la charge.
- 3. MISSION 2 VIDE ET SANS VITESSE. m02-8, m02-60, m02-95, m02-s1 : la moto seule sur un quai identique, 0 ennemi et 0 tir ; 16 éliminations en 93 s (m01 : 86 en 112 s). Rien dans l'image ne dit 430 u/s. À faire dans src/76-mission2-canal.js : jamais plus de 3 s sans cible ou obstacle, motards par paires devant ET derrière, bourdons en essaim au-dessus, veilleur plus tôt. Dans src/62-decor-canal.js et src/46-vehicule-moto.js : filets de vitesse horizontaux, pluie couchée à 60°, gerbe d'eau continue sous la roue arrière, flou étiré du premier plan (potelets, chaînes), cape et traînée de feu arrière plus longues, légère inclinaison de la caméra à l'accélération ; varier le fond (ponts, écluse, passerelle) pour casser la répétition immeuble-arbre.
- 4. JEU ET OBSTACLES SOUS LES BOUTONS DE DROITE. Le bouton ARME est centré sur la ligne de sol (centre vers x = 703, y = 270 sur 844 × 390) : m01-17 et m01-30 (tireur dessous), m01-95 (le héros se bat dessous), m02-s1 (la RAMPE arrive cachée dessous), boss1-30. À faire dans src/85-ecrans-hud.js ligne 239 : descendre ARME sous la ligne de sol (ddy de 104 vers environ 70, dx vers 150), ce que permet le sol abaissé du point 1 ; opacité des boutons à 45 % quand un personnage ou un obstacle passe derrière. Dans src/08-monde.js et src/51-ennemis-commun.js : zone de combat utile bornée à x ≤ 640 en arène ; en m02, cadrer le héros à 30 % de l'écran et afficher l'annonce d'obstacle au centre.
- 5. BAS D'ÉCRAN MORT ET ARTEFACTS EN MISSION 3. m03-10, m03-25, m03-40 : sous le quai, 30 % de l'écran en dégradé violet uni. m03-train et m03-s2-45 : larges bandes verticales translucides (les « poteaux flous » de src/63-decor-garenord.js ligne 283) qui se lisent comme un bogue d'affichage. m03-ph3 : tunnel presque noir, héros invisible, attaque annoncée par un rectangle rouge arrondi plat qui fait maquette. À faire : sous le quai, voie, rails luisants, ballast et reflets des lampes ; poteaux du premier plan en vraie silhouette sombre et nette, étirée par la vitesse, pas en rectangle transparent ; dans le tunnel, garder le liseré cyan du héros et le liseré rouge de Valcourt à pleine intensité avec une lueur de sol sous chacun ; remplacer le rectangle rouge par un trait de visée avec hachures animées (src/55-ennemis-valcourt.js).
- 6. LISERÉ CYAN EN AUTOCOLLANT. planche.png, titre.png, garderobe.png : le trait cyan fait le tour complet du héros (dos, jambes, bras, arme), alors que la règle écrite dans src/07-persos.js est « liseré directionnel haut et dos ». À faire dans src/04-lumiere.js (Lumiere.silhouette) : ne garder le liseré que du côté dos et haut, épaisseur 1,2 px en jeu, aucun sur l'arme ; même réglage dans src/82-ecrans-titre.js et la garde-robe, où il fait 3 px.
- 7. TEXTES D'ATH QUI SE CHEVAUCHENT OU TRAÎNENT. « MAINTENIR » reste affiché ou en fantôme au-dessus d'ARME dans presque toutes les captures et se pose sur le décor et les ennemis (src/02-entrees.js ligne 165) : le limiter à 3 apparitions de 2 s puis le supprimer. m03-10 : ancien nom d'arme en fantôme sous « FAUCHEUSE ». m03-s2-45 : « TUNNEL » écrit sur « SURCHARGE ». m02-95 et m01-125 : le libellé SURCHARGE déborde de son bouton (réduire le corps ou agrandir r de 26 à 30 dans src/85-ecrans-hud.js ligne 239). ecran-fin : la troisième ligne de déblocage sort du cadre du panneau (src/87-ecrans-fin.js : réduire l'interligne ou limiter à 2 lignes + « +1 »).
- 8. PETITS TEXTES ILLISIBLES À L'ÉCHELLE 1. Sur echelle1.png, « > FAUCHEUSE », « SÉRIE », « VOLTIGEUR 12 » et les libellés des boutons font 5 à 6 px. Dans src/85-ecrans-hud.js lignes 9 à 16, les tailles 9 et 10 sont en unités logiques réduites à l'affichage : fixer un plancher de 11 points réels, supprimer « VOLTIGEUR 12 » et l'arme suivante en combat.
- 9. MORT SANS ÉCRAN VÉRIFIABLE. mort-a : pose à terre visible mais petite, aucun assombrissement ni bandeau ; mort-b : le héros repart translucide. `?ecran=mort` affiche le début de m00 (ecran-mort.png) : l'outil d'essai ne montre pas l'écran. À faire dans src/86-ecrans-menus.js et src/99-jeu.js : ralenti, vignette et désaturation au moment de la chute, bandeau « SIGNAL PERDU » avec compteur de reprises, et faire fonctionner `?ecran=mort` pour le prochain jury.
- 10. CADAVRES ET AVANT-PLAN PARASITES. Les vigiles abattus restent en tas gris-noir épais au sol (m01-30, m01-200, m03-25) et se confondent avec des ennemis vivants accroupis : les fondre en 1,2 s ou les aplatir en silhouette à 40 % d'opacité (src/51-ennemis-commun.js). La souche de cheminée noire de l'avant-plan (src/50-decor-belleville.js ligne 113, src/61-decor-denoyez.js ligne 973) apparaît en bas au centre de presque toutes les captures comme un bloc noir crénelé sans raison : la retirer du centre ou la cantonner aux bords.
- 11. TITRE ET MENU : DERNIERS RÉGLAGES. menu.png : le canon de l'arme touche la ligne « MISSIONS » et la perle d'ARIA est posée en auréole juste derrière la capuche (tangence). Dans src/82-ecrans-titre.js : décaler le héros de 60 points vers la gauche quand le menu est ouvert, monter la perle de 30 points ou la décaler, donner à la pose un peu de vent (cape plus haute, buste penché) car elle est raide.
- 12. NON VÉRIFIÉ PAR MOI. Le mouvement réel des animations (enchaînements, anticipation, glissade), la fluidité sur téléphone, le son, l'explosion finale des boss et l'écran de choix de m03 (`?mission=m03&ecranchoix=1` n'a montré que le fond du titre, m03-choix.png). À faire voir par quelqu'un qui joue au doigt avant de conclure.

## Sensation de jeu — note 7 — achèterait : non

Note 7 sur 10 (5,5 au tour 1). Je ne l'achèterais pas encore : la mission à moto se joue mal dès qu'on fait le geste naturel d'accélérer, et rien n'a été réglé sur un vrai pouce.

J'ai lu les entrées, le joueur, le monde, le robot, les tirs et la mission 2. J'ai relancé les essais de sensation (30 sur 30), fait jouer le robot sur les quatre missions (normal, moyen, maladroit, plusieurs graines), et regardé 28 captures à moi. J'ai aussi monté une sonde hors du projet pour tenir la manette à la place du robot. Rien n'est modifié dans le jeu.

**Tour 1 : presque tout est réellement corrigé.** Les appuis ne se perdent plus, les passerelles et l'esquive au repos sont sûres, la Surcharge est sous le pouce. m01 est passé de 47 à 142 éliminations, avec 3 ennemis ou plus 42 % du temps. Sans esquive on meurt 4 à 7 fois par mission. Il reste deux corrections à moitié faites : le bouton ARME recouvre maintenant la bande de jeu, et les textes s'empilent encore sur l'ATH pendant le boss.

**Ce qui bloque l'achat :**
- **Moto (m02).** Le héros ne se retourne pour tirer que manette au repos, or la manette y sert à accélérer. Pouce tenu à droite : presque aucun coup porté, 5 à 6 poursuivants entassés, 2 morts malgré des esquives parfaites. Manette lâchée : 40 éliminés, 0 mort, 100 PV. La meilleure tactique est de ne pas piloter.
- **Bouton ARME.** Il monte 22 à 35 points au-dessus de la ligne de marche et cache jambes, motards et pieds de boss. En arène le héros vient s'y coller, donc sous le pouce droit.
- **Rythme.** 11 % du temps réel de m01 est gelé ou ralenti, parce que « PARFAIT » tombe sur 40 % des esquives. Le Moineau se tait 0,9 s toutes les 3 s sans que le joueur y puisse rien. Valcourt demande 82 s de tir à coups de « 8 ».
- **Réglage.** Toutes les duretés viennent d'un robot ; aucune n'a été jouée par un humain.

Non vérifié : le son, l'écran « signal perdu » (ma capture `?ecran=mort` a rendu le début de m00), et les 60 images/s sur téléphone. Le banc sans carte graphique donne une médiane de 1,4 ms mais 5 % d'images au-dessus de 16,7 ms, et il annonce une partie de m01 non finie à 446 s que je n'ai pas expliquée.

Ordre conseillé : défauts 1 et 2 (une demi-journée, ils changent la prise en main), puis la séance au doigt (3), puis le rythme (4 à 7), puis les finitions (8 à 13).

Captures et sonde dans /tmp/claude-1000/-home-tony/2c25ff3c-37a9-4b0e-a8fd-9600199a4cb4/scratchpad/s2 (banc.html et sonde.js pour rejouer la mesure moto avec `&sonde=droite|neutre|gauche`).


### reussites

- Le socle de commandes est maintenant sain : 30 essais de sensation sur 30, tampons d'entrée, coyote, saut à hauteur variable, descente plus sèche.
- m01 est devenu un vrai run-and-gun : mêlées lisibles, six types d'ennemis, tirs orange bien détachés, gains en or, série ×117 qui donne envie de la tenir.
- L'image tient sur les quatre missions (rue, toits, canal de nuit, verrière, train au couchant) ; le héros est adulte et dans le style des ennemis.
- La moto a de la gueule et ses fenêtres sont justes : environ 0,4 s pour sauter une barrière ou coucher la machine sous un portique à 430 u/s, chevrons d'annonce visibles.
- Valcourt et le Contrôleur restent dans le cadre, leurs annonces se lisent, l'écran de fin est propre (étoiles, note, défis, déblocages).
- Danger réglé de façon cohérente entre robot parfait, moyen et maladroit sur les trois missions.

### corrigesDuTour1

- Appuis perdus pendant l'arrêt sur impact : corrigé (essais sensation, SAUT / ESQUIVE / ARME / SURCHARGE gardés pour les gels de 0,045, 0,08 et 0,14 s).
- Aucune menace : corrigé au robot. Sans esquive il meurt 4 à 7 fois sur m01, 6 sur m02, 7 sur m03 ; le robot « moyen » (maladroit=0.5) meurt 1-2, 0-1 et 1-3 fois. Immobile devant un tireur : mort en 13,4 s (encore lent).
- Densité de m01 : corrigée. 3 ennemis ou plus 42 % du temps (maximum 8), tir ennemi en vol 63 % du temps, 142 éliminations en 227 s (47 en 154 s au tour 1).
- Ennemi unique : corrigé sur m01 (tireur, matraqueur, porte-bouclier, bélier, guetteur, tourelle vus dans mes captures et dans l'état debug).
- Contenu : quatre missions enchaînées (m00 71 s, m01 227 s, m02 207 s, m03 185 s au robot, soit 11 min 30 contre 3 min 20). Encore court pour un achat.
- Passerelles traversées par accident : corrigé (essai : pouce 23 px trop bas en courant, on reste dessus).
- Esquive au repos imprévisible : corrigé (part dans le dernier sens donné à la manette).
- Surcharge hors de portée : corrigé (bouton pulsant côté pouce droit, vu dans mes captures m02 et m03).
- Bouton ARME : rayon 30, 78 points d'ESQUIVE, change dès l'appui quand le spécial recharge, anneau de charge et « MAINTENIR ». Mais il mord maintenant sur la bande de jeu (voir défaut 2).
- Double peine au bord d'un toit : corrigé (essai : reste sur l'appui, pas de dégâts de chute pendant l'invulnérabilité).
- Mort illisible : corrigé pour l'instant de la mort (ma capture : silhouette blanche, anneau et trait rouge vers le tireur, barre à 0 ; écran ouvert en 1,18 s d'après l'essai). Je n'ai pas réussi à capturer l'écran « signal perdu » lui-même : ?ecran=mort m'a rendu le début de m00.
- Héros coupé par le bord en arène : corrigé (60 px à gauche, 657 px à droite sur 844).
- Boss sur l'ATH : corrigé pour le corps du boss (Contrôleur et Valcourt restent sous la barre dans mes 6 captures de boss). Les textes flottants s'empilent encore sur l'ATH gauche (voir défaut 8).
- Score figé pendant le boss : corrigé (chiffres par coup, 28100 puis 29165 en 17 s de combat).
- Visée sans mémoire ni ligne de vue : corrigé (3 essais).
- Saut flottant, aide au rebord, caméra qui balance, projectiles balayés : corrigés (essais).
- Texte de 9 points minimum dans l'ATH : corrigé (essai).

### defauts

- 1. MOTO : ACCÉLÉRER EMPÊCHE DE TIRER SUR LES POURSUIVANTS (mesuré, bloquant pour m02). src/15-joueur.js : `if (Math.abs(E.mx) > .2) this.face = …` et, dans viseEtTire, `if (!cible && dos && Math.abs(E.mx) < .2 …)` : le héros ne se retourne vers une cible dans son dos que manette au repos. Or sur la moto la manette sert à accélérer ou freiner. Sonde maison sur m02, robot qui esquive toujours : manette au repos = 40 éliminés, 0 mort, 100 PV à 194 s ; pouce tenu à droite = 0 coup porté par seconde presque tout le temps, 5 à 6 poursuivants entassés derrière, 2 morts, 15 PV à 191 s ; pouce tenu à gauche = le héros ne tire que vers l'arrière, 15 éliminés, mission non finie à 200 s. La meilleure façon de jouer la poursuite est de ne pas toucher la manette. Correction : drapeau `Joueur.viseLibre` posé par prepare() dans src/76-mission2-canal.js et remis à faux par rend() ; quand il est vrai, dans 15-joueur.js ne plus écrire `face` d'après mx, et choisir la meilleure cible entre `cible` et `dos` quel que soit mx. Ajouter un essai : m02 pouce à droite, au moins 30 éliminés.
- 2. LE BOUTON ARME MORD SUR LA BANDE DE JEU ET LE HÉROS S'Y COLLE EN ARÈNE. src/02-entrees.js boutons() : arme en (L−140, H−120), r 30, soit de y = 240 à 300, anneau à 236 et « MAINTENIR » à y = 227, alors que la ligne de marche est à 262 et que la règle dit « rien au-dessus de la ligne n'appartient aux boutons ». Vu dans mes captures : jambes d'un vigile (m01 t=75), motard entier (m02 t=185), pieds de Valcourt (m03 t=130 et 170) cachés par le disque ; en arène le héros bute à 657 px, collé à l'anneau (m00 t=12, m01 t=40 : « MAINTENIR » écrit sur sa cape), donc sous le pouce droit. Correction : ARME sur la rangée basse, en (L−236, H−46) r 30 (86 points d'ESQUIVE), SURCHARGE (qui n'apparaît que jauge pleine) en (L−150, H−112) ; même changement dans l'enveloppe de src/85-ecrans-hud.js (`P('arme', …)`) ; `Joueur.R.margeAreneD` 150 → 190 et `Ennemis.MARGE_D` de même ; mettre à jour l'essai « bouton ARME ».
- 3. JAMAIS JOUÉ AU DOIGT. Toutes les duretés (m01 0,55 à 0,85 par séquence, m02 1,45, m03 1), les vitesses de la moto et les fenêtres d'esquive sont réglées sur un robot qui réagit à 0,17 s de l'impact. Avant tout autre réglage : 10 minutes sur le téléphone de Tony avec `?fps=1`, noter morts par séquence et appuis ratés, puis régler d'abord `degatsEnnemis`, ensuite `Vigiles.BALLE.vitesse` (320) et `Joueur.R.esqInv1` (0,26). Tant que ce n'est pas fait, les notes de sensation restent des suppositions, la mienne comprise.
- 4. RECHARGEMENT SUBI. src/15-joueur.js viseEtTire : le Moineau vide ses 15 coups en 3 s puis recharge 0,9 s, sans que le joueur puisse rien y faire (la recharge anticipée n'arrive qu'après 1 s sans cible). Soit 23 % du temps de tir où l'arme se tait en pleine mêlée ; « RECHARGE » est à l'écran dans 3 de mes 28 captures. Au pouce cela se lit comme « le jeu ne tire plus ». Correction : recharge active liée à l'esquive — au lancement d'une esquive (bloc `this.etat = 'esquive'`), si `mun.reste < chargeur`, poser `mun.reste = chargeur; mun.recharge = 0` avec un son et un éclat cyan ; à défaut, descendre `recharge` à 0,5 s.
- 5. « PARFAIT » DONNÉ, ET TROP DE TEMPS RALENTI. Joueur.R : esqInv0 0,04 + esqParfaite 0,14 = 0,18 s sur 0,26 s d'invulnérabilité : presque toute esquive réussie est « parfaite » (robot : 42 sur 103 dans m01, 21 sur 46 dans m03), chacune rend une charge et lance `Monde.ralenti(.4, .5)` qui ralentit aussi le héros. Mesuré sur m01 : 205 s réelles pour 181,5 s de jeu, soit 11 % du temps passé gelé ou au ralenti. La récompense se dévalue et le rythme mollit. Correction dans src/15-joueur.js : `esqParfaite` 0,14 → 0,08 ; `Monde.ralenti(.5, .25)` ; mieux, ne ralentir que les ennemis et leurs tirs (une minuterie lue par `tempsEnnemi()`, comme la Surcharge) pour que le héros reste vif.
- 6. BOSS ÉPONGES ET CHIFFRES MINUSCULES. src/55-ennemis-valcourt.js : 4 200 PV avec `k = .7` hors fenêtre de faiblesse ; mesuré : 30 s dans le hall puis 52 s sur le train, soit 82 s de tir continu, pendant lesquelles le robot ne perd aucun PV sur les 40 dernières secondes. Chaque coup affiche « 8 » en petit gris (« 6 » sur le Contrôleur, src/54-ennemis-controleur.js) : on a l'impression de gratter. Correction : `k` normal à 1 (ou PV à 3 000) pour viser 55 à 60 s ; dans `Ennemis.chiffre`, cumuler les coups sur 0,25 s et afficher un seul nombre plus gros, blanc pour le normal et or ×2 pour le point faible ; raccourcir les pauses entre deux motifs de Valcourt en phase 3 pour qu'elle reste dangereuse.
- 7. MOTO : LA VITESSE NE SERT À RIEN ET LE BON JOUEUR NE RISQUE RIEN. src/76-mission2-canal.js : accélérer (560) ou freiner (310) ne rapporte ni points ni avantage, les poursuivants tiennent leur cran relatif quoi qu'on fasse. Le robot parfait finit avec 0 PV perdu ; 53 % du temps aucun ennemi à l'écran, tir ennemi en vol 27 % du temps. Correction : donner un sens au pouce — à VMAX la série ne retombe pas et la ferraille vaut ×1,5 ; freiner fait dépasser les motards « bélier » (ils passent devant et deviennent des cibles) ; rapprocher les vagues des séquences 1 et 2 (une toutes les 14 à 16 demi-secondes au lieu de 16 à 23) ; rafale de 2 dès la séquence 2.
- 8. TEXTES EMPILÉS SUR L'ATH GAUCHE PENDANT LE BOSS. Ma capture m01 à t=232 : « RAIL ARRACHÉ » écrit par-dessus un autre texte (« POINT FAIBLE ») et sur « PARAPLUIE », illisibles tous les trois, quand le Contrôleur passe à gauche. Dans `Particules.texte` (src/05-particules.js) : ramener tout texte dont la position écran tombe dans x < 300 et y < 95 (bloc vie et arme) ou y < 66 (barre de boss) vers le bas et la droite ; étendre le décalage anti-chevauchement aux textes de mots différents à moins de 60 unités.
- 9. TRAÎNÉE ROUGE DE LA MOTO = COULEUR DE L'IMPARABLE. src/46-vehicule-moto.js : le feu arrière de Solal laisse un long trait rouge horizontal (présent dans mes 7 captures de m02, même sans ennemi). Dans le code du jeu, rouge veut dire tir imparable et l'annonce d'un motard est un trait de visée : on le prend pour un laser braqué dans le dos. Correction : traînée en nacre ou cyan pour Solal, moitié moins longue, alpha 0,35 ; garder le rouge-orangé pour la Brigade.
- 10. SURCHARGE : LIBELLÉ QUI DÉBORDE ET ZONES QUI SE DISPUTENT. src/02-entrees.js : bouton r 26 avec « SURCHARGE » en 9 points plus large que le disque (captures m02 t=185 et m03 t=100 : le mot touche l'anneau d'ARME) ; centres à 69 points d'ARME et 74 d'ESQUIVE avec une zone active élargie de 20 points pour chacun, donc une bande de 30 points où un pouce pressé tombe sur le voisin. Réglé en grande partie par le défaut 2 ; sinon r 30, libellé sous le disque, et marge active de 20 → 10 du côté d'un voisin.
- 11. CHANGEMENT D'ARME À L'AVEUGLE À TROIS ARMES (m03 : Moineau, Parapluie, Faucheuse). Un toucher = arme suivante ; revenir à la précédente demande deux touchers sans regarder, avec un seul rappel de 9 points en haut à gauche. Correction dans src/02-entrees.js et src/85-ecrans-hud.js : pendant qu'ARME est tenu moins de 0,28 s rien ne change ; glisser le pouce depuis ARME ouvre deux pastilles (les deux autres armes) à 50 points, relâcher dessus choisit ; afficher 0,6 s l'icône de l'arme prise au-dessus du héros.
- 12. LIGNE BLANCHE DE LA SURCHARGE DANS LES BOUTONS. src/99-jeu.js rendu() : `c.fillRect(0, Ecran.SOL + 26, L, 1)` trace un filet sur toute la largeur à y = 288, à travers la manette, ARME et SAUT (captures m00 t=45, m01 t=75 et 130, m03 maladroit). On dirait un défaut d'affichage. Le supprimer ou l'arrêter à L − 260.
- 13. FLUIDITÉ TOUJOURS PAS PROUVÉE. `./perf.sh js index.html` (charge machine 2) : médiane 1,4 ms mais 95e centile 22 ms, 1 502 images sur 30 000 au-dessus de 16,7 ms, pointes de 50 à 90 ms sur « ennemis », « héros », « lumières » et « affichage » ; mesure sans carte graphique, donc à prendre comme un signal, pas comme un chiffre de téléphone. Autre anomalie du même banc : il annonce « m01 non finie à 446 s » alors que le robot des essais la finit en 222 à 238 s sur 5 graines — robot bloqué ou morts en boucle avec un autre tirage, cause non trouvée. À faire : `./perf.sh gpu` puis mesure sur le téléphone de Tony ; expliquer la partie de 446 s (afficher morts et séquence dans le bilan de `Essais.perf`, src/19-essais.js).