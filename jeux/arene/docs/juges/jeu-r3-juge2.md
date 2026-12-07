# Kagé — jeu complet, tour 3, juge 2

07/12/2026, 05:10-05:30. Je n'ai lu ni progression-0612, ni audit-jeu-0612, ni aucun rapport de juge.
Banc d'essai : Brave headless, profil temporaire, carte graphique (ANGLE/Vulkan), **390×844 DPR 2, mobile + tactile émulés** (le jeu se tourne seul en paysage), port 9951, un seul navigateur à la fois. La simulation avance par `pas(1/60)` piloté depuis CDP, avec un relevé par seconde de jeu. Les scripts et les captures sont dans `scratchpad/jeu3-juge2/` (`robot.mjs`, `debutant.mjs`, `boss2.mjs`, `robot-g{7,3,11}.json`, `deb-g{7,3,11}.json`, `*.png`, `nr/`).
Fps : j'ai repris la mesure de l'arbitre (fumee DETAIL=1 DPR=2 390×844, 05:07 : 60 i/s au minimum, pire image 17 ms dans toutes les scènes).

## Notes

| Critère | Note | Preuve principale |
|---|---|---|
| A. Lisibilité balles + héros | **3** | Le héros, cerné de magenta, se lit dans tous les lieux, en Jour comme en Ombre. Les balles dangereuses (rondes, avec halo) se distinguent bien des balles traversables (petites et pâles). Mais en s3/s4, les cadavres, les éclats d'os blancs et le sang en carrés font des taches de la taille d'une balle (captures `g7-t506-s3`, `g7-t628-s4`). En plus, « VAGUE 3/4 - 3 » est écrit deux fois à deux hauteurs proches. En crypte Ombre, le sol, le sang et les gouttes sont tous dans le même rouge (`g7-t872-s6`). |
| B. Fluidité | **5** | Mesure de l'arbitre : 60 i/s au minimum, pire image 17 ms. 0 erreur console sur les 3 parties robot, les 3 débutants et les essais du boss. |
| C. Courbe de difficulté | **4** | La montée suit les salles et ne fait aucun saut brutal (voir la courbe ci-dessous). Les « sauts » de +8 démons en 1 s que mon outil a détectés viennent tous du héros qui passe d'une zone à l'autre (s4↔s6), pas de naissances. Chaque salle a sa respiration montée → pic → accalmie. Deux réserves : un creux de 35 s vers 100-136 s (g7, rue vide pendant les quêtes), et une marche nette au boss (×1,5 tirs/10 s, jusqu'à 47 balles dangereuses à l'écran contre 36 au pire avant). |
| D. Cohérence du style | **3** | Héros, démons et décor peints vont ensemble. Ce qui détonne : le sang et les taches au sol en gros carrés de pixels sur un décor lisse (`g7-t262-s1`, `g7-t628-s4`). La Dame en phase Ombre est un aplat rouge saturé presque sans modelé (`g7-boss1-t893`), alors qu'en Jour elle est peinte (`g7-boss2-t938`). Les manettes en pointillés pixel et le titre « KAGÉ » ont l'accent coupé au bord (`deb-g7-titre`). |
| E. Retour de coup | **4** | D'après le code et les captures : arrêt sur image de 45 ms et secousse à chaque mise à mort ; morts variées (tranché, tête qui vole, ballon, cloué au mur), bulles comiques, série ×1,25-×1,75, son synthétisé. Quand le héros est touché : secousse 7, flash rouge, son « mal », 1,5 s d'invulnérabilité, balles effacées autour de lui ; un son « frôle » sur les quasi-touches. Ce qui manque : sur la capture en mêlée, le coup se noie dans les débris. |
| F. Clarté des menaces | **4** | L'écran de mort nomme le coupable (« TUÉ PAR : TOFU MAUDIT - AU CONTACT », `deb-g7-mortb-t98`) et donne un conseil adapté. Les tireurs d'élite portent une couronne rouge, le point d'impact est visible. Au boss, le panneau de mort apparaît en transparence par-dessus les balles qui bougent encore et reste peu lisible pendant le fondu (`boss2-g7-ph1-mort`). |
| G. Envie de rejouer | **4** | Âmes, autel, déblocage annoncé (« JIN, LE GRAND FRÈRE, DORT ENCORE »), bilan chiffré, morts drôles, cartes de niveau. Freins : une partie dure 15-17 min, c'est long pour un téléphone, et le débutant se fait sermonner (voir plus bas). |
| H. Non-régression | **4** | Les 11 vues de `vues.mjs --non-regression` sont conformes à l'état court : zoom calme 1,00, foule 1,20, cartes, titre, 48 animations. Le robot finit GAGNÉ avec 0 mort sur 3 graines. Bug trouvé : `nT` passe à **-1** (graine 3, t = 504-527 s, voir le problème 3). Durée du robot : 999 / 1008 / 905 s en pas-à-pas avec rendu intercalé, au-dessus de la référence de 780-910 s ; sans rendu intercalé (graine 7), la Dame meurt à 884 s, dans la référence. |

