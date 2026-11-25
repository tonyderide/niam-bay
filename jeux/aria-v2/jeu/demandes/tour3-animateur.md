# Tour 3 — animateur principal : demandes au moteur et aux voisins

Fichiers touchés : 06-squelette, 07-persos, 20-persos-essai, 52-ennemis-vigiles, 53-ennemis-machines (dessin et animation seulement).
Planches : `?planche=1[&page=1…4][&perso=][&arme=][&fige=1]` (héros, 21 animations jouées par `Corps.maj`) · `?planche=1&famille=ennemis[&page=1…3]` (vigiles, machines) · l'ancienne planche fixe : `?planche=poses`. Captures : `captures/anim3/`.

## Demandes au moteur
1. **Victoire** : le corps prend la pose dès que `Missions.finie` est vrai (ou `K.victoire = true`), mais l'écran de fin s'ouvre aussitôt. Laisser 0,8 s de jeu visible avant `Ecrans.ouvre('fin')` pour qu'on la voie.
2. **Relevé** : `Joueur.reprend` replace le héros en l'air au point de reprise ; le relevé (`K.lev`, 0,55 s, un genou à terre) ne se voit donc presque pas. Le poser au sol et bloquer les commandes 0,3 s.
3. **Mort des machines** : `Ennemis.tue` retire tout ennemi `explose` à l'instant même (`fin = 0`). Impossible de leur donner une chute animée ; je n'ai pu varier que les effets (`Machines.fin` : éclatement, court-circuit, carcasse). Accorder 0,25 s de `tMort` dessiné avant l'explosion permettrait une vraie agonie (bélier qui s'effondre, drone qui vrille).
4. **Cadavres des vigiles** : effacés dès 0,35 s ; les trois chutes durent 0,38 s. Commencer le fondu à 0,5 s.
5. **Changement d'arme** : détecté dans `Corps.maj` par changement de `armeDef` (0,3 s, l'arme remonte de la hanche). Le tir n'est pas retenu pendant ce temps (`tirT` 0,12 s) : porter à 0,25 s si l'on veut voir le geste entier.
6. **Attente longue** (3,2 s immobile, arme basse) : jamais vue en jeu avec le robot, qui ne s'arrête pas.
7. `README`/`ARCHITECTURE.md` § 3 et § 6 : remplacer « planche de 10 poses » par les deux planches animées ci-dessus ; nouvelles poses `depart, frein, sommet, attArme, attPluie, blesse2, blesse3, mort2, mort3, tombeDos, releve, victoire, degaine`.

## Pour le spécialiste ennemis
- `Vigiles.STYLE_*.pas` = démarche de la famille (`A` demi-foulée : la foulée vaut 4 × A, le pied d'appui ne glisse pas ; `H` levée, `reb`, `lean`, `roul`, `stomp`, `trep`, `arme`, `libre`). Tout nouveau style doit en porter un.
- `m.mv` (0 fauché, 1 à genoux puis face au sol, 2 affaissé) est tiré dans `Vigiles.tombe`.
