# Démons r2 — juge 2 (aveugle, 07/12)

Page jugée : `protos/fluide/demons-r2.html`. Captures 390×844 DPR 2 (sauf catalogue large 1280×800) dans
`/tmp/claude-1000/-home-tony/2c25ff3c-37a9-4b0e-a8fd-9600199a4cb4/scratchpad/demons2-juge2/` :
`jeuj14/jeuj35.png` (combat dense Jour), `jeu25/jeu45/jeuo30/jeuo50.png` (combat dense Ombre — le robot bascule vite en Ombre),
`tous.png`/`touso.png`, `catw1/catw2.png` (catalogue 7 états), `p1/p2(o).png` (catalogue au format téléphone),
`tele0..6.png` (planches 36 images à 0,1 s : menace → tir), `silhouettes.png` (test noir pur, seuillage contre le sol).
Console : 0 erreur sur toutes les prises.

| # | Critère | Note | Preuve |
|---|---|---|---|
| D1 | Lisible taille réelle, Jour | 3 | Goulu, Pébroc, Cloche, Lampion d'élite sautent aux yeux. Mais le **Tofu crème sur dalles crème** se fond (jeuj14 : tofu au-dessus du héros ; au seuillage `silhouettes.png` il disparaît presque avec le sol). Le petit Lampion blanc rayé est avalé par les rangées d'hexagones cyan (jeuj14 en haut à gauche). |
| D2 | Lisible taille réelle, Ombre | 4 | Les palettes claires ressortent bien sur le sol violet (jeuo30, jeuo50). Seul souci : petits Lampions derrière balles cyan, et Goulu rouge sur les flaques de sang rouges (jeu25 bas). |
| D3 | Silhouettes distinctes (noir pur) | 4 | Cube cornu / boule à pointe / fuseau / gros blob / cloche / grosse boule couronnée / grand cube : 7 formes reconnaissables, aucune ne ressemble au kasa + cape du héros. Petit tofu ↔ Gérard volontairement parents (même famille), ok. |
| D4 | Couleurs démons ≠ balles non tirées, ≠ héros | 3 | Héros (noir/rouge/braise) jamais confondu. Mais **tout le bestiaire tire seulement 2 couleurs (cyan, vert acide)** et la Cloche est d'un vert-de-gris entre les deux, la gueule du Lampion d'élite brille cyan comme une balle (p2, catw2 « prépare »). |
| D5 | Menace claire et assez tôt | 4 | Mesuré : Lampion « ! » + 3 traits roses ~0,6 s avant les perles (tele1) ; Goulu couloir rayé ~1 s (tele3) ; Cloche balancier + liseré cyan ~0,8 s (tele4) ; Gérard sceau rouge au sol ~1,3 s avant la chute (tele6). Bon. Défaut : le petit carré de couleur sous le « ! » (annonce cyan/vert) fait ~3 px, illisible au téléphone ; couleur du « ! » incohérente (rouge tofu, blanc goulu, rose les autres). |
| D6 | Tirs lisibles et attribuables | 3 | Balles très lisibles (halo + noyau blanc), jamais confondues avec le sol. Mais en combat dense (jeuj35, jeu25) impossible de dire qui a tiré : perles cyan (Lampion), anneaux cyan (Cloche), hexagones cyan (élite), carrés cyan (Gérard) — même teinte, même halo, formes trop proches à 10 px. |
| D7 | Animations distinctes | 3 | Apparition (rond au sol), Prépare (gonflé, ombrelle ouverte, cloche penchée) et Mort (dés, brûle, retournée, fendue, décapité) sont distinctes. **Repos / Marche / Touché presque identiques** sur la planche (catw1 : 3 tofus, 3 lampions, 3 pébrocs quasi pareils) ; Attaque ≈ Repos pour Pébroc et Cloche. |
| D8 | Vie | 3 | Léger dandinement ; sur tele1/tele4 le Lampion et la Cloche au repos sont figés plusieurs dixièmes. Pas de clignement, pas de regard qui suit le héros. |
| D9 | Pixel art, cohérence avec le héros | 3 | Contours propres, palette tenue, ombres portées cohérentes. Mais **Gérard (×2,4) et le Goulu ont des pixels plus gros** que le héros (catw2, tele6) : densité de pixels mélangée ; les morts en tramage (Lampion « brûle », Pébroc) font bouillie grise. |
| D10 | Charme / menace | 3 | Charme réel (tofu boudeur, pébroc à langue, cloche souriante, Gérard roi). Menace faible : visages gentils au repos, seule la gueule du Goulu fait peur ; rien ne change d'expression en « prépare » sauf Goulu/élite. |

Moyenne : 3,3. Plus bas : 3 (D1, D4, D6, D7, D8, D9, D10).

## 3 défauts les plus visibles (ordre)
1. **Tirs non attribuables : 4 démons tirent du cyan, 3 du vert.** Donner à chaque famille sa teinte de balle (ex. Lampion orange-or, Cloche cyan, Pébroc vert, élite magenta, Gérard blanc) — en gardant tout hors du rouge/braise du héros — ou au minimum un noyau coloré propre au tireur ; reprendre cette teinte dans le carré sous le « ! » et l'agrandir (≥ 6 px).
2. **Tofu (et petit Lampion) se fondent dans le sol Jour.** Assombrir d'un cran le corps (crème → gris-beige froid), contour sombre 1 px plein + liseré intérieur coloré comme le héros, ombre portée plus dense.
3. **Repos / Marche / Touché indiscernables, peu de vie.** Marche : pas visibles (rebond 2 px, pieds alternés) ; Touché : flash blanc 2 images + écrasement 20 % + recul ; Repos : clignement et yeux qui suivent le héros ; expression méchante en « prépare » pour tous (sourcils, gueule). Ramener Gérard/Goulu à la même taille de pixel que le héros (redessiner plutôt qu'agrandir).
