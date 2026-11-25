# Tour 3 — mission 5 « Hors réseau » : demandes au moteur et aux autres

Fichiers : `src/79-mission5.js` (mission `m05`), `src/57-ennemis-m05.js` (`Sous`, Lampiste, Sonde, Limier, Papi), `src/65-decor-m05.js` (quatre décors `m05-*`).

## Bogue du moteur contourné (10-ennemis.js, `marche`)
- Au joint de deux plateformes jointives de même hauteur, `marche` teste `nx > p.x + p.l − 6` puis cherche un voisin avec `nx >= q.x − 2` : entre les deux il reste 4 unités où aucun voisin n'est trouvé. Un marcheur rapide les traverse sur son élan ; un marcheur lent (porte-bouclier) s'y arrête pour toujours. Vu sur m05 : porte-bouclier figé 366 s à 3 unités d'un joint, robot planté devant, mission non finie une partie sur quatre.
- Contournement dans `79` (`chaque`) : un marcheur arrêté dans ces 4 unités est poussé de 2 unités. À corriger dans `marche` : `nx >= q.x − 8`.
- Les marcheurs ne montent pas une caisse pleine de 34 de haut : ils s'entassaient derrière. Mes caisses sont devenues des plateformes fines peintes en caisse (on passe devant, on peut sauter dessus).

## Crochets demandés
1. **Calque « après le monde, avant l'ATH »** : `Decors.def({ dessus(c, t) })`. Aujourd'hui `65` enveloppe `Lumiere.rendu` et `Decors.dessus` pour peindre le noir percé par les lumières, les bandes d'ombre et le fondu entre deux lieux.
2. **Changer de décor entre deux séquences** : `sequences[i].decor`. Aujourd'hui `79` appelle `Decors.charge` sous un fondu au noir fait main.
3. **Cibles que le tir automatique ignore** : `e.intouchable` sert à la fois aux sentinelles qui n'ont rien vu et aux ennemis invulnérables. Un drapeau séparé (`e.ignore`) serait plus net.
4. **`./essais.sh`** : ajouter `robot "mission=m05"` et le maladroit sur `m05` (je ne touche pas au script). `essai=boss` ne sait pas démarrer à une séquence (`&seq=3` ignoré) : le cadre du Limier est mesuré par la mission (`__etat().mission_etat.haut`, point le plus haut en points d'écran).
5. **Robot** : `Robot.suivante` ne trouve pas de plateforme suivante si deux plateformes se recouvrent (j'avais essayé le recouvrement pour le bogue ci-dessus : le robot s'arrêtait au bout de la dalle).
6. **Libellé de lieu de séquence** : il s'affiche derrière la première réplique (« CARRIÈRES · SOUS DENFERT » sous « SOLAL Les carrières… »). À décaler ou à retarder (85).

## Sauvegarde (lu et écrit)
- Lu : `Sauvegarde.d.choix.relais` (`'coupe'` | `'detour'`, C1 de m02) et `choix.tess` (`'sauvee'`, C2 de m04). Essai : `&c1=coupe|detour`, `&c2=sauvee|lachee`. À vérifier par les auteurs de m02 et m04 : mêmes clés ?
- Écrit à la porte de Papi : `choix.m05 = { alertes, silences, fantome, silenceAria, infirmiere, tess, plan }`, `choix.base = true`, `choix.planArchives = true` si le plan a été ramassé (route sans Tess) — à lire par m06 pour la raccourcir.

## Son
- La musique se coupe quand ARIA se tait (`Sons.musique(null)`) et revient à son retour. Un thème souterrain et une « seconde voix » dans les parasites (dialogue `qui: 'VOIX'`) seraient à traiter par le son.
