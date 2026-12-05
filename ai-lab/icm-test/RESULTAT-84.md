# PREREG-84 — Résultat : icm-architect n'apporte rien de mesurable ici

Calculé le 05/12/2026 vers 11:35 CET. Réponses corrigées contre cle.md.

| Bras | Note (2 répétitions) | Jetons moyens | Outils moyens | Durée moyenne | Coût du rangement |
|---|---|---|---|---|---|
| A — tel quel | 15/15, 15/15 | 63 756 | 6,5 | 26 s | 0 |
| B — rangé avec icm-architect | 15/15, 15/15 | 65 526 | 8 | 31 s | 94 420 jetons, 11 outils, 96 s |
| C — rangé sans méthode | 15/15, 15/15 | 63 910 | 7,5 | 28 s | 73 241 jetons, 11 → 8 outils, 61 s |

Verdict (critère pré-enregistré) : **pas d'avantage montré.** Même note partout (plafond 15/15), et B consomme 3 % de jetons
de plus que A, pas 30 % de moins. Le rangement ICM a coûté ~94 k jetons pour rien de mesurable sur ce dossier.
Remarques : la structure produite est propre (AGENTS.md, CONTEXT.md par dossier, tests dans un dossier chacun, liens vérifiés
par script) ; elle signale bien les scripts manquants. Mais un agent moderne trouve déjà tout par grep dans 56 fichiers.
Limites : effet plafond (questions trop faciles pour départager), un seul petit dossier, un seul modèle. Le gain éventuel
serait sur un dossier beaucoup plus gros ou mal nommé, ou pour des humains qui lisent ; non testé.
