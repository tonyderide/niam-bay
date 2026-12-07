# Kagé — jeu complet, juge 2 (07/12, nuit)

Juge aveugle : je n'ai lu ni `progression-0612.md`, ni `audit-jeu-0612.md`, ni les autres rapports de juges.
Version jugée : `jeu/kage.html` tel quel (rien reconstruit, rien modifié).

## Comment j'ai mesuré

- Brave headless, profil temporaire, carte graphique active (`2d_canvas=enabled`, ANGLE Vulkan), 390×844, DPR 2, émulation mobile + toucher. Deux navigateurs au plus en même temps.
- **Courbe** : `?auto=1&graine=S`, la boucle d'images est gelée (`gele=true`) et j'avance la simulation moi-même avec `pas(1/60)`, par tranches de 10 s de chrono (`G.temps`). Par tranche : démons actifs (`G.nbActifs`, moyenne et max échantillonnés toutes les 0,1 s), **tirs lancés** (compteur posé sur `tir()`), balles vivantes (`nT`, moyenne et max), salle, phase de la Marée. Chaque coup reçu est noté (`heroTouche` enveloppé : pile d'appel, démon le plus proche, distance, nombre de balles).
- **Débutant pouce gauche seul** : le robot garde ses déplacements (il tourne autour du démon le plus proche, suit l'objectif), mais je mets à zéro tir, roulade, bascule et bombe, et il fuit tout démon à moins de 60 px. C'est un débutant plutôt **doué** : il bouge bien, il ne frappe jamais.
- Graines : robot 7 et 3 (parties entières), débutant 7, 3 et 11.
- Images : `rue`, `s1` en pleine vague, `s2`, boss phases 2-3, écran de mort réel, captures de non-régression (dossier de travail, rien écrit dans le dépôt).
- **Images par seconde** : la machine était chargée par d'autres travaux (charge 1 min de 3,7 au départ, puis 5,6 à 11). Les chiffres en temps réel sont donc pollués ; j'ai complété par le coût mesuré par le jeu lui-même (`&perf=1`).

## La courbe mesurée

### Robot, graine 7 (GAGNÉ en 781 s, 0 mort)

| Minute | Lieux | Démons moy / max | Tirs lancés par 10 s, moy / max | Balles vivantes max |
|---|---|---|---|---|
| 0 | rue | 2,7 / 11 | 2 / 7 | 8 |
| 1 | rue | 7,7 / 16 | 35 / 73 | 46 |
| 2 | rue, cache | 1,5 / 11 | 24 / 93 | 51 |
| 3 | rue → s1 | 8,3 / 22 | 52 / 92 | 45 |
| 4 | s1 | 4,6 / 19 | 98 / 156 | 59 |
| 5 | s1 → s2 | 8,2 / 28 | 78 / 156 | 50 |
| 6 | s2 | 8,7 / 23 | **151** / 174 | 55 |
| 7 | retour par la rue | 0,4 / 4 | 16 / 70 | 23 |
| 8 | s3, s4 | 6,8 / 30 | 66 / 145 | 63 |
| 9 | s4 | 9,3 / 20 | 146 / 167 | 52 |
| 10 | s4, crypte | 4,2 / 17 | 104 / 196 | 56 |
| 11 | s3 (traîne), parvis | 1,8 / 4 | 79 / 145 | 46 |
| 12 | **boss** | 3 / 3 | **169 / 210** | **133** |

### Robot, graine 3 (une mort à 521 s, puis GAGNÉ en 714 s)

Même dessin : 1 tir/10 s à la minute 0, 15 à la 1, 30 à la 2, 68 à la 3, **146 dès la minute 4** (s2), puis 110-157 par salle jusqu'au bout (s4 : 145-238), boss 127-212 tirs/10 s et **129 balles vivantes**.

### Ce que la courbe montre

1. **La montée existe, mais elle est finie à la 4e-6e minute.** De 2 à ~150 tirs par 10 s en 4-6 minutes, puis un plateau de 145-170 dans toutes les salles suivantes (s2, s3, s4). La deuxième moitié de la partie ne monte plus : même pression dans la salle 2 que dans la salle 5.
2. **Sauts à l'entrée de chaque vague** : +14 à +19 démons en 10 s (graine 7 : t=321, 361, 471 ; graine 3 : t=185, 261), et +120 à +166 tirs d'une tranche à l'autre (graine 7 : t=641 → 651 et t=711 → 721 = entrée du boss).
3. **Le boss est un mur, pas une marche** : le nombre de tirs lancés reste proche des salles (+15 %), mais les balles vivantes doublent (≈ 55-68 en salle → 129-133). Le joueur passe d'un écran à ~60 balles à un écran à ~130 sans étape intermédiaire.
4. **Temps morts** : deux fois 40 s sans un démon ni un tir (graine 7 : 441-481 ; graine 3 : 361-401 et 375-415), le retour à pied par la rue entre deux ailes du donjon. 10 s de calme ici et là, c'est bien ; 40 s, c'est une marche.
5. **La traîne du tireur seul** : en phase « fin », un seul tireur d'élite (type 4, couronne) reste en vie et lance **65-79 tirs par 10 s pendant 30 à 50 s** (graine 7 : s1 271-301, s3 681-711 ; graine 3 : s3 481-521). C'est ce qui a **tué le robot** de la graine 3 : 5 coups en 53 s, tous de balles, tireur 4E toujours à ~88 px, 7 à 16 balles à l'écran seulement. Le moment le plus dangereux de la salle n'est pas le pic, c'est la fin.

### Débutant pouce gauche (ne frappe jamais)

| Graine | Première mort | Comment |
|---|---|---|
| 7 | **50 s** (écran de mort à 1:19 de chrono affiché) | 4 coups d'un tofu (type 0) au contact, aucun tir ; le premier coup est offert (« AÏE ! ILS MORDENT. ») |
| 11 | **200 s** | 3 min dans la rue avec 1 démon à la fois ; entre au donjon s1, tue un démon par accident → la protection novice (`G.tues<1`) saute → **1 → 9 démons**, mort en 4 s (195,9 → 200) |
| 3 | jamais (1 600 s) | 1 démon à la fois pour toujours, aucun progrès, aucune fin |

La protection novice (un démon toutes les 3 s tant qu'on n'a rien tué, premier coup offert, répit de 4 s, rappel « POUCE DROIT : VISE ET FRAPPE ») est une très bonne idée. Mais elle tient sur un seul interrupteur (zéro mise à mort), d'où deux échecs : la falaise dès le premier mort, et la boucle infinie pour celui qui ne frappe jamais.

## Notes A-H

| Critère | Note | Preuve |
|---|---|---|
| **A. Lisibilité balles / héros** | **4** | Captures `s1-t245`, `boss-t770` : balles dangereuses grosses, cernées, avec halo (chartreuse ou cyan selon le monde), balles traversables petites et pâles, losange rouge net, héros cerné de magenta, point d'impact rouge visible (`nr/06`). Au boss, ~130 balles sur un sol clair et un sprite de Dame plein écran : on lit encore, mais c'est à la limite ; les deux manettes dessinées par-dessus mangent un peu de jeu. |
| **B. Fluidité** | **4** (sous réserve) | Coût mesuré par le jeu : simulation 0,06-0,16 ms, rendu 3,7 ms (s1, 19 démons) et 5,1 ms (boss, 48 balles) par image, soit 3× de marge sur 16,7 ms, même machine chargée. En temps réel, fenêtres de 300 images à 60 i/s et pire image 17 ms en s2 et au boss, mais aussi des creux à 19-27 i/s **pendant que la charge montait à 9-11** (autres travaux). Pas de mesure propre sous charge < 4 sur tout un passage : à refaire machine calme. |
| **C. Courbe de difficulté** | **3** | Montée réelle sur 4-6 min (2 → 150 tirs/10 s), puis plateau ; sauts de +14-19 démons en 10 s à chaque vague ; boss = balles vivantes ×2 d'un coup ; 2 × 40 s de marche à vide ; traîne de 30-50 s d'un tireur seul qui a tué le robot. Débutant : 50 s, 200 s (falaise 1 → 9), ou jamais (boucle). |
| **D. Cohérence du style** | **4** | Héros, démons (tofus, chauves-souris, moines-viande) et habitants en pixel fin ; décor peint ; balles lumineuses : l'ensemble tient. Seul accroc : la Dame, grand sprite peint lisse, et le sol très clair du parvis tranchent avec les salles sombres. |
| **E. Retour de coup** | **4** | Sang à souhait, corps qui éclatent, chiffres, « CONTRE-JOUR ! ×8 », série, bannières ; coup reçu : secousse, flash, voile rouge, étincelles, les balles proches effacées. Son non vérifiable (coupé en mode essai, headless). |
| **F. Clarté des menaces** | **2** | L'écran de mort (`ecran-mort-reel-g7.png`) dit « RAIDE MORT. », temps, démons éclatés, salles, âmes… **jamais ce qui a tué**. Le jeu ne retient pas la cause (`heroTouche` ne garde ni le démon ni la balle). Les coups mortels du robot (graine 3) viennent d'un tireur à 88 px et de balles isolées : rien ne le montre après coup. Bons points : le premier coup offert et les rappels pour le débutant. |
| **G. Envie de rejouer** | **3** | Bouton REJOUER énorme, âmes, autel, « PROCHAIN : SANG DE DÉPART (25) », Jin et sa jauge, record en clignotant : la boucle est là. Mais la première mort d'un débutant rapporte **2 âmes sur 300**, et celui qui ne frappe pas peut tourner indéfiniment sans rien gagner. Un joueur qui sait frapper, lui, a de quoi revenir (partie robot : 12-13 min, 7 salles, boss en 3 phases). |
| **H. Aucune régression** | **4** | Robot de référence `auto=1&graine=7` : **GAGNÉ, 0 mort, 781 s** (le document dit ≈ 700 s). 11 captures de non-régression refaites dans mon dossier, états courts cohérents : zoom 1,00 au calme, 1,24-1,32 dans la foule (≤ 1,6), point d'impact, 3 cartes, titre, 48 animations. 0 erreur JavaScript sur toutes les parties. Pas fait : comparaison image par image avec la référence du 01/12, manettes tactiles (#10), `fumee.mjs` (machine chargée). |

Moyenne : 3,5. Deux critères sous 4 (C, F, G).

## Les 3 problèmes qui comptent le plus (et quoi faire)

### 1. On ne sait jamais ce qui nous a tués (F = 2)
Ni la cause de la mort, ni le dernier coup ne sont retenus ; l'écran de mort ne montre que des statistiques.
**Correctif** : dans `heroTouche`, garder `G.dernierCoup = {type de démon, élite ?, balle ou contact, couleur de la balle, monde du héros}` ; sur l'écran de mort, une ligne en tête : « TUÉ PAR : TIREUR À COURONNE — BALLE CHARTREUSE (TU ÉTAIS AU JOUR) » avec la vignette du démon, et un conseil tiré de la cause (« EN OMBRE, CES BALLES-LÀ TE TRAVERSENT »). Pendant le jeu, à chaque cœur perdu : un trait bref de 0,4 s du héros vers ce qui a frappé.

### 2. La courbe monte en 5 min puis plafonne, avec des sauts et un mur au boss (C = 3)
Plateau à ~150 tirs/10 s dès la salle 2 ; +14-19 démons en 10 s à chaque début de vague ; boss à 130 balles vivantes contre 60 avant ; deux marches de 40 s à vide.
**Correctif** :
- répartir la pression par salle au lieu de l'atteindre tout de suite : plafond de tirs (ou de balles vivantes) par salle, croissant (par exemple 60 → 90 → 120 → 150 → 180 tirs/10 s pour rue, s1, s2, s3, s4) ;
- lisser l'entrée de vague : débit de naissance qui démarre à la moitié du débit actuel pendant les 5 premières secondes ;
- boss : phase 1 plafonnée vers 70 balles vivantes, 100 en phase 2, 130 en phase 3, pour en faire une marche et non un mur ;
- raccourcir le retour par la rue (raccourci ouvert après s5, ou quelques démons errants sur le trajet).

### 3. La fin de salle et le débutant : les deux extrémités cassent (C, G)
- Un tireur d'élite seul en phase « fin » tire 65-79 balles par 10 s pendant 30-50 s, alors que le filet de sécurité ne fait fuir un démon qu'après 8 s sans être touché : c'est ce qui a tué le robot de la graine 3.
  **Correctif** : en phase « fin », réduire de moitié la cadence des tireurs, et, au-delà de 15 s, les faire venir au contact ou fuir même s'ils ont été touchés récemment.
- Protection novice sur un seul interrupteur (`G.tues<1`) : la première mise à mort fait passer de 1 à 9 démons (mort 4 s après, graine 11), et celui qui ne frappe jamais tourne sans fin avec un seul démon (graine 3, 1 600 s).
  **Correctif** : passer d'un interrupteur à une rampe, par exemple plafond de démons = 1 + mises à mort / 2 jusqu'à la valeur normale, sur les 10-15 premières mises à mort ; et, si rien n'est tué en 60 s, une démonstration guidée (le démon s'arrête, flèche vers le pouce droit, « GLISSE ICI POUR FRAPPER »).

## Fichiers de preuve (dossier de travail, hors dépôt)
`/tmp/claude-1000/-home-tony/2c25ff3c-37a9-4b0e-a8fd-9600199a4cb4/scratchpad/jeu-juge2/` : `courbe-robot-g7.json`, `courbe-robot-g3.json`, `courbe-debutant-g{3,7,11}.json` (tranches de 10 s + chaque coup reçu), `s1-t245.png`, `s2-t385.png`, `boss-t745.png`, `boss-t770.png`, `ecran-mort-reel-g7.png`, `mort-debutant-g7.png`, `mort-debutant-g11.png`, `montre-mort.png`, `nr/*.png`, `fps.json`, `fps2.json`, scripts `cdp.mjs`, `courbe.mjs`, `caps.mjs`, `perf.mjs`.
