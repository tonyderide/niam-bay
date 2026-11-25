# Tour 2 — demandes du concepteur de niveaux (m00, m01, décor « denoyez »)

Fichiers : `src/60-mission-m00.js` (tutoriel + outil `MesureNiveau`), `src/61-decor-denoyez.js`, `src/75-mission1-belleville.js`.
Rien de ce qui suit n'est contourné dans le moteur. Mesure de rythme : ajouter `&mesure=1` à `?essai=robot&mission=m01` → JSON dans `<pre id="mesure">`
(durée, morts, % du temps sans ennemi, plus long trou sans cible, ennemis et tirs moyens en combat, durée et morts par séquence).

## Manques du moteur (par ordre d'utilité)

1. **Apparition dans un bloc plein.** `Missions.place` pose un marcheur `cote: 'gauche' | 'droite'` à 30 du bord de l'écran sur l'appui le plus proche de la hauteur de la caméra — même si un bloc plein (caisse, conteneur) occupe cette abscisse : l'ennemi naît *dans* le bloc, intouchable et muet, et une vague ne finit jamais (vu : tireur dans le conteneur de la rue, robot bloqué 900 s). Souhait : refuser une abscisse où `Monde.plein(x, y − 10)` et décaler vers l'intérieur du champ. En attendant : aucune entrée par un bord à moins d'un écran d'un bloc posé.
2. **Le robot reste face à un ennemi qu'il ne peut pas atteindre** (ennemi sur un toit plus haut, porte-bouclier arrêté au bord de sa plateforme, matraqueur au pied du conteneur où le robot est perché). Il s'arrête dès qu'un ennemi est à l'écran, ses tirs butent sur l'arête, personne ne bouge. Souhait : après 3 s sans dégât infligé, le robot avance et saute. En attendant : les vagues se déclenchent une fois le joueur *sur* la plateforme des ennemis, et aucun porte-bouclier n'est posé face à une marche.
3. **Avant-plan dans le repère monde.** Il manque un crochet `Decors.def({ devant(c, t) })` appelé après les personnages (scooters, potelets, barrières passant *devant* les pieds). Aujourd'hui les deux-roues garés sont peints dans le tampon de la dalle, entièrement sous la ligne de marche : ils ne recouvrent jamais un personnage, mais ils ne défilent pas plus vite que la rue. `avant` (espace écran) est commun à tout le décor : des scooters y passeraient aussi sur les toits.
4. **Peinture des grandes dalles en une image.** La dalle d'arène de la rue (1260 unités) se peint à sa première apparition : pic mesuré à 70 ms dans `./perf.sh js` (machine chargée, sans carte graphique). Souhait : peindre les plateformes à venir pendant un temps calme (une par image, 800 unités d'avance), ou en tranches.
5. **Point de reprise dans une séquence.** Mourir dans une arène fait rejouer toute la séquence (40 à 50 s). J'ai coupé le boss dans une séquence à part ; un `reprise: true` sur une vague `verrou` (on reprend à son déclencheur) éviterait de multiplier les séquences.
6. **Déclencheur libre.** `quand: { si() { … } }` manque : le tutoriel retient ses ennemis par un `retard` à accesseur (`get retard()`), ce qui marche mais se lit mal.
7. **Tireur d'élite** : aucun identifiant chez les ennemis au moment où j'écris. La mission cherche `elite`, `tireurElite`, `tireur-elite`, `franctireur`, `sniper`, et retombe sur un tireur à 70 PV posté en hauteur (échafaudage des toits, pergola du belvédère, arène du filet). Dès qu'il existe sous l'un de ces noms, il est placé sans rien changer.
8. **Dureté par séquence** : je règle `Missions.m.degatsEnnemis` à chaque pas depuis `chaque()` (0,55 · 0,65 · 0,7 · 0,7 · 0,85, moins 15 % par mort dans la séquence, plancher 50 %). Un champ `sequences[i].degatsEnnemis` serait plus propre.
9. **`Robot` ne change d'arme que pour un marcheur à moins de 150** : dans le tutoriel la leçon « changer d'arme » se débloque donc au bout de 4,5 s pour lui. Sans gravité.

## Réglages à refaire au doigt (jamais joués par un humain)

- Dureté : le robot qui esquive tout finit m01 avec 0 ou 1 mort ; celui qui n'esquive jamais meurt 4 à 10 fois et finit. Le joueur moyen est quelque part entre les deux : c'est une estimation, pas une mesure.
- Densité `densite: 4` des arènes 1 et 2, `3` pour la 3 (bélier) : à remonter si c'est trop sage.
