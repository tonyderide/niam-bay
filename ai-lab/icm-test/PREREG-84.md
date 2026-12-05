# PREREG-84 — icm-architect (github.com/RinDig/icm-architect) aide-t-il un agent sans mémoire ?

Écrit le 05/12/2026 vers 11:10 CET, AVANT toute restructuration et toute réponse. Demande de Tony : « Ok test ».

## Dossier de test
Copie de `ai-lab/bureau/martingale-v2/` (28 fichiers : préenregistrements, résultats, simulateurs, logs, JSON) et de
`scripts/vm/` (scripts de la VM, dont beaucoup sans rapport : distracteurs) ; 56 fichiers, 456 Ko.

## Trois bras (même modèle, Sonnet, pour restructurer et pour répondre)
- **A** : le dossier tel quel.
- **B** : copie restructurée par un agent qui suit la skill icm-architect (mode Restructure), sans rien supprimer d'utile.
- **C** : copie restructurée par un agent SANS la skill, consigne simple « range ce dossier pour qu'un agent sans mémoire
  s'y retrouve » (témoin : sépare l'effet « ranger » de l'effet « méthode ICM »).

## Mesure
Un agent neuf par bras et par répétition (2 répétitions par bras = 6 agents) répond à 15 questions factuelles en lisant
SEULEMENT son dossier. Note : 1 point par réponse juste (valeur exacte ; 0,5 si à moitié), corrigée contre `cle.md`
(écrit maintenant, gardé hors des dossiers). Coût : jetons et nombre d'outils de l'agent, rapportés par le harnais.

## Critère
B « aide » si sa note moyenne dépasse A ET C d'au moins 2 points sur 15, ou si elle est égale (± 1) avec au moins 30 % de
jetons en moins que A et C. Sinon « pas d'avantage montré ». Coût de la restructuration (jetons) rapporté à part.
Limite : 2 répétitions, un seul dossier, un seul modèle : c'est un indice, pas une preuve.
