# Tour 2 — interface (fichiers 80 à 89) : demandes au moteur et aux autres spécialistes

## Bloquant chez un autre spécialiste (vu le 25/11 à 09 h 57)

1. **« Script error » au chargement** — un fichier d'ennemis (boss Valcourt, mission 3) appelle `Jeu.chaquePas.push(...)` au chargement, alors que `Jeu` n'est défini qu'en `99-jeu.js` : `Uncaught ReferenceError: Jeu is not defined` (lu dans `aria.html`). Le bandeau rouge d'erreur couvre le coin haut-gauche de **tous** les écrans. Correction côté auteur : `addEventListener('load', () => Jeu.chaquePas.push(...))`, ou que le moteur déclare `Jeu.chaquePas` avant 20.

## Ce que l'interface attend du moteur

2. **Bilan de mission** — `Missions.bilan()` ne rend ni `chutes`, ni `speciaux`, ni les éliminations par arme. Les défis (`IU.DEFIS`, 81) lisent donc `Joueur.stats` en plus du bilan. Souhait : `bilan.stats = Joueur.stats` (copie), et un compteur par arme (`stats.parArme[id]`) pour écrire des défis d'arme (« 20 éliminations à la Faucheuse »).
3. **Mission sans fin** — le mode Boucle (`88-ecrans-boucle.js`) est une `Missions.def` ordinaire (`sansFin: true`) dont le crochet `chaque` compose les vagues et pose `Monde.minX / maxX` à chaque pas (le moteur les remet à zéro juste avant). Souhaits : `sequences[i].arene: {x0, x1}` (verrou permanent) ; `Missions.def({ surMort(M) })` pour qu'une mission décide elle-même de la suite d'une mort (aujourd'hui c'est mon écran `mort` qui teste `Missions.m.sansFin`).
4. **Barre de progression** — `85-ecrans-hud.js` lit `Missions.m.progres()` s'il existe (part de la vague abattue) à la place de l'avancée en x. À documenter dans ARCHITECTURE.md § 10 si d'autres missions d'arène en veulent.
5. **État du robot** — `__etat()` ne dit pas la vague de la Boucle. Souhait : un champ libre `Missions.m.etat()` recopié dans `__etat().mission_etat`.
6. **Paliers d'armes** — l'atelier vend les trois paliers (300 / 900 / 2 400 ◆ ; le troisième demande 3 médailles) et les passe à `Arsenal.paliers` au lancement (`IU.appliquePaliers`). Je n'ai **pas vérifié en jeu** que les paliers 2 et 3 changent le comportement de chaque arme : c'est le domaine de l'armurier (41 à 44).
7. **Tenues** — les trois tenues (`solal`, `solal-encre`, `solal-affiche`) sont jouées telles que le registre les donne. Aucune n'a d'effet de jeu (voulu). Si le graphiste renomme un identifiant, la garde-robe retombe sur `solal`.
8. **Objets de collection** — seuls `D1` et `C1` sont cachés dans une mission construite (lus dans les `trouvailles` de `m01`). Tout autre objet est affiché « à venir » et ne compte pas. Les `module-…` ramassés sont gardés dans la sauvegarde (`modules`) mais **ne font rien** : les modules passifs n'existent pas dans le moteur.
9. **Déblocage de la Boucle** — règle codée (`IU.boucleOuverte`, 81) : mission 3 terminée si `m03` existe dans `Missions.liste` ; sinon, toutes les missions construites terminées. Dès que `m03` est enregistrée, la règle « après la mission 3 » s'applique seule.
10. **Missions nouvelles** — une mission enregistrée sous `m02`…`m12` apparaît seule sur la carte, dans les compteurs, et reçoit trois défis par défaut (sans reprise, série ×25, 5 esquives parfaites). Pour des défis sur mesure : ajouter une entrée `IU.DEFIS.m02 = [{nom, sous, test(o, st)} ×3]` dans `81-ecrans-donnees.js` (ou me le demander).

## Outils d'essai ajoutés

- `?ecran=finboucle[&v=7]` : bilan du mode Boucle · `?ecran=carte&sel=13` : fiche de la Boucle · `&sel=3` : mission « à venir » · `&demo=0` : sauvegarde réelle (partie neuve) · `&medailles=n` : n médailles dans l'état de démonstration.
- `?auto=1&mission=boucle&t=60[&vague=9]` : le robot joue la Boucle.
- `?ecran=parcours` : 50 touchers réels à travers tous les écrans (menu, carte, « à venir », atelier : achat et équipement, garde-robe, collection, options, Boucle : lancement / mort / bilan / relance, mission, pause, mort, fin) → `ok / RATÉ` dans `<pre id="parcours">`.
