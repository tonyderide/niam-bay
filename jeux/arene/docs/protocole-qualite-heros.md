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
