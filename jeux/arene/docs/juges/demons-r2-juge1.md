# Démons r2 — juge 1 (aveugle, tour 2)

Version jugée : `protos/fluide/demons-r2.html` (identique octet pour octet à `demons.html`).
Captures personnelles (390×844, DPR 2 pour les scènes, DPR 1 pour les suites d'images) dans
`/tmp/claude-1000/-home-tony/2c25ff3c-37a9-4b0e-a8fd-9600199a4cb4/scratchpad/demons2-juge1/` :
`jeu1.png` (jour, combat auto), `jeu2.png` (charge=1, 114 balles), `jeuO.png` (ombre, charge=1), `tous.png` / `tousO.png`,
`cat1/cat2/cat1O.png` (planche à taille téléphone, rognée), `catW1.png` / `catW2O.png` (planche entière),
`tele0..6/` + `tele0..6.png` (48 images à 1/15 s par démon), `catv1/ catv2/` + `mortcol1/2.png` (touché + mort en suite),
`silhouettes.png` (test noir pur, colonne REPOS), `balles_lampion.png`, `balles_lampion_cloche_elite.png` (zoom des tirs).
Console : 0 erreur sur toutes les captures. Images par seconde non mesurées (consigne).

## Notes

| # | Critère | Note | Preuves |
|---|---|---|---|
| D1 | Lisibilité taille réelle, jour | **4** | `tous.png`, `jeu1.png` : les 7 espèces se lisent sur le dallage beige grâce au contour sombre. Le tofu est petit (~13 px CSS de large) mais net. Défaut : dans un tas (`jeu1.png`, en haut à gauche : tofu + 2 lampions + goulu empilés), le tofu blanc et les lampions blancs se confondent en une seule masse claire. |
| D2 | Lisibilité taille réelle, ombre | **4** | `tousO.png`, `jeuO.png`, `catW2O.png` : la cloche jade et les blancs ressortent bien. Le plus faible : le goulu (chair rose-rouge) sur un sol violet veiné de rouge, et le lampion d'élite indigo sur le violet, qui ne tient que grâce au liseré blanc. |
| D3 | Silhouettes en noir pur | **4** | `silhouettes.png` : cube à cornes, boule à pointe, fuseau, gros ovale, cloche, boule couronnée sur pattes, gros cube à cornes et sceptre. Tous les démons se distinguent du héros (chapeau plat très large + cape). Paires proches : lampion et élite (même boule, l'élite ne se distingue que par la taille et la couronne), tofu et Gérard (voulu : roi ×2,4). |
| D4 | Couleurs non confondables (balles, héros) | **3** | Aucun corps n'est cyan ou vert néon (la cloche est d'un jade éteint) : c'est bien. Mais (a) les télégraphes rose/magenta (cercle du pébroc, traits du lampion, `cat1.png`, `tele1/2.png`) sont de la même teinte que l'anneau magenta au sol sous le héros. (b) Quand le goulu passe derrière le héros (`jeu2.png`, centre), sa chair rouge-rose se fond dans la cape rouge : on perd le contour du héros. |
| D5 | Télégraphe annoncé, clair et assez tôt | **4** | Suites `tele0..6.png` (1 case = 1/15 s) : « ! » plus un signe propre à chaque attaque. Tofu : flèche rouge, ~0,6 s. Lampion : 3 traits visés, ~0,8 s. Pébroc : cercle qui grandit et ombrelle qui s'ouvre, ~0,8 s. Goulu : couloir zébré, ~0,9 s. Cloche : ~0,8 s. Élite : anneau et rideau au sol, ~0,9 s. Gérard : arc pointillé et cible, ~1,2 s. Faiblesses : le signe de la cloche (petite volute rose au bord de la jupe) est minuscule à taille réelle. En combat dense (`jeu1.png`), le couloir du goulu passe en plein sur le héros et le masque, et 3 à 4 télégraphes se superposent. |
| D6 | Tirs lisibles et attribuables | **3** | Les formes sont bien différentes : fleurs (pébroc), glaires (goulu), hexagones en rideau (élite), carrés (Gérard). **Mais les perles du lampion et les anneaux de la cloche sont le même beignet cyan à centre blanc**, de taille quasi égale (`balles_lampion.png` contre `balles_lampion_cloche_elite.png`). Dans `tous.png` / `tousO.png`, on ne peut pas dire si les anneaux autour du héros viennent de la cloche ou du lampion. Le cyan et le vert servent à 4 tireurs : l'attribution repose donc uniquement sur la forme. |
| D7 | Animations (apparition, repos, marche, préparation, attaque, touché, mort) | **4** | `catW1.png`, `catW2O.png`, `mortcol1/2.png` : les 7 états existent pour les 8 lignes. Apparition : trou au sol. Touché : flash blanc et yeux en X, plus le temps « sonné » pour le goulu. Morts toutes différentes : dés sanglants, combustion en cendre, ombrelle retournée qui tombe, éclatement, cloche fendue, décapitation. Repos et marche restent peu discernables sur image fixe. |
| D8 | Vie (chaque image varie) | **4** | Colonne REPOS à 1/15 s : 0 à 2 images sur 39 identiques à la précédente selon l'espèce. Respiration, balancement et rotation de l'ombrelle sont visibles. |
| D9 | Qualité du pixel art, cohérence avec le héros | **4** | Contours épais et sombres comme le héros, palettes tenues, visages expressifs. Points faibles : l'éclatement du goulu est un nuage tramé de points, une bouillie (`mortcol1.png`, dernière ligne). Le moucheté du corps de Gérard fait du bruit. |
| D10 | Charme / menace | **4** | Pébroc à langue pendante, goulu à dents, Gérard roi des tofus : charme de yokai réussi. La menace est inégale : la cloche et le tofu sourient et n'inquiètent pas avant leur « ! ». |

**Moyenne : 3,8 / 5** (plus bas : D4 et D6 à 3).

## Les 3 défauts les plus visibles (par ordre)

1. **Lampion et cloche tirent la même balle** (D6). Le beignet cyan à centre blanc est identique chez les deux, on ne sait pas qui tire. Correctif : donner au lampion une perle à lui, par exemple une flamme ou une goutte cyan à noyau violet (la couleur de sa bouche), ou trois perles soudées en chapelet. Garder l'anneau creux pour la cloche seule, éventuellement plus gros et avec un battement.
2. **Rose des télégraphes = magenta du héros, et goulu rouge sur cape rouge** (D4). Correctif : passer les télégraphes dans une teinte qui n'appartient à personne (blanc et rouge, ou jaune et blanc) ou changer l'anneau au sol du héros. Quand un démon chevauche le héros, dessiner le héros par-dessus avec son liseré orange complet, ou assombrir le démon qui passe derrière.
3. **Combat dense : tas de démons et télégraphes posés sur le héros** (D1/D5). Dans `jeu1.png`, quatre démons sont empilés et le couloir du goulu recouvre la silhouette du héros. Correctif : écart minimal entre démons (répulsion douce). Télégraphes dessinés sous le héros, ou évidés dans un rayon de ~20 px autour de lui. Agrandir le signe de la cloche : volute 2× plus grande, ou anneau qui pulse autour de la jupe.
