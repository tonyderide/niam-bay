# Tour 3 — mission 2 (moto, canal) : demandes au moteur

Fichiers du spécialiste : 46-vehicule-moto.js, 62-decor-canal.js, 76-mission2-canal.js.

1. **Essai de campagne (18-essai-flux.js)** : il pose `U.params.ecranchoix = 1` mais ne touche que `choix-m03`. La mission 2 a maintenant
   l'écran `choix-m02` (choix C1 : COUPER / FAIRE LE TOUR). Contournement dans 76 : pendant `?essai=campagne`, le robot décide sans ouvrir l'écran.
   À faire côté moteur : toucher `choix-m02` comme `choix-m03` (bouton gauche ≈ (L/2 − 140, 170)), puis retirer le contournement (76, bloc « au relais »).
2. **Essai de campagne et parcours** : depuis que m04 à m06 existent, « après m03 : CONTINUER » lance m04 au lieu d'ouvrir la carte ; les lignes
   atelier, garde-robe, sauvegarde relue et le parcours des écrans échouent ensuite (`./essais.sh` finit par ÉCHEC pour cette raison, pas à cause de m02).
3. **Véhicule** : la moto reste un mode de la mission (vitesse imposée dans `chaque`, `Joueur._dessin` remplacé). Un vrai `Joueur.vehicule` du moteur
   éviterait de toucher `Joueur.R` et de rendre les réglages à la mission suivante.
4. **Mesure** : deux parties du robot avec la même `?graine=n` ne donnent pas les mêmes PV perdus (0 à 72 sur m02 à dureté égale). Une graine
   vraiment reproductible permettrait de régler `degatsEnnemis` autrement qu'à la moyenne.
5. **Choix C1** : enregistré dans `Sauvegarde.d.choix.relais` ('coupe' | 'detour') et `hesitationRelais`. Rien ne le lit encore : à lire par m03
   (Valcourt furieuse avec deux escouades de plus, ou calme) et m05 (l'infirmière du dispensaire).
6. SURCHARGE dépasse encore au-dessus de la ligne de sol : un motard peut passer derrière le bouton.
