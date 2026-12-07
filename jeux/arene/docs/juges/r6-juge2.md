# Tour 6 — juge 2 (aveugle, contexte neuf)

Version jugée : `protos/fluide/v4-r6.html` (identique octet pour octet à `index.html`, vérifié avec `cmp`).
Référence : `fable-heros/proposition-B.png`. La taille à l'écran n'est pas notée.
Captures : `/tmp/claude-1000/-home-tony/2c25ff3c-37a9-4b0e-a8fd-9600199a4cb4/scratchpad/juge2-r6/`. Console sans aucune erreur sur toutes les exécutions (28 lancements).

## Ce que j'ai capturé (390×844, DPR 2, sauf le catalogue)
- Partie auto Ombre et Jour à 9 s, 20 s et 35 s (`ombre-a`, `jour-a`, `aO*/aJ*`, planche réduite à la taille réelle : `reel.png`).
- Nuée artificielle de 70 balles (cyan, vert, losanges rouges) autour du héros dans les deux mondes (`dense1.png`, `dense0.png`).
- Héros derrière le pilier central dans les deux mondes (`pilier1/0.png`), puis touché par une vraie balle avec le flash (`hit1/0.png`, montage `pil-hit.png`).
- Séquence pas à pas de 182 images (13 phases × 14 images, 3 pas de 1/60 s entre deux images) : course dans 8 directions, roulade, coup, touché, attente de face et de 3/4 (`seq1/`, `seq0/`, planches `ph1-*.png`, `ph0-*.png`, `dirs.png`). Sprite natif extrait du canevas héros (`seqS/`) : zooms `zoom-face.png`, `sp-runR`, `sp-runU` (dos), `sp-roll`, `sp-slash`, `sp-hit`, silhouettes en noir pur dans `sil.png`. Attente de dos sur 16 images (`idleO/J.png`).
- Les 18 pages du catalogue à 1280×900 (`cat1..18.png`, montages `mont0..4.png`), plus la page 3 en DPR 2 pour le chapeau incliné (`hat.png`).

## Notes

