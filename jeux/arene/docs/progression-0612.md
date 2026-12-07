# Kagé — étape 3 : montée progressive des monstres (06-07/12/2026)

Demande de Tony (01/12) : « les mobs sont au max à chaque fois et c'est pas joli ». Point de départ : `docs/audit-jeu-0612.md`, critère C = 2 (21 sauts de +12 démons en 2 s, 15 sauts de +60 tirs en 2 s, creux de 210 à 510 s sans un coup reçu, mur au boss jusqu'à 97 tirs dangereux, débutant mort en 28 s, robot mort en temps réel vers 97-111 s à l'arrivée de Gérard).

Deux constructeurs : le premier (06/12 soir) a laissé des modifications non rapportées et s'est arrêté sur une limite de débit ; le second (07/12 nuit) les a relues, gardées, complétées et mesurées. Copie du jeu d'avant : `jeu/kage-avant-progression.html`. Rien n'est commité.

## Ce qui a changé (fichier:ligne, état final)

### Repris du premier constructeur (relu, gardé)
| Où | Quoi | Verdict |
|---|---|---|
| `13-maree.js:16-38` | `VAGUES.rue` allégée (plafonds 8-18 au lieu de 12-34, tireurs 0/0/1/1) ; `DEBIT` : naissances **une par une**, débit qui monte en ligne droite dans la vague (1,5 → 3/s, plafond 4/s, +vague, +salle) ; `echelleDebut` (vagues réduites pour un héros de bas niveau entré tôt dans le donjon) ; `forceH` (tireurs d'élite plus solides avec le niveau du héros, contre le creux) ; `ouvreVague` | gardé : c'est ce qui supprime les sauts de démons |
| `13-maree.js:55-66` | phase `monte` à une naissance à la fois ; tireurs d'élite **un par un** (3,5 s d'écart, 1 vivant dans la rue, 2 ailleurs, les en-trop abandonnés au lieu de s'empiler) ; **mini-boss après la dernière vague** (quand elle s'est éclaircie), plus en plein milieu | gardé |
| `13-maree.js:72` | naissances près du héros dans les grandes salles (un démon né hors de portée restait endormi et la vague s'empilait) | gardé |
| `13-maree.js:77` | la rue apprend une chose par vague (tofus, puis lampions, puis pébrocs) ; tireurs ordinaires vivants limités par salle | gardé |
| `13-maree.js:85` | `G.elT` : une salve d'élite à la fois (2,4 s d'écart) ; tir d'en bas contre un mur | gardé |
| `13-maree.js:143`, `:339` | cœur au mini-boss ; mini-boss un peu moins solides (ils arrivent seuls) | gardé |
| `13-maree.js:159` | débutant passif : rappel « POUCE DROIT : VISE ET FRAPPE ! » après 2,5 s sans frapper | gardé |
| `13-maree.js:27`, `:146` | `SANGK = 1,25` : chaque goutte vaut un quart de plus (moins de séries → moins de sang) | gardé |
| `11-demons.js:58` | un démon sorti de sa salle (Gérard qui bondit dans le vestibule) reste actif : avant, la rue ne se finissait plus | gardé (vrai correctif) |
| `11-demons.js:185-200` | la Dame monte **dans** chaque phase (`q` de 0 à 1) au lieu d'arriver au maximum | gardé, adouci encore (voir plus bas) |
| `13-vie.js:22`, `:36-38` | Mamie interpelle de plus loin ; le débutant qui file vers l'est sans s'arrêter reçoit le katana lancé (bannière « KATANA DE GRAND-PÈRE — POUCE DROIT : VISE ET FRAPPE ») | gardé |
| `13-rue.js:21` | nouvelle partie : les « déjà dit à t = … » des passants et chats sont remis à zéro (Kenta restait muet) | gardé (vrai correctif) |

Aucune modification du premier constructeur n'a été annulée.

