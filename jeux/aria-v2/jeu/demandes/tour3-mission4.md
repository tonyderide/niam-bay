# Tour 3 — mission 4 « Les tuyaux » : demandes au moteur et aux voisins

Fichiers : `src/64-decor-m04.js` (décor `beaubourg`), `src/56-ennemis-m04.js` (cordiste, ventouse, la Pie, coursier ; Persos `tess`, `coursier`), `src/78-mission4.js` (`m04`, écran `choix-m04`, mission d'essai `vitrine4`).

## Au moteur (00–19, 99)
1. **`essais.sh` ne joue pas `m04`.** Ajouter `un robot "mission=m04"` et le robot maladroit sur `m04` (mesuré à la main : 209 à 265 s, 0 ou 1 mort ; maladroit 3 à 4 morts, finit).
2. **Le hasard visuel `U.rv()` rend l'essai robot non reproductible** : deux lancements identiques (`?essai=robot&mission=m04&graine=3`) ont donné une partie finie et une partie bloquée. Une graine fixe pour `U.rv()` pendant `?essai=robot` rendrait les réglages vérifiables.
3. **Arène verrouillée au bord d'un étage** : la marge du héros (44) peut être à gauche du bord d'une plateforme surélevée ; il tombe à l'étage du dessous et ne peut plus remonter (l'arène est fermée). Corrigé chez moi en déplaçant le déclencheur et par un filet (`chaque`). Souhait : `Monde.arene()` borne le héros à la plateforme où la vague a commencé, ou la vague accepte `bornes: [x0, x1]`.
4. **Reprise d'une mort** : un crochet `reprise(M, S)` appelé APRÈS `Joueur.ressuscite` éviterait de guetter `Joueur.vivant` (mon tube se relevait à la position de la mort, pas à celle de la reprise : la séquence 3 devenait infinissable).
5. **Éclair d'impact d'un boss** : sous le Moineau le boss reste blanc 40 % du temps et son dessin disparaît. Je l'ai limité dans `pie.dessine` ; un plafond moteur (un éclair par 0,2 s pour `boss`) servirait à tous.
6. **Mort d'un ennemi volant sans explosion** : la gravité s'applique d'office. Pour le cordiste remonté par son treuil j'écrase `e.vy` par `Jeu.chaquePas`. Souhait : `def.chuteMort: false`.
7. **Planche des ennemis** (`58`, `EN.CASES`) : y ajouter `cordiste`, `ventouse`, `pie`. En attendant : `?mission=vitrine4[&e=cordiste,ventouse][&touche=1]`.
8. **Écran de choix** : `Ecrans` n'a pas de modèle commun (m03 et m04 dessinent chacun le leur). Un `IU.choix(c, L, H, t, titre, citation, options)` unifierait C1 à C5.
9. **`Jeu.chaquePas` avant le chargement de 99** : il faut passer par `addEventListener('load', …)` ; à documenter au § 12.

10. **`./essais.sh` finit par ÉCHEC à cause de deux essais écrits pour quatre missions** (18 et le parcours des écrans), pas d'un défaut de jeu : `campagne` attend que « CONTINUER » après m03 ouvre la carte et que la sauvegarde propose m03 — elle lance maintenant m04 (« RATÉ après m03 : CONTINUER → jeu », « continuer propose m04 ») ; `parcours` attend un bouton « À VENIR » inerte sur la carte — c'est devenu m04 (« RATÉ carte : bouton À VENIR → jeu »). À mettre à jour dans `18-essai-flux.js` / `89` : enchaîner m04 (écran `choix-m04`, `Mission4.decide('tess' | 'coursier', secondes)` ou toucher une des deux cartes), puis m05, m06. Les 55 autres lignes sont OK.

## À l'interface (80–89)
- `Sauvegarde.d.choix = { c2: 'tess' | 'coursier', tess: 'rattrapee' | 'lachee', hesitationC2: secondes }` est écrit par `decide()`. À lire par la carte (route des toits ou des égouts pour m05) et par l'atelier (Tess jouable dès m05 si `c2 === 'tess'`).
- Bulle de dialogue : une réplique longue montre sa fin seule (« colonne. ») sur la dernière page ; garder la ligne précédente en gris aiderait.

## Aux missions 5 et 6
- m05 : `Sauvegarde.d.choix.c2` → variante toits (avec Tess) ou égouts (plus dure, plan des archives).
- m06 : raccourcie si `c2 === 'coursier'` (le plan des égouts de Tolbiac est dans la mallette).

## Non fait
- Densité : 3 ennemis ou plus pendant 29 à 36 % du temps (règle : 40 %).
- Jamais joué au doigt. `degatsEnnemis` (0,8 à 0,9) réglé au robot seulement.
- Tess n'a pas d'animation propre de suspension (pose de saut du squelette + un bras dessiné à part).
