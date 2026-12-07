# Kagé — jeu complet, tour 2, juge 2

Date : 07/12/2026, vers 4 h 20. Jeu : `jeu/kage.html`, que je n'ai ni reconstruit ni modifié.
Je n'ai pas lu le rapport du constructeur ni les autres rapports de juges.

## Méthode
- Brave headless, profil temporaire, téléphone émulé 390×844 en DPR 2, toucher activé, `tactile=1`. Le jeu s'affiche tourné en paysage dans l'écran portrait.
- **Robot sur la partie entière** : `?auto=1&graine=7` et `graine=3`. La simulation avance pas à pas (`pas(1/60)` appelé depuis le pilote, affichage gelé). `tir()` est enveloppé pour compter chaque balle ennemie réellement créée. Mesures par tranche de 10 s de chrono : balles tirées, démons actifs (moyenne et maximum), balles vivantes au maximum, balles dangereuses à moins de 85 px, cœurs perdus, zone, boss.
- **Débutant au pouce gauche seul**, graines 1, 2 et 3 : il se déplace mais ne vise jamais, ne frappe jamais, ne bascule jamais et ne roule jamais. Deux profils :
  - « tourne » : il suit le déplacement du robot, donc tourne autour du démon à environ 60 px ;
  - « fuit » : il s'éloigne de tout démon à moins de 110 px.
  Bannières et notes enregistrées avec leur heure.
- **Carte graphique** (ANGLE Vulkan) : temps entre images mesuré sur 10 s par scène, et `?perf=1`.
- **Non-régression** : `vues.mjs --non-regression`.
- Fichiers : `/tmp/claude-1000/-home-tony/2c25ff3c-37a9-4b0e-a8fd-9600199a4cb4/scratchpad/jeu2-juge2/` (`robot-s7.json`, `robot-s3.json`, `novice*-s*.json`, captures).

## Courbe mesurée (robot)
| | graine 7 | graine 3 |
|---|---|---|
| Fin | **GAGNÉ à 859 s**, 0 mort, 718 démons tués, niveau 20 | **MORT au boss à 874 s**, aucune mort avant |
| Balles tirées par 10 s, 0-300 s | 27 en moyenne, 19 démons au plus | 26 en moyenne, 18 démons au plus |
| Balles tirées par 10 s, 300-600 s | 49, 24 démons au plus | 34, 20 démons au plus |
| Balles tirées par 10 s, 600-900 s (hors boss) | 85, 20 démons au plus | 61, 23 démons au plus |
| Boss (80-90 s de combat) | **111 en moyenne, 209 au plus** ; 90 balles vivantes | **111 en moyenne, 188 au plus** ; 90 balles vivantes |
| Tranches calmes (0 tir, ≤ 2 démons) | 15 sur 86 tranches, dont **450 → 540 s d'affilée** | 16 sur 88 tranches, dont **440 → 570 s d'affilée** |
| Sauts de 50 balles ou plus en 10 s | 0→95 (550 s), 9→118 (arrivée au boss), 78→187 | 0→58, 0→55, 0→63, 35→130 |

Graine 7, balles tirées par 10 s :
`0 0 0 0 3 0 0 6 60 30 30 3 54 67 63 30 40 0 0 0 | 0 42 30 43 60 80 72 67 0 42 65 79 82 52 75 57 103 99 81 80 112 81 0 0 13 | 0×9 (retour par la rue) | 95 93 105 108 100 126 108 40 40 20 89 62 131 97 136 101 93 94 144 112 87 40 6 9 | BOSS 118 78 187 209 134 136`

**Lecture.**
- La tendance monte bien d'un tiers à l'autre, et dans chaque salle les vagues alternent avec des accalmies en dents de scie. C'est la montée progressive demandée par Tony : on n'est plus « au max à chaque fois ».
- Deux défauts restent :
  1. **Un creux de 90 à 130 s.** C'est un aller-retour par la rue entre deux salles du donjon. Rien ne s'y passe.
  2. **Un pic au boss.** La pression vaut à peu près le double de la fin du donjon, et le plafond de 90 balles vivantes est atteint en phase 2-3.
- Le seul échec du robot sur les deux graines a lieu là, après 870 s sans mourir. Pour un joueur, perdre 14 min de partie d'un coup sur le boss est la pire punition possible.

## Débutant au pouce gauche seul
| Graine | Profil « tourne » : 1re mort | Profil « fuit » : 1re mort |
|---|---|---|
| 1 | 37 s (rue, 0 démon tué) | 156 s (salle de la clé) |
| 2 | 43 s (rue) | 194 s (rue) |
| 3 | 33 s (rue) | 177 s (bains, salle s3) |

