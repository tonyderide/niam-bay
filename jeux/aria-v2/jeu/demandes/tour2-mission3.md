# Mission 3 « Sous la verrière » — demandes au moteur (tour 2)

Fichiers : `src/63-decor-garenord.js` (`GareNord`), `src/55-ennemis-valcourt.js` (`Valcourt`), `src/77-mission3-garenord.js` (`Mission3`, mission `m03`, écran `choix-m03`).
Essais : `?mission=m03&seq=2` (le train) · `&phase=3` · `&pvboss=40` · `&choix=achever` · `&ecranchoix=1` · `&debug=1` (ajoute `m3` à `__etat()` : vitesse, tunnel, caténaires, état de Valcourt, coups reçus par cause, point le plus haut du boss).

## Ce que j'ai dû envelopper faute de crochet (rien n'est modifié dans 00–19, 99)

1. **Calque après le monde, avant les lumières** — `Lumiere.rendu` est enveloppé dans 63 pour peindre le noir du tunnel (percé par chaque halo et rayon déposés dans `Lumiere`) et le poteau flou du premier plan. Demande : `Decors.def({ calque(c, t) })` appelé dans `Jeu.rendu` juste avant le premier `Lumiere.rendu`, et un accès officiel à la liste des lumières de l'image (aujourd'hui je lis `Lumiere.hx/hy/hrx/hry/ha/n` et `Lumiere.rayons/nr`).
2. **Décor qui défile sans que le monde bouge** — `plans: []` et tout le fond est peint dans `anime` avec mes propres tampons (`Ecran.tampon`), décalés de `GareNord.defile`. Demande : `Decors.defile` (décalage ajouté à `C.x` pour les plans) ou un paramètre `vitesse` par plan.
3. **Rendu et mise à jour « hors ennemi »** — murs de flammes et jet d'eau : `Ennemis.rendu` enveloppé dans 55, `Jeu.chaquePas` enregistré au `load` (55 est chargé avant 99 : `Jeu` n'existe pas encore). Demande : `Ennemis.def({ monde(c, e) })` dessiné hors du tampon de silhouette (un jet de 400 unités ne tient pas dans `rayonDessin`).
4. **Robot** — `Robot.maj` enveloppé dans 77 (seulement quand la mission est `m03`) : il s'accroupit sous les caténaires et le jet tendu, saute la nappe, les murs de flammes et la charge, et descend d'un kiosque quand un ennemi est juste dessous (le robot du moteur s'arrête au bord d'une plateforme dès qu'un ennemi est proche : il restait bloqué pour toujours). Demande : `Missions.def({ robot(E, J, dt) })`, et corriger l'arrêt au bord.
5. **Boss en plusieurs séquences / boss épargné** — à 65 % Valcourt rompt : je retire l'ennemi d'`Ennemis.actifs` et je pose `S.bossMort = true` à la main ; à la fin, épargnée, elle ne meurt jamais : je termine la mission moi-même (`M.finie = true; Ecrans.ouvre('fin', M.bilan())`). Demande : `Missions.bossParti(S)` et `Missions.termine()`.
6. **Reprise par phase** — `Valcourt.reprise3` (lu dans `init`) : la phase 3 atteinte, on reprend à la phase 3. Demande : `boss: { reprise: e => options }`.
7. **Choix moral** — enregistré dans `Sauvegarde.d.choix = { valcourt: 'epargnee' | 'achevee', hesitation: s }` (clé libre : `Sauvegarde.neuve()` ne la connaît pas, `charge()` la conserve). Le bilan de fin ne le montre pas. Demande : `Sauvegarde.choix(id, valeur)` et une ligne dans l'écran de fin.
8. **Essai « boss »** — `./essais.sh boss "mission=m03&seq=2"` relance `Missions.lance` : `?seq` n'est honoré qu'une fois (`_sautFait`), l'essai repart donc de la séquence 0. Le cadre du duel sur le train est mesuré par `&debug=1` (`m3.haut`). Demande : que l'essai boss accepte `seq`.
9. **`75-mission1-belleville.js`** : son crochet `?debug=1` lit `Missions.m.etat.trouves` sans vérifier qu'il existe — toute mission dotée d'un `etat` sans `trouves` plante `__etat()`. J'ai ajouté `trouves: {}` à mon état pour le contourner.
10. **Vent sur les tissus** — j'appelle `J.corps.simRubans(dt, vent)` depuis la mission pour que la cape claque sur le train ; à officialiser (`Decors.ambiance.ventTissu` ?).
11. **Sons** manquants que j'approche avec les noms existants : jet d'eau continu, roulement du train, entrée/sortie de tunnel, verre brisé, souffle des flammes.

## Non réglé / à savoir

- Difficulté (`degatsEnnemis: 1.15`, PV de Valcourt 4 200, dégâts 7 / 18 / 20 / 22) réglée **au robot seulement**, jamais au doigt.
- `IU.missionOuverte` exige `m02` finie : `m03` n'est joignable depuis la carte que si la mission 2 existe ; sinon `?mission=m03`.
- Le portrait/tenue jouable de Valcourt (`valcourt` dans la garde-robe) n'est pas fourni : elle est un dessin libre d'ennemi, pas un `Persos.def`.
