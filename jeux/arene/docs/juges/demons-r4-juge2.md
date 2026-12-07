# Démons r4 — juge 2 (aveugle, 07/12/2026 ~05 h)

Version jugée : `protos/fluide/demons-r4.html`. Captures faites par moi seul (390×844, DPR 2 sauf planches), outil `outil.mjs`, PORT 9931, 0 erreur console sur toutes les prises.
Dossier : `/tmp/claude-1000/-home-tony/2c25ff3c-37a9-4b0e-a8fd-9600199a4cb4/scratchpad/demons4-juge2/`
- `jeu20.png` (combat dense Jour, 62 balles), `jeu40o.png`, `jeuvo/00040.jpg` (combat dense Ombre, charge=1, 56 balles), `tous.png`, `touso.png`
- `sil1.png`, `sil2.png` (silhouettes noir pur, fond et menaces retirés, 7 colonnes d'états)
- `tele0..6-planche.jpg` (menace → attaque, une image / 0,1 s), `col{1,2}-{0,1,2,5,6}.jpg` (apparition, repos, marche, touché, mort sur 2,3 s), `irm1/2.jpg`
- `elite-arrivee.jpg` (jeu, 8–10 s), `zoom.jpg` (élite qui sort du portail + héros recouvert)

## Notes

| | Critère | Note | Preuve |
|---|---|---|---|
| D1 | Lisible au téléphone, Jour | **4** | `jeu20.png` : tous les démons se détachent des dalles beiges grâce au liseré violet et à l'ombre portée dense. Le lampion (blanc cassé rayé lavande) et le tofu (gris) sont les plus pâles : sur dalle claire ils tiennent par le contour seulement. |
| D2 | Lisible au téléphone, Ombre | **4** | `jeu40o.png`, `jeuvo/00040` : très bon contraste sur la chair violette (goulu crème, cloche vert-de-gris, tofu bleu clair). Perte de lecture seulement sous les paquets de balles (voir défaut 1). |
| D3 | Silhouettes en noir pur | **5** | `sil1/sil2` : cube à cornes, sphère à pointe, cosse fermée / ombrelle ouverte, gros sac à cornes, cloche, lampion haut couronné à bras, gros cube à couronne et cornes. Aucune paire confondable, l'état « attaque » change même la silhouette (ombrelle qui s'ouvre, gueule du goulu). Les deux goulus se distinguent (cornes et taille). |
| D4 | Couleurs non confondables (balles, héros) | **4** | Aucun corps de démon n'est cyan ni chartreuse. Points faibles : la cloche vert-de-gris est proche du liseré sombre de ses propres anneaux (acceptable, c'est elle qui les tire) ; les flaques de sang rouge vif en Ombre (`jeu40o`) ressemblent à de grosses taches de danger rouge ; le flash blanc du « touché » fait un fantôme blanc pleine taille (pébroc/lampion, `jeuvo/00040`). |
| D5 | Menace claire et précoce | **4** | `tele*-planche` : « ! » + carré de la couleur du tir à venir + signe au sol propre à chaque espèce (flèche rouge du tofu ~0,6 s, cône du goulu ~0,8 s, spirale pointillée de la cloche ~1 s, anneau + rideau au sol de l'élite ~1 s). Excellent principe. Le tofu reste court et petit au téléphone ; en mêlée dense les « ! » blancs s'empilent et les cercles pointillés passent sous les balles. |
| D6 | Tirs attribuables | **4** | Une forme par tireur : gouttes (lampion), fleurs (pébroc), glaires ovales (goulu crachat), gros anneaux (cloche), hexagones (élite), carrés (Gérard), et le carré-annonce donne la couleur à l'avance. Mais les liserés violets sont les mêmes pour presque tous les tirs, donc dans un paquet mêlé (`jeu20`, centre) on lit la forme avant le tireur. |
| D7 | Animations présentes et distinctes | **4** | `col*-6` : 7 morts vraiment différentes (dés, brûlé en cendre noire, ombrelle retournée, éclaté en quartiers, glaire qui se vide à plat, cloche fendue, Gérard décapité). Apparition par portail sombre, touché = flash blanc + écrasement, sonné du goulu. Repos et marche sont trop proches à taille réelle (`irm1/2`) : seule la jambe bouge, pas de rebond net. |
| D8 | Vie | **4** | Lampions qui flottent, ombrelle qui tourne, rougissement quand blessé, morceaux et sang au sol. Le repos est un peu figé (tofu et cloche presque immobiles). |
| D9 | Qualité pixel art, cohérence avec le héros | **4** | Contours propres, palette tenue, même échelle de pixel que le rônin, tramages de disparition cohérents. Gérard reste plat (grand aplat gris, visage minimal) à côté du goulu, très travaillé ; la tête du Gérard « décapité » glisse sans vraie chute. |
| D10 | Charme / menace | **4** | Le lampion borgne à dents, le goulu qui gonfle les joues et la cloche grimaçante ont du caractère. L'élite et Gérard menacent moins qu'ils ne devraient : ils arrivent comme les autres. |

Moyenne : 4,1. Aucun critère sous 4, un seul à 5.

## Les 3 défauts les plus visibles

1. **Le héros disparaît sous les tirs qu'il traverse** (`jeuvo/00040.jpg`, `zoom.jpg` à droite). En Ombre, les glaires et les hexagones chartreuse sont dessinés pleine taille, opaques et par-dessus le héros : il ne reste qu'un contour orange. Le jeu complet a déjà la règle « ce qu'on traverse est dessiné plus petit et pâle ». **Correction** : appliquer cette règle ici (tirs de la couleur du monde courant à ~60 % de taille et ~40 % d'opacité) et dessiner le héros après les tirs traversables, avant les tirs dangereux. La couleur de remplissage ne change pas.
2. **L'élite et Gérard arrivent sans entrée en scène** (`elite-arrivee.jpg`, `zoom.jpg` à gauche). L'élite sort du même petit portail que les tofus, souvent au bord de l'écran, en même temps qu'un tir. On ne repère sa couronne qu'une fois qu'elle tire. **Correction** : portail plus grand et rouge, ~0,8 s avant l'apparition, avec une couronne qui monte d'abord, une petite secousse de caméra ou un trait de bord d'écran du côté d'où elle vient, et pas de tir pendant ~0,5 s après l'apparition.
3. **Repos et marche se confondent, et la menace du tofu est courte** (`irm1.jpg`, `tele0-planche.jpg`). À taille réelle, les démons au repos ou en marche ont presque la même image. La flèche rouge du tofu ne dure que ~0,6 s et sort peu de son petit corps. **Correction** : en marche, un rebond vertical de 1 à 2 px et une inclinaison dans le sens du déplacement ; au repos, une respiration d'échelle visible. Pour le tofu, ~0,8 s de menace avec un écrasement (il se ramasse avant de bondir) et une flèche plus épaisse.

Remarques mineures : les flaques de sang en Ombre sont aussi vives que les zones de danger (il faudrait les assombrir) ; le catalogue `?montre=demons` est coupé en largeur sur un téléphone en portrait (outil seulement).