| # | Critère | Note | Preuve |
|---|---|---|---|
| 1 | Lisibilité parmi les balles, monde Ombre | **4** | `reel.png` (1 et 2) : on trouve le kasa noir cerclé d'or tout de suite. Le liseré orange détache le corps du sol violet. Dans `dense1.png`, une dizaine de balles passent par-dessus le buste et la cape. Le rouge de la cape se rapproche alors des fissures rouges du sol, et seul le chapeau tient vraiment. |
| 2 | Lisibilité parmi les balles, monde Jour | **5** | `reel.png` (3 et 4), `dense0.png` : la grosse masse noire du chapeau et du torse sur les dalles beiges est l'objet le plus lisible de l'écran, même sous 70 balles. Seule réserve, sans gravité : à côté des piliers rouges cerclés d'or, la cape partage leurs teintes. |
| 3 | Silhouette en noir pur | **5** | `sil.png` (14 poses) : le chapeau conique large, la cape en voile et la longue lame droite se reconnaissent dans 13 poses sur 14. La roulade donne une boule (normal), mais le disque du kasa la signe encore. |
| 4 | Aucune couleur confondable avec cyan ou vert | **5** | La palette du héros n'a ni cyan ni vert (noir, gris ardoise, rouge, orange, or, os). Les balles rouges sont des losanges rose-rouge à cœur blanc et halo rose, de forme et de teinte différentes de la cape orangée. Le flash du coup est blanc, mais il couvre tout le corps (`pil-hit.png`) : impossible de le prendre pour une balle. |
| 5 | Sabre lisible à chaque image | **4** | En Ombre, la lame chauffée à blanc se lit sur toutes les images (`sp-*`, `dirs.png`). En Jour, la lame orange et or fait 1 à 2 px sur des dalles sable : contraste faible à taille réelle (`aJ20000`, `ph0-12`). Vue de dos (`sp-runU`), la moitié haute de la lame disparaît sous la cape. Dans 2 images de course vers le haut à gauche, il ne reste qu'un moignon (`sil.png`, 6e pose). |
| 6 | Fidélité au design B | **4** | Le kasa noir à liseré or, la cape en dégradé rouge vers braise et or aux pointes (superbe de dos, `sp-runU`), le nodachi chauffé, le masque rouge et les jambières claires sont tous là. Il manque l'œil de braise : de face, `zoom-face.png` ne montre qu'un trou noir sous le bord, la bande rouge et un pixel jaune. Dans B, la fente dorée est la signature du visage. Le corps est aussi plus élancé et moins trapu que dans B. |
| 7 | Vie (chaque image diffère) | **4** | En attente (`idleO.png`, 16 images), la cape ondule et ses pointes brûlent différemment à chaque image, avec des braises qui volent. La respiration et le ressort du chapeau sont très discrets. Le clignement de l'œil ne se voit pas, puisque l'œil lui-même ne se voit pas. Sur les 5 premières images de face (`sp-hit`, avant l'impact), seule la cape change vraiment. |
| 8 | Animations (~100, distinctes, lisibles sur la planche) | **4** | 106 animations sur 18 pages, toutes rendues sans erreur. Chutes, relèves, coups, iaï, shuriken, provocations et victoires sont nettement différents. Les variantes d'attente se ressemblent trop en planche : ajuste ou baisse le chapeau, regarde autour, inspecte la lame (`mont0`, `hat.png`). L'inclinaison du kasa fait environ 1 px, invisible. |
| 9 | Qualité du pixel art | **4** | Contour orange de 1 px propre et constant, palette tenue, aucun anticrénelage baveux, kasa net en ellipse avec facettes. Défauts : le torse forme un grand aplat gris sans détail. Quand la cape passe devant le corps, rouge sur rouge-orange, la lecture devient brouillonne (`sp-runR`, images 9 à 13). La main claire qui flotte près du visage de 3/4 (`zoom-face`, 2e rangée) ressemble à un pixel perdu. |
| 10 | Charme (« envie de le jouer ») | **4** | De dos, la cape braise donne vraiment envie, comme le coup en croissant blanc (`sp-slash`), la roulade en toupie de chapeau et le héros vu en transparence derrière le pilier. Le regard manque : sans œil, le personnage a moins de présence que la planche B. |

Moyenne : **4,3**. Aucun critère sous 4.

## Les 3 défauts les plus visibles (par ordre)
1. **L'œil de braise de B a disparu.** De face et de 3/4, le visage n'est qu'un trou noir avec une bande rouge (`zoom-face.png`, `hat.png`). Correctif : une fente de 2 à 3 px × 1 px en or chaud (#ffd27a, cœur #fff2c0) juste sous le bord du kasa, de face et de 3/4, avec un pixel de lueur. Elle doit rester visible pendant le flash et utiliser le clignement existant. C'est le seul élément de B qui manque vraiment.
2. **La lame est faible en Jour et sous la cape de dos.** La lame orange de 1 px se perd sur les dalles sable (`aJ20000`, `ph0-12`), et de dos sa moitié haute est masquée (`sp-runU`). Correctif : en Jour, un cœur blanc chaud de 1 px et un liseré brun foncé (#2a0d05) d'un seul côté, comme la lame d'Ombre. De dos, dessiner la lame au-dessus de la cape, ou laisser dépasser la garde et toute la pointe.
3. **Variantes d'attente trop proches, chapeau qui bouge à peine.** Plusieurs cases de la planche sont indiscernables en image fixe (`mont0`) : ajuste ou baisse le chapeau, regarde autour. Correctif : faire basculer le kasa de 3 à 4 px au bord et descendre nettement la main jusqu'au bord. Donner à chaque variante une pose clé exagérée tenue environ 0,3 s. En passant, casser l'aplat du torse avec 1 ou 2 plis plus sombres.