Moyenne 3,9, plus basse note 3 (A et D).

## Courbe mesurée (robot, 3 graines, tirs ennemis comptés à la source dans `tir()`)

| Lieu | tirs / 10 s (moy. g7 / g3 / g11) | 10 s les plus chargées | démons actifs max | balles dangereuses à l'écran max |
|---|---|---|---|---|
| Rue | 7 / 16 / 12 | 30-60 | 10-15 | 21-27 |
| s1 Vestibule | 45 / 48 / 52 | 130-140 | 19-25 | 27-32 |
| s2 | 64 / 66 / 69 | 200 | 20-24 | 27-30 |
| s3 | 74 / 93 / 78 | 190-200 | 18-21 | 21-26 |
| s4 | 84 / 86 / 69 | 170-200 | 21-25 | 27-36 |
| s6 Crypte | 64 / 49 / 57 | 200-220 | 11-15 | 18-33 |
| Boss (Dame) | 128 / 126 / 114 | 230-240 | 3 | **46-47** |

- Durée : 999 / 1008 / 905 s. Démons éclatés : 687 / 698 / 719. Touches subies : 17 / 15 / 11. Morts : 0 / 0 / 0.
- Plus forte fenêtre de 10 s sur toute la partie : 193-202 tirs.
- Temps calme (0 démon actif et 0 balle) : 156 / 108 / 111 s, soit 11-16 % de la partie. Plages calmes de 15 s ou plus : g7 101-136 s (35 s) et 449-470 s (21 s) ; g11 497-519 s (22 s) ; aucune en g3.
- Boss en 3 phases bien annoncées (« PHASE 2 / 3 - CLAIRE : FRAPPE EN OMBRE »). En phase 3, jusqu'à 80 balles à l'écran.
- **Reprise au boss** (graine 7, mort forcée en phase 1, Dame à 1901 PV) : bannière « REPRISE | À LA PORTE DE LA DAME. », héros au parvis avec ses cœurs pleins, chrono ramené à l'entrée (722 → 702 s). Le combat reprend 4 s plus tard, avec la Dame repartie de 3200 PV. Ça fonctionne. Deux bizarreries : l'écran de mort affiche « +187 ÂMES » comme si la partie était finie, puis la partie reprend ; et `G.morts` reste à 0.

## Débutant au pouce gauche seul (3 graines, il suit le chemin du robot sans jamais frapper ; pouce droit appris à 150 s)

