# Kagé — intégration R2 — juge 2 (aveugle)

Matière : le jeu lancé en headless (844×390, DPR 2, tactile), servi sur le port 9942. Adresses : titre, `?montre=anims`, `?auto=1&graine=7&t=10/30/60/120/200`, `?lieu=melee&auto=1&graine=7&t=12/20/30/60` (dont 8 images à 120 ms d'écart), `?essai=maree&auto=1&graine=7&t=8/20/40/75`, plus les captures `captures/integ2-*.png`. Aucun rapport ni doc lu.

| Critère | Note | Preuve |
|---|---|---|
| A. Lisibilité des balles et du héros | 3 | Bonne règle : la couleur qui menace dans l'état courant est vive, cerclée de noir et lumineuse (chartreuse en Jour, cyan en Ombre), l'autre est éteinte (seq mêlée, integ2-melee-ombre). Le héros garde toujours son anneau magenta. Mais dans la Marée, le tapis de sang en mouchetis et la foule de tofus noient le héros et les balles éteintes (maree40, integ2-maree-75). |
| B. Fluidité | 4 | Mesure de l'arbitre : 60 i/s partout, la Marée dense descend à 58,5 i/s avec une pire image de 50 ms, donc un à-coup perceptible au pic. |
| C. Courbe de difficulté | 3 | Rue : 1 ennemi à 10 s, 4 à 30 s, 5 à 60 s, niveau 2 seulement à 60 s, donc un début lent. La mêlée est dense tout de suite, la Marée passe de 17 à 29 démons vivants. Le robot ne perd aucun cœur en 200 s (rue), 60 s (mêlée) et 61 s (Marée), donc la pression réelle n'est pas démontrée. |
| D. Cohérence du style | 4 | Pixel art cohérent (rōnin, tofus, lanternes, deux mondes Jour/Ombre bien distincts). Le sang de la Marée en mouchetis rectangulaires fait plutôt texture corrompue que décor. |
| E. Retour de coup | 4 | Chiffres de dégâts, « ×2 11 », « FRÔLE », « TONK ! », « CONTRE-JOUR ! ×10 », compteur de série « 22 ×1,5 » à droite, gerbes de sang, bulles d'humour. Riche et immédiat. |
| F. Clarté des menaces | 3 | « ! » rouges au-dessus des tireurs, cercles pointillés rouges, flèches rouges de charge, bandeau « NID SOMBRE : FRAPPE EN JOUR ». Mais en Ombre tout le monde est rouge sombre, donc ces signaux rouges y perdent leur contraste (melee12, integ2-gerard-entree). Aucun losange rouge vu dans mes 25 images, je n'ai donc pas pu le juger. |
| G. Envie de rejouer | 4 | Boss nommés (« Gérard, roi des tofus », « Madame Parapluie »), bulles comiques, cartes, Autel des âmes dès le titre, deux mondes. |
| H. Aucune régression visible | 3 | Titre propre, 48 animations dont la roulade, anneau d'impact présent. En revanche, des textes se chevauchent : « CONTRE-JOUR ! ×10 » sur « CHAÎNE PERDUE » (maree40), la consigne Ombre court sous le bouton pause (auto200), « FURIE » est écrasé dans sa barre (maree75, integ2-maree-75), « ×1 CHAÎNE » passe sur un brasero, et les étiquettes de `montre=anims` se coupent (« 11 SULFATEUSE12 ETOILES ») avec la dernière rangée rognée. |

**Moyenne : 28 / 8 = 3,5**

## Les 3 défauts les plus visibles

1. **La Marée noie le héros.** Le tapis de sang en mouchetis couvre la moitié de l'arène, la foule s'agglutine sur le héros, et celui-ci finit collé au bord droit, sous le joystick droit et à côté du bouton Jour/Ombre. Sur un vrai téléphone, le pouce droit le cache. À voir dans `?essai=maree&auto=1&graine=7&t=8` (t≈10 s), `t=40` et `captures/integ2-maree-75.png`.
2. **Des textes se chevauchent.** « CONTRE-JOUR ! ×10 » est posé sur « CHAÎNE PERDUE » (Marée t≈34 s). La consigne « TON OMBRE NE PÈSE RIEN… » occupe toute la largeur et passe sous le bouton pause (`?auto=1&graine=7&t=200`). L'étiquette « FURIE » est illisible dans sa jauge et « ×1 CHAÎNE » passe sur le décor (en haut à gauche, Marée).
3. **Les signaux sont moins lisibles en Ombre et dans le sang.** Les balles éteintes (cyan terne en Jour, olive en Ombre) sont petites et se confondent avec les taches du sol et les gouttes de sang. Les télégraphes rouges (cercles pointillés, flèches, « ! ») perdent leur contraste sur le sol rouge de l'Ombre. Les douilles grises à pointe rouge du fusil ajoutent du rouge en mouvement dans l'arène. À voir dans `?lieu=melee&auto=1&graine=7&t=12`, `captures/integ2-gerard-entree.png` et `captures/integ2-madame-380.png`.
