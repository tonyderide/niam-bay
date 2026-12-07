# Demandes de Tony (mot pour mot, 26/11/2026) — à relire avant tout travail

- « Je n'aime pas le jeu vraiment je trouve ça très très moyen » (ARIA v2) : le genre course-et-tir de côté, le style en aplats géométriques, l'ennui. Les commandes n'étaient pas en cause.
- « il faut vraiment plus de vie dans le jeu plus d'animation pour un personnage il devrait y en avoir au moins 40 différente »
- « pouce droit je vise et tire gauche je bouge il faudrait que ce soit en meme temps »
- « un style rpg shmup », « je trouve des armes des bonus plein de chose »
- « reprend un gars pour le scénario aria c'était trop on va faire un truc plus basic »
- « Arme de lancer fouet »
- « Pas une arène un rpg complet ou on se déplace », « On save etc! »
- « Le cirque ça me parle pas » ; choix : Japon des démons ; puis « Les super hero plus »
- « Inspiré toi des jeux cave shmup »
- « Passe du jour à l'ombre pour ne pas se faire toucher par exemple »
- « fait moi des croquis de design avant de passer à l'implémentation plusieurs fin etc.. »
- « Debloquage de joueur possibilité de jouer à deux plus tard » ; « Chacun Le sien de téléphone »
- « Faudrait plus d'arme un katana une sulfateuse enfin plein d'arme en gros à toi de voir sois créatif »
- « Monter en lvl comme un rpg, c'est exactement ça qu'il faut sanglant a souhait drôle enfin tu vois ce que je veux dire » (en réponse à la liste d'armes mêlée + distance, approuvée : « c'est exactement ça »)
- « Il faudrait une map avec des donjons comme un Zelda » ; « Et n'utilise pas que fable » (répartir entre modèles : Opus et Sonnet pour le code)
- « Les graphisme de fort brume et la distance et format de val braise et le fait que ce soit du pixel art après faut demander à fable »
- « Tu pourrais aussi faire un zoom arrière auto quand beaucoup d'ennemi a l'écran mais avec un maximum »
- « Trop proche on ne voit rien » (tranche Kagé : vue normale reculée de 1,5 fois, plafond 2,0)
- « J'ai testé c'est vraiment pas mal mais en position retourner je n'avais pas retourné le téléphone » (première approbation ; le jeu se tourne désormais seul en paysage)
- « J'aime bien franchement faudrait que la mécanique soit un peux différente avec des monstres plus sanglant mais sinon niveau commande c'est vraiment pas mal » ; sur quelle mécanique changer : « Demande à fable et des testeurs directement »
- « au niveau du côté sombre du jeu il faudrait que ce soit plus sombre dans le sens démoniaque »
- « Non je voulais dire lumière beau lumineux etc et ombre sombre chaire npc déformé » (le côté Jour doit être beau et lumineux, l'Ombre sombre, de chair, PNJ déformés)
- (29/11) « j'aime bien mais lorsqu'on rentre dans une salle il faudrait que cela zoom sur la salle en cours et là c'est beaucoup trop fouillis »
- (29/11, juste après, remplace le cadrage fixe sur la salle) « Non je veux que ce soit un zoom plus grand et que ça suive le perso afin qu'on puisse éviter les balles »

## 29/11 (après la vidéo du robot)
- « Pixel art je pense que c'est pas une bonne idée. Cartoon serait mieux je pense avec les balles ça fait des carré c'est vraiment pas ça »
- « Et le personnage doit être plus stylé »
- (tutoriel bascule : « Tu feras ça une autre fois »)
- « Ok comme dans hades alors surtout que c'est un de mes jeu préféré » → style illustré semi-réaliste peint (inspiration, pas copie : personnages, décors et palette originaux)
- « Les 4 héros si jamais on joue à 4 et le style avec les balles je le trouve génial » → les 4 héros Gemini (A-D) sont les 4 personnages jouables (A = héros principal de l'histoire) ; style Gemini + balles cyan validés
- 29/11 : après le proto peint : « Je préférerais avant en pixel la façon de jouer ; je trouve ça plus beau là mais moins bien car on dirait qu'il n'y a plus les mécaniques du jeu et le zoom et les points à éviter comme un shmup » → porter le rendu peint dans le vrai jeu. Puis : « Ensuite on mettra les zoom avant arrière je pense bonne mécanique » (à faire APRÈS le portage peint).
  - Précision Tony : « C'est ça zoom auto » → zoom AUTOMATIQUE : rapproché quand calme/duel/gros démon, recul quand foule et rideaux, plafonné pour lisibilité des balles.

## 29/11 (après avoir essayé le prototype peint)
- « Je préférerais avant en pixel la façon de jouer ; je trouve ça plus beau là mais je trouve ça moins bien car on dirait qu'il n'y a plus les mécaniques du jeu et le zoom et les points à éviter comme un shmup » → le rendu peint entre dans le vrai jeu (`jeu/kage.html`), le jeu, la caméra et les rideaux de balles ne changent pas (docs/mecanique.md §9).

## 29/11 (après le rendu peint dans le vrai jeu)
- « on mettra les zoom avant arrière, bonne mécanique » ; « C'est ça, zoom auto » ; « Comme c'est sur un téléphone je pense que ce sera mieux pour éviter les balles » → zoom automatique sur la menace réelle (docs/mecanique.md §10).
- « ajoute ce qui doit être ajouté : zoom, repeindre, désencombrer » ; le côté Jour trop chargé → deuxième désencombrement (docs/analyse-fouillis.md, « Deuxième passe ») ; le décor sera repeint dans un lot à part.

## 01/12/2026 — retour de vacances
- « il n'y a pas assez d'image par secondes et pas assez de sprite il faudrait une image différente à chaque fps avec de légères modifications afin que cela soit plus vivant »
- « j'aimais bien le pixel mais les balles sont mieux maintenant » → option **B** choisie : pixel art plus fin et détaillé + balles actuelles.
- « il faudrait demander à fable de le tester à chaque fois, faire un mvp au début pas tout coder à chaque fois »
- « la c'est saccadé » ; « les mobs sont au max à chaque fois et c'est pas joli » → montée progressive.
- Ordre validé : MVP1 héros fluide seul → démons → progression → décor. Pas d'itch.io pour l'instant.
- 01/12 : v2 « je trouve le héros trop grand » → v3 ≈ 1,25× v1 (≈ 66-70 px).
- 01/12 : « 100 animations différentes quand le perso me plaît » → étape suivante APRÈS validation du dessin du héros par Tony.
- 06/12 : Fable critique la v3 (héros cyan = couleur des balles, silhouette fine, katana invisible) et propose A « clair-obscur » / B « Rônin de braise » (protos/fluide/fable-heros/). Tony : « B » → v4 = héros B + ~100 animations différentes.
- 07/12 05 h : après les captures des démons r4 (proto `protos/fluide/demons.html`) : « j'aime beaucoup la pâte artistique » → style des démons validé, à garder pour l'intégration au jeu.