- **La première salle reste fermée** : sur les graines 3 et 11, il arrive à la porte du Vestibule à 35-44 s et se fait renvoyer avec « LE VESTIBULE ATTEND : ÉCLATE 3 DÉMONS DANS LA RUE (0/3) ». Les 3 démons tués par les démonstrations « TU VOIS ? » vont dans `tuesA` et ne comptent pas. Conforme.
- Il est bien guidé : le premier coup est offert (« AÏE ! ILS MORDENT. CE COUP-LÀ EST OFFERT »), puis « PLUS QU'UN CŒUR ! », les démonstrations « TU VOIS ? » et l'écran de mort avec un conseil. Les démons arrivent un par un, toutes les 3 s.
- **Mais il est sermonné** : graine 11, 15 messages en 103 s, dont 12 répètent « POUCE DROIT : VISE ET FRAPPE » sous 4 formes (note, bannière, « GLISSE LE POUCE DROIT VERS LUI », « TOUCHÉ ! … »). Graine 7 : 12 messages avant sa mort à 98 s.
- **La pause guidée gèle le jeu sans rien montrer** (graines 7, 3 et 11 ; captures `deb-g*-guide-*`) : au moment où la pause se déclenche, le débutant est au marchand. Relevé : `G.guide>0`, `h.cible=false`, `G.ban.vie=1.80/1.80`. Le voile sombre et le pouce fantôme ne s'affichent que si `h.cible` existe, et la bannière « TU VOIS ? » reste à opacité 0 parce que `pas()` sort avant de décompter `G.ban.vie`. Le joueur voit donc un jeu figé jusqu'à 8 s, avec seulement le panneau du marchand ouvert.
- Graine 7 : mort à 98 s sans avoir tué un seul démon. Le chrono est remis à zéro, la partie recommence ; l'écran de mort est clair.
- Après l'apprentissage du pouce droit, sur deux graines, de longs passages sans aucun démon actif (jusqu'à 90 s, vague bloquée à `reste=4`). Mon débutant piloté reste coincé sur le chemin du robot : je ne peux pas l'imputer au jeu, c'est à revérifier à la main.

## Les 3 problèmes les plus importants

1. **La pause guidée du débutant gèle le jeu sans rien afficher** (`18-boucle.js` l. 23, `16-interface.js` l. 82 et 88). Constaté sur les 3 graines, toujours à côté du marchand.
   Correctif : déclencher la pause seulement si `h.cible` existe et qu'aucun panneau n'est ouvert (`G.boutique`), sinon reporter ; pendant `G.guide>0`, dessiner la bannière à pleine opacité (ou décompter `G.ban.vie` avant le `return`) ; montrer le voile et le texte même sans cible (« GLISSE LE POUCE DROIT VERS UN DÉMON »).
2. **Fouillis en pleine action et style du sang** (A et D à 3). Le sang en carrés de pixels, les cadavres qui s'accumulent et les éclats d'os blancs ont la taille et la clarté des balles ; en crypte Ombre, tout est rouge sur rouge ; le compteur de vague s'affiche deux fois.
   Correctif : faire passer les débris et les cadavres au sol en couleurs sombres et désaturées, puis les effacer en 4-6 s, avec un plafond par salle ; peindre les taches de sang en formes douces (comme le décor) plutôt qu'en carrés ; une seule ligne « VAGUE n/m - k » ; dans la crypte, un sol plus froid ou plus sombre pour que les gouttes et les balles ressortent ; la Dame en Ombre avec le même modelé qu'en Jour.
3. **Le débutant est sermonné, et la marche du boss est raide.** 12 rappels du pouce droit en 100 s ; puis au boss, on passe d'environ 85 à environ 125 tirs/10 s, avec 47 balles dangereuses contre 36 au pire avant.
   Correctifs :
   - Ne garder qu'un rappel toutes les 20 s, et un seul canal (le pouce fantôme animé) plutôt que note, bannière et texte ensemble.
   - Au boss, rendre la phase 1 plus douce (environ 90 tirs/10 s), garder 240 pour la phase 3, et cumuler la reprise à la porte avec la Dame qui garde ses PV de phase.
   - Bug à corriger au passage : dans `majTirs`, `heroTouche()` appelle `effaceTirs()`, qui retire déjà la balle `i`, puis `retireTir(i)` retire une autre balle et fait passer `nT` à -1 (graine 3, t = 504-527 s). Il suffit de ne plus appeler `retireTir(i)` si `heroTouche` renvoie vrai, ou de vérifier `i<nT`.
