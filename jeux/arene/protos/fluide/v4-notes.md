# Kagé — proto fluide v4 (06/12/2026) — état : tour 5 (v4-r5)

Héros B « Le Rônin de braise » + 106 animations. Fichier : `index.html` (v3 conservée dans `v3.html`).

## Voir
- Jeu : `index.html` · robot : `?auto=1` · monde figé : `?ombre=0|1` · sans l'entrée en scène : `?entree=0`
- Catalogue : `?montre=anims&p=1` … `p=18` (6 grandes cases par page, héros ×2, numérotées 1 à 106, la dernière colonne est en Ombre)
- Touches ajoutées (l'existant n'a pas bougé) : **C** maintenu = charge (relâché tôt : grande coupe, tard : tornade), **E** maintenu = garde iaï (relâché : dégainé éclair), **F** = parade (puis clic = riposte), **T** = provocation (6 à la suite), **V** = victoire (4 à la suite), **M** = chute (3 à la suite)

## Ce qui se déclenche tout seul
- Combo au clic : 1·2·3 puis estoc·montante·plongeante (6 coups, mêmes durées que le combo v3)
- Coup en sprint = coupe en course ; clic juste après une roulade = balayage bas ; clic en reculant visée tenue = coupe en reculant ; clic en fin de bascule = coupe sautée
- Roulade : avant ; en visant, saut arrière ou roue latérale selon la direction ; plongeon en sprint (même vitesse, même durée, même invulnérabilité)
- Touché : réaction selon la provenance de la balle (face, dos, gauche, droite), étourdi si deux coups en moins de 1,2 s, genou à terre au 4e coup, chute au 5e (arrière, avant ou vrillée selon la provenance)
- Blessé (3e et 4e coups) : garde basse et boiterie ; garde de combat 1,8 s après un coup
- Balle qui frôle : sursaut du côté opposé ; balle de son monde qui le traverse : frisson ; tête tournée vers la balle la plus proche
- Rafale toutes les 15 à 24 s : cape à l'horizontale, main au chapeau
- Attente : 25 petits gestes tirés au hasard, puis assis en tailleur ou à genoux après 14 s

## Outils de vérification
Les captures `captures/v4-*` ont été faites avec Brave sans tête, profil temporaire, carte graphique active (ANGLE/Vulkan, 2d_canvas=enabled).

## Tour 2 (retours des deux juges, docs/juges/r1-juge*.md) — copie figée : `v4-r2.html`
- **Plus aucune transparence sur le héros** : la pastille de touche translucide est remplacée par un joyau d'or opaque de 5×5 px (seulement quand le rideau est dense) ; l'invulnérabilité après un coup = contour blanc une image sur deux, héros plein ; derrière un pilier le héros est redessiné opaque par-dessus.
- **Fidélité à la planche B** : kasa élargi (rayon 6,3 unités, ≈ 1,6× les épaules), jambes raccourcies et corps élargi (gabarit trapu) à hauteur d'écran inchangée (69 px), œil de braise 3×2 px peint en dernier, foulard rouge sous le visage, cape plus longue et écartée du corps, or seulement au dernier maillon (mêmes rouges en Ombre), anneau rose au sol plein.
- **Nodachi** : passe finale « toujours visible » (lame repeinte par-dessus corps et cape, cernée de sombre), la lame garde sa longueur pendant la roulade, fourreau dessiné seulement lame rengainée.
- **Secondaire** : poses-clés exagérées (19-21, 25-27, 31-33, réceptions 56-58, provocations 103-105, touché de face) ; éclair de touche blanc/rouge clair (plus de jaune pâle) ; plus de second anneau noir en pointillé en Ombre ; catalogue en cases de 426×360 avec héros ×2, 18 pages, actions enchaînées presque sans temps mort.
- Captures : `captures/v4-r2-*.png`, `captures/v4-r2-anims.mp4`.

