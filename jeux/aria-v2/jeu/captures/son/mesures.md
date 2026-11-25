# Son — mesures par rendu hors ligne

**Personne n'a écouté ces sons.** Ni l'auteur (une IA, sans oreilles) ni un humain. Ce qui suit prouve seulement que chaque son existe, dure, porte de l'énergie et ne sature pas ; cela ne dit rien de sa beauté ni de sa justesse à l'oreille. Premier test humain à faire : casque, puis haut-parleur du téléphone.

Méthode : `./mesure.sh` ouvre `mesure.html` dans Brave sans écran ; chaque recette est rendue par un `OfflineAudioContext` (44,1 kHz) à travers la chaîne complète du jeu (gain de la recette → bus effets → volume général → compresseur → limiteur → marge 0,86), aux volumes par défaut (général 0,8 ; musique 0,7 ; effets 0,9). Durée = portion au-dessus de −60 dB. Crête et efficace en dB pleine échelle (0 dB = saturation). Énergie = somme des carrés des échantillons. Planche des formes d'onde : `ondes.png` (regardée).

Mesuré le 2026-11-25 19:00 UTC. Fichiers : `src/70-son-moteur.js`, `71-son-effets.js`, `72-son-musique.js`.

## Effets (72 rendus)

| Son | Durée (s) | Crête (dB) | Efficace (dB) | Énergie | Verdict |
|---|---:|---:|---:|---:|---|
| tir:moineau | 0.135 | -14.9 | -30.3 | 5.5411 | conforme |
| tir:parapluie | 0.337 | -11.9 | -26.9 | 30.5897 | conforme |
| tir:faucheuse | 0.174 | -8.9 | -23.5 | 34.3357 | conforme |
| geste:faucheuse:coup3 | 0.258 | -8.2 | -22.4 | 65.2441 | conforme |
| tir:cigale | 0.062 | -17.6 | -32.5 | 1.5269 | conforme |
| tir:petanque | 0.22 | -11.2 | -23.9 | 40.0192 | conforme |
| tir:givre | 0.145 | -14.1 | -30.2 | 6.0817 | conforme |
| tir:aiguille | 0.505 | -13.2 | -29.1 | 27.166 | conforme |
| tir:fil | 0.168 | -13.9 | -24.8 | 24.3656 | conforme |
| tir:ruche | 0.214 | -10.5 | -23.7 | 40.3184 | conforme |
| tir:singularite | 0.688 | -7.2 | -20.2 | 292.6975 | conforme |
| tirEnnemi | 0.105 | -16.9 | -29.3 | 5.4679 | conforme |
| impact | 0.035 | -19.6 | -35.6 | 0.4275 | conforme |
| pare | 0.238 | -15.2 | -27.4 | 19.1617 | conforme |
| renvoi | 0.22 | -15 | -27.4 | 17.4957 | conforme |
| explosionPetite | 0.332 | -13.7 | -28.2 | 22.1615 | conforme |
| explosion | 0.576 | -9.4 | -23.5 | 112.2152 | conforme |
| explosionGrosse | 1.42 | -3.4 | -17.1 | 1229.423 | conforme |
| chute | 0.165 | -14.4 | -26 | 18.2265 | conforme |
| degat | 0.157 | -11.3 | -24.8 | 23.0189 | conforme |
| bouclierCasse | 0.476 | -5.6 | -22.2 | 127.397 | conforme |
| bouclierPlein | 0.395 | -12.4 | -25.9 | 45.3031 | conforme |
| mort | 2.045 | -3.4 | -16 | 2251.2699 | conforme |
| coeur | 0.266 | -11.6 | -26.3 | 27.2353 | conforme |
| pas | 0.052 | -26.1 | -38.6 | 0.3187 | conforme |
| saut | 0.086 | -18.5 | -29.9 | 3.8493 | conforme |
| doubleSaut | 0.198 | -14.7 | -28.3 | 12.9577 | conforme |
| reception | 0.1 | -19.1 | -29.8 | 4.6223 | conforme |
| esquive | 0.224 | -10.3 | -28.2 | 14.9811 | conforme |
| esquiveParfaite | 1.094 | -3.7 | -21.6 | 330.4467 | conforme |
| recharge | 0.158 | -12.1 | -32.5 | 3.9455 | conforme |
| chargeurVide | 0.127 | -18.2 | -31.8 | 3.712 | conforme |
| armeSuivante | 0.125 | -12.6 | -29.3 | 6.4941 | conforme |
| charge | 0.6 | -9.8 | -20.6 | 229.9418 | conforme |
| special | 0.509 | -8 | -20.4 | 204.4774 | conforme |
| surchauffe | 0.615 | -9.9 | -26.7 | 58.6451 | conforme |
| gel | 0.281 | -10 | -24.5 | 44.0839 | conforme |
| geste:moineau:ricochet | 0.161 | -18.8 | -32.4 | 4.0685 | conforme |
| geste:moineau:special | 0.577 | -12.5 | -27.2 | 48.629 | conforme |
| geste:parapluie:special | 0.341 | -6.2 | -21.8 | 100.2708 | conforme |
| geste:faucheuse:coupe | 0.122 | -16.9 | -29.5 | 6.008 | conforme |
| geste:faucheuse:special | 0.365 | -6.3 | -22.9 | 82.5851 | conforme |
| geste:cigale:special | 0.664 | -10.1 | -27.2 | 55.3281 | conforme |
| geste:cigale:brulure | 0.196 | -14.7 | -32.3 | 5.1338 | conforme |
| geste:petanque:rebond | 0.181 | -15.9 | -28.8 | 10.5727 | conforme |
| geste:petanque:cochonnet | 0.097 | -20 | -31.3 | 3.1399 | conforme |
| geste:givre:vide | 0.266 | -15 | -29.2 | 13.9553 | conforme |
| geste:givre:special | 0.581 | -6.4 | -21.8 | 171.164 | conforme |
| geste:givre:brise | 0.474 | -7.2 | -25.5 | 59.5711 | conforme |
| ferraille | 0.134 | -18.6 | -32.8 | 3.0685 | conforme |
| soin | 0.471 | -8 | -21.9 | 133.8477 | conforme |
| gain | 0.049 | -20.7 | -31.9 | 1.3699 | conforme |
| vague | 0.719 | -6.3 | -19.9 | 327.6213 | conforme |
| boss | 2.741 | -3.3 | -14.5 | 4271.6408 | conforme |
| reprise | 0.988 | -8 | -24 | 174.2832 | conforme |
| victoire | 2.876 | -3.5 | -15.5 | 3602.4137 | conforme |
| acte | 4.968 | -4.8 | -17.4 | 3974.1497 | conforme |
| menu | 0.09 | -13.1 | -26.9 | 8.0888 | conforme |
| menuValide | 0.274 | -11.2 | -26.4 | 27.6898 | conforme |
| menuRetour | 0.222 | -13.2 | -26.2 | 23.7671 | conforme |
| menuRefus | 0.174 | -11.4 | -25 | 24.4003 | conforme |
| alerte | 0.184 | -16.9 | -23.8 | 33.6451 | conforme |
| alerteRouge | 0.379 | -7.1 | -20.4 | 151.3576 | conforme |
| bip | 0.034 | -20 | -30.1 | 1.4568 | conforme |
| laser | 0.598 | -7.1 | -22.5 | 147.0861 | conforme |
| dialogue | 0.722 | -8.9 | -19.5 | 360.8076 | conforme |
| voix ARIA « Voltigeur. Respire. » | 0.722 | -8.9 | -19.5 | 360.8076 | conforme |
| voix ARIA « Tu me fais confiance ? » | 0.612 | -8.5 | -19.2 | 325.3214 | conforme |
| voix ARIA « À gauche ! » | 0.372 | -7.5 | -18.1 | 256.2746 | conforme |
| voix ARIA « Je te protège, Solal… comme toujours. » | 1.241 | -8.4 | -18.6 | 756.5834 | conforme |
| voix SOLAL « Reçu. J'y vais. » | 0.661 | -14 | -24.6 | 101.3181 | conforme |
| voix TESS « Qui te parle dans l'oreille ? » | 0.844 | -12.8 | -22.7 | 199.7416 | conforme |

