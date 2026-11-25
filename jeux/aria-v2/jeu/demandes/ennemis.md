# Demandes du concepteur des ennemis au moteur

Fichiers : `src/51-ennemis-commun.js` (outils `EN`), `52-ennemis-vigiles.js` (Tireur, Porte-bouclier), `53-ennemis-machines.js` (Bélier, Bourdon, Guetteur, Tourelle),
`54-ennemis-controleur.js` (boss « Le Contrôleur »), `58-ennemis-banc.js` (planche et missions de banc). Outils : `./essai-ennemis.sh`, `./cap-ennemis.sh`.

Essais : `?planche=ennemis` · `?planche=ennemis&vue=2` (boss) · `?mission=banc&e=tireur,bouclier,belier,bourdon,guetteur,tourelle` · `?mission=banc-boss[&phase=2|3][&bosspv=N]`.
Pour une mission : `boss: { type: 'controleur', quand: {x: …}, x: …, y: 120, nom: 'Le Contrôleur' }` — il lui faut un sol plat d'au moins la largeur de l'écran.

## Contournés dans mes fichiers (à reprendre proprement dans le moteur)

1. **Pas de mise à jour ni de rendu « hors ennemi ».** J'enveloppe `Ennemis.maj`, `Ennemis.rendu`, `Ennemis.vide` (zones rouges au sol, explosions différées, rail du boss). Souhait : `Ennemis.crochets.{maj, sousLesEnnemis, vide}` ou une couche « marquages au sol » dans `Jeu.rendu`.
2. **Zones rouges tracées au sol** (cercle et bande, annoncées puis frappées) : faites dans `EN.zone / EN.bande`. Le robot ne les connaît pas : il encaisse tous les poinçons et toutes les charges. Souhait : que `Robot` lise `EN.zones` (sortir du cercle, sauter la bande).
3. **Un ennemi qui explose disparaît à l'image même de sa mort** (`fin = 0` si `explose` ou `boss`). Pour une mort de boss en deux temps, j'intercepte le coup fatal dans `pare` (état `agonie`, 1,5 s, `intouchable`) puis j'appelle `Ennemis.tue`. Souhait : `def.agonie: 1.5` géré par le moteur, et un `surMort` appelé avant le retrait.
4. **Dégâts modulés** (blindage 50 %, point faible ×2) : pas de crochet, je corrige `e.pv` dans `pare`. Souhait : `def.facteur(e, degats, q)` → multiplicateur. `Joueur.coupPorte` reçoit donc les dégâts bruts.
5. **Flash d'impact plein blanc** : sur un gros ennemi sous tir continu, la silhouette devient une tache blanche un tiers du temps et masque les annonces. Le boss ne blanchit que son dos et son masque. Souhait : flash partiel ou plafonné selon la taille.
6. **`e.sonne` posé par une arme gèle l'IA** (annonce en cours comprise, alors que la zone au sol continue). Je le remets à zéro pour le boss. Souhait : `def.insensible: true`.
7. **Avance rapide `?t` sans fenêtre** : au chargement le navigateur headless n'a pas sa taille finale, `Ecran.L` vaut ≈ 1062 pendant `?t` puis 844 au rendu ; une arène verrouillée pendant `?t` est donc plus large que l'écran et `?fige=1` montre des ennemis hors champ. Contournement d'essai : `?L=844` (dans `58-ennemis-banc.js`). Souhait : `Ecran.L` forçable par paramètre dans le moteur, ou taille lue après le premier `resize`.
8. **`Decors.refletLumiere` plante sans décor** (planche) : je teste `EN.enPlanche`.

## Manques (non contournés)

- **Barre de vie du boss segmentée par phase** (traits à 60 % et 30 %) et **point de reprise au début de chaque phase** (progression.md § 7.3). Aujourd'hui une mort rejoue tout le boss. `?phase=2|3` (`options: { phase0: 3 }`) existe côté ennemi pour reprendre à une phase.
- **La rame de la phase 2** (progression.md) n'est pas faite : il faut des plateformes et un décor de quai. Le rail du boss est dessiné par l'ennemi lui-même, faute d'objet de décor ; un décor « quai » pourrait le fournir.
- **Crochet de dialogue** : le boss appelle `Interface.dit('ARIA', …)` trois fois (premier poinçon coincé, deux changements de phase). Si la mission veut ses propres répliques, dites-le : je les retire.
- **Sons** : j'émets `alerte`, `tirEnnemi`, `explosion`, `explosionGrosse`, `impact`. Il manquerait `poincon`, `charge`, `railCasse`, `bossPhase`.
- **Ordre des numéros** : ARCHITECTURE.md réserve 40–49 aux ennemis ; la consigne m'a donné `5*-ennemis*`. `40-ennemis-essai.js` définit encore `tireur` et `guetteur`, que mes fichiers remplacent (chargés après) : il peut être supprimé.
