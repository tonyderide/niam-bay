# Tour 3 — interface (80 à 89) et son (70 à 72) : état, demandes au moteur et aux voisins

Captures : `captures/tour3-interface/` (menu, titre, carte, collection, acte1, acte2, fin-deblocages, fin-m03, boucle-t40, m02-bulle). Mesures du son : `captures/son/mesures.md`.

## BLOQUANT pour `./essais.sh` (hors de mes fichiers)

1. **Collision de nom `Robot.tForce` entre `17-robot.js` et `77-mission3-garenord.js`** — cause trouvée de « campagne : m03 non finie en 901 s ».
   Le moteur (tour 3) pose `this.tForce = 1.5` quand le robot est planté 2 s ; l'enveloppe de 77 (ligne ≈ 299) lit le même champ :
   `if (this.tForce > 0) { this.tForce -= dt; E.mx = this.dForce; }` avec `this.dForce` jamais posé → `Entrees.mx = undefined` → `Joueur.vx` puis `Joueur.x` = NaN, le héros disparaît et la mission ne finit plus.
   Reproduit : m02 jouée par le robot jusqu'au bout, puis `Missions.lance('m03')` dans la même page → NaN dès le premier pas (`tForce` restait > 0 de m02). Peut aussi arriver dans m03 seule dès que le robot reste planté 2 s.
   Correction d'un mot : renommer le champ dans 77 (`tForce3`, `dForce3`) ou dans 17. Un joueur humain n'est pas concerné (le robot seul écrit ce champ).
2. **`18-essai-flux.js` (campagne) est écrit pour quatre missions** : après m03 le bouton principal de l'écran de fin est maintenant « FIN DE L'ACTE I » → écran `acte` → « ACTE II » lance m04. L'essai attend `carte`. À mettre à jour : `ORDRE` jusqu'à m06, écran `acte` après m03 et m06 (toucher `bx + 600, 348` = bouton principal, `bx + 760, 348` = CARTE), « continuer propose » la première mission non finie.
   Le parcours des écrans (89, à moi) est à jour : 56 touchers conformes, dont fin m03 → acte I → m04 et fin m06 → acte II → carte.

## Fait à l'interface (vu sur capture ou mesuré)

- **Écran de fin d'acte** (`Ecrans` id `acte`, dans 87 ; `?ecran=acte&acte=1|2`) : faisceaux de lumière qui écrivent le chiffre de l'acte, héros au vent, trois phrases d'ARIA tapées, bilan de l'acte (étoiles, médailles, fragments par mission), suite annoncée. Ouvert par le bouton principal de l'écran de fin de la mission qui ferme un acte (`IU.fermeActe`), et par la bande des actes de la carte quand l'acte est fini.
- **Menu** : héros décalé de 64 points et un peu réduit quand le menu s'ouvre (le canon ne passe plus sous le panneau), perle au-dessus de l'épaule arrière (plus d'auréole), pose engagée contre le vent avec rafales.
- **Carte** : numéros d'arrondissement ni sous l'itinéraire, ni sous la Seine, ni l'un sur l'autre.
- **Collection** : rangée des médailles lisible à huit cartes ; un fragment gagné se LIT (texte d'ARIA tapé) ; le fragment F5 « Les deux gestes » est maintenant réellement gagnable (`Sauvegarde.d.vus` écrit à la fin de m03).
- **Fin de mission** : deux lignes de déblocage au plus + « + N AUTRES » (rien ne sort du panneau) ; un fragment gagné s'annonce avec les déblocages.
- **Bulle d'ARIA** : toujours fine en selle (`Joueur.viseLibre`) ; une mission peut déclarer `danger()` (vrai = bulle fine) ; dernière page d'une seule ligne : la ligne précédente reste au-dessus, en gris (demande de la mission 4).
- **Boucle** : `etatEssai()` ajouté. Robot, quatre parties : mort à la vague 5, 6, 7 et 7, en 47 à 96 s, 29 à 50 éliminés. `./essais.sh robot "mission=boucle"` affiche ÉCHEC par construction (une mission sans fin ne « finit » pas) : lire `mission_etat.vague` avec `./etat.sh "auto=1&mission=boucle&t=200&L=844"`.

## Fait au son (mesuré, jamais écouté)

- Thèmes : `canal` (m02, mi mineur, 126), `doute` (acte II, do mineur, 92), `boss2` (boss de m04 à m06 : le thème du boss un ton plus bas, 146). Les missions 4 à 6 déclarent `musique: 'toits'` : le thème est choisi par l'identifiant de mission (`Musique.PAR_MISSION`), rien à changer dans 74, 78, 79.
- Moteur de la moto : objet `Moteur` (72), voix continue pilotée par `Missions.m.etatEssai().v` et `.gaz` de m02 (lecture seule), coupée en pause, à la mort et hors de m02.
- Virgule `acte` (écran de fin d'acte).
- Mesures hors ligne : 72 effets conformes sur 72, aucun échantillon saturé dans les cinq pires cas (crête −2,8 dB). Moteur : −31,8 / −30,1 / −27,4 dB efficaces (frein / croisière / plein gaz), sous la musique (`canal` : −28,2 à −23,5 dB). En direct : `canal` + moteur actif sur m02, `doute` sur m04, 0 erreur.

## Demandes

- **Mission 2 (76)** : exposer la vitesse et les gaz autrement que par `etatEssai()` (qui fabrique un objet à chaque appel ; le son l'appelle 11 fois par seconde) : un `Missions.m.regime()` → `[v, gaz]` réutilisé suffirait. Dire aussi si `gaz` va bien de −1 à 1.
- **Moteur** : `Sons.NOMS` — ajouter `acte`. `essais.sh` — ajouter un essai Boucle qui lit `mission_etat.vague ≥ 4` au lieu de `fini`.
- **Missions 4 à 6** : rien d'obligatoire ; `musique: 'doute'` peut être écrit en clair.
- **Tous** : `./cap.sh … "ecran=…&demo=0"` écrit dans le stockage du navigateur ; pour une partie neuve sans rien écrire, utiliser `&neuf=1`.

## Non fait

- `Sauvegarde.d.choix.c2` (m04) n'est lu ni par la carte ni par l'atelier ; Tess n'est pas jouable.
- Aucune tenue ni arme n'a d'effet sonore propre nouveau ; les armes 7 à 10 gardent les recettes du tour 1.
- Désaturation à la mort, opacité des boutons quand un personnage passe derrière.
- Rien n'a été joué au doigt ni écouté.