### Ajouté le 07/12
| Où | Quoi | Pourquoi |
|---|---|---|
| `13-maree.js:41-49` | **budget de tirs** `FEU` : les démons ordinaires puisent dans une réserve commune qui se remplit de 8 tirs/s dans la rue, +2,6 par salle (ordre `ZORD`), +1,6 par vague ; une salve ne part que si la réserve est positive. `feuSalve` : une salve d'élite ou de mini-boss (annoncée : couronne, anneau rouge, nom) vide la réserve et la creuse de son coût → pendant le rideau, les petits se taisent | après le premier constructeur il restait 0 à 4 sauts de +60 tirs par partie : sonde (`donnees/sonde-tirs.mjs`) → six cloches ordinaires + pébrocs + élite tirant ensemble (45-88 tirs nouveaux par seconde en salle de la clé, graine 42, où le robot mourait) |
| `11-demons.js:30, 35, 40, 49` | lampion (3), pébroc (20), goulu qui crache (7), cloche (spirale 2, anneau 14) passent par `feuOk` | idem ; sans effet en mode essai (`G.mode`) ni dans les salles sans vagues |
| `13-maree.js:86-90`, `:328` | salves d'élite : spirale 2,4 → 1,96 s, anneaux de cloche 3 × 17 → 3 × 13 ; l'anneau de Gérard débite aussi la réserve | une salve d'élite seule reste sous 45 tirs |
| `11-demons.js:187, 192, 198-200` | la Dame : anneaux 12→18 (au lieu de 19), phase 2 un peu moins serrée (`pc` .26-.07q), phase 3 murs toutes les 1,6-0,25q s, espacés de 18 px | mur du boss adouci |
| `12-partie.js:76, 80` + `13-maree.js:50` | les gardiens d'une salle sans vagues (galerie s5, crypte s6) sortent un par un (0,35 s) au lieu de 7 d'un coup ; la salle n'est pas déclarée vide tant que la file n'est pas finie | dernier saut de +12 démons (12 → 25 à 558 s, graine 7) |
| `10-heros.js:21-24` | débutant (rien tué) : le **premier coup est un avertissement** (pas de cœur perdu, bannière « AÏE ! ILS MORDENT. — CE COUP-LÀ EST OFFERT. POUCE DROIT : VISE ET FRAPPE. »), « PLUS QU'UN CŒUR ! » avant le dernier ; répit de 4 s et les petits démons proches reculent | le débutant au pouce gauche mourait encore en 31 s avec les modifications de la veille |
| `13-maree.js:57-58` | débutant : un seul démon à la fois, un toutes les 3 s (au lieu de 3 à la fois, un toutes les 2 s) | idem |

## Mesures avant / après

