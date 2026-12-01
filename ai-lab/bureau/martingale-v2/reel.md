# Ce qui s'est passé en réel, 17/11 → 01/12/2026 (02:15 UTC)

Sources (VM, lecture seule, copiées le 01/12 à 02:15 UTC) : `~/martin/garde/martingale4-{SOL,LINK,ADA,DOT,XBT}.json`,
`martingale.json` (DOGE), `martingale4.cron.log`, `martingale_btc.cron.log`, `bilan.cron.log`, `snapshot.json`.
Stop théorique = entrée × (1 ∓ 5 %) arrondi au tick ; glissement = écart défavorable entre ce stop et le prix de sortie réel.

## Les 25 trades clos (6 martingales)
| Paire | Sortie (UTC) | Niveau | Sens | Notionnel | Entrée → sortie | Stop théorique | Glissement | Résultat |
|---|---|---|---|---|---|---|---|---|
| ADA | 20/11 12:09 | 0 | long | 1,99 $ | 0,1532 → 0,14543 | 0,14554 | 0,08 % | −0,103 $ |
| ADA | 23/11 14:14 | 1 | short | 3,94 $ | 0,1461 → 0,15352 | 0,1534 | 0,08 % | −0,204 $ |
| ADA | 24/11 03:07 | 2 | long | 7,98 $ | 0,1535 → 0,14559 | 0,14583 | 0,16 % | −0,419 $ |
| ADA | 27/11 06:14 | 3 | short | 16,06 $ | 0,14602 → 0,15334 | 0,15332 | 0,01 % | −0,822 $ |
| ADA | 28/11 05:47 | 0 | long | 1,99 $ | 0,15326 → 0,14545 | 0,1456 | 0,10 % | −0,103 $ |
| SOL | 20/11 15:42 | 0 | long | 2,16 $ | 71,97 → 68,32 | 68,37 | 0,07 % | −0,112 $ |
| SOL | 23/11 03:22 | 1 | short | 4,10 $ | 68,26 → 71,62 | 71,67 | −0,07 % | −0,206 $ |
| SOL | 25/11 07:37 | 2 | long | 7,86 $ | 71,44 → 67,82 | 67,87 | 0,07 % | −0,406 $ |
| SOL | 26/11 00:15 | 3 | short | 16,26 $ | 67,74 → 71,19 | 71,13 | 0,08 % | −0,845 $ |
| XBT | 25/11 13:32 | 0 | long | 6,14 $ | 61 363 → 58 165 | 58 295 | 0,22 % | −0,326 $ |
| XBT | 26/11 00:17 | 1 | short | 11,67 $ | 58 336 → 61 433 | 61 253 | 0,29 % | −0,631 $ |
| XBT | 30/11 19:19 | 2 | long | 24,50 $ | 61 251 → 58 115 | 58 188 | 0,13 % | −1,278 $ |
| LINK | 21/11 03:36 | 0 | short | 1,83 $ | 9,133 → 8,205 | suiveur | — | **+0,184 $** |
| LINK | 21/11 13:37 | 0 | short | 1,64 $ | 8,215 → 8,649 | 8,626 | 0,27 % | −0,088 $ |
| LINK | 23/11 14:31 | 1 | long | 4,34 $ | 8,671 → 9,426 | suiveur | — | **+0,373 $** |
| LINK | 23/11 19:25 | 0 | long | 1,90 $ | 9,484 → 9,010 | 9,010 | 0,00 % | −0,097 $ |
| LINK | 27/11 02:25 | 1 | short | 3,61 $ | 9,026 → 9,481 | 9,477 | 0,04 % | −0,186 $ |
| LINK | 28/11 19:31 | 2 | long | 7,60 $ | 9,498 → 9,019 | 9,023 | 0,04 % | −0,391 $ |
| DOT | 20/11 15:30 | 0 | short | 1,98 $ | 0,7332 → 0,6671 | suiveur | — | **+0,177 $** |
| DOT | 23/11 13:59 | 0 | short | 1,99 $ | 0,6645 → 0,6992 | 0,6977 | 0,21 % | −0,106 $ |
| DOT | 24/11 03:07 | 1 | long | 3,99 $ | 0,6996 → 0,6638 | 0,6646 | 0,12 % | −0,208 $ |
| DOGE | 20/11 16:07 | 0 | short | 3,02 $ | 0,06032 → 0,05383 | suiveur | — | **+0,322 $** |
| DOGE | 23/11 13:57 | 0 | short | 3,02 $ | 0,05388 → 0,05665 | 0,05657 | 0,14 % | −0,158 $ |
| DOGE | 24/11 15:17 | 1 | long | 6,04 $ | 0,05749 → 0,05460 | 0,05462 | 0,04 % | −0,309 $ |
| DOGE | 27/11 02:10 | 2 | short | 12,01 $ | 0,05458 → 0,05734 | 0,05731 | 0,05 % | −0,620 $ |

## D'où vient la perte
- **25 trades, 4 gains (16 %), 21 stops ; réalisé −6,56 $** : ADA −1,65, SOL −1,57, XBT −2,24, DOGE −0,76 (depuis le 17/11),
  LINK −0,20, DOT −0,14. Latent des 6 positions ouvertes au 01/12 02:15 : −0,56 $ (dont XBT short 46 $ : −1,24 $ ; DOGE +1,06 $).
- **Par niveau de mise** : niveau 0 : −0,41 $ (11 trades) ; niveau 1 : −1,37 $ (7) ; niveau 2 : −3,11 $ (5) ; niveau 3 :
  −1,67 $ (2). **73 % de la perte vient des mises doublées deux ou trois fois** ; à mise fixe (niveau 0 partout) les mêmes 25
  trades auraient coûté environ −2,1 $ au lieu de −6,56 $ (calcul direct, même séquence supposée : 21 stops à ≈ −5,2 % de la
  base, 4 gains ramenés à la base).
- **Marché en bande** : du 17/11 au 30/11, SOL (+1,0 %), LINK (+1,0 %), DOGE (+0,8 %) finissent où ils ont commencé, avec une
  amplitude de 17 à 22 % et 7 à 11 retournements de plus de 5 % chacun (XBT 5). ADA a été stoppé 5 fois de suite entre
  0,1455 et 0,1534 (long stoppé en bas, short stoppé en haut, mêmes prix à chaque fois), SOL 4 fois entre 67,8 et 71,6.
  Le suiveur (+10 %) ne s'est déclenché que 4 fois sur 25.
- **Glissement des stops : petit.** Sur 21 stops : moyenne 0,103 % du prix du stop, médiane 0,078 %, max 0,29 % (XBT), soit
  0,15 $ en tout. Frais taker : ≈ 0,16 $ (0,05 % × ≈ 315 $ échangés, entrées + sorties). Le glissement et les frais n'expliquent donc pas la
  perte : c'est le sens (stops des deux côtés) multiplié par le doublement.
- Stops XBT réels à 5,1-5,3 % de l'entrée (mark), les autres à 5,0-5,3 %.

## Portefeuille
60,05 $ (repère du 17/11) → 51,09 $ (01/12 02:15) : −8,96 $. Expliqué ici : réalisé −6,56 $ + latent −0,56 $ = −7,12 $.
Reste ≈ −1,8 $ non expliqué par ces fichiers (latent DOGE déjà compté dans le repère de départ, financement, grilles
résiduelles… — rapprochement comptable fait à part, pas refait ici).
