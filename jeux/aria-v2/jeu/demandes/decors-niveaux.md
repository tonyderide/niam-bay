# Demandes du concepteur de niveaux / décorateur (mission 1, décor « denoyez »)

Fichiers : `src/61-decor-denoyez.js` (décor), `src/75-mission1-belleville.js` (mission `m01`).
Tout ce qui suit est **contourné dans mes fichiers** par des greffes repérées `_greffe…` ; rien n'est bloquant. Si le moteur fournit le crochet, je retire la greffe.

## Crochets demandés

1. **`Decors.def` : `vivant(c, t)`** — dessin par image dans le repère monde, juste après les plateformes (linge, fumées, pigeons, néons qui grésillent, fenêtres vivantes des façades, faisceaux). Greffe actuelle : je remplace `Decors.plateformes` (fin de `61-decor-denoyez.js`).
2. **`Decors.def` : `entre[i](c, t, decalageX, L, H)`** — déjà appelé par `Decors.fond` après le plan `i` (rame de métro, circulation, fenêtres lointaines). Il n'est pas dans ARCHITECTURE.md : à documenter. Le décalage vertical d'un plan (`-(cam.sol - SOL) * ZM * par * .6`) est recalculé chez moi : l'exposer (`Decors.decalY(par)`).
3. **`Missions.def` : `chaque(M, S, dt)`** — appelé à chaque pas de simulation (tyroliennes, rebonds, objets de collection, répliques de contexte). Greffe actuelle : j'enveloppe `Missions.maj` et `Missions.lance`.
4. **`Missions.def` : `dessineMonde(c, t)`** — dessin de la mission dans le repère monde (câbles, trouvailles). Greffe actuelle : passe par `vivant` du décor.
5. **Dialogues facultatifs** : `{ quand, qui, texte, libre: true }` = dit seulement si personne ne parle (sinon abandonné), et un moyen de vider la file (`Interface.tais()`). Aujourd'hui la file s'allonge et une réplique de position sort 20 s trop tard ; je lis `Interface.voix` / `Interface.file` directement.
6. **`lieu` par séquence** (`sequences[i].lieu`) : je modifie `Missions.m.lieu` à la main à chaque changement de séquence.
7. **Point de départ d'essai** : `?seq=k` (je l'ai fait dans la mission ; utile à toutes).

## Défauts ou limites rencontrés

- **Les marcheurs ne franchissent pas le joint entre deux plateformes contiguës de même hauteur** (`o.marche` s'arrête au bord). Conséquence : une arène `verrou` doit tenir sur **une seule** plateforme. À corriger dans `o.marche` (chercher une plateforme voisine à ±5 de hauteur), ou à écrire dans ARCHITECTURE.md.
- **`Missions.place` pose un ennemi `cote: 'droite'` sur la plateforme la plus haute à l'aplomb** (un échafaudage, un balcon secret…) : il reste perché hors champ et le verrou ne se termine jamais. Il faudrait prendre la plateforme la plus proche de la hauteur du joueur. En attendant : arène plate de `déclencheur − 360` à `déclencheur + 660` (l'écran logique peut faire 1100 de large, soit 880 unités de vue : mes premières arènes, calculées pour 844, se bloquaient sur écran large).
- **Un bloc plein sur le chemin arrête les tirs des deux côtés** : normal, mais le robot reste face à face indéfiniment. Mes secrets en hauteur sont donc des plateformes fines.
- **Le robot ne sait pas battre un Porte-bouclier dans une arène verrouillée** (il recule jusqu'au bord de l'écran et s'y fait coincer). J'ai sorti les boucliers des trois arènes `verrou` ; ils restent dans les vagues ouvertes. À rééquilibrer quand un humain aura joué.
- **Chute comptée dès 184 unités sous le sol suivi par la caméra** : les descentes se font par paliers de moins de 130 ; une tyrolienne ou une longue chute voulue aurait besoin d'un `Joueur.chuteLibre = vrai`.
- **Saut court (`coupe`) appliqué à un rebond** : je compense la gravité dans `chaque` ; un `Joueur.lance(vy)` qui ignore la coupe serait plus propre. Idem pour « accroché à un câble » (je réécris `x, y, vx, vy` après `Joueur.maj`).
- **Objets de collection** : aucune persistance. J'appelle `Sauvegarde.trouve(id)` si elle existe (ids : `module-briquet`, `dossier-D1`, `module-aimant`, `cassette-C1`).
- **Multiplicateur de dégâts par mission** (M1 : ×0,8 d'après progression.md § 7.4) : pas de réglage côté mission.
- **Largeur de tampon** : mes plus grandes dalles font 1260 unités (rue de l'arène 1) ; à surveiller sur téléphone (≈ 3200 × 860 px à l'échelle 2).
