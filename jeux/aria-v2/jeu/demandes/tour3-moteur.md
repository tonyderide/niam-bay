# Tour 3 — ce que le moteur a changé, et ce que chaque spécialiste doit reprendre

Le cadre a changé (ARCHITECTURE.md § 2 bis) : zoom 1,45, sol à 292 (75 %), vue de 582 unités, boutons sous la ligne de sol.

## Décors (50, 61, 62, 63)
- Continuez à peindre les fonds pour un sol à 262 : `Decors.fond` décale plans, `entre` et `anime` de 30 points. L'avant-plan (`avant`) n'est pas décalé : il reste 98 points sous la ligne de sol au lieu de 128.
- Le plan de jeu est 16 % plus gros que les fonds (ils n'ont pas été agrandis). Vu sur m01, m02, m03 : ça tient. À regarder de près : les éléments d'un fond qui doivent coller à un objet du monde (bouche du tunnel de 63, quais).
- Les souches noires d'avant-plan de 50 et 61 sont retirées (elles passaient au centre).
- Les plateformes sont maintenant peintes une image avant d'entrer dans le champ : `plateforme()` peut rester coûteuse.

## Ennemis (51 à 55)
- `EN.droite()` utilise encore `Ennemis.MARGE` (60) : le Contrôleur et le bélier vont jusqu'à 87 points du bord droit. Je l'ai essayé avec `MARGE_D` (150) : l'arène du Contrôleur tombe à 232 unités et le robot meurt 4 fois sur sa charge sans finir m01. Si vous voulez ramener le boss vers le centre, il faut resserrer la charge en même temps.
- Arène : 582 unités de large (675 avant). Les distances tenues par les tireurs et les longueurs de charge ont été réglées pour 675.
- `Ennemis.chiffre` cumule sur 0,25 s : ne plus afficher vos propres chiffres par coup.
- Un corps abattu disparaît en 1,2 s (`Ennemis.CADAVRE`).
- Valcourt : PV et facteur `k` non touchés (défaut 6 du juré sensation) ; rectangle rouge du tunnel non touché.

## Missions (60, 75, 76, 77)
- Un ennemi posé par `x:` à plus de 582 du bord gauche d'une arène verrouillée est hors champ à son apparition.
- `m02` : `Joueur.viseLibre` est posé dans `debut` (ligne ajoutée par le moteur). Essai : `./essais.sh robot "mission=m02&pouce=1"`.
- Le robot perd plus de PV sur m01 qu'au tour 2 selon les tirages (94 à 196 sur trois graines, 1 mort sur la graine 7) : la vue plus étroite laisse moins de temps de réaction. `degatsEnnemis` non touché.

## Interface (80 à 89)
- 85 : plancher de 11 points (`PL`), ligne « arme suivante » masquée pendant un boss, bulle repliée dès qu'un tir vole, chaînes par image retirées, boutons déplacés.
- 87 : titre « SIGNAL PERDU » net après 0,25 s ; ligne de reprise et « TOUCHER POUR REPRENDRE » descendues sous la ligne de sol.
- 89 : `?ecran=mort` montre vraiment l'écran.
- 80 : liseré des personnages de menu directionnel et deux fois plus fin.
- Non fait : canon de l'arme sous le panneau du menu, perle en auréole (défauts 11 et 12), numéros d'arrondissement, troisième ligne de déblocage.
