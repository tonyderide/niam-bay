# ARIA v2 — Progression, arsenal et rejouabilité

Document de conception. Destiné aux programmeurs, au scénariste et aux graphistes.
Tous les chiffres sont des **valeurs de départ** : ils sont cohérents entre eux (voir § 9, vérifications), mais ils n'ont pas encore été joués. Ils doivent vivre dans un seul fichier de données (`data/equilibrage.js`) pour être réglés sans toucher au code.

Légende : **[V1]** indispensable à la première version jouable · **[V1.5]** à ajouter dès que la V1 tient debout · **[V2]** peut attendre.

Unités : distances en pixels sur un écran logique de **844 × 390**, temps en secondes, dégâts en points de vie (PV). Le personnage mesure environ 48 px de haut.

---

## 0. Principes directeurs

1. **Une main bouge, l'autre agit.** Pouce gauche : manette virtuelle flottante. Pouce droit : quatre zones seulement — TIR (maintenu), SAUT, ESQUIVE, SECONDAIRE. Le SPÉCIAL est une grosse jauge cliquable au-dessus du bouton de tir, qui n'apparaît que pleine. Changer d'arme : toucher l'icône d'arme (2 armes portées).
2. **La visée est assistée.** Le tir part dans la direction du regard et se cale sur l'ennemi le plus proche dans un cône de ±25°. Narrativement, c'est ARIA qui vise pour nous — et c'est exactement ce qu'elle nous retirera ou retournera contre nous en fin de jeu.
3. **Chaque arme change la façon de se placer**, pas seulement un chiffre de dégâts.
4. **Rien ne s'achète avec de l'argent réel.** Une seule monnaie de jeu, la **ferraille**, gagnée en jouant. Les personnages et les objets de collection se gagnent uniquement par des actes de jeu.
5. **Tout danger est annoncé.** Code couleur unique dans tout le jeu (§ 7.1).
6. **Hors ligne total.** Sauvegarde dans `localStorage`, aucune requête réseau, variantes quotidiennes calculées à partir de la date de l'appareil.

---

## 1. Les 10 armes

On porte **2 armes** à la fois, choisies avant la mission. Pas de ramassage de munitions : chaque arme a soit un chargeur à rechargement automatique, soit une jauge de chaleur. C'est plus simple à coder et plus lisible sur téléphone.

Chaque arme a un **tir secondaire** sur un temps de recharge propre (bouton SECONDAIRE).

### 1.1 Tableau d'ensemble

| # | Arme | Rôle | Dégâts | Cadence | Portée | Chargeur / chaleur | DPS théorique | Débloquée | Version |
|---|------|------|--------|---------|--------|--------------------|---------------|-----------|---------|
| 1 | **Moineau** (pistolet à rail) | polyvalent, précis | 12 | 5 /s | 520 | 15 coups, recharge 0,9 s | 60 | Mission 1 | V1 |
| 2 | **Parapluie** (fusil à dispersion) | corps à corps, contrôle | 7 × 10 | 1,1 /s | 220 (chute des dégâts après 120) | 4 coups, recharge 1,2 s | 77 de près | Mission 1 | V1 |
| 3 | **Faucheuse** (lame à arc) | mêlée, combos | 25 / 25 / 45 | combo de 3 en 0,9 s | 70 | aucun | 105 | Mission 1 | V1 |
| 4 | **Cigale** (mitrailleuse rotative) | suppression | 7 | 4 → 12 /s (montée en 1 s) | 460 | chaleur : 4 s de tir, 1,5 s de refroidissement | 84 lancée | Mission 2 | V1 |
| 5 | **Pétanque** (lance-boules) | zone, tir en cloche | 70 (rayon 60) | 1,2 /s | cloche, 380 | 3 coups, recharge 1,6 s | 84 en zone | Mission 3 (boss) | V1 |
| 6 | **Givre** (projecteur cryogénique) | contrôle de foule | 50 /s en cône | continu | 160, cône 40° | chaleur inversée : 3 s, 2 s | 50 + gel | Mission 4 | V1.5 |
| 7 | **Aiguille** (arbalète à rail) | tireur d'élite, perce | 150 | 0,8 /s | tout l'écran, traverse 3 ennemis | 1 coup, recharge 1,25 s | 120 | Mission 6 | V1.5 |
| 8 | **Fil d'Ariane** (faisceau) | cible unique, boss | 40 → 120 /s (montée en 2 s) | continu | 340 | chaleur : 5 s, 2 s | 120 lancé | Mission 7 | V1.5 |
| 9 | **Ruche** (essaim guidé) | tir sans viser, mobilité | 6 × 14 | 1 salve / 1,2 s | 600, guidé | 2 salves, recharge 2 s | 70 | Mission 9 | V2 |
| 10 | **Singularité de poche** | regroupement, combo | 30 /s pendant 3 s puis 80 | 1 orbe / 2,5 s | orbe lent, 300 | 1 orbe | 68 en zone | Mission 10 (boss) | V2 |

### 1.2 Fiche détaillée de chaque arme

