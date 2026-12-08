# Kagé — intégration r1 — juge 2 (aveugle)

Matière : jeu lancé en Chromium headless (profil temporaire, servi sur le port 9932), 844×390 DPR 2, mobile tactile ; adresses `?`, `?auto=1&graine=7` (t=10, 30, 60, 90, 120, 180, 300, 450, 600), `&lieu=melee`, `&essai=maree` (t=8, 40, 60), `?lieu=melee&immortel=1&t=6`, `?montre=anims` ; plus les captures `jeu/captures/integ-*.png` et `integ-nonreg/`. Images regardées à taille réelle (1688×780 px).

| Critère | Note | Preuve |
|---|---|---|
| A Lisibilité balles + héros | 3 | Cyan très lisible (disque blanc, halo net, ex. mêlée t=6). Le chartreuse actif est net en Jour (`immortel` t=6), et la couleur sans danger est atténuée en petits points (bonne idée). Mais dans la Marée le héros disparaît sous le sang et les bulles (integ-maree-40 : héros caché sous « CHAÎNE PERDUE / +1 CŒUR », trois bulles « PFFFFT… » empilées) |
| B Fluidité | 4 | Avec GPU : 60,0–60,25 i/s en mêlée et en Marée (une seule image à 33 ms). Sans GPU (rendu logiciel) : 48 i/s en mêlée et 50 en Marée, 30 à 38 images de plus de 25 ms sur 3 s |
| C Courbe de difficulté | 3 | Le robot fait 10 min sans mourir (morts=0 à t=600), PV 3→5, NV 16. Il y a souvent 0 à 4 démons à l'écran (t=180 : 1, t=450 : 1, t=600 : 0). Les longues traversées vides de la rue font des creux. La Marée et la mêlée montent fort, elles. (Le robot n'est pas un humain) |
| D Cohérence du style | 3 | Héros et démons en pixel art net et cohérents entre eux. Mais le décor est peint en haute définition, le boss de la Marée est une tache dorée floue et non pixelisée (maree t=8, integ-maree-40), et les gouttes de sang sont floues par mouvement, à côté de sprites nets |
| E Retour de coup | 4 | Gerbes de sang, « BOUM ! », compteur de série ×1,25→×2,75, chiffres de dégâts, cris des démons. C'est généreux, même trop : en Marée le sang recouvre la moitié de l'arène |
| F Clarté des menaces | 2 | Les « ! » au-dessus des tireurs, avec un petit carré à la couleur du tir, sont bien. Mais le losange rouge (disque rouge, reflet blanc) a presque la même forme et la même couleur que les gouttes de sang (ovales rouges, reflet blanc), qui couvrent le sol rouge de l'Ombre (integ-gerard : ~15 ovales identiques autour du héros) |
| G Envie de rejouer | 4 | Carte, niveaux, cartes d'amélioration, autel des âmes, boss nommés (« Gérard, roi des Tofus »), quêtes de PNJ : la boucle donne envie d'y revenir |
| H Aucune régression visible | 3 | Le titre est propre, le point d'impact est visible (point rouge sur le héros, immortel t=6) et la roulade est correcte sur la planche. Mais l'interface se chevauche : la bulle du tutoriel recouvre NV et les emplacements d'arme (auto t=10), « VAGUE 1/4 - 1 » et « VAGUE 1/4 » sont affichés deux fois, et l'objectif « PARVIS DU SCEAU… » passe sous la bannière de vague et sous les balles (mêlée t=6) |

**Moyenne : 3,25 / 5** (26/8)

## Les 3 défauts les plus visibles

1. **Le losange rouge se confond avec les gouttes de sang.** On voit des disques et ovales rouges à reflet blanc partout, sur le sol rouge de l'Ombre. Où le voir : `captures/integ-gerard.png` (autour du héros, x≈800–1240, y≈250–460), `integ-foule-340.png` (x≈1118, y≈298), `?auto=1&graine=7&lieu=melee` à 6 s. Cela enfreint directement la règle « aucune autre couleur ne doit s'y confondre ».
2. **La Marée devient illisible.** Une nappe de sang couvre la moitié de l'arène, des textes de combat se superposent (« CHAÎNE PERDUE » sur « +1 CŒUR » sur « BASSE ! ») et les bulles « PFFFFT… » s'empilent sur le héros, qu'on ne trouve plus. Où le voir : `captures/integ-maree-40.png`, `integ-maree-75.png`, `?auto=1&graine=7&essai=maree` à 8 s.
3. **Textes de l'interface en collision.** La bulle du tutoriel « BASCULE CÔTÉ OMBRE… » recouvre NV 1 et les deux emplacements d'arme, et la bannière de vague est affichée deux fois au début d'une vague. Où le voir : `?auto=1&graine=7` à 10 s. L'objectif de la mêlée est recouvert par « VAGUE 1/3 » et par les balles cyan : `?auto=1&graine=7&lieu=melee` à 6 s.

Remarques secondaires : la planche `?montre=anims` coupe « 22 MORT2 » et une partie de « 6 ROULADE » au bord de leur case ; le boss doré de la Marée est flou parmi des sprites nets.
