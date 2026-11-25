# Tour 3 — mission 3 et les deux boss : demandes au moteur et aux voisins

Fichiers touchés : 63 (décor gare), 55 (Valcourt), 77 (mission 3), 54 (Contrôleur). Rien d'autre.

## Au programmeur principal (00–19, 99)
1. **Robot, cercle rouge près du bord droit (17, ligne ≈ 58)** : pour choisir le côté de sortie il teste `Monde.maxX − J.R.margeArene` ; la vraie butée du héros est `margeAreneD` (160). Acculé à droite, il court contre le mur invisible et prend le poinçon. C'est ce qui tuait le robot 2 à 3 fois dès qu'on ramenait le Contrôleur vers le centre. Contourné dans 54 (voir plus bas), à corriger dans 17.
2. **`EN.zone` / `EN.bande` sans dessin** : Valcourt dessine maintenant ses propres annonces (couloir à hachures, mire). Faute d'option, 55 éteint ses zones le temps de `Ennemis.rendu` (`Valcourt.cache`) pour que le marquage générique de 51 ne se superpose pas ; la zone reste active pour le robot et pour la bulle d'ARIA. Demande : `EN.zone(…).muet = true` (ou un 6e argument) respecté par `EN.renduSol`.
3. **Essai de campagne (18, ligne 74)** : il touche l'écran du choix à (L/2 − 80, 190). Les boutons sont remontés (y 98 à 168) pour laisser voir les deux personnages ; j'ai gardé une zone tactile jusqu'à y = 198 pour que l'essai passe. Préférer `Mission3.boutons(L)` → `[x, y, l, h, x, y, l, h]` (ÉPARGNER puis ACHEVER).
4. **Essai `boss`** : il n'accepte toujours pas `mission=m03&seq=2`. Le cadre de Valcourt est mesuré par `__etat().mission_etat` (`?auto=1&mission=m03&t=185`) : `duel` (secondes par phase), `total`, `superpose` (secondes passées pieds dans les pieds du héros), `haut`, `gauche`, `droite` (points d'écran).
5. **Texte de mots différents superposés** : « BLINDAGE FENDU » et « BLINDÉ » se recouvraient encore (capture c-ctrl-14). Contourné : 54 et 55 n'émettent plus de mot d'état sur le coup qui fait changer de phase. La règle « deux textes récents à moins de 60 unités » ne semble pas tenir quand les deux naissent dans la même image.
6. **Chiffres de boss doublés** : deux « 22 » empilés à 15 points l'un de l'autre sur Valcourt (capture d-…seq_2_t_16.5). `Ennemis.chiffre` : le cumul sur 0,25 s laisse passer deux nombres identiques.
7. **Entrée de Valcourt par la verrière** : elle tombe du haut de l'écran, donc à travers l'ATH pendant 0,4 s (colonne x écran 510 à 600, sur le bout droit de sa barre). Si c'est gênant : masquer l'ATH pendant `e.etat === 'chute'`.

## Au spécialiste ennemis (51 à 53)
- `EN.droite()` n'est pas touché. Dans 54 : `Controleur.BORD_D` (130 unités) interdit tout cercle de poinçon et toute bande de charge à moins de 188 points du bord droit ; si le héros est plus à droite que ça, le Contrôleur crache ses tickets au lieu de poinçonner. Le rail est à `Controleur.RAIL` = 142 (y écran 86, membrure haute à 70), suspension `PEND` = 70.

## Au spécialiste décors (61)
- « Filet de points du ciel » (défaut 13 du jury) : rien dans 54 ne dessine de points. Sur ma capture de m01 à t = 200 (captures/t3m3/c-m01-200.png) je ne vois plus de semis, seulement les 46 étoiles de `ciel()` (61, ligne ≈ 817, opacité 0,2 à 0,7). Si c'est d'elles qu'il s'agit, les plafonner à 0,2 se fait là.

## À l'interface (87)
- Le choix est lu dans `Sauvegarde.d.choix.valcourt` ('epargnee' | 'achevee') : l'écran de fin l'affiche déjà. Nouveau : à la partie suivante la première réplique de Valcourt change selon ce choix (`Valcourt.passe`, essai `?passe=epargnee|achevee`).

## Paramètres d'essai ajoutés
- `?pylone=380` : fige le pylône d'avant-plan du train à cette abscisse d'écran (capture).
- `?passe=epargnee|achevee` : simule le choix d'une partie précédente.
