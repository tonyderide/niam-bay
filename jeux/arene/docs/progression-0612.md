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