72 conformes sur 72 (durée > 0, crête < 0 dB, énergie > 0).

Les noms `tir:<arme>` sont les dix tirs de progression.md ; `geste:<arme>:<geste>` les sons propres à une arme (ricochet, coup large, purge…) ; les noms génériques (`tir`, `tirLourd`, `explosion…`) sont des alias non remesurés.

## Musique

Un tour de 8 mesures par thème, intensité fixe. « Couches » = niveau de chaque couche (0…1) ; « pas joués » = nombre de pas du séquenceur où la couche a réellement créé des notes.

| Thème | Tempo | Intensité | Couches | Pas joués | Durée (s) | Crête (dB) | Efficace (dB) | Grave 30–200 Hz | Médium 0,2–2 kHz | Aigu 2–12 kHz |
|---|---:|---:|---|---|---:|---:|---:|---:|---:|---:|
| toits | 108 | 0 | 1 / 0 / 0 / 0 | 17 / 0 / 0 / 0 | 19.715 | -17.8 | -30.6 | -37.1 | -33.7 | -44.7 |
| toits | 108 | 0.2 | 0.91 / 0.55 / 0 / 0 | 17 / 74 / 0 / 0 | 19.716 | -12.9 | -27.1 | -31.4 | -31.9 | -44.5 |
| toits | 108 | 0.5 | 0.78 / 1 / 0.5 / 0 | 17 / 74 / 124 / 0 | 19.716 | -8.5 | -22.8 | -26.7 | -28.4 | -42.2 |
| toits | 108 | 0.8 | 0.64 / 1 / 1 / 0.55 | 17 / 74 / 124 / 64 | 19.716 | -7.6 | -22 | -26.4 | -26.8 | -38.9 |
| toits | 108 | 1 | 0.55 / 1 / 1 / 1 | 17 / 74 / 124 / 64 | 19.716 | -5.8 | -21.6 | -26.2 | -26.2 | -37.5 |
| canal | 126 | 0 | 1 / 0 / 0 / 0 | 99 / 0 / 0 / 0 | 17.176 | -15.6 | -28.2 | -32.7 | -33.2 | -45.4 |
| canal | 126 | 0.2 | 0.94 / 0.6 / 0 / 0 | 99 / 70 / 0 / 0 | 17.176 | -14.5 | -28.4 | -32.7 | -33.4 | -45.9 |
| canal | 126 | 0.5 | 0.85 / 1 / 0.58 / 0 | 99 / 70 / 132 / 0 | 17.176 | -10.3 | -26.8 | -32.1 | -30.8 | -42 |
| canal | 126 | 0.8 | 0.76 / 1 / 1 / 0.64 | 99 / 70 / 132 / 57 | 17.176 | -8.7 | -24.3 | -31.1 | -27.3 | -37.3 |
| canal | 126 | 1 | 0.7 / 1 / 1 / 1 | 99 / 70 / 132 / 57 | 17.176 | -8.2 | -23.5 | -30.6 | -26.5 | -35.9 |
| doute | 92 | 0 | 1 / 0 / 0 / 0 | 29 / 0 / 0 / 0 | 22.807 | -17.1 | -30 | -36 | -33.3 | -44.9 |
| doute | 92 | 0.2 | 0.93 / 0.55 / 0 / 0 | 29 / 66 / 0 / 0 | 22.807 | -13.3 | -27.9 | -32.4 | -32.4 | -45 |
| doute | 92 | 0.5 | 0.82 / 1 / 0.5 / 0 | 29 / 66 / 106 / 0 | 22.808 | -9.4 | -24.8 | -28.7 | -30.2 | -43.5 |
| doute | 92 | 0.8 | 0.72 / 1 / 1 / 0.55 | 29 / 66 / 106 / 63 | 22.808 | -9.4 | -24.1 | -28.5 | -29 | -40.6 |
| doute | 92 | 1 | 0.65 / 1 / 1 / 1 | 29 / 66 / 106 / 63 | 22.808 | -8.7 | -23.4 | -28.1 | -28 | -38.9 |
| boss | 138 | 0 | 1 / 0 / 0 / 0 | 100 / 0 / 0 / 0 | 15.851 | -8.2 | -22.4 | -26 | -28.6 | -43.9 |
| boss | 138 | 0.2 | 1 / 0 / 0 / 0 | 100 / 0 / 0 / 0 | 15.851 | -8.2 | -22.5 | -26 | -28.6 | -43.9 |
| boss | 138 | 0.5 | 1 / 1 / 0 / 0 | 100 / 133 / 0 / 0 | 15.851 | -8.2 | -22 | -26 | -27.4 | -39.9 |
| boss | 138 | 0.8 | 1 / 1 / 1 / 0 | 100 / 133 / 37 / 0 | 15.851 | -7.5 | -21.5 | -25.8 | -26.5 | -37.6 |
| boss | 138 | 1 | 1 / 1 / 1 / 1 | 100 / 133 / 37 / 133 | 15.851 | -6.6 | -21 | -25.3 | -26.2 | -36.6 |
| boss2 | 146 | 0 | 1 / 0 / 0 / 0 | 100 / 0 / 0 / 0 | 15.089 | -7.8 | -22.3 | -25.9 | -28.5 | -44 |
| boss2 | 146 | 0.2 | 1 / 0 / 0 / 0 | 100 / 0 / 0 / 0 | 15.089 | -7.8 | -22.3 | -25.9 | -28.5 | -44 |
| boss2 | 146 | 0.5 | 1 / 1 / 0 / 0 | 100 / 133 / 0 / 0 | 15.089 | -8.3 | -21.8 | -25.8 | -27.2 | -39.8 |
| boss2 | 146 | 0.8 | 1 / 1 / 1 / 0 | 100 / 133 / 37 / 0 | 15.089 | -8 | -21.3 | -25.7 | -26.3 | -37.7 |
| boss2 | 146 | 1 | 1 / 1 / 1 / 1 | 100 / 133 / 37 / 133 | 15.089 | -6.2 | -20.7 | -24.9 | -25.9 | -36.6 |
| menu | 72 | 0.5 | 1 / 1 | 17 / 50 | 28.605 | -13.9 | -27.9 | -35.2 | -30.7 | -41.5 |