Robot `?auto=1&graine=G&fige=1`, simulation pas à pas, téléphone 390 × 844 (densité 2, jeu tourné en paysage 422 × 195), comptage chaque seconde (`donnees/audit.mjs courbe`, analyse `donnees/courbe.py`). « Avant » = `kage-avant-progression.html`, « après » = `kage.html` final. CSV : `donnees/avant-g*.csv`, `donnees/final-g*.csv` (l'état intermédiaire du premier constructeur : `apres-g*.csv`). Courbes : `courbes-avant-apres.png`.

| Graine | | Parties jouées / morts | Sauts ≥ 12 démons en 2 s | Sauts ≥ 60 tirs en 2 s | Sauts ≥ 40 tirs dangereux en 2 s | Milieu 210-510 s : tirs dangereux moy. / coups reçus | Boss : tirs dangereux moy. / max | Durée de la partie gagnée |
|---|---|---|---|---|---|---|---|---|
| 7 | avant | 2 / 1 (rue, 99 s) | 16 | 11 | 11 | 3,6 / **0** | 53 / **97** | 574 s |
| 7 | intermédiaire (06/12) | 2 / 1 (boss, 721 s) | 0 | 3 | 7 | 8,0 / 7 | 32 / 55 | — |
| 7 | **final** | **1 / 0** | **0** | **0** | 3 | 5,2 / 9 | **31 / 65** | 795 s |
| 23 | avant | 1 / 0 | 21 | 13 | 15 | 6,5 / 8 | 52 / **118** | 552 s |
| 23 | intermédiaire | 3 / 2 (rue 162 s, s4 740 s) | 0 | 1 | 13 | 9,0 / 10 | — | — |
| 23 | **final** | **1 / 0** | **0** | **0** | 4 | 9,1 / 6 | **32 / 71** | 882 s |
| 42 | avant | 3 / 2 (s1 213 s, boss 531 s) | 39 | 55 | 57 | 7,2 / 9 | 50 / 98 | — (jamais gagné) |
| 42 | intermédiaire | 2 / 1 (s2, 339 s) | 0 | 5 | 10 | 10,1 / 7 | 33 / 78 | 818 s |
| 42 | **final** | **1 / 0** | **0** | **0** | 1 | 8,1 / 6 | **32 / 70** | 895 s |

Lecture :
- **Plus aucun saut de +12 démons ni de +60 tirs en 2 s** sur les trois graines (avant : 16 à 39 et 11 à 55 par graine). Il reste 1 à 4 sauts de +40 tirs *dangereux* : rideaux d'élite (annoncés : couronne rouge, anneau 0,8 s avant, nom en bulle) et entrées de phase de la Dame.
- **Plus de creux** : 6 à 9 coups reçus entre 210 et 510 s (avant : 0 sur la graine 7), tirs dangereux moyens 5-9 au lieu de 3,6.
- **Mur du boss adouci** : moyenne 31-32 tirs dangereux (avant 50-53), pic 65-71 (avant 97-118), montée par phase (graine 7 : 26 → 30 → 36 ; graine 23 : 28 → 31 → 36).
- **Le robot gagne du premier coup** sur les trois graines (avant : morts dans la rue, le vestibule ou au boss).
- Courbe par tranches de 30 s (graine 7, tirs dangereux moyens) : rue 0-0,2 → vestibule 7-18 → rue (vague 4, Gérard) 4-14 → salle de la clé 1-10 → bains 4 → réserve 8-13 → crypte/salle 11-17 → boss 20-35.

### Robot de référence
- `?auto=1&graine=7&tt=1000` (844 × 390) : **GAGNÉ (PURIFIÉE), 1 partie, 0 mort**, 865 démons, niveau 22.
- Temps réel (`?auto=1&graine=7`, 390 × 844, densité 2, carte graphique, `donnees/reel-final-g7.csv`) : **GAGNÉ (PURIFIÉE) à 711 s de jeu (788 s réelles), 0 mort, 12 coups reçus** ; Gérard (131 s) passé sans mourir (avant : mort dans 4 parties sur 4 vers 97-111 s). Le jeu était injuste à cet endroit (vague 4 pleine + tireurs + Gérard au même instant) : corrigé côté jeu, pas côté robot. Images : 57,3 i/s en moyenne, pire 1 % 14,6 i/s, 40 images > 100 ms (machine partagée avec une autre mesure de fps pendant le passage : non concluant pour la fluidité, qui n'est pas l'objet de cette étape).

### Débutant (pouce gauche seul, vrai départ tactile ; `debutant/`)
| | Avant (audit) | Intermédiaire (06/12) | Final |
|---|---|---|---|
| 6 s | marche vers Mamie | katana lancé (q = 1) | katana lancé (q = 1) |
| 16 s | entre au donjon sans katana | vestibule, 6 démons | vestibule, 1 démon à la fois |
| 30 s | **mort** (niveau 1) | **mort à 31 s** (3 coups) | vivant, 2 cœurs sur 3 (2 coups dont un offert) |
| 105 s | — | — | toujours vivant (il dort, aucun démon n'arrive à lui) |

Il comprend pourquoi : bannière du katana, bannière au premier coup, rappel « POUCE DROIT : VISE ET FRAPPE » quand il reste passif, bannière au dernier cœur.

## Non-régression
- `assemble.sh` : OK, 32 fichiers, aucune ressource externe.
- Captures `node outils/vues.mjs --non-regression jeu/captures/progression-0612/non-regression` comparées à `captures/non-regression/` (référence 01/12) : 04, 05, 07, 10 identiques au pixel ; 01-03 (2,5-3,2 %), 09 (1,6 %), 11 (0,2 %) : instant d'animation et décor de fond ; **06-point-impact** (25 %) et **08-zoom-auto-foule** (89 %) diffèrent parce que la partie a changé (la mêlée de démonstration passe par le budget de tirs, la vague du vestibule arrive une par une) : le point d'impact s'affiche toujours (41 tirs, disque rouge visible), le zoom recule toujours (1,24 au lieu de ≈ 1,3 : moins de foule à t = 11). Mécaniques 1-10 : présentes.
- Essai des mécaniques (Marée) : inchangé (`G.mode` court-circuite le budget ; captures 04-05 identiques).
- Console : 0 erreur, 0 avertissement sur toutes les passes (courbes, débutant, non-régression, temps réel).
- `fumee.mjs` (carte graphique, profil temporaire) : **FUMÉE : OK** — titre et partie à 60 i/s min, pire image 17 ms, 0 relecture sur toile en mémoire graphique.
- Robot `tt=1000` : GAGNÉ, 0 mort (voir plus haut).

## Points faibles et ce qui reste
- **La partie est plus longue** : 795-895 s au lieu de 552-574 s (naissances une par une, mini-boss après la vague). À regarder avec Tony : on peut remonter `DEBIT.r0/r1` sans recréer de paquets.
- **Le robot quitte la rue en pleine vague** pour suivre Princesse (ordre de `botBut`, `14-robot.js`) et entre au vestibule au niveau 5 : faiblesse du robot, pas du jeu ; la courbe fait donc un détour rue → vestibule → rue. Un joueur peut faire pareil (pas de porte entre la rue et le donjon ; en ajouter une toucherait au décor).
- **Débutant immobile** : il survit, mais le démon unique reste parfois coincé derrière un mur et plus rien ne se passe ; aucune porte ne l'empêche d'entrer au donjon au niveau 1.
- Le premier minute de la rue est presque sans tirs (0-0,2 tir dangereux moyen) : voulu (apprentissage), mais peut paraître vide.
- Le saut boss / réserve reste net (×2-3 en tirs dangereux) : c'est le point culminant, mais la réserve pourrait monter un peu (`FEU.rz`).
- `tt=` et partie pas à pas ne donnent pas la même partie que le temps réel (le zoom, réglé au rendu, change `VW` et donc ce que la simulation voit) : la preuve en temps réel ne vaut que pour la graine 7.
- Non vérifié : vrai téléphone, son, sensation au toucher (`docs/non-regression.md`, « Ce que les captures ne prouvent pas ») ; juges aveugles du protocole non lancés.

---

# Tour 2 (07/12, après les deux juges aveugles : 3,4 et 3,5)

Rapports : `docs/juges/jeu-progression-juge1.md`, `jeu-progression-juge2.md`. Cinq chantiers, dans l'ordre demandé. Copie du jeu d'avant ce tour : `scratchpad/kage-avant-tour2.html` (= commit 343c3f48).

## Ce qui a changé (fichier:ligne)

### 1. Clarté des menaces (F) : on sait ce qui a tué
| Où | Quoi |
|---|---|
| `09-tirs-armes.js:11-12, 15, 26` | chaque balle retient son tireur (`bS`, posé par `TIREUR`), la balle qui touche est passée à `heroTouche` (`COUPB`) ; `TIRCAP` plafonne les balles vivantes |
| `11-demons.js:56, 69` | `TIREUR` = le démon (ou la Dame) en train d'agir |
| `10-heros.js:20-28, 31` | `nomQui`, `conseilCoup` ; à chaque cœur perdu, `G.coup` = qui (nom de variante, élite, mini-boss, Dame), balle ou contact, couleur, monde du héros, position |
| `16-interface.js:122, 134` | écran de mort : « TUÉ PAR : TOFU-ÉCLAIR - AU CONTACT » sous le titre, et une ligne de conseil tirée de la cause (losange rouge → esquive/roule ; balle claire en Ombre → bascule ; contact → frappe avant ou roule ; élite → la brèche ; débutant → pouce droit) à la place de la blague du sang |
| `15-peint.js:197-199` | à chaque cœur perdu, un trait rouge de 0,7 s du héros vers ce qui a frappé |

### 2. Pics de tirs
| Où | Quoi |
|---|---|
| `13-maree.js:48-63` | `feuOk` : la réserve doit couvrir **toute** la salve ; la plus grosse salve en attente passe avant les petites (oubliée après 1,5 s) ; **plafond de tirs dangereux à l'écran** par salle (12 dans la rue, +4 par salle) ; **la salle qu'on a quittée se tait** (`feuIci`) ; pendant un mini-boss les petits se taisent (`:56`) ; `feuElite` : une salve d'élite attend la réserve pleine et un écran à moins de la moitié du plafond. Le budget ne règle que les démons nés de la Marée (`e.mz`), les placements de démonstration `?lieu=` restent tels quels |
| `11-demons.js:35, 37, 49-50` | pébroc : deux anneaux de 10 payés séparément ; cloche : anneau de 10 (au lieu de 14) |
| `11-demons.js:53, 56, 177, 188` | la Dame : **balles vivantes plafonnées par phase 50 / 70 / 90** (`DAMECAP`) ; phase 1 qui démarre à 8 tirs par anneau (au lieu de 12) ; la bannière de phase attend la fin de sa bulle (`G.banQ`, servie `13-maree.js:65`) |
| `13-maree.js:91, 107-117` | tireur resté seul en fin de salle : cadence divisée par deux ; après 15 s il ne tire plus et s'approche à pas lents sans mordre ; à 25 s il fuit par les égouts même s'il vient d'être touché |
| `13-maree.js:361`, `:380` | Gérard : zone de son bond 22 → 17 px ; si le héros n'a plus qu'un cœur quand un mini-boss arrive, un cœur tombe près de lui |

### 3. Plateau, sauts de vague, marches à vide
| Où | Quoi |
|---|---|
| `13-maree.js:48` | débit de la réserve plus bas au début et qui monte salle par salle : 5 tirs/s dans la rue → +2,4 par salle (+1 par vague) |
| `13-maree.js:18-23` | vagues raccourcies d'environ 20 % (sinon la partie passait à 16 min) ; dans la rue, l'élite est toujours le lampion à rideau (`naitTireur`) |
| `13-maree.js:28, 77-80` | chaque vague démarre à la moitié du débit de naissance et l'atteint en 4 s ; débit max 3,2/s (au lieu de 4) ; **jamais plus de 10 vivants de plus que le creux des 10 dernières secondes** |
| `13-maree.js:66` | rue déjà purifiée qu'on retraverse : quelques errants (3 au plus, un toutes les 4 s) |

### 4. Débutant
| Où | Quoi |
|---|---|
| `13-maree.js:76` | protection en **rampe** sur les 5 premières mises à mort : 1, 2, 3, 4, 5 démons à la fois, débit (1 + tués)/3 par s, pas d'élite avant 5 tués (avant : 1 démon jusqu'à la 1re mise à mort, puis 9) |
| `13-maree.js:182-190`, `16-interface.js:82` | un démon à moins de 120 px depuis 6 s et il ne frappe pas : **pouce droit fantôme animé** qui glisse vers le démon (« GLISSE VERS LUI »), sans attendre d'être touché ; rien tué en 60 s de combat (ou 3 s après le coup offert) : **le katana frappe une fois tout seul** (petit élan vers le démon, bannière « TU VOIS ? — POUCE DROIT = FRAPPER. ESSAIE ! »), 3 fois au plus ; si le démon est coincé loin (débutant collé à un mur), il est amené près de lui ; ce que la démonstration tue ne compte pas pour la rampe (`tuesJ`) |
| `10-heros.js:33, 68-77` | le coup offert déclenche la démonstration ; `tirA` = pouce droit ou démonstration |

### 5. Lecture
| Où | Quoi |
|---|---|
| `03-peint.js:115`, `15-peint.js:178-179` | gouttes de sang à ramasser : bordeaux mat, sans reflet, 15 % plus petites (le rouge vif reste aux losanges) |
| `11-demons.js:177`, `13-maree.js:65` | bannière de phase de la Dame après sa bulle (plus l'une sur l'autre) |
| `15-rendu.js:9, 74, 139` | dans la rue (en jeu, pas au titre) la vue peut déborder de 20 % à gauche de la carte : le héros au bord ouest n'est plus sous le pouce gauche (bande sombre à gauche à la place) |

## Mesures avant / après (tour 2)

Avant = commit 343c3f48 ; après = `kage.html` final. Robot `?auto=1&graine=G`, simulation pas à pas par tranches de 10 s (méthode du juge 2, plus le comptage des tirs dangereux dans le champ chaque seconde), 390 × 844 densité 2 ; première partie de chaque graine. Scripts et JSON : `jeu/captures/progression-0612/tour2/donnees/` (`courbe.mjs`, `resume.py`, `salles.py`, `trace10.py`) ; courbe : `tour2/courbes-10s-avant-apres.png`.

| | Avant | Après |
|---|---|---|
| Robot, graines 7 / 3 / 11 / 21 : 1re partie | gagne / **mort 531 s** / **mort 671 s** / gagne | gagne / mort au boss 882 s / gagne / gagne |
| Durée d'une partie gagnée | 720-787 s | 771-984 s |
| Tirs lancés par 10 s, moyenne par salle (rue → s1 → s2 → s3 → s4 → boss) | 28 → 96 → 121 → 116 → 126 → 117 (**plateau** dès s1) | 13 → 51 → 73 → 81 → 96 → 132 (**montée continue**) |
| Tirs dangereux à l'écran, 90e centile par salle | 12 → 22 → 21 → 17 → 17 → **46** | 4 → 12 → 15 → 18 → 17 → **34** |
| Tirs lancés en 10 s, max hors boss | 190-238 | 139-150 |
| Hausses de +15 tirs dangereux en 1 s | 17-30 par partie | 16-33, **dont 10-25 dues à la bascule du héros** (les balles de l'autre couleur deviennent dangereuses : c'est lui qui le choisit) ; hors bascule 6-9, presque toutes des salves d'élite annoncées ou des entrées de phase de la Dame |
| Boss : tirs dangereux p90 / max | 40-46 / 49-58 | 31-41 / 45-58 ; balles vivantes ≤ 50 / 70 / 90 par phase |
| Plus forte hausse de démons actifs en 10 s | +14 à +19 | +10 à +14 (une fois 14, à l'entrée de la galerie) |
| Plus longue marche sans démon | 40-50 s | 10 s (errants dans la rue) ; il reste des passages de casse-têtes sans combat (galerie, lanternes) de 60 à 100 s sans tir |

**Robot de référence**
- `?auto=1&graine=7&tt=1000` (844 × 390) : **GAGNÉ (DÉTRUITE) à 799 s, 1 partie, 0 mort**.
- Temps réel `?auto=1&graine=7` (390 × 844, carte graphique) : **GAGNÉ (PURIFIÉE) à 818 s de jeu (919 s réelles), 0 mort, 12 coups reçus**. Images 51 i/s en moyenne, pire 1 % 9 i/s : la machine faisait tourner en même temps mes simulations accélérées et la mesure d'un autre agent, donc ce chiffre ne dit rien de la fluidité.
- La graine 3 meurt au boss (882 s) : après 18 coups encaissés en 15 min, le robot arrive au boss avec 1 à 2 cœurs. Le robot est faible ici (il fait aussi la navette entre s3 et s4 en fin de salle) ; le boss ne l'est pas, puisqu'il est plus bas qu'avant.

**Débutant au pouce gauche seul** (le robot du juge 2 avec tir, roulade et bascule coupés, qui fuit à 60 px)
| Graine | Avant | Après |
|---|---|---|
| 7 | mort à 50 s, 0 tué | 1re mort à 198 s, après 3 démonstrations « TU VOIS ? » (18 s coup offert, 21 s 1re démonstration) |
| 3 | jamais mort, jamais rien tué (5 600 s en boucle) | 1re mort à 204 s, 3 démonstrations |
| 11 | mort à 200 s (falaise 1 → 9 démons après la 1re mise à mort) | 1re mort à 224 s ; la rampe monte d'un démon par mise à mort du joueur |

Vrai départ tactile (pouce gauche poussé à droite puis lâché, `tour2/0*.png`) : vivant à 108 s avec 3 cœurs ; le démon coincé est amené à lui à 60 s, le katana le tue (« TU VOIS ? »). Le joueur qui ne frappe jamais finit par mourir (et gagne des âmes) : plus de boucle sans fin.

**Non-régression**
- `assemble.sh` OK ; `fumee.mjs` (carte graphique, seul navigateur) : **FUMÉE : OK** — titre 59 i/s min (pire image 50 ms), partie 59,5 i/s min (pire 33 ms), 0 relecture sur toile en mémoire graphique.
- `vues.mjs --non-regression` comparé à la référence du 01/12 :
  - 04, 05, 10 et 11 identiques (≤ 0,3 %) ; 01-03 et 09 à 2-4 % (instant d'animation).
  - 06 : 12,5 %, mais le point d'impact s'affiche (58 tirs) : les démons placés pour la démonstration ne passent pas par le budget.
  - 07 : 42,9 %, le décalage voulu de la caméra dans la rue (bande sombre à gauche).
  - 08 : 93 %, la Marée du vestibule monte progressivement, zoom 1,20 au lieu d'environ 1,3.
- Console : 0 erreur, 0 avertissement sur toutes les passes.

## Points faibles (tour 2)
- **La partie dure plus longtemps** : 13-16 min au lieu de 12-13. Le débit plus doux allonge les salles, même avec les vagues raccourcies de 20 %.
- **Le 90e centile des tirs dangereux plafonne à 15-18 de s2 à s4** : les tirs lancés, eux, montent. Le boss reste une marche nette (×2), pas un mur (×2,7 avant). La consigne du juge 1 (boss ≤ 1,4 × s4) n'est pas atteinte. Les plafonds du boss (50 / 70 / 90 balles vivantes) sont plus bas que les 70 / 100 / 130 demandés : avec ceux-là, le p90 du boss restait à 37.
- **Passages de casse-têtes sans combat** de 60 à 100 s (galerie s5, lanternes de Mio) : je n'ai rien ajouté là, pour ne pas toucher aux énigmes.
- **Robot sensible au moindre changement** : une graine sur quatre meurt d'une version à l'autre, jamais la même. Les morts restantes viennent de l'usure (15-30 coups par partie) et de sa navette entre deux salles.
- **Mesure des hausses** : une hausse de +15 tirs dangereux en une seconde vient le plus souvent de la bascule du héros, pas du jeu.
- **Changements visibles non jugés** : bande sombre à gauche de la rue (caméra), gouttes bordeaux, trait vers l'agresseur. À montrer aux juges.
- **Non fait** : file unique pour **tous** les textes (seule la bannière de la Dame attend sa bulle ; « SÉRIE », « ÉCHAUFFEMENT » s'affichent encore pendant une bannière), chrono du bilan qui continue après la mort.

---

# Tour 3 (07/12, 04:40-06:00, après les juges : 3,75 et 3,5)

Rapports : `docs/juges/jeu-r2-juge1.md`, `jeu-r2-juge2.md`. Copie du jeu d'avant ce tour : `scratchpad/kage-avant-tour3.html` (= commit 4d280ca6). Un seul navigateur à la fois.

## Ce qui a changé (fichier:ligne)

### 1. La marche du boss
| Où | Quoi |
|---|---|
| `11-demons.js:53` | balles vivantes plafonnées par phase **40 / 60 / 80** |
| `11-demons.js:188, 190, 193` | phase 1 au niveau de la réserve : anneaux de 6 à 12 tirs (au lieu de 8 à 17), toutes les 0,8 s ; éventail de 5 ; phase 2 un peu plus lente |
| `11-demons.js:176, 179` | **2,2 s d'annonce** avant chaque nouveau motif : la Dame est sonnée, invulnérable, et sa lanterne gonfle (anneaux qui grandissent, dorés puis orange) |
| `13-maree.js:25` | **la crypte (s6) a deux vagues montantes** (12 puis 18 démons, un tireur d'élite à la 2e) au lieu de 7 démons posés : la courbe n'arrive plus au boss par un creux |
| `12-partie.js:87, 104, 116, 122` | **point de reprise à la porte de la Dame** : en entrant, l'état est gardé en mémoire (`etatSauve`) ; mort contre elle, « REJOUER » repart à sa porte, cœurs pleins (« REPRISE — À LA PORTE DE LA DAME »), au lieu de refaire 14 min |

### 2. Creux et sauts
| Où | Quoi |
|---|---|
| `13-maree.js:119-125` | rideaux d'élite dont la densité monte en 2-3 s : lampion, un rideau toutes les 0,75 s (au lieu de 0,38) ; spirale à 1, puis 2, puis 3 branches ; cloche, un anneau toutes les 0,8 s |
| `13-maree.js:65` | pas de rideau d'élite si l'écran a déjà plus de 10 tirs dangereux |
| `13-maree.js:72-74` | rue de retour (entre la galerie et les bains) : errants toutes les 3 s, 4 au plus, **moitié lampions qui tirent** ; 6 par traversée au plus (sinon ils retenaient le joueur dans la rue sans fin) |
| `13-maree.js:20, 50` | rue raccourcie (8-12-18-24 démons au lieu de 12-18-24-30), débit de tirs de départ un peu plus haut (6,5/s) : **première salle du donjon atteinte à 140-170 s** (avant : 4 à 7 min selon le juge 1) |

### 3. Débutant
| Où | Quoi |
|---|---|
| `13-maree.js:198` | une note au plus toutes les 10 s (avant : deux notes alternées toutes les 3-4 s) |
| `13-maree.js:200`, `18-boucle.js:23`, `16-interface.js:82` | au 1er « TU VOIS ? » (téléphone, hors robot) : **pause guidée**, voile sombre, « GLISSE LE POUCE DROIT VERS LE DÉMON », pouce fantôme animé ; le jeu reprend dès qu'il touche le pouce droit (8 s au plus, puis la démonstration frappe) |
| `13-maree.js:70` | **le vestibule reste fermé** tant que le joueur n'a pas éclaté 3 démons de sa main (« LE VESTIBULE ATTEND : ÉCLATE 3 DÉMONS DANS LA RUE (n/3) ») |
| `16-interface.js:124` | « DÉMONS ÉCLATÉS » ne compte pas les mises à mort de la démonstration |

### 4. Textes
| Où | Quoi |
|---|---|
| `16-interface.js:88-89` | avec la Dame, les bannières passent sous la ligne « PHASE … » (plus l'une sur l'autre) |
| `16-interface.js:137` | « TOUCHE N'IMPORTE OÙ » à gauche du bouton REJOUER, plus rogné |
| `10-heros.js`, `16-interface.js:122` | écran de mort : « BALLE CYAN » / « BALLE VERTE » (plus « claire / sombre ») |
| `16-interface.js:154` | pas de lignes « CLAVIER » au titre sur téléphone |
| `18-boucle.js:24` | le chrono du bilan s'arrête à la mort |
| `03-peint.js:115` | gouttes de sang cernées d'un liseré clair, visibles sur le sol de l'Ombre |

## Mesures avant / après (tour 3)

Avant = fin du tour 2 ; après = `kage.html` final. Même méthode qu'au tour 2 : robot pas à pas, tranches de 10 s, 390 × 844, première partie. Données : `jeu/captures/progression-0612/tour3/donnees/` ; courbe : `tour3/courbes-10s-avant-apres.png`.

| | Avant (tour 2) | Après (tour 3) |
|---|---|---|
| Robot, graines 7 / 3 / 11 / 21 : 1re partie | gagne / mort au boss 882 s / gagne / gagne | **gagne / gagne / gagne / gagne**, 0 mort |
| Durée d'une partie gagnée | 771-984 s | 783-913 s |
| Arrivée dans la 1re salle du donjon | 150-280 s | 140-170 s |
| Boss : tirs dangereux visibles en moyenne, phase 1 / 2 / 3 | 6-13 / 17-27 / 23-31 | **8-10** / 20-22 / 11-26 |
| Boss : 90e centile / max | 31-41 / 45-62 | 26-33 / 30-52 |
| Crypte s6, juste avant le boss | 0 tir par 10 s, 90e centile 2 | 58 tirs par 10 s, 90e centile 12 |
| Tirs par 10 s, rue → s1 → s2 → s3 → s4 → s6 → boss | 13 → 51 → 73 → 81 → 96 → 0 → 132 | 9 → 47 → 78 → 76 → 91 → 58 → 115 |
| Sauts de +25 tirs dangereux en 2 s (hors boss et hors bascule) | 0-2 par partie | 1 par partie |
| Plus long passage sans un tir (hors boss) | 40-90 s | 30-60 s |

**Robot en temps réel**, `?auto=1&graine=7` (390 × 844, carte graphique) : **GAGNÉ (PURIFIÉE) à 779 s de jeu (899 s réelles), 0 mort, 9 coups reçus**. 50 i/s en moyenne : la charge de la machine était entre 4 et 6 à cause des autres agents, donc la fluidité n'est pas jugée.

**Point de reprise du boss**, vérifié avec la graine 7 : la Dame paraît à 825 s, l'état est gardé, et `renaitre()` ramène à la porte du parvis (niveau 20, cœurs pleins, Dame qui rentre).

**Débutant** (robot « qui fuit » du juge 2, graines 7 / 3 / 11) : il reste dans la rue, puisque le vestibule est fermé faute de 3 mises à mort de sa main. 1re mort à 197, 203 et 223 s, après 3 démonstrations « TU VOIS ? » espacées de 60 s. Sur l'écran de mort, « DÉMONS ÉCLATÉS » ne compte que ses propres mises à mort.
Au vrai toucher (pouce gauche seul, `tour3/0*.png`) : toujours dans la rue à 99 s, 1 cœur. La pause guidée a bien eu lieu : le chrono affiche 73 s au bout de 80 s réelles.

**Non-régression**
- `vues.mjs --non-regression` :
  - 01-05 et 09-11 sont identiques ou ne diffèrent que par l'instant d'animation (≤ 2,8 %).
  - 06 : 12,5 %, et le point d'impact se voit (58 tirs).
  - 07 : 42,9 %, à cause du décalage de caméra dans la rue (tour 2).
  - 08 : 93 %, la Marée est progressive (zoom 1,20).
- Robot de référence : partie gagnée, 0 mort, en accéléré comme en temps réel.
- Console : 0 erreur sur toutes les passes.
- `fumee.mjs` (charge machine 1,95, carte graphique) : **FUMÉE : OK** : titre et partie à 60 i/s au minimum, pire image 17 ms.

## Points faibles (tour 3)
- **Pas fait** :
  - chiffres de série empilés (« ×2 8! ») ;
  - file unique pour tous les textes : seule la Dame est réglée, ses bannières passent sous la ligne « PHASE ».
- La bannière « REPRISE » est tout de suite remplacée par le titre de la Dame qui rentre.
- **Boss** : la phase 3 varie d'une graine à l'autre (11 à 26 tirs dangereux visibles en moyenne), selon le temps qu'elle passe à courir. Les annonces sont des anneaux autour de la lanterne, pas encore un sol qui s'allume (la Dame n'est pas redessinée : étape plus tard).
- **Débutant** :
  - la pause guidée ne se déclenche qu'au toucher (pas au clavier ni pour le robot) ;
  - elle n'a été vérifiée que par le chrono, pas par une capture.
  - Le débutant qui ne frappe jamais meurt vers 200 s dans la rue sans avoir vu le donjon : c'est voulu (porte fermée), mais à faire juger.
- **Rue** : la première minute reste presque sans tirs (vagues 1-2 de tofus) ; la rue est plus courte qu'avant.
- `docs/non-regression.md` dit encore « ≈ 700 s » pour le robot de référence : il fait maintenant 780-910 s.

---

# Tour 4 (07/12, 05:30-05:40) : corrections de bugs d'abord

Rapports : `docs/juges/jeu-r3-juge1.md`, `jeu-r3-juge2.md`. Copie du jeu d'avant ce tour : `scratchpad/kage-avant-tour4.html` (= commit 993ec0b0). Un seul navigateur à la fois.

## Bugs corrigés
| # | Bug | Correction | Vérification |
|---|---|---|---|
| 1 | La pause guidée du débutant figeait le jeu sans rien afficher (chez le marchand) | `13-maree.js:200` : la pause ne part que s'il y a une cible à moins de 160 px, sans boutique ouverte, en jeu. `16-interface.js` : le voile, « TU VOIS ? » (en grand, toujours opaque), « GLISSE LE POUCE DROIT VERS LE DÉMON : TU FRAPPES. » et le pouce fantôme sont dessinés à part, même sans cible ; « VISER = FRAPPER » est masqué pendant la pause. Délai maximal de 8 s gardé (`18-boucle.js:23`) | capture `scratchpad/t4/guide.png` (pause forcée, téléphone émulé) : voile, textes et pouce visibles |
| 2 | Double retrait de balle : `heroTouche` efface déjà les balles proches, puis `retireTir(i)` en retirait une autre → `nT` à −1 | `09-tirs-armes.js:21, 26` : on ne retire la balle que si `heroTouche` ne l'a pas déjà fait (`nT` inchangé) ; garde `i ≥ nT` dans la boucle | graine 3 pas à pas jusqu'au boss (751 s) : `nT` minimum = 0 |
| 3 | Point de reprise du boss : âmes données comme en fin de partie, morts à 0, bannière « REPRISE » écrasée, chrono remis | `18-boucle.js:29` : mort contre la Dame avec point de reprise → pas de `finRun` (ni âmes ni partie comptée), `G.morts+1`. `16-interface.js` : « LA DAME T'A EU. ON REPREND À SA PORTE. » et bouton « REPRENDRE ». `12-partie.js:104` : morts et chrono gardés, bannière « REPRISE — MORTS : n » servie après celle de la Dame (3,4 s) | graine 3 : mort forcée au boss → âmes 0 (pas de bilan), morts 1, reprise au parvis, chrono 751 → 756 s, bannière « REPRISE / À LA PORTE DE LA DAME. MORTS : 1. » |
| 4 | « SALLES PURIFIÉES 7 / 5 » | `16-interface.js:125` : `/ ZORD.length` (7) | code |
| 5 | « ACCALMIE » avec 20 balles vertes à l'écran | `13-maree.js:96` : l'accalmie efface les tirs restants (`effaceTirs` sur toute la salle, avec étincelles) | code ; robots sans erreur |

## En plus
- Rappels du débutant : une note au plus toutes les **20 s**, par un seul canal (`G.noteDT`, partagé avec le « TOUCHÉ ! » de `10-heros.js`).
- « SHOOT ! » devient « TIR AU BUT ! » (`08-effets.js:110`).
- Débris en partie : 5 s au lieu de 7, 40 au plus au lieu de 56, posés au sol à 22 % au lieu de 30 % (`08-effets.js:19-24`).

## Vérifications
- Robot pas à pas, graines 7 / 3 / 11 / 21 : **les 4 gagnent sans mourir** (799, 705, 769, 904 s), 0 erreur. Au premier passage, la graine 11 restait bloquée à 341 s : le robot avait ramassé la clé derrière le mur de papier (qui n'existe qu'en Jour), il était repassé en Jour et ne rebasculait pas pour ressortir. Faiblesse du robot dans le casse-tête, corrigée dans `14-robot.js:32` (ressortir en Ombre).
- Robot de référence `tt=1000` (844 × 390) : **GAGNÉ (PURIFIÉE) à 798 s, 0 mort**.
- Débutant « qui fuit », graines 7 et 3 : 1re mort à 197 et 203 s, dans la rue (vestibule fermé), 0 erreur.
- Non-régression : 01-05 et 09-11 identiques ou à moins de 2,8 % ; 06 (12,5 %, point d'impact visible), 07 (caméra de la rue) et 08 (Marée progressive, zoom 1,26) comme aux tours 2 et 3.
- `fumee.mjs` (charge 0,75) : **FUMÉE : OK**, 60 i/s au minimum, pire image 17 ms.
- 0 erreur console sur toutes les passes.

## Pas fait (faute de temps)
- Gestionnaire de textes unique : ligne de quête jamais sur une bulle, chiffres « PAF / DANS LE MUR » non empilés, « +228 ÂMES » hors du compteur d'or, chiffres de série décalés, une seule ligne de compteur de vague.