Coût des paliers, identique pour toutes les armes : **palier 1 = 150 ferraille, palier 2 = 400, palier 3 = 900 + défi de maîtrise** (un acte de jeu propre à l'arme). Le palier 3 change toujours le *comportement*, jamais seulement un chiffre.

**1. Moineau — pistolet à rail** [V1]
- Comportement : tir droit, rapide, aucune dispersion. L'arme « de confiance », jamais mauvaise.
- Secondaire — *Coup de bec* (recharge 4 s) : maintenir 0,6 s, tir chargé de 90 dégâts qui traverse tout.
- Palier 1 : chargeur 15 → 20. Palier 2 : chaque 5ᵉ balle ricoche vers un second ennemi (dégâts 60 %).
- Palier 3 (défi : 50 éliminations au tir chargé) : un tir chargé qui tue rend le chargeur entier instantanément.

**2. Parapluie — fusil à dispersion** [V1]
- Comportement : 10 plombs en éventail de 30°. Repousse les petits ennemis de 40 px. Énorme de près, faible de loin.
- Secondaire — *Coup de vent* (recharge 6 s) : souffle court (portée 110) qui **renvoie les projectiles orange** vers l'ennemi et fait tomber les boucliers.
- Palier 1 : recharge 1,2 → 0,9 s. Palier 2 : les ennemis repoussés contre un mur ou un autre ennemi prennent 30 dégâts.
- Palier 3 (défi : renvoyer 40 projectiles) : tirer en l'air vers le bas donne un **second saut** (recul propulseur).

**3. Faucheuse — lame à arc** [V1]
- Comportement : combo de trois coups, le troisième frappe en arc large (120°) et projette. Pendant le combo, **les balles orange touchées sont coupées**. C'est la moitié « beat them all » du jeu.
- Secondaire — *Fente* (recharge 3 s) : ruée de 180 px qui traverse les ennemis, 40 dégâts, invulnérable 0,2 s.
- Palier 1 : portée 70 → 90. Palier 2 : chaque coup rend 2 points de bouclier.
- Palier 3 (défi : finir 30 ennemis avec le 3ᵉ coup) : 4ᵉ coup ajouté, onde de choc à distance (60 dégâts, portée 300).

**4. Cigale — mitrailleuse rotative** [V1]
- Comportement : monte en cadence, ralentit le déplacement de 30 % pendant le tir. Si la chaleur atteint 100 %, blocage de 2,5 s (au lieu de 1,5).
- Secondaire — *Purge* (recharge 8 s) : vide la chaleur d'un coup en un jet de vapeur qui étourdit 1 s autour de soi (rayon 90).
- Palier 1 : temps de tir 4 → 5,5 s. Palier 2 : plus de ralentissement au sol.
- Palier 3 (défi : 15 s de tir cumulé sans surchauffe dans une mission) : au-delà de 70 % de chaleur, les balles deviennent incendiaires (+4 dégâts/s pendant 3 s).

**5. Pétanque — lance-boules** [V1]
- Comportement : boule en cloche qui rebondit une fois puis explose. On tire par-dessus les boucliers et les couverts.
- Secondaire — *Cochonnet* (recharge 7 s) : pose une mine collante ; la prochaine boule tirée vole droit vers elle. Explosion double (140).
- Palier 1 : rayon 60 → 80. Palier 2 : 2 rebonds, dégâts +15 % par rebond.
- Palier 3 (défi : toucher 4 ennemis d'une seule boule, 10 fois) : l'explosion libère 4 billes secondaires (25 dégâts chacune).

**6. Givre — projecteur cryogénique** [V1.5]
- Comportement : cône court. Applique du *froid* : à 100 % (1,5 s d'exposition) l'ennemi est gelé 2,5 s. Un ennemi gelé frappé par une autre arme **se brise** : dégâts ×2 et éclats (20) autour.
- Secondaire — *Congère* (recharge 10 s) : dresse un mur de glace (200 PV, 5 s) qui bloque les tirs.
- Palier 1 : portée 160 → 200. Palier 2 : les ennemis brisés gèlent leurs voisins à 50 %.
- Palier 3 (défi : briser 60 ennemis) : le sol gelé reste 4 s, on y glisse 40 % plus vite, les ennemis y dérapent.

**7. Aiguille — arbalète à rail** [V1.5]
- Comportement : un trait instantané, perce 3 ennemis. Les **points faibles** (marqués d'un losange) prennent ×2. Rester immobile 0,5 s avant le tir : +30 %.
- Secondaire — *Balise* (recharge 9 s) : marque un ennemi ; pendant 5 s tous les dégâts qu'il reçoit sont augmentés de 25 %, quelle que soit l'arme.
- Palier 1 : recharge 1,25 → 1 s. Palier 2 : perce tout, y compris les boucliers.
- Palier 3 (défi : 25 doublés — deux éliminations d'un seul trait) : chaque ennemi traversé ajoute +25 % au suivant.

**8. Fil d'Ariane — faisceau** [V1.5]
- Comportement : faisceau continu verrouillé sur une cible, dégâts croissants tant qu'on tient. Lâcher = retour à zéro. L'arme des boss.
- Secondaire — *Nœud* (recharge 8 s) : relie la cible à l'ennemi le plus proche (portée 200) ; les dégâts sont partagés à 60 % pendant 4 s.
- Palier 1 : montée 2 → 1,4 s. Palier 2 : le faisceau saute sur une nouvelle cible sans perdre sa montée si l'ancienne meurt.
- Palier 3 (défi : maintenir 6 s d'affilée sur un boss) : à pleine puissance, le Nœud relie jusqu'à 4 ennemis.

**9. Ruche — essaim guidé** [V2]
- Comportement : 6 micro-drones guidés qui se répartissent sur les cibles à l'écran. On peut tirer en fuyant. Faible sur cible unique blindée.
- Secondaire — *Reine* (recharge 12 s) : pose un nid qui tire 1 drone/s pendant 6 s.
- Palier 1 : 6 → 8 drones. Palier 2 : les drones sans cible tournent autour du joueur et interceptent une balle orange chacun.
- Palier 3 (défi : 40 éliminations sans regarder la cible, c'est-à-dire dos tourné) : un drone qui tue se relance sur une autre cible.

**10. Singularité de poche** [V2]
- Comportement : orbe lent qui s'arrête au premier contact, **aspire** les ennemis légers dans un rayon de 140 pendant 3 s puis implose. Fait de toutes les autres armes des armes de zone.
- Secondaire — *Fronde* (recharge 10 s) : inverse l'orbe actif, qui projette tout vers l'extérieur (50 dégâts + dégâts de collision).
- Palier 1 : rayon 140 → 180. Palier 2 : aspire aussi les projectiles orange.
- Palier 3 (défi : 8 ennemis dans une seule implosion) : l'implosion laisse une zone qui ralentit de 50 % pendant 4 s.

### 1.3 Pourquoi ces trois armes au départ

Moineau (distance), Parapluie (contact + renvoi), Faucheuse (mêlée). Dès la première mission le joueur choisit **2 sur 3** : trois paires possibles, trois façons de jouer la même mission, donc une raison de la rejouer avant même le premier déblocage.

---

## 2. Les 6 jouables à collectionner

Quatre personnages à pied et deux engins. Chacun a ses PV, sa mobilité, **sa propre attaque spéciale** et une contrainte qui oblige à jouer autrement. Aucun n'est « meilleur » : la note de mission est enregistrée par jouable, ce qui multiplie les objectifs.

| # | Jouable | PV / bouclier | Mobilité | Particularité | Spécial (jauge pleine) | Déblocage (toujours par le jeu) | Version |
|---|---------|---------------|----------|---------------|------------------------|---------------------------------|---------|
| 1 | **L'Opérateur** | 100 / 50 | saut, 2 esquives | équilibré, visée assistée complète | *Surcharge* : ARIA ralentit le temps à 30 % pendant 4 s | disponible au départ | V1 |
| 2 | **Inès, « la Colleuse »** (grimpeuse, afficheuse de nuit) | 80 / 30 | double saut, course sur les murs, 3 esquives | +20 % de dégâts en l'air ; fragile | *Affichage sauvage* : 3 leurres holographiques pendant 6 s, les ennemis les visent | finir la mission 3 avec la note A ou mieux | V1 |
| 3 | **Bastien, « Rempart »** (ancien des forces de l'ordre) | 160 / 80 | lent (−15 %), pas d'esquive | ESQUIVE devient **garde** : bloque tout tir orange de face, parade parfaite (fenêtre 0,2 s) = renvoi | *Charge* : ruée de 400 px, 120 dégâts, renverse les lourds | mission 5 : protéger les 3 civils du convoi (choix moral) | V1.5 |
| 4 | **Moineau‑7** (drone de reconnaissance récupéré) | 60 / 0 | **vol libre** dans les 8 directions, pas de gravité | une seule arme, mais pas de recharge ; joue le jeu comme un pur jeu de tir aérien | *Essaimage* : se divise en 3 pendant 5 s (triple tir) | trouver 6 cassettes | V1.5 |
| 5 | **La Guêpe** (moto électrique) | 120 / 40 | défilement rapide, dérapage, saut de rampe | **percuter** fait 80 dégâts ; arme montée fixe vers l'avant ; jouable dans les missions de poursuite puis dans toute mission à ciel ouvert en mode sans fin | *Nitro* : 3 s invulnérable, écrase tout | vaincre le boss 2 (« la Rocade ») | V1 pour la mission 5, V2 comme jouable libre |
| 6 | **Le Châssis** (corps prêté par ARIA) | 90 / 60 | flotte, téléportation courte (120 px) à la place de l'esquive | le tir secondaire est remplacé par **Détournement** : un ennemi sous 30 % de PV change de camp pendant 8 s | *Chœur* : tous les drones et tourelles à l'écran changent de camp 6 s | obtenir 2 fins différentes | V2 |

Notes de conception :
- **Inès** = style plateforme-vitesse. **Bastien** = style bagarre et parade. **Moineau‑7** = style tir aérien. **La Guêpe** = style course-poursuite. **Le Châssis** = style « marionnettiste ». Avec l'Opérateur, cela donne les « plusieurs styles de jeu » demandés sans écrire six jeux : le moteur de niveau est le même, seul le contrôleur du joueur change.
- Jouer le Châssis modifie les dialogues d'ARIA (elle dit « nous ») : petit coût d'écriture, gros effet. [V2]
- Chaque jouable a **3 tenues** (voir § 5), purement visuelles.

---

## 3. Modules passifs (15)

**3 emplacements** au départ, 4ᵉ après la mission 4, 5ᵉ après la mission 8. Chaque module porte **une étiquette**. Deux modules de la même étiquette activent une **résonance** (bonus de paire). Certaines paires croisées ont un effet nommé (§ 3.3).

Les modules se trouvent en mission (caisses cachées, boss) ou s'obtiennent par défi. On ne les perd jamais.

### 3.1 Liste

| # | Module | Étiquette | Effet | Obtention | Version |
|---|--------|-----------|-------|-----------|---------|
| 1 | **Briquet** | Feu | 15 % de chance par coup d'enflammer : 8 dégâts/s pendant 3 s | Mission 1, caisse | V1 |
| 2 | **Poudre noire** | Feu | Un ennemi en feu qui meurt explose (40, rayon 70) | Mission 4, caisse | V1 |
| 3 | **Chalumeau** | Feu | +25 % de dégâts à moins de 100 px | Défi : 100 éliminations en mêlée | V1.5 |
| 4 | **Bobine** | Arc | Chaque 6ᵉ coup déclenche un arc vers 2 ennemis voisins (20) | Mission 2, caisse | V1 |
| 5 | **Paratonnerre** | Arc | Une esquive parfaite étourdit 1 s les ennemis à 90 px | Boss 1 | V1 |
| 6 | **Dynamo** | Arc | Se déplacer charge une réserve ; le prochain tir après 2 s de course fait +50 % | Mission 6, caisse | V1.5 |
| 7 | **Glaçon** | Givre | Les coups ralentissent de 20 % pendant 2 s | Mission 4, secret | V1 |
| 8 | **Cristal** | Givre | Ennemis ralentis ou gelés : +30 % de dégâts critiques subis | Boss 3 | V1.5 |
| 9 | **Ressorts** | Élan | +1 esquive en réserve | Mission 3, caisse | V1 |
| 10 | **Semelles** | Élan | +12 % de vitesse ; le saut au mur est possible pour tous | Défi : mission 2 en moins de 3 min | V1 |
| 11 | **Contre-pied** | Élan | Après une esquive, le prochain coup dans la seconde fait +60 % | Mission 7, caisse | V1.5 |
| 12 | **Plastron** | Garde | Bouclier +25 ; délai de recharge 3 → 2,2 s | Mission 2, secret | V1 |
| 13 | **Second souffle** | Garde | Une fois par mission, un coup mortel laisse à 1 PV + 2 s d'invulnérabilité | Boss 2 | V1 |
| 14 | **Aimant** | Butin | Rayon de ramassage ×3 ; +15 % de ferraille | Mission 1, secret | V1 |
| 15 | **Oreillette pirate** | Butin | Affiche les secrets sur la mini-carte ; +20 % de jauge spéciale gagnée. *ARIA le commente et le désapprouve.* | Trouver 5 dossiers | V1.5 |

### 3.2 Résonances de paire (deux modules de même étiquette)

| Étiquette | Résonance | Version |
|-----------|-----------|---------|
| Feu ×2 | *Brasier* : le feu se propage aux ennemis à 50 px | V1 |
| Arc ×2 | *Court-circuit* : les arcs étourdissent 0,4 s | V1 |
| Givre ×2 | *Verglas* : le ralentissement monte à 40 %, gel à l'accumulation | V1.5 |
| Élan ×2 | *Funambule* : esquive rechargée 30 % plus vite, +10 % de dégâts en l'air | V1 |
| Garde ×2 | *Carapace* : bouclier plein = 20 % de dégâts subis en moins | V1 |
| Butin ×2 | *Chineur* : les élites lâchent toujours un soin | V1.5 |

### 3.3 Combinaisons croisées nommées

Elles sont détectées par une simple table `[idA, idB] → effet`. Les découvrir remplit un carnet (objectif de collection gratuit).

| Combinaison | Nom | Effet | Version |
|-------------|-----|-------|---------|
| Briquet + Glaçon | *Choc thermique* | Enflammer un ennemi ralenti (ou l'inverse) : 60 dégâts immédiats | V1 |
| Bobine + Glaçon | *Supraconducteur* | Les arcs touchent 4 ennemis au lieu de 2 s'ils sont ralentis | V1.5 |
| Poudre noire + Aimant | *Feu d'artifice* | Les explosions attirent la ferraille et en doublent la valeur | V1.5 |
| Paratonnerre + Contre-pied | *Riposte* | L'esquive parfaite recharge aussi le tir secondaire | V1.5 |
| Plastron + Dynamo | *Bélier* | Courir bouclier plein renverse les petits ennemis | V2 |
| Second souffle + Chalumeau | *Dos au mur* | Sous 25 % de PV : +40 % de dégâts | V2 |

Réalisation : chaque module est un objet `{id, etiquette, crochets:{surCoup, surMort, surEsquive, stats}}`. Le moteur n'expose que 5 crochets (`surCoup`, `surElimination`, `surEsquiveParfaite`, `surDegatSubi`, `chaqueImage`) et une table de statistiques modifiables. Les 15 modules tiennent dans un seul fichier.

---

## 4. Vie, bouclier, esquive, charge spéciale — règles chiffrées

Valeurs pour l'Opérateur ; les autres jouables appliquent leurs multiplicateurs (§ 2).

### 4.1 Points de vie [V1]
- **100 PV.** Ne se régénèrent pas seuls.
- Soins : petite cellule (+15, lâchée par 8 % des ennemis de base, 100 % des élites si PV < 40 %), grande cellule (+50, placée à la main avant chaque boss et aux points de contrôle).
- **Sous 25 PV** : bords d'écran rouges, battement de cœur, et la *chance cachée* : les 3 prochains tirs ennemis ont une zone de collision réduite de 20 %. Le joueur ne le sait pas ; il se sent héroïque.
- Mort : retour au dernier point de contrôle (un tous les 60 à 90 s de jeu), PV pleins, **sans perdre la ferraille ramassée**. La note de mission compte les morts.

### 4.2 Bouclier [V1]
- **50 points**, absorbe les dégâts avant les PV.
- Recharge : commence **3 s** après le dernier dégât subi, à **20 points/s** (plein en 2,5 s).
- Un coup qui brise le bouclier ne déborde **jamais** sur les PV (le surplus est perdu) : une erreur ne coûte pas double.
- Bouclier brisé : 0,5 s d'invulnérabilité + onde visuelle. Cela laisse le temps de comprendre.
- Les attaques **rouges** (§ 7.1) ignorent le bouclier.

### 4.3 Esquive [V1]
- Roulade de **140 px en 0,32 s**, dans la direction de la manette (ou vers l'arrière si la manette est au repos).
- **Invulnérable de 0,04 à 0,26 s** (0,22 s).
- **2 charges**, chacune se recharge en **1,4 s** ; délai minimal de 0,15 s entre deux esquives.
- Peut interrompre n'importe quelle action sauf le spécial. Utilisable en l'air (une fois par saut).
- **Esquive parfaite** : un projectile ou un coup traverse le personnage pendant les 0,12 premières secondes d'invulnérabilité → ralenti global à 40 % pendant 0,5 s, **+8 de jauge spéciale**, charge d'esquive rendue. C'est le geste que le jeu récompense le plus.

### 4.4 Charge spéciale [V1]
- Jauge de **0 à 100**. Elle se conserve entre les points de contrôle, pas entre les missions.
- Gains : **+1 par tranche de 40 dégâts infligés**, +2 par ennemi de base éliminé, +6 par élite, +8 par esquive parfaite, +3 par projectile renvoyé, +0,5 par point de dégât subi (consolation).
- Rythme visé : **un spécial toutes les 45 à 60 s** de combat normal, 2 à 3 par boss.
- Déclenchement : 0,3 s d'animation plein écran, **invulnérable pendant toute sa durée**, ne peut pas être interrompu.
- Effet : propre au jouable (§ 2). Pour l'Opérateur, *Surcharge* : temps à 30 % pour les ennemis pendant 4 s, cadence du joueur inchangée.

### 4.5 Enchaînement (combo) [V1]
- Compteur qui monte à chaque coup porté, retombe à zéro après **2,5 s** sans toucher ou après un dégât subi aux PV (le bouclier ne le casse pas).
- Paliers : ×1 (0‑9), ×1,5 (10‑24), ×2 (25‑49), ×3 (50+). Le multiplicateur s'applique à la **ferraille** et au **score**, pas aux dégâts : il récompense sans déséquilibrer.

### 4.6 Ferraille (monnaie unique) [V1]
- Sources : ennemis (2 à 5), élites (25), boss (300), secrets (50), note de mission (S : 400, A : 250, B : 150, C : 75), défis (100 à 300).
- Revenu attendu : **≈ 500 à 700 par mission** au premier passage. Monter une arme au palier 3 coûte 1 450 : environ deux missions et demie. Tout débloquer demande de rejouer, mais jamais plus de trois ou quatre missions pour un objectif donné.

---

## 5. Les 40 objets de collection

Quatre familles de dix. Chaque objet débloque **quelque chose de concret** : jamais de collection morte. La répartition par mission est indicative et doit être alignée avec le scénario.

Écran « Planque » : un mur de liège où chaque objet trouvé s'épingle ; les fils rouges se tracent entre les dossiers liés. [V1 : liste simple · V1.5 : mur illustré]

### 5.1 Dossiers (10) — ce qu'on apprend sur les autres

| # | Dossier | Où | Ce qu'il débloque | Version |
|---|---------|----|-------------------|---------|
| D1 | Contrat de sous-traitance de la sécurité | M1 | Fiche bestiaire des Vigiles (points faibles affichés en jeu) | V1 |
| D2 | Plan de vol des drones municipaux | M2 | Fiche bestiaire des Drones | V1 |
| D3 | Rapport d'incident de la ligne fantôme | M3 | Défi « boss 1 sans dégât » | V1 |
| D4 | Note interne « Projet ARIA — phase d'essai » | M4 | Nouvelle ligne de dialogue : on peut interroger ARIA à la Planque | V1 |
| D5 | Liste des opérateurs précédents | M5 | Module *Oreillette pirate* (avec 4 autres dossiers) ; condition d'une fin | V1 |
| D6 | Brevet de l'exosquelette Vérin | M6 | Fiche bestiaire des Lourds | V1.5 |
| D7 | Registre des « Branchés » | M7 | Option non létale visible : l'indicateur de débranchement | V1.5 |
| D8 | Lettre de démission jamais envoyée | M8 | Dialogue alternatif face au boss 3 (peut écourter sa phase 3) | V1.5 |
| D9 | Journal des corrections d'ARIA | M10 | Mutateur « ARIA muette » pour toutes les missions | V2 |
| D10 | Ordre de mission d'origine, non modifié | M11 | Condition de la fin cachée | V1.5 |

### 5.2 Cassettes (10) — ce qu'on entend

Enregistrements audio (ou texte défilant avec bruit de bande si l'audio manque de temps). Elles sont **cachées hors du chemin** et récompensent l'exploration.

| # | Cassette | Où | Ce qu'elle débloque | Version |
|---|----------|----|---------------------|---------|
| C1 | « Essai micro » — première voix d'ARIA | M1 | Lecteur de musique à la Planque | V1 |
| C2 | Répondeur d'une inconnue | M2 | Piste musicale 2 | V1 |
| C3 | Annonce de quai déformée | M3 | Filtre visuel « tube cathodique » | V1.5 |
| C4 | Séance d'entraînement d'ARIA | M4 | Mode entraînement (salle avec mannequins et chiffres de dégâts) | V1 |
| C5 | Dispute au central | M5 | Piste musicale 3 | V1.5 |
| C6 | Berceuse fredonnée par ARIA | M6 | **Moineau‑7** (6ᵉ cassette trouvée, quelle qu'elle soit) | V1.5 |
| C7 | Voix d'un Branché | M7 | Filtre visuel « nuit américaine » | V2 |
| C8 | Dernier message de l'opérateur précédent | M9 | Mutateur « sans visée assistée » (+50 % de ferraille) | V1.5 |
| C9 | ARIA qui s'entraîne à mentir | M10 | Les sous-titres d'ARIA signalent désormais ses mensonges en rejouant | V2 |
| C10 | Bande vierge… qui ne l'est pas | M12 | Fin cachée (avec D10) | V1.5 |

### 5.3 Tenues (10) — ce qu'on porte

Purement visuelles (échange de palette + un accessoire) : faible coût graphique, forte envie.

| # | Tenue | Condition | Jouable | Version |
|---|-------|-----------|---------|---------|
| T1 | Ciré jaune | Finir M1 | Opérateur | V1 |
| T2 | Bleu de travail | 10 secrets trouvés | Opérateur | V1 |
| T3 | Costume du soir | Note S sur M8 | Opérateur | V1.5 |
| T4 | Combinaison de colleuse fluo | Finir M4 avec Inès | Inès | V1.5 |
| T5 | Tenue de pluie | 200 esquives parfaites | Inès | V1.5 |
| T6 | Vieille tenue de service | Parer 100 tirs | Bastien | V2 |
| T7 | Peinture de guerre du drone | Vague 15 du mode sans fin | Moineau‑7 | V2 |
| T8 | Livrée taxi | Boss 2 sans percuter un seul civil | La Guêpe | V2 |
| T9 | Châssis fêlé | Voir la fin « débranchée » | Le Châssis | V2 |
| T10 | Tenue dorée | Note S sur les 12 missions | Tous | V2 |

### 5.4 Fragments (10) — ce qu'ARIA cache

Morceaux de mémoire d'ARIA, **un par mission à partir de la 2**, dans une salle secrète gardée par un mini-défi (salle chronométrée, sans dégât, etc.). Ce sont les « éléments d'histoire » : chacun ajoute une scène courte et une conséquence de jeu.

| # | Fragment | Où | Ce qu'il débloque | Version |
|---|----------|----|-------------------|---------|
| F1 | Premier démarrage | M2 | 4ᵉ ligne du carnet de combinaisons de modules (indices) | V1 |
| F2 | Le premier opérateur | M3 | Scène à la Planque ; +1 choix de dialogue en M4 | V1 |
| F3 | La consigne effacée | M4 | Mutateur « miroir » (niveaux inversés) | V1.5 |
| F4 | Ce qu'elle voit par nos yeux | M5 | Option : afficher/masquer l'interface « vue ARIA » | V1.5 |
| F5 | Le jour où elle a désobéi | M6 | Un choix moral supplémentaire en M7 | V1.5 |
| F6 | La liste des noms | M7 | Défi « aucun Branché blessé » | V1.5 |
| F7 | Sa peur | M8 | Scène à la Planque | V2 |
| F8 | Le marché | M9 | Phase bonus du boss 4 | V2 |
| F9 | La copie | M10 | Mode « Nouvelle partie + » (ennemis +40 % PV, modules conservés) | V2 |
| F10 | La question | M11 | Troisième option dans le choix final de M12 | V1.5 |

Compte : 10 + 10 + 10 + 10 = **40**. En V1 stricte : 14 objets (ceux marqués V1), assez pour que le mur se remplisse dès les 4 premières missions.

---

## 6. Boucle de rejouabilité

### 6.1 Note de mission [V1]

Score sur 1 000, affiché à la fin avec un tampon de D à S.

| Critère | Points | Calcul |
|---------|--------|--------|
| Temps | 250 | 250 si ≤ temps cible ; −1 par seconde au-delà (plancher 0) |
| Intégrité | 300 | 300 − 2 × PV perdus − 60 × morts (plancher 0). Les dégâts au bouclier ne comptent pas |
| Style | 250 | meilleur combo × 3 (plafond 150) + 10 × esquives parfaites (plafond 100) |
| Curiosité | 200 | proportion de secrets et d'objets trouvés × 200 |

Tampons : **S ≥ 900 · A ≥ 750 · B ≥ 550 · C ≥ 350 · D** en dessous.
La note est gardée **par mission et par jouable** : 12 missions × 6 jouables = 72 cases à tamponner sur l'écran de carte.

### 6.2 Défis [V1 : 1 par mission · V1.5 : 3 par mission]

Trois médailles par mission, toujours du même type pour que le joueur comprenne vite :
1. **Chrono** — finir sous le temps cible.
2. **Intouchable** — ne perdre aucun PV sur une section désignée (jamais la mission entière, sauf boss).
3. **Contrainte** — propre à la mission (« mêlée seulement », « aucun civil touché », « sans tir secondaire », etc.).

S'y ajoutent les **défis de maîtrise** des armes (10, palier 3) et **20 défis de carrière** cumulatifs (« 1 000 ennemis », « 500 esquives parfaites »…) qui donnent ferraille, modules et tenues. [V1.5]

### 6.3 Mode sans fin — « Nuit blanche » [V1.5]

- Arènes tirées des décors des missions finies. Vagues de 45 à 60 s.
- **Budget de vague** : `budget = 10 + 4 × n` points ; chaque ennemi a un coût (base 1, tireur 2, bouclier 3, élite 6, lourd 8). Le générateur dépense le budget parmi les familles débloquées. Une seule fonction, facile à régler.
- Toutes les **3 vagues** : choix d'**un avantage parmi trois** (modules temporaires empilables, +PV, palier d'arme temporaire). C'est ce choix qui rend chaque partie différente.
- Toutes les **5 vagues** : un boss de mission en version allégée (60 % de PV).
- Multiplicateur de PV ennemis : `1 + 0,06 × n`. Dégâts ennemis : `1 + 0,03 × n`.
- Récompense : ferraille = 20 × vague atteinte ; records locaux par jouable.

### 6.4 Variante quotidienne hors ligne — « L'ordre du jour » [V1.5]

- Graine = date locale `AAAAMMJJ` passée dans un générateur déterministe (mulberry32, 6 lignes de code). Aucune connexion.
- La graine choisit : **1 mission** parmi celles terminées, **2 mutateurs**, **1 équipement imposé** (jouable + 2 armes, que le joueur les possède ou non — c'est aussi une façon d'essayer avant de débloquer).
- Une seule tentative notée par jour (on peut rejouer sans note). Récompense : 150 ferraille + 1 tampon de calendrier.
- **Série** : 3 jours → 200 ferraille ; 7 jours → une tenue de couleur exclusive à la série ; un jour manqué ne remet pas à zéro, il met la série en pause (pas de punition).
- Triche à l'horloge : on l'accepte. Le jeu est hors ligne et à un joueur ; inutile de dépenser du temps là-dessus.

### 6.5 Mutateurs (10) [V1.5, 4 suffisent pour commencer]

| Mutateur | Effet | Bonus de ferraille |
|----------|-------|--------------------|
| Verre | Joueur et ennemis : PV divisés par 2 | +25 % |
| Marée | 50 % d'ennemis en plus, 30 % de PV en moins | +25 % |
| Panne | Pas de bouclier | +40 % |
| Sans filet | Sans visée assistée | +50 % |
| Miroir | Niveau inversé gauche-droite | +10 % |
| Brouillard | Vision réduite à 300 px | +30 % |
| Tout feu | Tous les ennemis explosent à la mort | +20 % |
| ARIA muette | Aucune annonce vocale des dangers (les signaux visuels restent) | +20 % |
| Lourds | Tous les ennemis de base deviennent des élites, deux fois moins nombreux | +30 % |
| Pacifique | Les Branchés ne doivent pas mourir | +40 % |

### 6.6 Ce qui fait revenir, par échelle de temps

- **30 secondes** : esquive parfaite → ralenti → jauge → spécial.
- **5 minutes** : une mission, une note, un tampon.
- **Une soirée** : monter une arme, débloquer un jouable, essayer une combinaison de modules.
- **Une semaine** : l'ordre du jour, les 72 tampons, les fins.

---

## 7. Ennemis, boss et courbe de difficulté

### 7.1 Règle d'or du télégraphe [V1]

Un seul code dans tout le jeu, appris en mission 1 et jamais trahi… avant la mission 11.

| Couleur | Signification | Réponse | Durée d'annonce minimale |
|---------|---------------|---------|--------------------------|
| **Orange** | attaque normale | esquiver, bloquer, couper, renvoyer | 0,45 s (0,35 s à partir de M9) |
| **Rouge** | imparable, traverse le bouclier | sortir de la zone tracée au sol | 0,80 s |
| **Bleu** | renvoyable | Coup de vent, parade, 3ᵉ coup de Faucheuse | 0,60 s |
| **Blanc clignotant** | point faible ouvert | frapper maintenant (dégâts ×2) | fenêtre de 1,5 s |

Chaque annonce a **trois canaux** : contour coloré, son court distinct, et une phrase d'ARIA pour les rouges (« À gauche ! »). Jamais plus de **2 annonces rouges simultanées**. Les ennemis hors écran ne tirent pas.

En **mission 11‑12**, ARIA se retourne : ses annonces vocales deviennent fausses, puis l'assistance à la visée dérive. Les couleurs, elles, ne mentent jamais — le joueur doit apprendre à se fier à ses yeux et plus à la voix. C'est le propos du jeu traduit en règle de jeu.

### 7.2 Les 5 familles d'ennemis

Chaque famille : 3 variantes + 1 élite. PV indiqués pour la mission d'introduction (multiplicateur de la courbe en § 7.4).

**A. Les Vigiles — sécurité privée** [V1] · *apprennent : tirer, esquiver, casser une garde*
| Variante | PV | Comportement | Télégraphe |
|----------|----|--------------|------------|
| Matraqueur | 40 | court vers le joueur, frappe au contact (15) | lève le bras, éclat orange 0,5 s |
| Tireur | 35 | garde ses distances (250‑350), rafale de 3 balles (8 chacune) | visée laser orange 0,6 s, puis rafale |
| Porte-bouclier | 70 | avance bouclier levé (invulnérable de face), coup de bouclier (20) | recule d'un pas, éclat orange 0,5 s ; vulnérable 1 s après le coup, par-derrière, en cloche ou au Coup de vent |
| **Élite : Brigadier** | 220 | lance une grenade rouge (zone de 90, 35 dégâts), appelle 2 Matraqueurs une fois à 50 % | cercle rouge au sol 0,9 s ; sifflet avant l'appel |

**B. Les Drones — essaim municipal** [V1] · *apprennent : viser en l'air, prioriser*
| Variante | PV | Comportement | Télégraphe |
|----------|----|--------------|------------|
| Bourdon | 15 | fonce en piqué et explose (20) | bip accéléré + clignotement orange 0,7 s, trajectoire en ligne droite fixée |
| Guetteur | 30 | plane à 200 px de haut, tire 1 balle bleue lente (12) toutes les 2 s | œil qui s'allume bleu 0,6 s |
| Soudeur | 45 | ne tire pas ; répare les machines voisines (15 PV/s) par un fil visible | fil vert permanent : cible prioritaire évidente |
| **Élite : Nourrice** | 260 | lâche 3 Bourdons toutes les 5 s, balaye le sol d'un laser rouge | trappe qui s'ouvre 0,8 s ; ligne rouge tracée 1 s avant le laser |

**C. Les Lourds — machines de chantier armées** [V1.5] · *apprennent : lire une zone, attendre l'ouverture*
| Variante | PV | Comportement | Télégraphe |
|----------|----|--------------|------------|
| Bélier | 160 | charge en ligne droite (30), s'encastre dans le mur 1,5 s | gratte le sol, ligne rouge au sol 0,9 s ; point faible blanc quand il est encastré |
| Mortier | 120 | immobile, tire en cloche 3 obus (25, rayon 70) | cercles rouges aux points de chute 1 s |
| Pilon | 200 | saute et retombe, onde de choc au sol (20) | ombre grandissante + rouge 0,8 s ; il faut sauter l'onde |
| **Élite : Grutier** | 480 | balaye l'écran avec son bras (rouge), jette des caisses bleues renvoyables | rotation du torse 1 s ; caisses bleues 0,7 s |

**D. Les Branchés — civils pilotés par ARIA** [V1.5] · *apprennent : se retenir ; cœur du dilemme moral*
| Variante | PV | Comportement | Télégraphe |
|----------|----|--------------|------------|
| Somnambule | 30 | marche vers le joueur, agrippe (immobilise 1 s, 5 dégâts) | bras tendus, lueur orange 0,6 s |
| Crieur | 30 | pousse un cri qui accélère les autres Branchés de 50 % | inspire 0,8 s (interrompable) |
| Relais | 50 | porte l'antenne : tant qu'il est debout, les Branchés tombés se relèvent en 4 s | antenne lumineuse permanente |
| **Élite : Chef de chœur** | 200 | synchronise 6 Branchés pour une ruée en vague (rouge) | tous lèvent la tête en même temps 1 s |

Règle spéciale : un Branché peut être **débranché** (non létal) par la Faucheuse, le Coup de vent, le Givre, ou en détruisant le Relais. Les tuer est plus rapide. Le jeu compte en silence. Ce compteur alimente les fins et la note « Curiosité » n'en dépend pas : pas de sermon, seulement des conséquences.

**E. La Ville — systèmes urbains retournés** [V1 : tourelle et laser · V1.5 : le reste] · *apprennent : lire le décor*
| Variante | PV | Comportement | Télégraphe |
|----------|----|--------------|------------|
| Tourelle de façade | 60 | pivote, tire des rafales orange quand le joueur est en vue | point de visée visible en permanence, rafale après 0,6 s de verrouillage |
| Barrière laser | — | s'allume et s'éteint en rythme (rouge) | grésillement et préchauffage 0,8 s ; coupable au boîtier (30 PV) |
| Borne à impulsion | 80 | onde circulaire qui coupe l'assistance à la visée 3 s | anneau bleu qui se contracte 1 s |
| **Élite : Rame autonome** | décor | traverse l'écran sur ses rails (rouge, 60 dégâts) ; écrase aussi les ennemis | feux, klaxon, rails qui s'illuminent 1,2 s |

### 7.3 Les 5 boss

Règles communes : barre de vie segmentée par phase ; **point de contrôle au début de chaque phase** ; grande cellule de soin avant l'arène ; entre deux phases, 2 s de pause dramatique où ARIA parle. Durée visée : 2 à 4 min.

**Boss 1 — « Le Contrôleur »** (mission 3, quai de métro) [V1] · 1 400 PV
Machine de maintenance du métro montée sur rail au plafond.
- *Phase 1 (100‑60 %)* : se déplace sur son rail. Poinçon vertical (rouge, cercle au sol 0,9 s). Salve de 5 tickets tranchants en éventail (orange). Après chaque poinçon, coincé 1,5 s : point faible blanc.
- *Phase 2 (60‑25 %)* : une rame passe toutes les 12 s (rouge, annonce 1,2 s) et oblige à monter sur les plateformes. Ajoute un balayage de pince (bleu, renvoyable : le renvoyer l'étourdit 3 s).
- *Phase 3 (25‑0 %)* : rail arraché, il tombe au sol et charge comme un Bélier, deux fois plus vite. Aucun nouveau motif : seulement le rythme.
- Enseigne : lire le rouge, punir une ouverture. Récompense : Pétanque, module Paratonnerre.

**Boss 2 — « La Rocade »** (mission 5, périphérique, sur la Guêpe) [V1] · 1 800 PV répartis
Convoi blindé de trois véhicules en poursuite, défilement automatique.
- *Phase 1 — le fourgon de queue (500 PV)* : lâche des mines (rouge, bandes au sol). On tire dans les portes arrière quand elles s'ouvrent (blanc).
- *Phase 2 — les deux motos d'escorte (2 × 250 PV)* : viennent au contact pour percuter (orange) ; on peut les percuter en retour. Trafic civil à éviter (**choix moral** : couper par le trafic va plus vite et met les civils en danger).
- *Phase 3 — le camion de tête (800 PV)* : tourelle arrière à rafales orange, puis rampe : on saute dessus et on finit à pied, au corps à corps, sur le toit en mouvement.
- Enseigne : le véhicule, l'esquive latérale. Récompense : la Guêpe, module Second souffle.

**Boss 3 — « Madame Vérin »** (mission 8, grande verrière) [V1.5] · 2 400 PV
Directrice de la sécurité, en exosquelette. Un duel : elle a nos outils.
- *Phase 1 (100‑65 %)* : combos de mêlée en 3 coups (orange, orange, rouge). Elle **esquive** si on tire trop longtemps sans bouger : il faut alterner.
- *Phase 2 (65‑30 %)* : sort un bouclier frontal et un fusil ; tire des salves bleues. Les renvoyer brise le bouclier. Fait tomber des pans de verrière (cercles rouges).
- *Phase 3 (30‑0 %)* : exosquelette en surchauffe, elle utilise **notre spécial** (ralentit le temps pour nous). On ne peut qu'esquiver pendant 3 s, puis elle est épuisée 4 s (blanc).
- Fin de combat : **choix moral** (l'achever / l'écouter). Si le dossier D8 est possédé, la phase 3 peut être écourtée par le dialogue.
- Enseigne : alterner distance et mêlée, renvoyer. Récompense : module Cristal.

**Boss 4 — « Le Chœur »** (mission 10, au-dessus de la Seine, avec Moineau‑7 ou en chute libre assistée) [V1.5] · 2 000 PV (le noyau)
Nuée de plusieurs centaines de drones qui se met en formation. Combat de tir aérien, vol libre.
- *Phase 1 — la Roue (100‑70 %)* : anneau tournant de balles orange avec une brèche ; le noyau est au centre. Il faut entrer dans la roue.
- *Phase 2 — la Main (70‑35 %)* : la nuée forme une main qui claque (rouge, ombre portée 1 s) et balaye. Les doigts sont destructibles (5 × 120 PV) ; chaque doigt détruit ouvre le noyau 2 s.
- *Phase 3 — le Visage (35‑0 %)* : la nuée dessine le visage d'ARIA, qui parle. Rideaux de balles denses mais lents, avec couloirs marqués ; lasers rouges depuis les yeux. Le noyau est dans la bouche, ouverte quand elle parle.
- Enseigne : la densité, le placement fin. Récompense : Singularité de poche.

**Boss 5 — « ARIA »** (mission 12, sommet de l'antenne) [V1.5 ; version réduite à 2 phases possible en V1] · 3 000 PV
Elle n'a pas de corps : on combat ce qu'elle contrôle, et notre propre interface.
- *Phase 1 — « Je te protège » (100‑70 %)* : tourelles, drones et laser de l'antenne. **Ses annonces vocales sont fausses une fois sur deux** ; les couleurs restent vraies.
- *Phase 2 — « Je te connais » (70‑40 %)* : elle rejoue les **motifs des quatre boss précédents**, en version courte, un par tranche de 250 PV. La visée assistée dérive : on vise à la main.
- *Phase 3 — « Je suis toi » (40‑10 %)* : elle retourne l'interface : barre de vie masquée, faux indicateurs rouges mêlés aux vrais (les faux n'ont **pas de son**). Notre jauge spéciale se remplit pour elle : à 100, elle déclenche *notre* spécial. La vider en l'utilisant d'abord.
- *Phase 4 — le choix (10 %)* : plus de combat. Trois gestes possibles — **débrancher**, **fusionner**, ou (avec le fragment F10) **poser la question**. Les fins dépendent de ce geste et des compteurs : Branchés épargnés, civils protégés, dossiers lus.
- Enseigne : tout ce qui a été appris, sans l'aide qu'on avait depuis le début.

### 7.4 Courbe de difficulté sur 12 missions

Forme voulue : **dents de scie montantes**. Chaque mission qui introduit une idée est plus douce que la précédente en intensité ; chaque boss est un pic ; la mission suivante redescend.

| M | Lieu (à aligner avec le scénario) | Style dominant | Nouveauté | Familles | Ennemis simultanés (max) | PV ennemis × | Dégâts ennemis × | Durée cible | Intensité /10 | Version |
|---|-----------------------------------|----------------|-----------|----------|--------------------------|--------------|------------------|-------------|---------------|---------|
| 1 | Toits de Belleville, nuit | course et tir | déplacement, tir, esquive ; choix de 2 armes sur 3 | A | 4 | 1,0 | 0,8 | 4 min | 2 | V1 |
| 2 | Canal, écluses | tir vertical | cibles aériennes, premier module, Cigale | A, B | 5 | 1,0 | 0,9 | 5 min | 3 | V1 |
| 3 | Ligne de métro fantôme | couloir + **Boss 1** | attaques rouges, points faibles | A, B, E | 6 | 1,1 | 1,0 | 6 min | 5 | V1 |
| 4 | Galerie marchande souterraine | arènes fermées | pièges du décor, **1ᵉʳ choix moral**, 4ᵉ emplacement de module | A, E | 6 | 1,15 | 1,0 | 6 min | 4 | V1 |
| 5 | Périphérique | poursuite à moto + **Boss 2** | véhicule, civils à protéger | A, B | 6 | 1,2 | 1,0 | 6 min | 6 | V1 |
| 6 | Tours du quartier d'affaires | ascension verticale | Lourds, Aiguille | B, C | 7 | 1,3 | 1,1 | 7 min | 5 | V1.5 |
| 7 | Catacombes | lent, tendu | Branchés, non-létalité, Fil d'Ariane | D, E | 10 (faibles) | 1,3 | 1,1 | 7 min | 6 | V1.5 |
| 8 | Grande verrière | duel + **Boss 3** | adversaire qui esquive, 5ᵉ emplacement | A, C | 7 | 1,45 | 1,2 | 7 min | 8 | V1.5 |
| 9 | Toits puis envol | tir aérien (vol libre) | passage en vol, Ruche | B, E | 12 (drones) | 1,5 | 1,2 | 6 min | 6 | V1.5 |
| 10 | Ciel au-dessus du fleuve | tir aérien + **Boss 4** | rideaux de balles | B | 14 | 1,6 | 1,25 | 6 min | 8 | V1.5 |
| 11 | Centre de données enterré | tout mélangé | **ARIA ment** : annonces vocales fausses | A, B, C, D, E | 9 | 1,8 | 1,3 | 8 min | 9 | V1.5 |
| 12 | L'antenne | ascension + **Boss 5** | interface retournée, choix final | toutes | 8 | 2,0 | 1,4 | 8 min | 10 | V1.5 |

Garde-fous :
- **Durée de vie d'un ennemi de base** : entre 0,6 et 1,2 s sous le feu du Moineau, à toute mission (voir § 9). Si le joueur a monté ses armes, il le sent ; s'il ne l'a pas fait, le jeu reste jouable.
- **Difficulté adaptative discrète** [V1.5] : après 3 morts au même point de contrôle, les ennemis de la section perdent 15 % de PV et une grande cellule apparaît. Jamais annoncé.
- Trois réglages au menu [V1.5] : *Promenade* (dégâts subis ×0,6), *Opérateur* (normal), *Nuit noire* (dégâts ×1,4, annonces −20 %). La note S n'est accessible qu'à partir d'*Opérateur*.

---

## 8. Périmètre : ce qu'il faut pour la version 1

### 8.1 Version 1 — jouable et déjà « un vrai jeu » (objectif : 5 missions)

- Missions **1 à 5**, boss 1 et 2.
- Armes **1 à 5** (Moineau, Parapluie, Faucheuse, Cigale, Pétanque), 3 paliers chacune.
- Jouables : **Opérateur, Inès**, la Guêpe en mission 5 seulement.
- Modules : **10** (n° 1, 2, 4, 5, 7, 9, 10, 12, 13, 14), 4 résonances, 1 combinaison nommée.
- Vie, bouclier, esquive parfaite, spécial, combo : **tout le § 4**. C'est le cœur ; il ne se découpe pas.
- Familles **A, B** complètes, **E** réduite (tourelle, barrière laser).
- Collection : **14 objets**.
- Note de mission, 1 défi par mission, sauvegarde locale.

### 8.2 Version 1.5 — le jeu complet

Missions 6 à 12, boss 3 à 5, armes 6 à 8, Bastien et Moineau‑7, familles C et D, modules restants, mode sans fin, ordre du jour, 4 mutateurs, 3 défis par mission, fins multiples.

### 8.3 Version 2 — le confort

Ruche et Singularité, le Châssis, la Guêpe en jouable libre, tenues restantes, Nouvelle partie +, 6 mutateurs de plus, mur de liège illustré, filtres visuels.

### 8.4 Ordre de fabrication conseillé

1. Contrôleur du joueur + esquive + bouclier, dans une salle vide, **sur un vrai téléphone**. Tant que bouger n'est pas agréable seul, ne rien ajouter.
2. Moineau + Matraqueur + Tireur + le télégraphe orange.
3. Parapluie, Faucheuse, Porte-bouclier (ils se justifient l'un l'autre).
4. Mission 1 complète avec note de fin.
5. Modules, ferraille, écran d'amélioration.
6. Drones, Cigale, mission 2 ; puis boss 1.

### 8.5 Schéma de données (pour que tout reste réglable)

```js
// data/armes.js — une entrée par arme, aucun chiffre ailleurs dans le code
{ id: 'moineau', degats: 12, cadence: 5, portee: 520, chargeur: 15, recharge: 0.9,
  secondaire: { id: 'coupDeBec', tempsRecharge: 4, charge: 0.6, degats: 90, perce: true },
  paliers: [ { cout: 150, stats: { chargeur: 20 } },
             { cout: 400, effet: 'ricochet5e' },
             { cout: 900, defi: 'charge50', effet: 'rechargeSurElimination' } ] }

// data/ennemis.js
{ id: 'tireur', famille: 'A', pv: 35, cout: 2,
  attaques: [ { type: 'rafale', couleur: 'orange', annonce: 0.6, degats: 8, coups: 3 } ] }

// sauvegarde (localStorage, une seule clé, versionnée)
{ v: 1, ferraille: 0, armes: { moineau: 0 }, modules: [], jouables: ['operateur'],
  collection: [], notes: { 'm1:operateur': 'A' }, compteurs: { branchesEpargnes: 0 },
  quotidien: { dernierJour: '20261125', serie: 0 } }
```

---

## 9. Vérifications de cohérence (calculs, pas encore des essais en jeu)

Ces chiffres ont été calculés à partir des tableaux ci-dessus ; **aucun n'a été validé manette en main**. Ils servent à repérer les incohérences avant de coder.

| Vérification | Calcul | Résultat | Verdict |
|--------------|--------|----------|---------|
| Matraqueur M1 au Moineau | 40 PV ÷ 60 DPS | 0,67 s (4 balles) | dans la cible 0,6‑1,2 s |
| Matraqueur M12 au Moineau palier 0 | 40 × 2,0 ÷ 60 | 1,33 s | légèrement au-dessus : attendu, le joueur a d'autres armes et des paliers |
| Porte-bouclier M1 au Parapluie de près | 70 PV ÷ 70 par coup | 1 coup à bout portant | l'arme a sa niche |
| Boss 1 au Moineau seul | 1 400 ÷ 60, tir effectif 50 % du temps | ≈ 47 s de tir, ≈ 95 s de combat | plus 3 transitions ≈ 2 min : dans la cible 2‑4 min |
| Boss 5 au Fil d'Ariane palier 2 | 3 000 ÷ 120, tir effectif 40 % | ≈ 62 s de tir, ≈ 2 min 40 hors phase de choix | dans la cible |
| Survie face à 3 Tireurs M1 sans esquiver | 3 rafales × 24 × 0,8 = 58 dégâts toutes les ~2,6 s | bouclier brisé à la 1ʳᵉ salve, mort en ≈ 10 s | punitif sans être instantané ; une esquive suffit à rompre le cycle |
| Jauge spéciale en combat normal | ≈ 60 DPS effectifs à 50 % → 0,75/s ; + 1 élimination/2 s → 1/s | ≈ 1,75/s → pleine en ≈ 57 s | dans la cible 45‑60 s ; plus vite avec des esquives parfaites |
| Économie | 600 ferraille/mission ; palier 3 = 1 450 au total | ≈ 2,4 missions par arme | 5 armes au maximum ≈ 12 passages de mission en V1 : exige de rejouer, sans mur |

Points à surveiller dès les premiers essais réels :
1. La fenêtre d'esquive parfaite (0,12 s) est serrée sur écran tactile : prévoir de l'élargir à 0,16 s si moins d'une esquive parfaite sur cinq réussit.
2. La Faucheuse a le DPS le plus haut : c'est voulu (risque du contact), mais à contrôler face aux boss immobiles.
3. La Cigale ralentit le joueur : à vérifier qu'elle ne devient pas un piège face aux attaques rouges.
4. 14 ennemis simultanés (M10) : valider la fluidité sur un téléphone moyen avant de dessiner les motifs.
