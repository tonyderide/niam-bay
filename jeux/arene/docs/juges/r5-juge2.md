# Tour 5 — juge 2 (aveugle) — héros B « Rônin de braise », v4-r5.html

Date : 07/12/2026, nuit. Version jugée : `protos/fluide/v4-r5.html` (identique octet pour octet à `index.html`).
Je n'ai lu ni les notes du constructeur, ni les autres rapports de juges, ni les captures existantes. Taille à l'écran non notée (choix de Tony), fps non noté.

Captures (toutes dans `scratchpad/juge2-r5/`) : 390×844 DPR 2 jour et ombre en jeu automatique (`jour-auto.png`, `ombre-auto.png`, `full4.png`), 2 vidéos image par image de 120 images (`vid-ombre/`, `vid-jour/`) et leurs planches recadrées sur le héros (`pl-ombre1.png`, `pl-jour1.png`), derrière un pilier (`pilier2.png`), touché en jeu (`touche2.png`), les 18 pages du catalogue (`cat/p1..p18.png`, mosaïques `cat/m0..m4.png`), des séquences de 13 images par animation pour les pages 1, 9, 11 et 14 (`cells1/9/11/14.png`), les sprites bruts tirés du canevas du héros (`spr/raw_*.png`), 48 silhouettes en noir pur (`silhouettes.png`), des zooms ×6 face, 3/4, chapeau incliné, roulade, coupe, genou (`zoomA/B/C.png`). Console : 0 erreur sur toutes les sessions.

## Notes

| # | Critère | Note | Preuve |
|---|---|---|---|
| 1 | Lisibilité parmi les balles, ombre | **5** | `ombre-auto.png`, `full4.png` : liseré orange d'un pixel autour du héros sur le sol violet, chapeau noir cerclé d'or ; on le retrouve en moins d'une seconde parmi 110 à 120 balles, même avec une balle verte posée sur le chapeau. |
| 2 | Lisibilité parmi les balles, jour | **4** | `jour-auto.png`, `full4.png` : chapeau noir très fort sur le dallage beige. Mais la cape rouge devant le pilier rouge et à côté des losanges rouges se fond (image 4 de `full4.png`), et les jambes crème se confondent un peu avec le sol clair. |
| 3 | Silhouette en noir pur | **4** | `silhouettes.png` : chapeau en cône et sabre lisibles sur 46 des 48 poses. La cape ajoute peu à la forme (collée au corps). Le saut arrière (n° 53) et la roulade deviennent un disque ou une boule sans sabre. |
| 4 | Aucune couleur confondable avec les balles | **4** | Aucun cyan ni vert dans la palette du héros (zooms). Seul rapprochement : rouge-rose + cœur blanc des losanges contre la cape rouge et le flash blanc du touché (`cells14.png`), quand un losange passe sur la cape. |
| 5 | Sabre lisible à chaque image | **4** | Lame fine et brillante sur presque toutes les images de jeu et de catalogue, très nette en ombre. En jour la lame est blanche sur sol beige (contraste plus faible), et elle disparaît dans le saut arrière, une partie des roulades et les chutes (`cells9.png`, page 9). |
| 6 | Fidélité au design B | **4** | Kasa noir à bord doré, cape rouge→braise→or aux pointes, nodachi chauffé, liseré braise en ombre, bras et tibias crème : conformes. Écart principal : le visage. B a un masque rouge en travers du bas du visage et un œil de braise ; ici c'est un trou noir avec un bloc jaune de 2 pixels (`zoomA.png`), le bandeau rouge est descendu en col. |
| 7 | Vie (chaque image diffère) | **4** | `cells1.png` : la cape ondule et le buste respire sur toutes les attentes, braises qui tombent de la lame. Sur la première attente, les images 1 à 7 restent presque identiques sauf la cape ; le chapeau et l'œil bougent peu. |
| 8 | ~100 animations distinctes et lisibles | **4** | 106 animations sur 18 pages, toutes rendues. En mouvement elles sont vraiment différentes (coupes 1 à 6 : arcs et appuis différents, `cells11.png` ; touchés de 4 côtés, `cells14.png`). Sur une image fixe, une bonne vingtaine d'attentes se ressemblent (même posture droite, lame basse à gauche, pages 1 à 5). |
| 9 | Qualité du pixel art | **4** | Contours propres, palette tenue (noir bleuté, rouge, braise, or, crème), arcs de coupe au même grain que le corps, pas de bouillie à ×6. Points faibles : visage vide, tibias et avant-bras crème en aplats sans ombre (« chaussettes blanches »), surtout de dos. |
| 10 | Charme | **4** | La silhouette chapeau + lame de braise a du style, l'entrée en scène, les coupes et le liseré en ombre donnent envie de le jouer. Le visage sans expression et le dos aux jambes blanches lui retirent un peu de caractère par rapport à la planche B. |

Moyenne : **4,1**. Tous les critères sont ≥ 4, la moyenne reste sous 4,3.

Derrière un pilier (`pilier2.png`) : silhouette plate bleu nuit avec liseré orange, chapeau et lame visibles, très bonne solution dans les deux mondes.

## Les 3 défauts les plus visibles (par ordre)

1. **Le visage est un trou noir.** De face, de 3/4 et chapeau incliné, il n'y a qu'un bloc jaune de 2 px dans du noir. Le masque rouge et l'œil de braise de B ont disparu, alors que c'est ce qui donne un regard au personnage.
   *Correction :* une bande rouge de 2 px (rouge + ombre rouge foncé) en travers du bas du visage sous l'œil, un œil de braise 2×1 avec 1 px de lueur orange. Il doit rester visible de 3/4 (décalé vers le côté visé) et disparaître seulement de dos.
2. **Tibias et avant-bras crème en aplats.** De dos et en jour, ils dominent la figure, se confondent avec le sol beige et rappellent le blanc du touché et du cœur des losanges.
   *Correction :* 2 tons (crème + ombre beige-gris sur le côté opposé à la lumière), un pixel de contour sombre partout. Raccourcir le crème à des bandes de molletières comme sur B, pied sombre.
3. **En jour, la lame et la cape perdent du contraste, et la lame disparaît dans les acrobaties.** Lame blanche sur beige, cape rouge sur piliers rouges et près des losanges rouges. Plus de sabre au saut arrière (n° 53), dans une partie des roulades et aux chutes.
   *Correction :* en jour, un cœur de lame orange chaud comme sur B, bordé d'un pixel sombre. Garder le contour sombre de la cape contre le rouge. Laisser dépasser au moins la pointe ou le dernier tiers de la lame dans les poses repliées (roulade, saut arrière, chute).
