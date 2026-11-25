# Tour 3 — mission 6 « Les quatre livres » : ce qui manque au moteur

Fichiers : `src/59-ennemis-m06.js` (Tolbiens : luciole, vantail, cisaille, conservateur), `src/66-decor-m06.js` (Tolbiac), `src/74-mission6.js` (m06 + écran `choix-m06`).
Je n'ai touché à aucun fichier du moteur ni des autres. Trois contournements, à remplacer par un vrai crochet si le moteur le veut bien.

## 1. Visée vers le haut sans lever la manette (tir vertical)
Sur la nacelle, tout vient d'en haut. J'enveloppe `Joueur.viseEtTire` au chargement (fin de 74) : si la cible la plus proche est au-dessus du cône de l'arme, je mets `Entrees.my = -1` le temps de l'appel.
**Demande :** un drapeau `Joueur.viseHaut` (ou `mission.viseHaut`) que `viseEtTire` lit lui-même, comme `viseLibre`.

## 2. Avant-plan par image
`Decors.def` n'a pas de crochet d'avant-plan animé (l'esplanade qui tombe sous la nacelle, guides qui filent, éblouissement). J'enveloppe `Decors.dessus` (fin de 66) et je ne dessine que si le décor courant est `tolbiac`.
**Demande :** `devant(c, t)` facultatif dans une définition de décor, appelé par `Decors.dessus`.

## 3. Monde qui défile verticalement
Le moteur n'a pas de caméra verticale : la nacelle reste fixe, c'est la façade qui descend (`Tolbiac.Z`), et je déplace moi-même les plateformes (`p.y = p.y0 + …` dans `poseY`). Ça marche, mais un point de reprise ne sait pas restaurer cet état : je garde `repZ`, `repPhase`… à la main.
**Demande :** `mission.sauveReprise()` / `mission.restaureReprise(etat)` appelés par `Missions` quand un point de reprise est pris ou rendu.

## 4. Épaves décoratives
Un ennemi à `explose` est retiré de la liste à l'image de sa mort : impossible de lui faire jouer une chute. Les trois morts de la Luciole (vrille, décapitée, fendue) vivent dans une liste à part (`Tolbiens.epaves`), mise à jour par `chaque` et dessinée par `dessineMonde` de la mission : elles n'existent donc que dans m06.
**Demande :** `def.agonie` (durée) : l'ennemi mort reste dessiné par sa propre `dessine` pendant ce temps, ou un registre commun d'épaves dans 51.

## 5. Registre et carte
`m06` est déjà dans `81-ecrans-donnees.js` (carte, fragment F8). Rien à demander.
Le choix C3 est écrit dans `Sauvegarde.d.choix` : `aria` (`active` | `sourdine` | `pilote`), `hesitationAria` (secondes), `gentil` (booléen). La mission lit `choix.planArchives` (écrit par la mission 5 sur la route sans Tess) pour raccourcir la séquence 4 ; `?plan=1` le force.

## 6. Réglages faits au robot seulement
- `degatsEnnemis: 1.25` : le robot normal ne meurt pas, le robot qui n'esquive jamais meurt 5 fois et finit. Jamais joué au doigt.
- Le robot ne sait pas viser vers le haut de lui-même ; il profite du contournement 1.
- 26 à 31 % du temps sans ennemi à l'écran : cela compte l'embarquement, l'accostage et les 25 s de scène finale sans combat.
