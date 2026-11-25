# Demandes du concepteur sonore

Fichiers : `src/70-son-moteur.js` (`Sono`), `71-son-effets.js` (recettes), `72-son-musique.js` (`Musique`). Mesures : `captures/son/mesures.md`. **Personne n'a écouté.**

## Ce qui marche sans rien demander
- `Sons.joue(nom, o)` : tous les noms de `Sons.NOMS` ont une recette. Avec `o = {arme, geste}` (convention de `41-armes-arsenal.js`), le moteur joue `geste:<arme>:<geste>` s'il existe, sinon `tir:<arme>` pour un geste `tir`, sinon le nom générique. Sans `o`, `tir`/`tirLourd` prennent le timbre de l'arme en main.
- Musique : `musique: 'toits'` (mission 1), thème `boss` dès qu'un ennemi `boss` est vivant, thème `menu` sur les écrans titre/carte/atelier/garderobe/collection/options. Un nom de musique inconnu joue `toits`. L'intensité est lue dans `Ennemis.actifs`, `Tirs.p`, `Joueur.pv` (lecture seule).
- Volumes : `Sauvegarde.d.options.volume` et `.musique` sont suivis automatiquement (toutes les 90 ms). API directe : `Sono.volume('general'|'musique'|'effets', 0…1)`, `Sono.muet(vrai)`.

## Demandes au moteur (aucune n'est bloquante)
1. **`Sons.NOMS`** : y ajouter les noms disponibles mais jamais émis — `explosionPetite`, `alerteRouge` (attaque imparable), `gain` (texte de gain), `bip`, `laser`, `menuValide`, `menuRetour`, `menuRefus`, `surchauffe`, `gel`, `renvoi`, `coeur`.
2. **Explosions par taille** : `10-ennemis.js` émet `explosion` ou `explosionGrosse` ; émettre `explosionPetite` quand `explose < 0,8` (et dans `51-ennemis-commun.js` pour les petites charges).
3. **Écrans** : `Ecrans.ouvre` joue `menu` pour tout ; émettre `menuValide` / `menuRetour` / `menuRefus` selon le bouton (`80-ecrans-base.js`, achat refusé de l'atelier).
4. **Écrans `pause`, `mort`, `fin`** : s'ils sont créés sous ces identifiants, la musique s'étouffe (pause, mort) ou passe au thème du menu (fin) toute seule. Un autre identifiant demande une ligne dans `Musique.etat`.
5. **Jeu en pause quand la page perd le focus** : le son se coupe seul, mais le jeu continue de tourner ; à décider côté boucle.
6. **Écran d'options** : un troisième curseur « effets » (`Sono.volume('effets')`) si la place existe ; un bouton d'essai peut appeler `Sons.joue('tir')`.
7. **Faucheuse** : sa définition porte `son: 'esquive'` ; sans effet tant que le tir sur mesure passe `{arme:'faucheuse', geste}` (c'est le cas), à garder ainsi.
