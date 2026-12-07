# Protocole qualité — héros B (v4 et suivantes)

Demande de Tony (06/12, soir) : « regardez seuls ce que vous pouvez améliorer et testez vous-mêmes ; créez un protocole pour arriver à quelque chose de réussi ; tous les tokens de Fable jusqu'à demain ».

## Rôles (séparés pour ne pas se juger soi-même)
- **Constructeur** (Fable) : modifie `protos/fluide/index.html`, capture, corrige.
- **Juges** (2 Fable, contexte neuf) : ne voient QUE les captures et le jeu lancé, pas le rapport du constructeur. Notent la grille ci-dessous, chacun seul.
- **Arbitre** (Opus, moi) : fusionne les notes, décide garder/rejeter, lance le tour suivant, vérifie fps et console moi-même.

## Grille (chaque critère 1 à 5, preuve = capture ou mesure)
1. Lisibilité taille réelle parmi les balles, monde ombre
2. Lisibilité taille réelle parmi les balles, monde jour
3. Silhouette reconnaissable en noir pur (chapeau, cape, sabre)
4. Aucune couleur du héros confondable avec les balles (cyan/vert)
5. Sabre lisible à chaque image
6. Fidélité au design B choisi par Tony
7. Vie : chaque image diffère (respiration, cape, chapeau, œil)
8. Animations : ~100, réellement distinctes, lisibles sur la planche
9. Qualité du pixel art (contours propres, pas de bouillie, palette tenue)
10. Charme : « on a envie de le jouer »
Mesures éliminatoires (moi) : 60 i/s tenus avec carte graphique, 0 erreur console, contrôles/balles/caméra inchangés.

## Boucle
1. Constructeur livre une version → copie figée `v4-rK.html` + captures `captures/v4-rK-*`.
2. Deux juges notent en aveugle + listent les 3 défauts les plus visibles.
3. Arbitre : si un critère baisse vs tour précédent → on revient à la version précédente pour ce point.
4. Constructeur corrige les défauts listés (priorité : plus bas score d'abord).

## Arrêt
- Réussi : les deux juges ≥ 4 partout et moyenne ≥ 4,3, mesures éliminatoires OK ;
- ou 7 h demain matin, ou 6 tours : on garde la meilleure version notée.
Rien n'est montré à Tony comme « réussi » sans les notes des juges.

## Extension au jeu complet (Tony, 06/12 : « pas que ça, le jeu complet aussi »)
Même boucle (constructeur / 2 juges aveugles / arbitre), étape par étape dans l'ordre validé le 01/12 :
1. Héros B (proto fluide) — grille ci-dessus.
2. Démons dans le même style (proto) — grille adaptée : lisibilité du démon et de ses tirs, silhouette, animations, menace lisible avant l'attaque.
3. Montée progressive des monstres (« au max à chaque fois, pas joli ») — courbe mesurée (nb d'ennemis/balles par minute), pas de pic brutal.
4. Décor — repeint, désencombré, ne gêne jamais la lecture des balles.
5. Intégration dans le vrai jeu `jeu/kage.html` (via `jeu/src` + `assemble.sh`), puis `docs/non-regression.md` et test de fumée GPU.

Grille JEU COMPLET (après chaque intégration, juges sur parties automatiques + captures) :
A. Lisibilité des balles et du héros en pleine action · B. Fluidité réelle (60 i/s GPU, pas d'à-coups) · C. Courbe de difficulté (montée progressive) · D. Cohérence du style (héros, démons, décor, balles) · E. Retour de coup (impact, son/flash, sensation) · F. Clarté des menaces (on comprend d'où vient la mort) · G. Envie de rejouer · H. Aucune régression de la liste non-regression.md.
Un état de référence du jeu actuel est noté d'abord (audit de départ), pour mesurer les progrès.
Chaque étape s'arrête quand ses deux juges sont ≥ 4 partout, ou après 4 tours ; on passe à la suivante avec la meilleure version. Arrêt global : demain 7 h.

## Bilan héros (07/12, 03 h 30) — arrêt après 6 tours
| Tour | Juge 1 | Juge 2 | Plus bas |
|---|---|---|---|
| r1 (Fable) | 3,4 | 3,3 | 3 |
| r2 (Fable) | 3,7 | 4,0 | 3 |
| r3 (Fable) | 4,0 | 4,0 | 3 (pixel art) |
| r4 (Opus) | 4,0 | 3,8 | 3 (cape rouille → fidélité) |
| r5 (Opus) | 4,3 | 4,1 | 3 (animations, juge 1) |
| r6 (Opus) | 4,1 | 4,3 | 3 (animations, juge 1) |
Seuil « réussi » non atteint (critère 8 à 3 chez le juge 1). r5 et r6 à égalité (84 points) ; **r6 retenue** (juge 2 entièrement ≥ 4, visage et lame demandés par les deux juges). 60 i/s GPU, 0 erreur console.
Restes : œil de braise invisible à taille réelle, roulade « pomme », un tiers des attentes indiscernables sur planche, lame faible en Jour.

## Bilan démons (07/12, 05 h 10) — étape 2 RÉUSSIE au tour 4
| Tour | Juge 1 | Juge 2 |
|---|---|---|
| r1 | 3,5 | 3,6 |
| r2 | 3,8 | 3,3 |
| r3 | 3,8 | 3,9 |
| r4 | **4,1** (tout ≥ 4) | **4,1** (tout ≥ 4) |
Tony (05 h) : « j'aime beaucoup la pâte artistique ». Version : `protos/fluide/demons-r4.html`.
À reprendre à l'intégration : tirs traversables plus petits et pâles par-dessus le héros (règle du jeu), entrée en scène de l'élite et de Gérard, goulu cracheur plus distinct en noir pur, liserés violets de trois familles, signes de menace au-dessus des balles et « ! » plus grand, tofu ≥ 0,8 s, catalogue coupé à 390 px. Fps sous charge non confirmé (60 i/s mesuré par le constructeur machine calme).

## Bilan jeu complet (07/12, 05 h 55) — 4 tours, seuil non atteint
| | Audit 06/12 | r1 | r2 | r3 | r4 |
|---|---|---|---|---|---|
| Juge 1 | 2,5 | 3,4 | 3,75 | 3,75 | **4,0** (C 3, G 3) |
| Juge 2 | — | 3,5 | 3,5 | 3,9 | **4,0** (C 3) |
Acquis : 60 i/s GPU partout (fumée DETAIL, 05 h 07), robot 4/4 sans mort, « TUÉ PAR », reprise à la porte de la Dame, débutant guidé, 0 erreur.
Reste (consensus) : courbe plate s1→s6 puis saut (s4 à 162 tirs/10 s chez le juge 2, boss ×3-4 chez le juge 1) ; débutant pouce gauche mort en 1-2 min (pause pas déclenchée si démon > 160 px, rappels trop fréquents après une mort) ; textes superposés (écran de mort, boss, victoire) → gestionnaire de textes unique ; fin de salle avec un démon restant ~90 s.
Non commencé : étape 4 décor ; intégration du héros B et des démons r4 dans le vrai jeu (règle le style D).
