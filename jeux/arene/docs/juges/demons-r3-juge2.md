# Démons r3 — juge 2 (aveugle, captures propres)

Fichier jugé : `protos/fluide/demons-r3.html`. Captures (390×844 DPR 2 pour le jeu, 1600×1000 pour le catalogue) dans
`/tmp/claude-1000/-home-tony/2c25ff3c-37a9-4b0e-a8fd-9600199a4cb4/scratchpad/demons3-juge2/` :
`jeu-jour.png`, `jeuJ/` `jeuO/` (combat robot image par image, Jour/Ombre), `tous.png` / `tousO.png` (7 démons + rideaux à taille téléphone),
`P1/P2(o).png` (catalogue), `S1.png` `S2.png` (test du noir pur : sol remplacé par du blanc, démons passés en `brightness(0)`),
`tele0..6.png`, `tele4o.png` (menaces image par image), `cat1/2-nait|mort|touche|repos-marche.png` (colonnes du catalogue dans le temps).
Console : 0 erreur sur toutes les prises.

## Notes

| | Critère | Note | Preuve |
|---|---|---|---|
| D1 | Lisible taille réelle, Jour | **4** | `jeuJ/00039.jpg`, `tous.png` : chaque démon tient sur le dallage beige grâce au liseré violet sombre, le visage se lit (yeux, dents). Bémol : le tofu gris (~25 px) se perd un peu dans les joints gris du dallage quand il est loin. |
| D2 | Lisible taille réelle, Ombre | **4** | `jeuO/00039.jpg`, `tousO.png` : démons éclaircis (tofu, lampion presque blancs, Gérard crème) qui sortent du sol lie-de-vin. Mais le goulu rose-chair sur un sol veiné de rouge perd son contour bas, et les petites flèches de menace rouges se noient dans les veines rouges du sol (`jeuO/00039`, en haut à droite). |
| D3 | Silhouettes en noir pur | **4** | `S1/S2.png` : cube à cornes, lanterne à mèche, fuseau/ombrelle, boule à pattes, cloche, lanterne couronnée, cube géant cornu à cape : 6 formes reconnaissables. Le goulu « charge » et le goulu « crachat » ont **exactement** la même silhouette (`S1` ligne 4 = `S2` ligne 1) alors qu’ils font deux choses opposées (foncer / tirer). |
| D4 | Couleurs non confondables (balles, héros) | **4** | Aucun corps cyan ni chartreuse ; la cloche est vert-de-gris éteint, très loin du chartreuse. Le rose de l’anneau du héros n’est plus utilisé par les menaces. Seule proximité : le violet des démons et le violet des liserés de balles (voulu, c’est l’attribution) — sur un héros recouvert (`tous.png`) trois gouttes violettes sur la cape rouge restent distinctes. |
| D5 | Menace claire et tôt | **4** | `tele0..6` : « ! » + carré de la couleur du tir à venir (cyan / chartreuse / rouge) ≈ 0,8-1 s avant le coup, plus un signe propre à chacun (couloir du goulu, cercle de l’ombrelle, balancier de la cloche, anneau au sol de l’élite). Excellente idée : le carré dit dans quel monde se mettre. Défaut : le lampion d’élite naît collé au bord haut, sous le bandeau HUD (`tous.png`, `tousO.png`, `tele5`), sa menace est à moitié cachée. |
| D6 | Tirs attribuables | **4** | Forme = tireur : goutte = lampion, fleur = pébroc, gros anneau = cloche, hexagone = élite, glaire = goulu crachat, carré = Gérard ; liseré du tir dans la teinte du corps (vert-de-gris pour la cloche, violet pour le lampion). Les anneaux de cloche sont si gros (≈ tête du héros) qu’en Ombre ils dominent l’écran et masquent le héros (`tousO.png`, un anneau pile sur lui). |
| D7 | Animations présentes et distinctes | **4** | 7 états partout (`P1`, `P2`). Apparition par portail violet qui monte (`cat1-nait`), touché = écrasement + flash blanc, goulu sonné avec étoiles (`cat2-touche`), morts propres à chacun : tofu fendu, lampion qui brûle, pébroc retourné, goulu en quartiers, cloche fendue, Gérard décapité (`cat1/2-mort`). Mais l’élite meurt comme le lampion, le goulu crachat comme le goulu charge, et l’apparition est la même pour tous. |
| D8 | Vie | **3** | `cat1-repos-marche.png` : au repos presque rien ne bouge (le tofu et le lampion sont quasi figés sur 8 images) ; la marche du tofu ressemble à son repos. Pébroc et goulu se penchent en marchant, c’est mieux. Pas de clignement ni de respiration visible à taille réelle. |
| D9 | Qualité pixel et cohérence avec le héros | **4** | Même taille de pixel que le héros, contours nets, palettes tenues, ombrages par paliers. Le Gérard (grand cube clair, aplats larges, grain bruité en Ombre) et l’œil/joue ronds de l’élite paraissent d’un trait plus lisse que le reste. |
| D10 | Charme / menace | **4** | Bestiaire attachant façon yōkai mignons-méchants (langue rouge du pébroc, dents du lampion, Gérard roi à cape) ; la menace tient surtout aux dents et aux télégraphes. Le tofu de base est plus « gentil » qu’inquiétant. |

**Total : 39 / 50.**

## 3 défauts les plus visibles (classés)

1. **Deux goulus indiscernables** (silhouette, palette, mort identiques ; `S1` l.4 vs `S2` l.1). En plein combat on ne sait pas s’il va foncer ou cracher avant le « ! ».
   → Donner au goulu crachat un signe permanent lisible en noir : joues/goitre gonflé sur le côté, ou bosse dorsale percée d’où suinte la glaire, + ventre/bouche teintés de la couleur de la glaire ; mort différente (il se vide en glaire au lieu d’éclater en quartiers).
2. **Démons qui naissent ou tirent sous le bandeau HUD** (lampion d’élite à moitié caché en haut : `tous.png`, `tousO.png`, `tele5`) ; le joueur reçoit un rideau d’hexagones sans avoir vu le tireur se préparer.
   → Interdire l’apparition et l’arrêt des tireurs dans les ~90 px du haut (zone du HUD), ou faire descendre le démon dans l’arène avant sa première menace.
3. **Repos trop figé / marche du tofu ≈ repos** (`cat1-repos-marche.png`) : à taille téléphone, une foule de démons immobiles a l’air de décor.
   → Respiration 2 px (squash vertical) sur 1 s, clignement toutes 2-4 s, mèche/cornes qui oscillent ; pour la marche du tofu, sautillement à 1 px de décollage avec ombre qui rétrécit. Secondairement : en Ombre, passer les traits de menace rouges en blanc cerné de rouge pour qu’ils ne se perdent pas dans les veines du sol.
