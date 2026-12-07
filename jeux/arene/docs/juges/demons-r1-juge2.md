# Démons r1 — juge 2

Version jugée : `protos/fluide/demons-r1.html`. Je n'ai lu ni les notes du constructeur ni l'avis de l'autre juge.
Captures (390×844, DPR 2 pour le jeu) dans `/tmp/claude-1000/-home-tony/2c25ff3c-37a9-4b0e-a8fd-9600199a4cb4/scratchpad/demons-juge2/` :
- combats denses : `jeu-14s.png` (Jour), `jeu-30s.png`, `jeu-55s.png`, `jeu-ombre-40s.png` (Ombre), `tous.png` (les 7 démons ensemble, Jour) ;
- catalogue : `catL1/2.png` (Jour), `catL1o/2o.png` (Ombre) ;
- test du noir pur : `noir1.png`, `noir2.png` (sol remplacé par une couleur clé, puis tout ce qui n'est pas du sol est mis en noir) ;
- annonces : `tele0..6-planche.png` (16 images de 0 à 3 s, une tous les 0,2 s) ;
- mort et apparition : `cm2-col6.png`, `cm1o-col6.png`, `cm2-col0.png` ; mesure de la vie : `vie.py` (pixels qui changent entre deux images à 0,05 s d'écart).

## Notes

| | Critère | Note | Preuve |
|---|---|---|---|
| D1 | Lisible à taille réelle, Jour | **4** | `tous.png`, `jeu-14s.png` : sur le dallage beige, les 7 corps se lisent d'un coup d'œil (Goulu brun, Pébroc violet, cloche dorée, Gérard blanc). Le Tofu est minuscule (≈ 12 px CSS de haut contre ≈ 35 pour le héros, `tele0`) et se perd entre les balles. Le tireur disparaît sous sa propre salve (cloche sous la spirale cyan dans `tous.png`). |
| D2 | Lisible en Ombre | **3** | `jeu-55s.png`, `jeu-ombre-40s.png` : sol violet craquelé de rouge, donc les lampions rouges, le Goulu rose et le sang se fondent dans les fissures. Le Pébroc violet sur sol violet n'est sauvé que par son liseré clair, puis il est entièrement caché par sa grappe d'anneaux verts (`jeu-55s`, en haut à gauche). La flaque de mort est presque invisible (`cm1o-col6.png`). |
| D3 | Silhouettes distinctes (noir pur) | **4** | `noir1/2.png` : cube à cornes, boule, cosse fuselée, bulle sur pattes, cloche et grand cube couronné, tous différents entre eux et du héros (kasa large et plat, cape). Mais **Goulu « charge » et Goulu « crachat » ont exactement la même silhouette** alors que leurs attaques n'ont rien à voir. Lampion d'élite et Gérard ne sont que leur modèle de base agrandi et couronné, ce qui passe car c'est voulu. |
| D4 | Couleurs non confondables (balles, héros) | **3** | Côté balles, c'est bon : aucun corps n'est cyan ni vert citron. Côté héros, c'est raté : le lampion et le lampion d'élite sont **rayés rouge-orange avec des bandes jaunes, la palette exacte de la cape braise→or du héros**. Les cornes du Tofu et de Gérard sont rouge braise, et le doré de la cloche est celui du liseré du kasa. En Ombre (`jeu-55s`), le héros entouré de trois lampions forme une seule masse rouge-orange. |
| D5 | Annonce claire et assez tôt | **4** | Chaque démon a un « ! » et un signe au sol. Délais mesurés entre le « ! » et le coup : Tofu ≈ 1,0 s, Lampion ≈ 0,6 s, Pébroc ≈ 0,8 s (l'ombrelle s'ouvre, superbe), Goulu charge ≈ 1,0 s (couloir rouge), élite ≈ 1,0 s, Gérard ≈ 1,4 s (cible rouge sur le héros). Deux défauts : **la spirale cyan de la cloche part à 0,2 s sans aucune annonce** (`tele4`, le « ! » à 0,8 s n'annonce que l'anneau vert), et les signes reprennent la couleur des balles (anneau pointillé vert citron, traits cyan pâle), ce qui les noie en combat dense. |
| D6 | Tirs lisibles et attribuables | **3** | Les deux familles se lisent bien sur les deux sols : cyan lumineux, et vert citron cerclé de sombre. On ne sait pas qui tire : le cyan vient du lampion, de la cloche, de l'élite et de Gérard, le vert du Pébroc, du Goulu, de la cloche et de l'élite. Les tirs naissent sur le corps et le masquent. Les légendes du catalogue contredisent l'écran : le Pébroc tirerait des « anneaux sombres », mais ils sont vert vif. Avec 110 balles et l'anneau de 20 de Gérard autour du héros, celui-ci devient introuvable (`tous.png`). |
| D7 | Animations présentes et distinctes | **3** | Les 7 états existent tous. L'apparition est très bonne : le démon sort d'une flaque (`cm2-col0`). Les signes d'attaque sont réussis pour le Pébroc (ombrelle), le Goulu (gueule béante, joues, étourdi avec étoiles) et Gérard (yeux en croix). En revanche, **la mort est le même gabarit pour les 7** (flash blanc, entaille en diagonale, moitiés qui s'écartent de 2 px, tramage, flaque), les moitiés ne tombent pas, et le coup reçu n'est qu'un flash d'une image, souvent identique au repos sur la planche. |
| D8 | Vie | **4** | Pixels qui changent toutes les 0,05 s au repos : Lampion 100–370, Pébroc 70–200, Goulu 50–260, élite 540–1700. **Tofu au repos : 0–40, avec un pas à 0**, donc presque figé. La marche est vivante partout. |
| D9 | Qualité du pixel art, cohérence avec le héros | **4** | Contours nets d'un pixel, aplats tenus, ombres au sol propres. Les références yōkai sont bien trouvées (karakasa, chōchin-obake, cloche). L'échelle est cohérente avec le héros. Restent : un mouchetis rouge bruité sur Gérard en Ombre, un visage du Tofu réduit à trois points (pauvre à côté du rônin détaillé), un liseré clair en Ombre qui ne reprend pas le langage « braise » du héros, et des cellules du catalogue qui coupent les salves. |
| D10 | Charme et menace | **4** | Beaucoup de charme : Gérard, roi des tofus, avec sceptre et cape, fait sourire ; le Pébroc qui ouvre son ombrelle est mémorable ; la gueule du Goulu fait peur. La menace est faible chez le Tofu et la cloche (visage placide), et l'ensemble tire plus vers le « mignon » que vers le démon face à un rônin sombre. |

**Moyenne : 3,6. Plus basse note : 3** (D2, D4, D6, D7).

## Les 3 défauts les plus visibles, du plus grave au moins grave

1. **Le tireur et le héros disparaissent sous les balles et sous Gérard.** Où on le voit : `tous.png` (héros invisible dans l'anneau de 20 et sous Gérard), `tele6-planche` (de 2,2 à 3,0 s, Gérard est posé sur le héros), `jeu-55s` (Pébroc caché sous sa grappe verte). Correctif proposé :
   - faire naître les balles au bord du corps (rayon + 4 px), et non en son centre ;
   - dessiner le corps du tireur au-dessus de ses balles pendant les 8 premières images ;
   - quand un démon recouvre le héros, dessiner le héros en silhouette à liseré de braise par-dessus, comme derrière les piliers ;
   - faire atterrir Gérard à côté de la cible, pas dessus.
2. **Les démons volent la palette du héros.** Les lampions sont rouge-orange rayés de jaune comme la cape, les cornes sont rouge braise, la cloche a le doré du kasa. Correctif proposé : réserver le rouge braise et l'or au héros. Passer les lampions en papier washi crème à rayures indigo ou bleu-vert avec une flamme violette, donner des cornes en os ou violet sombre, et une cloche en bronze vert-de-gris. Revérifier ensuite en Ombre, sur le sol craquelé de rouge.
3. **Annonces aux couleurs des balles, et spirale de la cloche jamais annoncée.** Les anneaux pointillés du Pébroc et de la cloche sont du même vert que les balles vertes, les traits du lampion du même cyan que les balles cyan, et la spirale cyan de la cloche n'a aucun signe avant de partir. Correctif proposé :
   - une couleur propre aux annonces (blanc et rouge qui clignotent), le type de balle étant indiqué par la forme du signe ;
   - un « ! » et 0,5 s de balancier avant chaque motif, spirale comprise ;
   - en même temps, rendre la mort propre à chaque démon (le lampion se froisse, l'ombrelle se retourne, la cloche se fend en sonnant, les moitiés tombent) et poser la flaque d'Ombre sur un liseré clair pour qu'elle se voie.