Lecture : sur « toits », les couches 1, 2 et 3 n'entrent qu'à partir des intensités 0,08 / 0,38 / 0,68, et le niveau efficace monte d'environ 9 dB entre le calme et l'assaut. Le thème du boss a son socle rythmique dès l'intensité 0.

Les thèmes du tour 3 : « canal » (mission 2, mi mineur, 126), « doute » (acte II, do mineur, 92, à demi-temps), « boss2 » (boss de l'acte II : le thème du boss un ton plus bas, 146).

## Moteur de la moto (mission 2)

Voix continue (`Moteur`, 72) rendue 6 s à régime fixe à travers la chaîne complète ; la première seconde est écartée.

| Cas | Régime | Crête (dB) | Efficace (dB) | Grave 30–200 Hz | Médium 0,2–2 kHz | Aigu 2–12 kHz |
|---|---:|---:|---:|---:|---:|---:|
| frein | 0 | -21.3 | -31.8 | -36.2 | -41.7 | -58.5 |
| croisière | 0.5 | -19.3 | -30.1 | -34 | -38 | -50.4 |
| plein gaz | 1 | -16.2 | -27.4 | -31.2 | -34 | -43.5 |

## Pire cas de mixage

Musique à fond + huit secondes de rafale de tous les effets bruyants superposés (bien plus dense qu'une partie réelle).

| Cas | Durée (s) | Crête (dB) | Efficace (dB) | Échantillons saturés |
|---|---:|---:|---:|---:|
| toits à fond + rafale de tous les effets | 11.938 | -2.9 | -15.4 | 0 |
| boss à fond + rafale de tous les effets | 11.938 | -2.8 | -15.3 | 0 |
| canal à fond + moteur plein gaz + rafale de tous les effets | 11.975 | -2.8 | -15.5 | 0 |
| doute à fond + rafale de tous les effets | 11.938 | -2.9 | -15.6 | 0 |
| boss2 à fond + rafale de tous les effets | 11.938 | -2.8 | -15.3 | 0 |

## Essais en direct (contexte audio réel, Brave sans écran, `node direct.js`)

Le robot joue `m00` ; une sonde (AnalyserNode) lit la sortie après la chaîne de mixage. Aucun haut-parleur, aucune oreille : cela prouve seulement que le moteur démarre, que les sons partent et que le niveau reste sous 0 dB dans une vraie partie. La machine était très chargée pendant ces essais (charge 51), le jeu tournait au ralenti.

| Essai | Contexte | Thème joué | Crête (dB) | Efficace (dB) | Erreurs du moteur son | Erreur de page |
|---|---|---|---:|---:|---:|---|
| `?auto=1`, 25 s | running | toits, intensité 0,36, couches 0-1-2 actives (24 / 79 / 45 pas) | −4,7 | −23,7 | 0 | aucune |
| `?auto=1`, 44 s | running | toits, intensité 0,30 | −7,6 | −24,2 | 0 | aucune |
| `?auto=1&t=38` (boss) | running | boss, couches 0-1 actives (91 / 121 pas) | −14,0 | −30,1 | 0 | aucune |
| écran titre | running | menu (volumes repris de la sauvegarde : 0,8 / 0,6) | — | — | 0 | aucune |

Sons réellement demandés par le jeu pendant le premier essai (`Sons.journal`) : reception 6, dialogue 4, pas 53, saut 6, vague 3, tir 24, impact 24, explosion 6, ferraille 16, recharge 2, reprise 2, chute 5, soin 1, alerte 3, tirEnnemi 3, esquive 1.

## Ce qui n'est pas vérifié

- L'écoute : timbres, justesse de la musique, équilibre musique/effets/voix, fatigue à la répétition. Tout cela reste à juger par un humain.
- Un vrai téléphone Android : latence, coût processeur de la synthèse (la musique à pleine intensité crée plusieurs dizaines d'oscillateurs), rendu du grave sur un petit haut-parleur.
- La coupure à la perte de focus et le démarrage au premier toucher sont écrits (fondu de 12 ms puis suspension du contexte ; reprise au retour) mais n'ont été exercés que par appel direct dans Brave sans écran, pas par un vrai changement d'onglet ni un vrai doigt.
- La couche 3 de « toits » (le chant) et les couches 2-3 du boss n'ont été entendues par la sonde qu'en rendu hors ligne : le robot n'a pas atteint ces intensités pendant les essais en direct.

### Tour 3 (25/11 au soir) — nouveaux thèmes et moteur, en direct

| Essai | Thème joué | Moteur de la moto | Crête (dB) | Efficace (dB) | Erreurs |
|---|---|---|---:|---:|---:|
| `?auto=1&mission=m02`, 18 s | canal, couches 0 et 1 actives (115 / 32 pas) | actif | −8,0 | −23,7 | 0 |
| `?auto=1&mission=m04`, 18 s | doute, quatre couches actives (25 / 48 / 67 / 27 pas) | coupé | −11,3 | −27,0 | 0 |
| `?ecran=acte&acte=1`, 6 s | menu ; la virgule `acte` est partie (journal : acte 1) | coupé | −19,8 | −33,0 | 0 |

Machine chargée pendant ces essais : le jeu n'a avancé que de 4 à 6 s de temps de jeu. Toujours aucune oreille.
