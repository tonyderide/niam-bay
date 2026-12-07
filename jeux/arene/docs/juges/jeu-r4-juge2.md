# Jeu complet — tour 4 — juge 2 (aveugle, 07/12 ≈ 05 h 50)

Banc : Brave headless, profil temporaire, carte graphique (ANGLE Vulkan), 390×844 DPR 2, mobile + toucher émulés, port 9951, un seul navigateur à la fois. Simulation pas à pas (`pas(1/60)`, rAF gelé pendant les mesures, rendu réel pour les captures). Compteur de tirs : enveloppe de `tir()` (créés / rouges / couleur opposée au héros). Fps : celui de l'arbitre (60 i/s, 17 ms partout) ; contrôle personnel : 60,3 i/s pendant la pause guidée.
Scripts, journaux et captures : `/tmp/claude-1000/-home-tony/2c25ff3c-37a9-4b0e-a8fd-9600199a4cb4/scratchpad/jeu4-juge2/` (`robot.log`, `robot.json`, `debutant.json`, `*.png`).

## Notes

| Critère | Note | Preuve |
|---|---|---|
| A. Lisibilité balles + héros | **4** | `dense-638.png` (s4, Ombre, 14 démons, 22 tirs) : tirs dangereux cyan gros et cernés, traversables chartreuse petits et pâles, héros cerné de magenta, lisible. Boss : croix blanches nettes (`robot-g7-k85.png`). Réserves : sol de l'Ombre rouge-sang saturé, le losange rouge s'y noie ; textes qui se chevauchent (voir problème 2). |
| B. Fluidité | **5** | Arbitre : 60 i/s / 17 ms dans toutes les scènes. Moi : 60,3 i/s mesurés pendant la pause guidée, page réactive, 0 erreur console sur 4 sessions. |
| C. Courbe de difficulté | **3** | Montée réelle de salle en salle avec accalmies, mais un saut brutal en s4 (50 → 116 → 162 tirs/10 s en 20 s) et de longues traînes vides (≈ 90 s à 1 démon). Courbe ci-dessous. |
| D. Cohérence du style | **4** | Héros, démons (tofus, goulus, lampions) et HUD dans la même pâte pixel peinte ; décor rue et donjon cohérents. La Dame (boss) est plus plate, presque un aplat, que les démons ordinaires. |
| E. Retour de coup | **4** | Sang au sol, chiffres « 5! », série ×2,5 bien visible, « NIVEAU 7 ! », éclaboussures sur le décor, recul. Son non évaluable en headless. |
| F. Clarté des menaces | **4** | Élites à couronne rouge, cri « LAMPION ! » ; écran de mort « TUÉ PAR : TOFU MAUDIT - AU CONTACT » + conseil adapté (« FRAPPE AVANT, OU ROULE ») ; boss : phase et couleur à frapper annoncées. |
| G. Envie de rejouer | **4** | Âmes (+2), « PROCHAIN : SANG DE DÉPART (25) », « JIN, LE GRAND FRÈRE, DORT ENCORE », records, point de reprise à la porte de la Dame (« REPRENDRE »). Freiné par l'entrée débutant (problème 3). |
| H. Non-régression | **4** | Robot graine 7 : **GAGNÉ**, 863 s, 0 mort (réf. ≈ 700 s : plus long). Compteur de tirs jamais négatif (min 0, max 80). Vestibule fermé tant que < 3 mises à mort personnelles : vérifié sur 3 graines. Point de reprise : mort contre la Dame → `morts=1`, reprise à la porte (x = 98), PV 4, Dame relancée. Réserve : robot graine 13 bloqué dans la rue de 237 s à 1287 s (cache/chat jamais faits) ; même graine relancée avec `tt=330` : cache + chat faits → non déterministe, côté robot probablement. |

Moyenne : **4,0** ; plus bas : C = 3.

## Courbe mesurée (robot, graine 7, par tranche de 10 s)

| Moment | Salle / phase | Démons max | Tirs créés / 10 s | dont couleur opposée | Tirs à l'écran max |
|---|---|---|---|---|---|
| 0–40 s | rue v1-v2 | 1 → 8 | 0 → 6 | 0-3 | 5 |
| 59-97 s | rue v3-v4 | 10-15 | 13-30 | 3-13 | 25 |
| 116 s | rue fin | 3 | **50** | 20 | 24 |
| 126-185 s | cache, Kenta | 1-2 | 0 | 0 | 0 (calme ≈ 60 s, voulu) |
| 195-279 s | s1 | 5 → 21 | 6 → **84** | jusqu'à 39 | 36 |
| 289-415 s | s2 | 7-19 | 16 → 88 | jusqu'à 65 | 38 |
| 425-484 s | s5 + retraversée rue | 0-5 | 0-3 | — | 3 (calme ≈ 60 s) |
| 484-597 s | s3 | 5-18 | 10 → 106 | jusqu'à 59 | 43 |
| 607-697 s | s4 | 7-21 | 0 → 116 → **162** | jusqu'à **86** | 47 |
| 697-784 s | s3/s4 traîne | **1** | 0-39 | — | 23 (≈ 90 s presque vides) |
| 784-803 s | s6 (crypte) | 2-6 | 0-13 | — | 22 |
| 813-862 s | Dame (3 phases, ≈ 50 s) | 3 | 52-137 (rouges 2-27) | jusqu'à 68 | **80** |

