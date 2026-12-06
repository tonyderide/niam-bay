# Tour 2 — Juge 1 — héros B « Rônin de braise » (`protos/fluide/v4-r2.html`)

Jugé le 06/12/2026 au soir, en aveugle (ni notes du constructeur, ni rapports du tour 1).
Référence : `protos/fluide/fable-heros/proposition-B.png`.

## Méthode

- Navigateur sans fenêtre, profil temporaire, carte graphique (ANGLE/Vulkan), 390×844 DPR 2, avance image par image (`?pas=manuel`, `__avance`).
- Mon pilote : `drv.mjs` (dans le dossier de preuves). 0 erreur console sur tous les scénarios.
- Les i/s ne sont pas notés (machine chargée, c'est l'arbitre qui mesure). La taille du héros n'est pas notée (choix de Tony).
- Dossier des preuves (noté `P/` ci-dessous) :
  `/tmp/claude-1000/-home-tony/2c25ff3c-37a9-4b0e-a8fd-9600199a4cb4/scratchpad/juge1-r2/`

Biais de mesure repéré et écarté : pendant la première seconde et demie après le chargement, le jeu croit que la souris vise le coin haut-gauche. Mes suites `course-droite-*`, `pilier-*` et la ligne « course droite » de `noir-tout.png` montrent donc des pas chassés vus de dos, pas la course. Je les ai refaites proprement (`course2-*`, `sprint-*`, `attente2-*`) et je ne note la course que sur celles-là.

## Notes

| # | Critère | Note | Preuve (dans `P/`) | Constat |
|---|---|---|---|---|
| 1 | Lisibilité parmi les balles, ombre | **4** | `jeu-ombre-4.png`, `jeu-ombre-7.png`, `suite-auto-ombre.png` | Le liseré orange et le bord d'or du kasa détachent bien le héros du sol violet. Les balles passent par-dessus, on voit toujours où il est. Deux réserves : le bas du corps gris devient une masse sans jambes dans certaines poses (`jeu-ombre-4.png`), et les rémanences de roulade noient le corps (`roulade-ombre.png`). |
| 2 | Lisibilité parmi les balles, jour | **4** | `jeu-jour-2.png`, `jeu-jour-7.png`, `suite-auto-jour.png` | Très bon contraste charbon/rouge sur sable. Mêmes réserves : roulade en éclaboussure (`roulade-jour.png`), et de face le torse est un amas rouge (`coupe3-jour.png`). |
| 3 | Silhouette en noir pur | **3** | `noir-tout.png` | Le chapeau se reconnaît à toutes les images. La cape se lit de profil et de trois quarts. Le sabre disparaît de la silhouette en vue de dos (ligne 3 : il est peint à l'intérieur du corps) et se réduit à un ergot en vue de face (ligne 4). La roulade (ligne 6) est une boule sans chapeau ni cape pendant 4 images sur 10. |
| 4 | Aucune couleur confondable avec les balles (cyan/vert) | **5** | scénario `mesure` de `drv.mjs` | Mesuré sur 580 images (attente, course, roulade, coupe, jour et ombre) : 0 pixel de teinte cyan, 0 pixel vert, 0 pixel semi-transparent. À surveiller hors grille : les balles losanges rouges sont de la teinte de la cape (`touche-jour-1.png`, ligne du bas) ; leur cœur blanc et leur contour noir les sauvent. |
| 5 | Sabre lisible à chaque image | **3** | `course2-droite-jour.png` (bon), `course-basgauche-jour.png`, `course-haut-ombre.png`, `pilier-jour.png` | De profil et dans les coupes : long, chaud, net. En course vers la caméra : bâtonnet blanc d'une quinzaine de pixels devant la poitrine, sans orange, qui ne se lit plus comme un nodachi. En vue de dos : la lame est peinte par-dessus le kasa (trait blanc qui barre le chapeau), visible mais fausse, et elle abîme la forme du chapeau. |
| 6 | Fidélité au design B | **3** | `attente2-jour.png`, `cat/p01-1.png` à comparer à `proposition-B.png` | Présents : kasa noir à bord d'or, arête orange, corps charbon, bandes d'os, cape rouge aux pointes d'or, lame chauffée, liseré orange en ombre. Manquent ou trahis : l'œil de braise unique est quasi invisible à taille réelle (on voit un trou noir sous le bord et une grosse tache rouge de foulard) ; la pose de face est droite et symétrique alors que B est campé de trois quarts ; la cape de B est une flamme ample, ici ce sont des lés raides. |
| 7 | Vie : chaque image diffère | **5** | scénario `mesure`, `attente2-jour.png`, `attente-ombre.png` | Mesuré : 120 images d'attente sur 120 toutes différentes (jour et ombre), idem course 90/90, roulade 40/40, coupe 40/40. À l'œil : cape, bascule du kasa, petits gestes. |
| 8 | Animations : ~100, distinctes, lisibles sur la planche | **4** | `cat/p01-*.png` … `cat/p18-*.png` (18 pages × 4 instants, toutes regardées) | 106 cases numérotées et nommées, 18 pages, cases lisibles. Coupes, chutes, relèves, freinages, iaï sont franchement distincts. Réserves : une bonne part des 25 petits gestes ne se distinguent du repos que par un bras ou le chapeau ; deux cases montrent un défaut (cape détachée du corps : n° 52 `cat/p09-2.png`, n° 99 `cat/p17-1.png`). |
| 9 | Qualité du pixel art | **3** | `course2-bas-ombre.png`, `roulade-jour.png`, `dbg-x2.png`, `cat/p17-1.png` | Contours fermés, aucune transparence, pixels pleins : propre. Mais : cape en planche horizontale à bout fourchu (`course2-droite-jour.png` images 4 à 9) ou en dalle rectangulaire en travers du torse (`course2-bas-ombre.png` images 4 à 7) ; cape qui se détache ; lame par-dessus le chapeau ; torse de face en bouillie de taches rouges ; rémanences de roulade en grands aplats ; environ 50 couleurs sur le héros, c'est beaucoup pour une palette « tenue ». |
| 10 | Charme | **3** | `course2-droite-ombre.png`, `coupe1-ombre.png` (pour) ; `attente2-jour.png` (contre) | La course de profil, lame traînante et kasa penché, donne envie, les arcs de coupe aussi. Mais la pose où l'on passe le plus de temps (attente de face) est un petit soldat raide sans visage. Le personnage n'a pas encore de regard. |

**Moyenne : 3,7.** Critères sous 4 : 3, 5, 6, 9, 10. Le seuil « réussi » (≥ 4 partout, moyenne ≥ 4,3) n'est pas atteint.

Autres constats :

- Touché (`touche-jour-1.png`, `touche-ombre-1.png`, `touche-*-4.png`, `touche-*-5.png`) : éclair blanc franc sur 3 clignotements, puis recul et kasa baissé. Lisible dans les deux mondes. Rien à redire.
- Derrière un pilier (`pilier-jour.png`, `pilier-ombre-plein-8.png`, `jeu-jour-7.png`) : le héros est repeint opaque par-dessus le pilier. Il n'est donc jamais caché, mais il a l'air d'être devant le pilier alors que son anneau au sol est derrière. Lisible, incohérent en profondeur ; pas dans mes trois priorités.

## Les 3 défauts les plus visibles (par ordre)

### 1. De face et à l'arrêt : pas de visage, pas de regard, pose de petit soldat

Preuves : `attente2-jour.png`, `cat/p01-1.png` case 1, `coupe3-jour.png`.

L'œil de braise, signature du design B, ne se voit pas à taille réelle. Le foulard rouge vif est la tache la plus lumineuse de la tête et se lit comme un nez ou une bouche. Bras le long du corps, pieds joints.

Corrections :

- Œil : 4×2 pixels en `#ffe070`, avec 1 pixel `#ff8a2a` de chaque côté, peint en tout dernier dans toutes les vues où la tête est tournée à moins de 100° de la caméra. Rien d'autre d'aussi clair sur la tête.
- Foulard : descendre au rouge sombre de la rampe (`#7a1418` environ) et le réduire d'un tiers, pour que l'œil soit le point le plus lumineux.
- Pose d'attente par défaut : de trois quarts (angle du corps d'environ 0,5 rad par rapport à la caméra, comme la planche B), appuis écartés, un genou fléchi, lame basse sur le côté, cape déportée d'un seul côté.

