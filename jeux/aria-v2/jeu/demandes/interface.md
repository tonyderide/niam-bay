# Demandes de l'interface (fichiers 80–89) au moteur

Ce qui suit est **contourné dans mes fichiers** ; rien n'est bloquant. À intégrer proprement quand le moteur y passera.

## Contournements en place (à connaître)

1. **Affichage en jeu** — `85-ecrans-hud.js` remplace `Interface.dessine` (l'ancien reste dans `Interface.dessineMoteur`, repris automatiquement si le mien lève une erreur). L'état (`Interface.maj`, `dit`, `boss`, `gain`…) reste celui de `16-interface.js`. Souhait : que `16-interface.js` ne garde que l'état, ou appelle `Interface.dessine` défini en 85.
2. **Boutons tactiles** — `Entrees.boutons` est remplacé pour appliquer les options (taille 0,8–1,3 ; décalage vers le centre et vers le haut) ; `Entrees.dessine` est enveloppé pour dessiner le bouton FEU. Souhait : `Entrees.reglages = {taille, ecart, hauteur}` et un bouton `feu` natifs.
3. **Tir manuel** — pas de crochet : j'enveloppe `peutTirer` de chaque arme (`IU.brancheTirManuel`, au chargement) ; le tir ne part que bouton FEU tenu (ou touche F / K). Limites : le héros lève quand même l'arme vers la cible ; une arme définie après le chargement n'est pas enveloppée. Souhait : `Joueur.R.tirManuel` + `Entrees.feu` gérés dans `Joueur.majTir`.
4. **Tremblement** — `Monde.secousse` est enveloppé (option 0 / 0,4 / 1). Souhait : `Monde.forceSecousse`.
5. **Paliers d'armes** — seul le palier 1 purement chiffré est appliqué (`IU.PALIER1` : chargeur du Moineau, recharge du Parapluie…), en modifiant le champ de l'`Armes.def` au lancement de la mission. Les paliers 2 et 3 (ricochet, incendiaire…) sont achetables et affichés mais **sans effet en jeu**. Souhait : `Armes.palier(id)` lu par les armes, valeur fournie par `Sauvegarde.palier(id)`.
6. **Équipement et tenue** — `IU.lanceMission(id)` remplace temporairement `mission.armes` et `mission.perso` par ceux de la sauvegarde avant `Missions.lance`. Souhait : `Missions.lance(id, {armes, perso})`.

## Manques (non contournables de mon côté)

7. **Secrets** — `Missions.bilan()` ne donne ni `secrets` ni `secretsMax`. L'écran de fin les lit s'ils existent ; sinon la « Curiosité » est neutralisée (note calculée sur 800 puis ramenée sur 1 000) et la ligne affiche « Aucun secret ici ». Souhait : `bilan.secrets`, `bilan.secretsMax`, et `bilan.objets = ['D1', …]` (identifiants de `IU.OBJETS`) pour remplir la collection — aujourd'hui **aucun objet ne peut être gagné en jeu**.
8. **Jauge spéciale (Surcharge)** — affichée (couronne autour de la perle, « SURCHARGE PRÊTE » à 100) mais le moteur ne la dépense pas. Souhait : geste de déclenchement + `Joueur.surcharge()`.
9. **Jouables** — seule la tenue présente dans `Persos.liste` est jouée. Identifiants attendus par la garde-robe : `solal`, `solal-encre`, `solal-affiche`, `tess`, `tess-fluo`, `tess-pluie`, `valcourt`, `valcourt-service` (les engins `moineau7`, `guepe`, `chassis` ont une silhouette provisoire dessinée dans 86). Un jouable sans `Persos.def` s'affiche en ombre avec la mention « modèle en cours de couture ». PV / bouclier / mobilité propres à chaque jouable : non appliqués en jeu.
10. **Missions** — la carte liste 13 missions (`IU.MISSIONS`, identifiants `m00`…`m12`) ; seules celles présentes dans `Missions.liste` sont lançables, les autres affichent « signal en attente ». Si un identifiant diffère, le dire.
11. **Écran `mort`** — il existe maintenant : il appelle `Missions.reprend()` puis `Ecrans.ferme()` au toucher, ou seul après 3,2 s (0,3 s avec `?auto`, pour que le robot finisse toujours `m00` — vérifié : `fini: true` à 47 s).
12. **Vibrations** — `IU.vibre(ms)` existe (respecte l'option) ; le moteur peut l'appeler sur dégât reçu / bouclier brisé s'il le souhaite. Aujourd'hui seuls les menus vibrent.
13. **Volumes** — les curseurs appellent `Sono.volume('general' | 'musique', v)` s'il existe. `Sono` garde aussi ses réglages dans `localStorage` (`aria.son`) : double écriture sans conflit, mais une seule source serait plus propre.

## Outils d'essai fournis

- `?ecran=titre|menu|carte|atelier|garderobe|collection|options|fin|pause|mort|hud` · `&te=3` (secondes d'animation) · `&sel=n` · `&etoiles=n` (fin) · `&demo=0` (vraie sauvegarde) · `&plein=1&manuel=1` (hud).
- `?ecran=parcours` : enchaîne de vrais touchers à travers tous les écrans et écrit `ok / RATÉ` dans `<pre id="parcours">` (lisible avec `--dump-dom`).
- Sauvegarde : `localStorage['aria-v2-sauvegarde']`, objet `Sauvegarde.d` (format en tête de `80-ecrans-base.js`).
