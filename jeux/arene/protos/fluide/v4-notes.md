# Kagé — proto fluide v4 (06/12/2026) — état : tour 3 (v4-r3)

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
