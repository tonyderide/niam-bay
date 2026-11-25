# Mission 2 « Voltigeur » (canal Saint-Martin, poursuite à moto) — demandes au moteur, tour 2

Fichiers : `src/46-vehicule-moto.js` (dessin de la moto et du pilote : `Moto`), `src/62-decor-canal.js` (décor `canal`), `src/76-mission2-canal.js` (mission `m02`, ennemis `motard` et `veilleur`). Essai : `?mission=m02&auto=1` ; `&seq=1…3` pour démarrer plus loin. Captures : `captures/mission2/`.

Le moteur n'a pas de véhicule. La moto est donc un **mode de la mission** : le héros reste l'entité `Joueur` (vie, bouclier, esquive, tir automatique, reprises), et `chaque()` lui impose sa vitesse. Ce qui suit est ce que j'ai dû greffer depuis mon fichier, faute de crochet — à remplacer par de vrais crochets, dans cet ordre d'importance.

## Greffes à remplacer par des crochets

1. **Dessin du héros** — je remplace `Joueur._dessin` (et `Joueur.corps.bouche`) dans `debut()`. Ils sont refaits par `Joueur.nouveau` à la mission suivante, donc rien ne fuit, mais c'est un champ privé. Demande : `Missions.def({ dessineHeros(c), boucheHeros() })` ou `Joueur.monture = { dessine, bouche, tete }`.
2. **Halo de la tête** — `Persos.oreille(K)` lit le squelette à pied ; pour que le halo du masque suive le pilote, j'écris `K.J.tete`, `K.J.teteA`, `K.sy`, `K.rot` à chaque pas. Demande : le même objet `monture.tete()`.
3. **Vitesse imposée** — après `Joueur.maj`, je corrige `J.x += (v − J.vx)·dt` puis `J.vx = v` (la manette ne fait qu'accélérer ou freiner). Les murs ne sont donc pas vus par cette correction (la mission n'a aucune marche). Demande : `Joueur.vitesseImposee = v` lu par `Joueur.maj` avant `Monde.deplace`.
4. **Réglages `Joueur.R`** — `esqDuree`, `esqInv1`, `esqRecharge`, `saut` (et `gravite` pendant le grand saut) sont changés pendant la mission et rendus par une fonction poussée dans `Jeu.chaquePas` dès qu'une autre mission tourne. Demande : `Missions.def({ reglages: {…} })` appliqué et rendu par le moteur.
5. **Double saut, caméra, bruits de pas** — à chaque pas : `J.sautsAir = 0` (pas de double saut à moto), `J.sens = .5` (le héros à 40 % de l'écran : il faut voir les poursuivants derrière et les obstacles devant), `K.pas = false` (sinon le moteur joue des pas et des gouttes de course). Demande : `Joueur.R.sautsAir`, un cadrage de mission (`Monde.avance`), et un drapeau « pas à pied ».
6. **Appui du héros** — le quai est fait de dalles de 860 au plus (une image en tampon par dalle) ; pour que le robot ne saute pas à chaque joint et que `Joueur.sur` se cale sur le vrai bord, je remplace `J.pf` par un « tronçon » continu (objet `{x, y, l}` hors de `Monde.plateformes`). Demande : des plateformes longues peintes par tuiles (`peintPlateforme` par tranche), ou un champ `joint: true` que le robot et `sur` ignorent.
7. **Tirs dans le repère de la course** — les tirs du héros reçoivent `+v` à leur première image (`q.vie <= dt`) ; ceux des ennemis sont créés avec la vitesse du joueur ajoutée. Sans cela, aucun tir n'atteint une cible qui roule. Demande : `Tirs.derive = vx` (vitesse d'entraînement ajoutée à tout projectile créé).
8. **Robot** — il ne connaît ni les obstacles de mission ni les passes : `pilote()` écrit `J.tampSaut`, `J.tampEsq`, `Robot.tenir`. Avec `?maladroit=1`, il saute encore mais n'esquive plus rien. Demande : `Missions.def({ robot(E, dt) })` appelé par `Robot.maj`.
9. **Ferraille posée en l'air** — `Butin` tombe sous la gravité : les pièces en arc au-dessus des bassins sont à moi (`J.ramasse` avec un objet constant). Demande : `butin: { …, fixe: true }`.

## Manques sans contournement

- **Son** : pas de moteur de moto (ronflement continu dont la hauteur suit la vitesse), pas de crissement de dérapage, pas de « plouf ». J'émets `saut`, `chute`, `alerte`, `impact`, `explosionPetite`, `special`. `musique: 'canal'` retombe sur `toits`. Demande au son : `Sons.boucle('moteur', hauteur 0…1)`, un thème `canal` (plus rapide).
- **Choix C1** de scenario.md (« faire le tour ») : le moteur n'a pas de choix moraux ; la réplique est dite, rien n'est proposé.
- **Sous-titres** : à 430 u/s, une réplique de 4 s couvre 1 700 unités ; la file prend du retard. J'ai raccourci les répliques d'apprentissage ; il manquerait `Interface.dit(…, { priorite })` qui remplace la réplique en cours.
- **`Jeu.etat`** est enveloppé par `75-mission1` qui lit `Missions.m.etat.trouves` : une mission qui a un champ `etat` casse la page (c'est pour cela que mes états s'appellent autrement). À protéger.
- **ARCHITECTURE.md** : ajouter 46 (`Moto`), 62 (`canal`), 76 (`m02`) au tableau « qui écrit où », et `motard` / `veilleur` aux ennemis.
- **Planche** : pas de planche de poses pour un véhicule (`?planche=1` ne connaît que le squelette). `captures/mission2/0-moto-zoom.png` en tient lieu.

## Ce qui n'a pas été vérifié

- Jamais joué au doigt par un humain : les vitesses (310 / 430 / 560 u/s), la durée du dérapage (0,46 s), `degatsEnnemis: 1.3` et la densité d'obstacles ne sont réglés que sur le robot.
- Pas de mesure sur téléphone ; `./perf.sh js "mission=m02"` a tourné machine chargée (charge 14) : médiane 1,6 ms de JavaScript par image, 25 Ko alloués par image (m01 dans les mêmes conditions : 1,9 ms, 31 Ko). `dessineObstacle` crée encore des tableaux par image (polygones littéraux) : à passer en constantes.