**Ce que le jeu fait pour lui apprendre à frapper :**
- À 12 s, la note « POUCE DROIT : VISE ET FRAPPE ! ».
- Au 1er coup, une bannière « AÏE ! ILS MORDENT. CE COUP-LÀ EST OFFERT ». Le cœur est rendu.
- Entre 16 et 19 s, la bannière « TU VOIS ? POUCE DROIT = FRAPPER ». Le katana frappe une fois tout seul : la démonstration tue le démon.
- À 1 cœur, la bannière « PLUS QU'UN CŒUR ! ».
- L'écran de mort répète « POUCE DROIT : VISE ET FRAPPE. ILS NE MEURENT PAS SEULS. ».

**La rampe s'adapte bien.** Tant qu'il ne tue rien, il ne fait face qu'à **un seul démon à la fois** et le compteur de balles reste à 0.

**Mais l'apprentissage tourne au harcèlement.**
- Avec le profil « fuit », les deux notes alternent toutes les 3 à 4 s pendant 150 s, soit **environ 40 messages**. Il n'y a ni pause ni geste guidé.
- Le jeu le laisse traverser trois salles du donjon sans en avoir purifié une seule.
- Il meurt sans avoir tué une seule fois lui-même. Pourtant, l'écran de mort compte « DÉMONS ÉCLATÉS : 2 » : les mises à mort de la démonstration sont créditées.

## Écran de mort
On y trouve :
- « PLANTÉ. » en grand ;
- la cause : **« TUÉ PAR : TOFU MAUDIT - AU CONTACT »** ;
- temps, démons éclatés, série max, niveau, salles 0/5, tireurs éclatés, sang versé (2,2 L / 9,6 L) ;
- le build en icônes ;
- **+2 ÂMES** avec la réserve, le prochain achat (sang de départ, 25) et « JIN, LE GRAND FRÈRE, DORT ENCORE 2/300 » ;
- un conseil, puis les boutons REJOUER et AUTEL.

L'écran est complet, drôle et donne une raison de revenir. Deux défauts :
- « TOUCHE N'IMPORTE OÙ » est rogné au bord de l'écran sous REJOUER ;
- un débutant gagne 2 âmes par partie, pour 300 âmes avant Jin.

