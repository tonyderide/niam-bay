# Tour 3 — juge 2 — héros B « Rônin de braise » (`protos/fluide/v4-r3.html`)

Jugé le 06/12/2026 en aveugle : ni `v4-notes.md`, ni rapport du constructeur, ni rapports des juges précédents, ni captures existantes. Seulement le jeu lancé, mes propres captures et `proposition-B.png`.

## Méthode

- Brave sans fenêtre, profil temporaire, carte graphique (ANGLE Vulkan, Intel Iris Xe), `?pas=manuel` + `__avance(1)`, 390×844 DPR 2, les 100 premiers pas sautés. Console : aucune erreur sur les 3 parties.
- 3 parties image par image : robot monde ombre (1300 pas), robot monde jour (1300 pas), partie scriptée monde ombre (1140 pas : attente, course, 2 roulades, coupes, héros placé derrière un pilier, puis immobile sous la tourelle spirale pour se faire toucher). Chaque pas : recadrage 200×200 px autour du héros + plein écran toutes les 15 images et à chaque événement.
- Catalogue : les 18 pages vues (16 images espacées de 8 pas par page, + 40 images à 30 i/s pour les pages 1, 6, 9, 11, 14), silhouettes en noir pur tirées de la toile du héros, zooms ×3 des visages.
- Mesures : part des images où la toile du héros change (90 pas × 106 cases), pixels cyan/verts sur le héros (pages 14 à 18).
- Non noté, comme demandé : la taille à l'écran et les i/s.

Preuves : `/tmp/claude-1000/-home-tony/2c25ff3c-37a9-4b0e-a8fd-9600199a4cb4/scratchpad/juge2-r3/` (`planches/` = planches assemblées, `ombre/`, `jour/`, `mano/` = parties, `cat/` = catalogue).

## Notes

| # | Critère | Note |
|---|---|---|
| 1 | Lisibilité parmi les balles, monde ombre | **4** |
| 2 | Lisibilité parmi les balles, monde jour | **4** |
| 3 | Silhouette en noir pur | **4** |
| 4 | Aucune couleur confondable avec les balles cyan/vert | **5** |
| 5 | Sabre lisible à chaque image | **4** |
| 6 | Fidélité au design B | **4** |
| 7 | Vie : chaque image diffère | **4** |
| 8 | Animations (~100, distinctes, lisibles) | **4** |
| 9 | Qualité du pixel art | **3** |
| 10 | Charme | **4** |

Moyenne **4,0**. Seuil « réussi » (≥ 4 partout et moyenne ≥ 4,3) : **non atteint** à cause du critère 9.

## Preuves par critère