Graine 13 (jusqu'au blocage) : même allure dans la rue et en s1 (pointe s1 79 tirs/10 s), mais la vague 4 de la rue, jouée après s1, monte à 90 tirs/10 s et 48 tirs à l'écran : la rue devient plus dense que le vestibule. Morts du robot : 0 sur les deux graines (PV min 2 sur 6).

## Débutant pouce gauche seul (3 graines : 7, 13, 21, ≈ 240 s chacune)
- Ne frappe jamais → n'entre jamais dans le vestibule (0/3 mises à mort personnelles ; la note « LE VESTIBULE ATTEND » fonctionne).
- Meurt en 56 à 120 s face à 1 démon à la fois (tofu au contact) ; 2 à 3 parties par graine en 240 s.
- Pause guidée : se déclenche à ≈ 68-81 s de jeu, **visible** (`guide-pause.png` : voile, « TU VOIS ? », « GLISSE LE POUCE DROIT VERS LE DÉMON : TU FRAPPES », pouce fantôme, « ICI »), le jeu est suspendu mais la page tourne à 60 i/s ; elle se termine seule en 8 s (468-481 pas sans réponse). **Ne gèle pas.**
- Rappels : 26 à 30 messages par graine en ≈ 240 s, soit **un message toutes les 8-9 s** ; « POUCE DROIT : VISE ET FRAPPE ! » toutes les 20 s (graine 21 : 44, 64, 84, 104 s), plus « GLISSE LE POUCE DROIT… », « TOUCHÉ ! POUCE DROIT… », « AÏE ! ILS MORDENT… », « PLUS QU'UN CŒUR !… », « TU VOIS ? » : cinq formulations de la même consigne. Après une mort, le compteur de passivité n'est pas remis à zéro : « TU VOIS ? » revient dès 20-27 s dans la partie suivante, et la bannière « KATANA DE GRAND-PÈRE » est rejouée à chaque partie.

## Écran de mort
`mort.png`, `mort-boss.png` : « PLANTÉ. », cause précise, temps, démons, série (« RECORD »), salles, sang versé, build, âmes et prochain déblocage, conseil, boutons REJOUER / AUTEL (REPRENDRE contre la Dame). Riche et motivant. Défauts : la bannière de vague ou le nom + la phase de la Dame restent dessinés sous le panneau et chevauchent « PLANTÉ. » / « TUÉ PAR » ; « DÉMONS ÉCLATÉS 1 » à côté de « SÉRIE MAX 2 » (la mise à mort de la démonstration compte dans la série mais pas dans les démons).

## Les 3 problèmes les plus importants
1. **Pointe brutale en s4 et traînes vides (C).** 50 → 162 tirs/10 s en 20 s (86 de couleur opposée), plus que la Dame (137) ; puis ≈ 90 s avec un seul démon restant (697-784 s) et deux traversées de ≈ 60 s sans rien. *Correctif :* plafonner les tirs dangereux créés par fenêtre glissante de 10 s selon la salle (rue 40, s1 70, s2/s3 90, s4 100, boss au-dessus de tout le reste) au lieu du seul plafond à l'écran ; en phase « fin », filet de sécurité à 10 s (au lieu de 25) quand il reste 1-2 démons, ou flèche vers le dernier démon ; rue rejouée après s1 : garder sa densité de rue (≤ 50/10 s).
2. **Textes qui se chevauchent (A, F).** Sur l'écran de mort, la bannière de vague et le nom / la phase de la Dame passent sous « PLANTÉ. » ; le nom de la Dame est écrit deux fois en jeu (barre + bannière) ; « VAGUE 2/3 », « NIVEAU 7 ! » et la série se marchent dessus en haut. *Correctif :* ne dessiner ni bannière ni barre de boss quand `G.etat` vaut `mort`, `fin` ou `cartes` ; voile du panneau plus opaque ; une seule ligne pour le nom du boss ; file d'attente des grands textes (un à la fois).
3. **Entrée du débutant pouce gauche (G).** Une consigne toutes les 8-9 s sous cinq formes, « TU VOIS ? » relancé 20 s après chaque mort, mort en 1-2 min sans avoir vu le donjon. *Correctif :* une seule consigne, toujours la même, portée par le pouce fantôme (pas de texte supplémentaire tant qu'il est affiché) ; remettre à zéro `G.novT`/`G.passif` et ne pas rejouer la bannière du katana à chaque partie ; après deux pauses guidées sans réponse, proposer « FRAPPE AUTO » (le katana frappe seul le démon le plus proche) pour qu'il découvre la suite avant de quitter.

Hors podium : robot graine 13 bloqué 1000 s dans la rue (cache/chat non faits, non reproduit avec `tt=330`) — à vérifier avant de s'en servir comme référence ; la Dame plus plate que les démons ; partie gagnante désormais 863 s au lieu de ≈ 700 s.

Envie de rejouer, en joueur : oui — la boucle âmes/déblocages et le point de reprise donnent envie d'y revenir ; ce qui ferait décrocher, c'est la salle s4 qui écrase d'un coup et les longues minutes à chercher le dernier démon.
