# Tour 3 — armurier et progression (41 à 45, 47, 48)

## Ce qui existe

- **Dix armes** dans `Arsenal.NOMS` : Moineau, Parapluie, Faucheuse, Cigale, Pétanque, Givre (42 à 44), Aiguille, Fil d'Ariane, Ruche, Singularité (47). Chacune a tir, spécial, paliers 1 à 3.
- **Paliers** : `Arsenal.paliers[id]` (rempli depuis la sauvegarde par 80) ou `?palier=n`. Palier 1 = un chiffre (`fiche.paliers`), paliers 2 et 3 = un comportement. Un losange par palier est dessiné sur l'arme (`Arsenal.marque`).
- **Modules** (48) : 15 modules, 6 résonances, `Modules.equipes()` (3 places), `Modules.bascule(id)` pour un écran d'équipement. Essai : `?modules=briquet,bobine,glacon` ou `?modules=tous`. Un module ramassé en mission (`Missions.trouve('module-id')`) agit tout de suite.
- **Économie** : `Modules.COUTS = [400, 1200, 3000]` (remplace `IU.COUTS` au chargement) ; `Modules.ECO` : la ferraille ramassée vaut plein tarif jusqu'à 450 de valeur brute dans la mission, 30 % ensuite, 12 % au-delà de 1 800.
- **Essais** : `?armes=aiguille,fil` impose l'équipement d'une mission ; `?mission=stand&arme=X&palier=n` (`&arret=MOT|tirN&apres=s` fige à un instant, `&demo=special|brise|saut`, `&bouge=1`) ; `?mission=ttk&arme=X&palier=n&auto=1&t=330` mesure le temps pour abattre chaque famille (`__etat().mission_etat`).

## Mesures (25/11, robot, banc `ttk`, médiane de 3, secondes entre l'apparition et la mort)

| arme | palier | dégâts/s tenus | tireur | matraqueur | bouclier | bélier | bourdon | guetteur | tourelle |
|---|---|---|---|---|---|---|---|---|---|
| Moineau | 0 / 3 | 44 / 48 | 0,8 / 0,8 | 0,7 / 0,7 | 4,3 / 4,6 | 3,6 / 3,6 | 0,4 / 0,4 | 0,6 / 0,6 | 1,0 / 1,0 |
| Parapluie | 0 / 3 | 62 / 67 | 0,6 / 0,6 | 0,6 / 0,6 | 2,4 / 2,4 | 3,7 / 2,4 | 0,7 / 0,7 | 0,6 / 0,6 | 1,5 / 1,5 |
| Faucheuse | 0 / 3 | 98 / 144 | 0,3 / 0,1 | 0,3 / 0,3 | 1,6 / 1,8 | 1,6 / 1,0 | 2,5 / 2,6 | 1,3 / 1,3 | 0,6 / 0,6 |
| Cigale | 0 / 3 | 48 / 50 | 0,9 / 0,9 | 0,8 / 0,8 | 3,5 / 3,5 | 5,3 / 2,5 | 0,6 / 0,7 | 0,8 / 0,8 | 1,1 / 1,1 |
| Pétanque | 0 / 3 | 63 / 111 | 0,5 / 0,5 | 0,5 / 0,5 | 0,5 / 0,5 | 2,9 / 1,3 | 1,3 / 0,2 | 0,5 / 0,6 | 0,5 / 0,5 |
| Givre | 0 / 3 | 27 / 27 | 1,0 / 1,0 | 1,6 / 1,1 | 1,6 / 1,6 | 5,5 / 4,8 | 0,3 / 0,3 | 0,6 / 0,6 | 1,3 / 1,3 |
| Aiguille | 0 / 3 | 84 / 108 | 1,0 / 0,7 | 1,0 / 0,7 | 4,9 / 0,7 | 2,3 / 1,8 | 1,0 / 0,7 | 1,0 / 0,7 | 1,0 / 0,7 |
| Fil d'Ariane | 0 / 3 | 73 / 83 | 0,8 / 0,5 | 0,9 / 0,4 | 8,8 / 4,7 | 2,2 / 1,5 | 0,4 / 0,1 | 0,6 / 0,2 | 1,1 / 0,5 |
| Ruche | 0 / 3 | 50 / 71 | 0,8 / 0,7 | 1,1 / 0,8 | 1,7 / 0,9 | 2,9 / 2,4 | 1,0 / 0,6 | 1,8 / 0,5 | 1,2 / 0,7 |
| Singularité | 0 / 3 | 53 / 53 | 2,1 / 2,1 | (faussé) | 2,2 / 2,2 | 4,0 / 4,0 | 0,5 / 0,7 | 0,4 / 1,5 | 2,2 / 2,2 |

