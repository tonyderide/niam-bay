# Tour 4 — juge 1 (aveugle) — `protos/fluide/v4-r4.html`

Captures et mesures faites par moi seul, 390×844 DPR 2, carte graphique Intel Iris Xe via ANGLE/Vulkan.
Dossier : `/tmp/claude-1000/-home-tony/2c25ff3c-37a9-4b0e-a8fd-9600199a4cb4/scratchpad/juge1-r4/`
(planches dans `pl/`, toile brute du héros sans balles dans `hv/`, catalogue dans `cat/`).
`v4-r4.html` et `index.html` identiques (cmp). Console : 0 erreur sur tous les scénarios.
Fps (charge < 4) : `?auto=1` → 60,0 i/s, pire image 17 ms, 0 image lente sur 601 ; `?auto=1&ombre=1` → idem.

## Notes

| # | Critère | Note | Preuve |
|---|---|---|---|
| 1 | Lisibilité ombre | **4** | `jeu-ombre-3/8.png`, `pl/suite-auto-ombre.png` : liseré orange + chapeau à bord doré détachent le héros du sol violet ; le corps gris-noir reste sombre quand la cape est cachée (vue de face, `suite-auto-ombre/10`), il ne tient alors que par le liseré. |
| 2 | Lisibilité jour | **4** | `jeu-jour-3.png`, `pl/suite-auto-jour.png` : corps noir + cape rouille sur dalles beiges, très contrasté. La cape jour paraît brun-rouge terne, moins « braise » que la maquette. |
| 3 | Silhouette noir pur | **4** | `pl/noir-tout.png` (54 images) : cône du kasa et lame reconnaissables presque partout ; en roulade (6 images) on n'a plus qu'une tache ronde sans sabre ni chapeau lisible, et en course de dos la cape trapèze avale le bord du chapeau. |
| 4 | Couleurs vs balles | **5** | Mesure sur la toile du héros, 120 images d'attente + 90 course + 40 roulade + 40 coupe, jour et ombre : 0 px cyan, 0 px vert. Palette dominante : noirs, rouges-orangés, or, crème. |
| 5 | Sabre lisible | **4** | Lame blanc-orangé visible dans toutes les images d'attente, de course et de coupe (`pl/z-*`). Perdue ou réduite à un trait de 2 px dans la roulade (`pl/z-roul-2.png`, images 6 à 8) et parfois masquée par l'arc de coupe. |
| 6 | Fidélité au design B | **3** | Bon : kasa noir à bord doré, œil de braise unique sous le bord, bande rouge du masque, nodachi chauffé (`pl/visages-hv.png`). Écarts nets : **cape** orange-rouille presque uniforme (couleurs mesurées 88,20,16 → 150,38,22 → 208,70,28 → 240,110,40 ; seulement 18 px de jaune pâle 255,224,112) au lieu du dégradé rouge vif → or avec pointes jaunes de B ; **manches et bandes de tibia crème** de B remplacées par des bras sombres + mains blanches et un long pantalon noir (crème seulement à la cheville) ; ceinture orange fine au lieu de la large ceinture rouge ; proportions plus élancées que le rônin trapu de B ; arc de coupe petit (`pl/z-coupe-2.png`) au lieu du grand croissant. |
| 7 | Vie | **5** | 120/120 images d'attente distinctes, 0 identique à la précédente (jour et ombre) ; cape qui ondule, chapeau qui bouge (`pl/z-face-attente-2.png`, `pl/z-trq-attente-2.png`). |
| 8 | Animations | **4** | 18 pages lues, 106 animations titrées, la plupart réellement différentes (chutes, relevés, victoires, provocations, iaï, tornade). Mais une vingtaine d'attentes « fidget » (pages 1 à 6) sont indiscernables sur la planche, et l'anim 52 « roulade avant » est cassée (cape détachée, voir défaut 1). |
| 9 | Pixel art | **3** | Contours propres, palette tenue (≤ 55 couleurs, 0 px semi-transparent). Mais la cape est peinte en grands aplats en bandes (vue de dos `pl/z-dos-course-2.png`), passe **devant** le torse en course de côté (`pl/course-droite-jour.png` : dalle verticale orange qui couvre le corps), s'étale en ailes horizontales en course vers la caméra (`pl/z-face-course-2.png`), et se détache du corps (anim 52). |
| 10 | Charme | **4** | Le rônin a de l'allure en jeu (`jeu-jour-3`, `jeu-ombre-8`), la touche flash blanc est réussie (`pl/touche-ombre-1.png`), le passage derrière le pilier (silhouette noire liserée, `pl/pilier-*.png`) est très bon. Ce qui retient : la cape qui se comporte comme un panneau rigide. |

Moyenne : 4,0. Deux critères à 3 → pas « réussi » selon la grille.

## Les 3 défauts les plus visibles (classés)

1. **Cape mal accrochée / mal ordonnée.** Anim 52 « roulade avant » (`pl/roulade-avant.png`, image 3) : la cape flotte seule à ~20 px au-dessus du héros ; image 2 et course de côté : la cape est dessinée devant le corps ; course vers la caméra : elle s'ouvre en ailes horizontales. *Correction* : recalculer chaque image la racine de la cape au point d'épaule du squelette courant ; ordre de tracé selon l'orientation (cape derrière le corps de face et de profil, devant seulement de dos) ; limiter l'angle d'ouverture latéral quand le héros court vers la caméra (la cape doit tomber derrière, à peine visible aux épaules).
2. **Couleur de cape trop rouille, loin de B.** *Correction* : rampe de 5 tons maroon → rouge vif (~c8 30 30) → orange → or (~f0 b0 30) → jaune pâle aux pointes ; 2–3 px de pointes dorées/jaunes à l'ourlet sur chaque pan, ombres internes en 2 tons au lieu de grandes bandes plates. Le jour gagnera aussi en « braise ».
3. **Tenue et volumes différents de B.** *Correction* : rendre les avant-bras et les bandes de tibia crème (d8 d0 c0 / f4 f0 e4) comme sur la maquette, élargir la ceinture en rouge, raccourcir un peu les jambes (rônin plus trapu), et agrandir le croissant de coupe (arc plus large et plus épais, sans masquer la lame).