### 2. Le sabre perd sa forme hors du profil

Preuves : `course-basgauche-jour.png`, `course2-bas-ombre.png` image 1, `course-haut-ombre.png`, `pilier-jour.png`.

Corrections :

- Ordre de peinture : la lame peut repasser par-dessus le corps et la cape, jamais par-dessus le kasa. Tester la profondeur contre le chapeau.
- Longueur minimale à l'écran : quand la lame projetée fait moins de 28 pixels environ, faire pivoter la tenue hors de l'axe de vue (lame basse traînante sur le côté en course vers le haut ou vers le bas) plutôt que la laisser se raccourcir.
- Garder dans toutes les vues les trois tons (cœur blanc, bord orange, contour sombre) ; aujourd'hui la lame raccourcie est blanche seule.

### 3. La cape : planches raides, dalle sur le torse, décrochages, éclaboussures de roulade

Preuves : `course2-droite-jour.png` images 4 à 9, `course2-bas-ombre.png` images 4 à 7, `cat/p09-2.png` case 52, `cat/p17-1.png` case 99, `roulade-jour.png`, `roulade-ombre.png`.

Corrections :

- Chaînes : plus de segments par lé, largeur qui s'affine vers la pointe, limite de courbure et un peu de gravité pour qu'un lé ne reste jamais droit à l'horizontale.
- Attache : borner la distance du premier segment aux épaules et recaler toute la chaîne quand l'ancre saute de plus de quelques pixels en une image (roulade, sauts), ce qui supprime la cape qui flotte seule.
- Tri : quand le héros fait face à la caméra, la cape passe derrière le torse et ne dépasse que sur les côtés.
- Roulade : deux rémanences au lieu de trois, réduites au contour du corps ou tramées en damier, et jamais posées sur le corps de l'image courante. Garder le kasa lisible pendant toute la roulade.