Lecture : le Fil d'Ariane ne sait pas ouvrir un porte-bouclier (8,8 s), l'Aiguille non plus avant le palier 2 (4,9 → 0,7 s), la Faucheuse peine contre ce qui vole, le Givre est une arme d'appui (27 dégâts/s, il gèle). La Singularité contre le matraqueur est faussée : l'orbe de la cible précédente le tue à l'apparition. Le palier 3 de la Singularité (zone lente) ne change aucun chiffre du banc, cible seule.

Ferraille ramassée par le robot, première partie : m00 76 · m01 709 · m02 1 213 · m03 446 = **2 444** (3 143 avant le troisième seuil ; 5 200 au tour 2). S'y ajoutent les primes de l'interface (note : 0 à 400 ; défi : 150). Une arme au palier 3 coûte 4 600.

Robot sur m01 : Aiguille + Fil 219 s, 238 PV perdus · Ruche + Singularité 190 s, 101 PV · armes de base 230 s, 168 PV · `modules=tous` 156 s, 89 PV. Sur m03 avec Aiguille + Ruche au palier 3 : 99 s, 0 PV perdu (165 s et 170 PV avec l'équipement de la mission) — Valcourt est trop tendre face à ces deux armes montées.

## Demandes au moteur

1. **Crochets de dégâts** : `Ennemis.blesse` est enveloppé dans 41 (`Arsenal.avantCoup` : facteur avant le coup ; `Arsenal.apresCoup` : après, avec la perte réelle). À remplacer par `Ennemis.avantCoup / apresCoup` natifs ; un ennemi qui corrige `e.pv` dans `pare` (boss) fausse la perte lue.
2. **Crochets du joueur** : `Joueur.touche`, `Joueur.meurt`, `Joueur.ramasse`, `Missions.lance`, `Missions.trouve` sont enveloppés dans 48 (esquive parfaite, coup mortel, rendement de la ferraille, réglages au lancement, module ramassé). Souhait : `Joueur.surEsquiveParfaite`, `Joueur.avantMort() → vrai = annulée`, `Butin.rendement(q)`, `Missions.surLance`.
3. **Textes au bord** : `Particules.texte` ne ramène pas dans le cadre un mot né hors champ à gauche ou à droite (« INTERCEPTÉ » coupé ; borné à la main dans 47).
4. **Robot** : il ne se sert jamais du tir spécial tenu ni de la seconde détente de la Singularité (re-tirer = imploser) ; les spéciaux ne sont vus qu'au stand (`&demo=special`).
5. **`?arret=`** (45) n'agit que sur le stand : un gel « au premier texte contenant MOT » dans `99-jeu.js` servirait à tous pour les captures.
6. **`src/46-vehicule-moto.js` ligne 123** (plantage signalé, « fourgon », `eclair` sur undefined) : pas mon fichier, non modifié ; non reproduit le 25/11 au soir, le robot finit m02 sans erreur (265 s).

## Demandes à l'interface (80 à 89)

- Un **écran des modules** : `Modules.LISTE` (nom, étiquette, couleur, effet, source), `Modules.possede(id)`, `Modules.equipes()`, `Modules.bascule(id)`, `Modules.RESONANCES`. Aujourd'hui les trois premiers possédés sont équipés d'office.
- Atelier : les quatre armes de l'acte II ont leurs clés posées par 48 si l'atelier ne les a pas (`aiguille` : m03 finie ; `fil`, `ruche`, `singularite` : 6, 8, 10 médailles). À remplacer par les missions qui les donnent (m04 à m06).
- Défis de maîtrise du palier 3 (progression.md) : non faits, le palier 3 s'achète seulement.