## Tour 3 (docs/juges/r2-juge*.md) — copie figée : `v4-r3.html`
- **Nodachi** : garde automatique — si la lame projetée fait moins d'environ 30 px à l'écran, elle pivote vers une garde basse en diagonale sur le côté (mesuré en attente : minimum 30,6 px sur 24 orientations) ; coupée pendant les coups et les poses où la lame est volontairement dans l'axe. Passe finale en 3 tons (cœur blanc, bord de braise, contour sombre) par-dessus corps et cape, jamais par-dessus le kasa.
- **Regard** : œil 4×2 px jaune très clair cerné de noir, peint en dernier, visible quand la tête est à moins de ~100° de la caméra ; bande de foulard rouge sombre sous l'œil ; l'ovale orange de poitrine est supprimé ; cou allongé pour dégager le visage (hauteur totale inchangée, 69 px).
- **Attente par défaut** campée de trois quarts : appuis écartés, buste tourné, lame basse sur le côté.
- **Cape** : 10 maillons fins par lé, limite de courbure, gravité plus forte, recalage de toute la chaîne quand l'ancre saute (sauts, roulade), passe derrière le torse de face. Rémanences de roulade : 2, contour seul.
- **Piliers** : le pilier reste devant ; la partie cachée du héros est une silhouette plate sombre à liseré de braise, œil et lame gardés clairs.
- **Secondaire** : touchés de dos / gauche / droite plus francs, « regarde autour » et « ajuste le chapeau » amplifiés, arc de coupe aminci.
- Captures : `captures/v4-r3-*.png`. Images par seconde : non mesurées ce tour (machine chargée par d'autres navigateurs de test).

## Tour 4 (docs/juges/r3-juge*.md ; constructeur Opus après la limite de Fable) — copie figée : `v4-r4.html`
- **Œil sur le chapeau** : l'œil (4×2) n'est peint que si au moins 7 de ses 8 pixels tombent sur le visage (tête, face, foulard) ; le cerne noir peut mordre le kasa, jamais le jaune. Le joyau de poitrine ne se peint plus sur le kasa. Le kasa ne bascule plus à plus de ~35° de la verticale (après roulade et touchés aussi ; pas pendant les chutes). Pas de bande de foulard pendant l'éclair blanc.
- **Roulade** : 2 rémanences PLEINES d'une seule teinte rouge sombre (silhouette entière), posées tous les ≥ 15 px parcourus, effacées par paliers en 6 images (plein, plus sombre, rétrécie de 2 px) ; plus de contour filaire. Plus de cadre blanc en sortie (le contour blanc clignotant n'apparaît qu'après un vrai coup reçu, < 1 s). La cape part d'un seul point pendant la roulade (une traîne). La lame est en traîne le long du corps, en diagonale arrière, toujours peinte.
- **Lame** : règle générale — jamais à moins de 35° de l'axe de la caméra (plus de moignon en armé de coupe de dos, ni de trait vertical en roulade vers la caméra). Le premier tiers de la lame respecte la profondeur (passe derrière la cape de dos) ; poing et garde ne sont jamais recouverts par la passe « toujours visible ».
- **Course et jambes** : jambes gauche/droite sur des parties distinctes, 1 px sombre là où elles se touchent ; pieds raccourcis selon la profondeur (pied devant +22 %, derrière −22 %) ; course : appuis plus écartés (±2,25), pied arrière moins levé (≤ 2,2), bras en opposition plus amples (gauche ×0,8 et rentre vers le centre, droite ×0,5), lame qui balance ±8° (lacet) et ±7° (tangage). Lés extérieurs de cape écartés : de face la cape déborde des deux épaules.
- **Profil / piliers** : bras gauche rejeté en arrière (et coude droit en arrière) passés derrière la cape ; bord intérieur de la cape au ton le plus sombre (+ contour) pour se détacher des piliers rouges.
- **Couleur** : rampe rouge de la cape/ceinture/col décalée vers la braise (`581410 962616 d0461c f06e28`, teintes 4–20°) loin des losanges `#ff3048` (353°). Balles inchangées.
- **Vie** : attente avec transfert d'appui visible (hanches ±0,55, buste et kasa qui suivent) et souffle plus ample (poitrine ±0,34, nuque). Catalogue : la cape repart pendue à chaque bouclage (fin de la colonne de cape page 16) et la cape ne monte plus au-dessus des épaules (colonne après roulade) ; effets courts (réceptions, frôlé, frisson, bute) déclenchés 2 fois par boucle ; « suit une balle » en garde ; boucles raccourcies pour parade réussie, shurikens, relève en ressort, arrêt de marche ; « craque la nuque » plus marqué.
- Mesures (Brave sans tête, carte graphique, charge 1,4–2,3) : 60,0 i/s, pire image 17 ms, 0 image lente, en portrait jour, paysage et ombre (10 s chacun, robot). Héros : 0 pixel cyan/vert, 0 pixel semi-transparent, 120/120 images d'attente distinctes ; hauteur toile 72 px (71 en r3 avec la même mesure). 106 animations, console sans erreur.
- Captures : `captures/v4-r4-*.png` (jeu portrait jour/ombre, piliers, roulade vers la caméra, course vers la caméra, dos attente + coupe, touché, catalogue p1–p18).
- Non fait / à surveiller : course vers la caméra encore « une jambe visible » sur ~la moitié des images (le genou avant cache son propre tibia) ; coupe verticale nette au bord du pilier ; nombre de couleurs du héros inchangé (~55).

## Tour 5 (docs/juges/r4-juge*.md : fidélité 4→3 à cause de la cape rouille, sabre 4→3 chez le juge 2) — copie figée : `v4-r5.html`
- **Cape de la planche B** : 3 rampes propres à la cape (`R_CPA` 400c10 6e1418 941c1c c83030, `R_CPB` a8401a d0601e f08a2a ffd34a, `R_CPC` e0a030 ffd34a fff0a0 fff8d0) : racine cramoisie → rouge vif → orange → or au dernier maillon, pointes jaune pâle (petite boule à l'ourlet de chaque lé). Mêmes tons en Ombre. 2 aplats par bande + un seul pli (lé du milieu), plus de bandes diagonales animées. Bord le plus sombre + contour, pas sur les pointes. Ceinture/col reviennent au rouge d'origine (`R_RED` 5a1218 9a1c1c d83a24 f0602a). Balles inchangées.
- **Accroche** : à chaque image, la chaîne est recalée pour que sa racine tombe sur l'épaule de la pose courante (fini la cape qui flotte, anim 52). Ancres rapprochées du dos (−2,1 ; ±2,2). Cape repoussée derrière le corps de face (9) et de profil (16), devant seulement de dos. Plus d'écartement latéral (r4 retiré) : de face elle dépasse à peine des épaules.
- **Tenue / volumes** : manche sombre sur la moitié haute du bras, avant-bras crème jusqu'au poignet ; tibias crème du genou à la cheville (hakama arrêté au genou) ; ceinture rouge plus large (ry 0,95 → 1,4) ; jambes plus courtes (LK 1,03 → 0,96) ; kasa élargi (rayon 6,3 → 7,8 : +4 px par côté) ; col rouge plus fin.
- **Sabre** : le kasa recouvre toujours la lame (le cône ignore la profondeur sur les pixels de lame) ; partie cachée de la lame (premier tiers derrière la cape) tracée en liseré sombre `2a0e0a` sur la cape ; en Jour, contour sombre 1 px autour de la lame (le halo orange reste en Ombre) ; en roulade la lame en traîne fait 82 % de sa longueur.
- **Roulade** : au cœur de la roulade (TUCK > 0,7) le héros est une boule dessinée — corps enroulé dans la cape (boule rouge cramoisi + bande dorée), sans membres — et le kasa (réduit à 72 %) roule autour ; le plafond de 35° du kasa ne s'applique plus pendant le repli. Rémanences : silhouette sans la lame ni son halo.
- **Traînée de coupe** : un seul croissant continu, épais en tête et effilé en queue (horizontal : rayons 9 → 18,5 ; vertical : 7,5 → lame + 1,4) ; plus de blocs en couperet.
- Mesures : héros 0 px cyan/vert, 0 px semi-transparent, 120/120 attentes distinctes, ≤ 60 couleurs ; hauteur toile 70 px (72 en r4) ; 106 animations ; console sans erreur. i/s : machine chargée par un autre agent (charge 5,8–8) : chaque configuration a donné au moins une mesure à 60,0 i/s / pire 17 ms (portrait jour, paysage, ombre) mais d'autres mesures tombent à 43–59 i/s ; en alternance r4/r5 sous la même charge les deux chutent pareil, et le coût de `trameHeros` est le même (~1,3–1,6 ms). À re-mesurer machine calme.
- Non fait : point 6 (une quinzaine d'attentes plus contrastées sur image fixe). À surveiller : petites taches crème du tibia arrière visibles entre les jambes de face ; rémanences de roulade = grandes taches rouge sombre (le kasa élargi les agrandit).
- Captures : `captures/v4-r5-*.png` (jeu portrait jour/ombre, piliers jour/ombre/plein, roulade face ombre + jour, course face jour/ombre, course profil, coupe, dos attente + coupe, touché, catalogue p1–p18).