1. **Ombre — 4.** `mano/plein/00150.png`, `mano/plein/00795.png`, `ombre/plein/00690.png` : le kasa à liseré d'or, la cape rouge et la lame se repèrent d'un coup d'œil au milieu de 110–125 balles. Le corps charbon se fond dans le dallage violet sombre et ne tient que par le liseré orange d'un pixel. Les balles rouges en losange ont la même teinte que la cape : pas une confusion de lecture, mais le rouge n'est plus réservé au héros.
2. **Jour — 4.** `jour/plein/00600.png`, `jour/plein/01080.png` : sur le dallage beige le héros est parfait (masse sombre + rouge, ce serait 5). Mais contre un pilier rouge la cape disparaît dans le pilier (`planches/seq-jour-00392.png`, rangées 1–2 : cape rouge sur pilier rouge, seul le liseré la sépare).
3. **Silhouette — 4.** `planches/silhouettes.png` (36 poses en noir sur blanc) : chapeau conique et sabre reconnaissables dans ~30 poses sur 36. La cape se lit comme un petit fanion sur le côté, pas comme la grande cape de B. Quand le chapeau bascule vers la caméra (3e colonne, roulade), il ne reste qu'une boule.
4. **Couleurs — 5.** 0 pixel cyan ou vert sur la toile du héros sur 2 700 images mesurées (pages 14 à 18 du catalogue), rien vu à l'œil sur les 13 autres pages ni en partie. Palette charbon / rouge / orange / or / crème. Les halos verts des balles teintent le corps en passant (`planches/seq-mano-00432.png`), ce qui est normal.
5. **Sabre — 4.** Lame trois tons toujours la chose la plus claire de l'écran, y compris pendant le flash blanc du coup reçu (`planches/seq-mano-00840.png`). Deux réserves : (a) en préparation de coupe vue de dos la lame se réduit à un moignon de ~10 px pendant 4 images (`planches/seq-ombre-00067.png`, images 2 à 5) ; (b) vue de dos à l'arrêt, la lame est peinte par-dessus la cape et semble sortir du milieu du dos par un bout rond (`planches/seq-mano-00020.png`, `planches/seq-jour-00392.png`).
   **L'arc de coupe ne cache jamais une balle** : la toile des balles `#b` est la dernière du DOM (ordre `c, h, f, b`), au-dessus de la toile du héros qui porte l'arc ; confirmé sur `planches/seq-mano-00432.png` et `ombre/plein/00690.png` (balles dessinées par-dessus l'arc et le corps).
6. **Fidélité à B — 4.** Tout y est (`planches/visages.png`) : kasa noir à liseré d'or et arête orange, visage dans l'ombre avec un œil de braise, foulard rouge, cape rouge à pointes or, guêtres et gants crème, ceinture orange, nodachi chauffé à blanc. Écarts : gabarit plus élancé (≈ 4 têtes contre ≈ 2,5 dans B), cape nettement plus étroite que la cape-flamme de B, œil centré de face (cyclope) alors que B le décale sous le bord.
7. **Vie — 4.** Mesure : la toile du héros change à 89 pas sur 89 dans les 106 cases (attente « souffle » : ~66 pixels changés par image). Mais à taille réelle l'attente ne vit que par la cape et la chaleur de la lame : torse et kasa quasi fixes sur 30 images (`planches/seq-mano-00020.png`, `planches/fin-p01-c0.png`), et l'œil est invisible de dos et de profil, soit la majorité des vues en jeu (`planches/seq-jour-00888.png`).
8. **Animations — 4.** 106 cases sur 18 pages, toutes tournent, sans erreur. Course, sprint, roulade, 6 coupes, parade, touchés, chutes, victoires se distinguent bien (`planches/p06.png`, `p09.png`, `p11.png`, `p14.png`, `p16.png`). Les ~20 petits gestes des pages 2 à 5 partagent le même corps droit et ne diffèrent que par un bras ou le chapeau : difficiles à distinguer à taille réelle. Artefacts de bouclage dans le catalogue page 16 : cape dressée en colonne verticale (case 91, 7e image) et cape restée au sol à côté du héros relevé (cases 92 et 94).
9. **Pixel art — 3.** Les poses calmes de face sont propres (`planches/visages.png` : contours nets, palette tenue). Mais en action il y a de la bouillie visible sur téléphone : œil peint sur le dessus du chapeau, gribouillis des rémanences de roulade, jambes soudées en une seule colonne de dos et de profil (`planches/seq-ombre-00067.png`, `jour/plein/01080.png`, `planches/seq-jour-00888.png`), poses de coupe illisibles en plein mouvement (`ombre/plein/00690.png`). Voir défauts 1 et 2.
10. **Charme — 4.** Le kasa et la lame de braise font un personnage identifiable, le coup reçu est franc (flash blanc 6 images, recul, clignotement), la cape vit. Ce qui retient : attente raide de soldat de plomb, œil de braise rarement visible en jeu, gabarit moins trapu et moins attachant que B.

**Derrière un pilier** (`mano/plein/00576.png`, `planches/seq-mano-00566.png`, `planches/seq-jour-00392.png` rangée 3) : aplat noir à liseré orange, lame et œil gardés clairs, aucune transparence. Fonctionne dans les deux mondes. Le kasa perd son liseré d'or et la forme devient une tache peu reconnaissable quand le chapeau s'incline.

## Les 3 défauts les plus visibles

1. **L'œil de braise est peint sur le dessus du chapeau** dès que le kasa bascule vers la caméra : à chaque coup reçu (`planches/seq-mano-00840.png` images 13–15 et `planches/seq-mano-00855.png` images 1–3 : disque noir du chapeau avec un trait jaune et une croix dessus), en roulade, « baisse le chapeau », étourdi, genou à terre (`planches/p03.png` rangée 2, `planches/p15.png` rangée 2).
   *Correction* : l'œil « peint en dernier » (ligne ~665, test `tete(k)`) ne doit se poser que sur un pixel de visage. Retirer le kasa de la liste des parties acceptées par `tete`, ou ne pas peindre l'œil quand le pixel le plus proche de la caméra à cet endroit appartient au kasa (tampon de profondeur), ou couper l'œil quand l'inclinaison du chapeau dépasse le seuil où la calotte recouvre la face. Même règle pour la broche en losange du torse.

2. **Rémanences de roulade en contour seul = gribouillis de fils orange** autour du héros pendant ~12 images, plus un cadre blanc en sortie (`planches/seq-mano-00258.png` rangées 2–3, `planches/seq-jour-00348.png` rangées 2–3). Avec le corps replié derrière le chapeau, la roulade devient la séquence la moins lisible du jeu alors que c'est le geste de survie.
   *Correction* : remplacer les 2 contours par 2 aplats pleins opaques d'une seule teinte (rouge sombre de la cape, sans liseré ni détail), espacés d'au moins 10 px, qui disparaissent en 5–6 images par paliers ; ou ne garder en traîne que l'ellipse du bord du kasa. Supprimer le contour blanc de fin de roulade.

3. **La lame traverse la cape vue de dos et se réduit à un moignon en préparation de coupe.** De dos, la lame « repeinte par-dessus tout » démarre au milieu de la cape par un bout rond, sans main ni garde (`planches/seq-mano-00020.png`, `planches/seq-jour-00392.png`) ; en armé de coupe elle tombe à ~10 px sur 4 images (`planches/seq-ombre-00067.png`).
   *Correction* : quand la main qui tient le sabre est derrière le torse en profondeur, laisser le premier tiers de la lame passer derrière la cape (respect du tampon de profondeur) et ne forcer au premier plan que les deux tiers extérieurs ; dessiner toujours la garde (tsuba or, 3×3) et le poing crème à l'origine de la lame. Pour la longueur : au lieu d'un plancher de longueur projetée, faire pivoter la lame hors de l'axe de la caméra (écart minimal de ~35° par rapport à la ligne de visée) pour qu'elle garde au moins un tiers de sa longueur à toute image.

Hors podium, à traiter ensuite : cape rouge sur piliers rouges du monde jour (assombrir ou désaturer les piliers, ou ourler la cape d'or côté pilier) ; jambes soudées de dos et de profil (1 px de séparation sombre entre les deux jambes, guêtres décalées en hauteur) ; attente trop raide (2 px de balancement du kasa et des épaules sur le souffle).