## Notes
| Critère | Note | Preuve |
|---|---|---|
| **A. Lisibilité en pleine action** | **4** | Les balles dangereuses (chartreuse au halo, `06-point-impact`, boss) sautent aux yeux sur le dallage clair. Les balles traversables sont petites et pâles, comme prévu. Le point d'impact rouge est visible. Le héros reste détaché par son contour magenta, en Jour comme en Ombre. **Moins** : à la vague 4 de la rue (`rue130-1.png`), le sol est jonché de dizaines de morceaux de papier et de chair rouge et blanc, de la taille d'une balle. En Ombre, le décor de chair (bras, yeux) concurrence les balles vertes pâles. Les deux grands cercles de manette, en pointillés, mangent environ 20 % de l'aire de jeu. |
| **B. Fluidité réelle** | **3** (non concluant) | Le coût mesuré seul est de 7-9 ms d'affichage et 0,1-0,5 ms de simulation par image (`?perf=1`) : 60 i/s est possible. En direct sur carte graphique, j'ai mesuré **38 à 48 i/s**, 99e centile 50-67 ms, avec 75 à 169 images sur 10 s au-dessus de 33 ms. Mais l'autre juge faisait tourner ses navigateurs et la charge de la machine montait de 3,6 à 6,4. Ce n'est donc pas une preuve de saccade : à refaire sur machine libre. 0 erreur console sur toutes les pages. |
| **C. Courbe de difficulté** | **3** | Voir le tableau : la montée existe (27 → 49 → 85 balles par 10 s) et elle respire par vagues. Mais il y a **90 à 130 s mortes** au milieu de la partie, des sauts de 0 à 95-118 balles en 10 s à l'entrée des salles, et un **boss à environ 2× la fin du donjon** : 209 balles par 10 s au plus, 90 vivantes. C'est la seule mort du robot sur 2 graines. |
| **D. Cohérence du style** | **3** | Héros et démons « tofu » partagent un humour gore cohérent. Le décor peint du Jour est beau et lumineux, l'Ombre est rouge, en chair, démoniaque : c'est conforme aux demandes de Tony. En revanche : héros en pixel art détouré de magenta, décor peint flou, boss pixel agrandi, manettes en gros pixels pointillés et texte lissé épais. Quatre rendus cohabitent sur le même écran. Le magenta du contour n'appartient à aucune palette du décor. |
| **E. Retour de coup** | **4** | Sur l'image gelée à la 1re mise à mort (`e/kill.png`) : arc blanc du katana, démon flashé blanc, sang. On voit aussi l'arrêt sur image (au plus un tous les 0,18 s), la secousse, « SPLOUTCH ! », « +1 », les multiplicateurs « ×2,9 », la série en bas d'écran, « TIREUR ÉCLATÉ ! », les bannières de mini-boss. Côté héros touché : bannière et note rouge, et le 1er coup est offert. Le son n'a pas pu être jugé en headless. Il manque un signal fort sur le héros quand il perd un cœur en pleine foule : la note se perd dans le flot. |
| **F. Clarté des menaces** | **4** | « TUÉ PAR : X - AU CONTACT » à la mort. La règle de chaque phase du boss est écrite en clair (« SOMBRE : FRAPPE EN JOUR »). Couleurs « traverse » et « touche » cohérentes, point d'impact visible. **Moins** : au boss, avec 90 balles vivantes, rien n'annonce la phase suivante avant qu'elle tombe. Le robot meurt sans cause lisible pour un humain. |
| **G. Envie de rejouer** | **3** | Les crochets sont bons : âmes, autel, Jin à réveiller, record, textes drôles (« GÉRARD, ROI DES TOFUS », « IL A UNE COURONNE, DONC IL A RAISON »). Mais un débutant au pouce gauche meurt en **33 à 43 s** sans avoir tué lui-même, harcelé de 10 à 40 messages, pour **2 âmes sur 300**. Et un joueur confirmé peut perdre 14 min de run d'un coup au boss. Ce sont les deux moments où l'on lâche le téléphone. |
| **H. Non-régression** | **4** | Les 11 captures de `--non-regression` sont faites sans erreur. Zoom au calme 1,00, zoom dans la foule 1,20 (plafond ≤ 1,6). Bascule et onde présentes, rideaux de la Marée présents (46 démons au plus à l'écran). Point d'impact, cartes, titre et 48 animations sont présents. Robot de référence graine 7 : **GAGNÉ, 0 mort**, mais en **853 à 859 s et non ≈ 700 s** : la durée annoncée par `non-regression.md` n'est plus juste. Sur téléphone, l'écran-titre affiche encore la ligne « CLAVIER : ZQSD… MAJ ROULADE… », du bruit pour un joueur tactile. |

Moyenne : 3,5. Plus basse note : 3, pour B (non concluant), C, D et G.

## Les 3 problèmes qui pèsent le plus

1. **Le boss est un mur, et le perdre coûte toute la partie (C, G).**
   - Mesure : 111 balles par 10 s en moyenne et 188-209 au plus, contre 61-85 en fin de donjon. 90 balles vivantes. C'est la seule mort du robot (graine 3, à 874 s, après 0 mort).
   - Correctif :
     - plafond de balles vivantes par phase de 40 / 60 / 80, au lieu de 50 / 70 / 90 ;
     - 2 s d'annonce visuelle (lanterne qui gonfle, sol qui s'allume) avant chaque nouveau motif ;
     - surtout, un **point de reprise à la porte du boss** : on repart au parvis avec les cœurs de l'entrée, sans refaire 14 min de partie.

2. **Un trou de 90 à 130 s au milieu de la partie (C).**
   - Mesure : 450 → 540 s (graine 7) et 440 → 570 s (graine 3) avec 0 balle et au plus 1-2 démons. C'est le retour par la rue entre la galerie (s5) et les bains (s3).
   - Correctif, au choix :
     - un raccourci (porte qui s'ouvre de l'intérieur après la clé, ou lanterne de Mio qui téléporte) ;
     - une petite patrouille d'Ombre dans la rue au retour, 3-4 démons sans tireur d'élite, pour garder 20-30 balles par 10 s.

3. **Le débutant est sermonné au lieu d'être guidé (G, onboarding).**
   - Mesure : la 1re mort tombe en 33-43 s (« tourne ») ou en 156-194 s (« fuit »), sans aucune mise à mort par lui-même. Les deux notes alternent toutes les 3 à 4 s, environ 40 fois en 150 s. « TU VOIS ? » arrive dès 16-19 s mais tue à sa place, et l'écran de mort compte ces mises à mort comme les siennes. On peut traverser trois salles sans en purifier une.
   - Correctif :
     - au 1er « TU VOIS ? », **mettre le jeu en pause** et montrer une main fantôme qui glisse le pouce droit vers le démon, sans reprendre tant que le joueur n'a pas fait le geste (une seule fois par profil) ;
     - ensuite, une note au plus toutes les 10 s ;
     - garder la porte de la 1re salle fermée jusqu'à 3 démons tués de sa main ;
     - ne pas compter les mises à mort de la démonstration dans « DÉMONS ÉCLATÉS ».

Défauts secondaires :
- débris de la taille d'une balle sur le sol de la rue, à pâlir ou à faire disparaître plus vite ;
- 4 rendus mélangés, les manettes en gros pixels en tête ;
- « TOUCHE N'IMPORTE OÙ » rogné sur l'écran de mort ;
- ligne clavier sur le titre en mode tactile ;
- durée du robot de référence à corriger dans `non-regression.md` (≈ 855 s).
