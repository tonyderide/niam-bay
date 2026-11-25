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
