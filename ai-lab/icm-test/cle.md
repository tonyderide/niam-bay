# Clé PREREG-84 (questions + réponses attendues)
1. Limite de perte (enveloppe) de la martingale BTC dans martingale_btc.py ? → 5 $
2. Glissement appliqué à chaque stop dans la simulation de PREREG-80 ? → 0,10 %
3. Résultat hors échantillon du bras V1 (stop 2 × ATR) de PREREG-80 ? → +2,53 $
4. PREREG-83 : quel indicateur gagne le plus hors échantillon, et combien fait-il sur l'échantillon ancien ? → MACD > signal (+5,66 $) ; −15,07 $
5. Que fait la martingale si retournement.json est absent ou trop ancien ? → garde l'ancienne règle (inversion après perte) ; périmé au-delà de 4 h 30 après la clôture de la bougie
6. PREREG-81 : résultat du miroir de V5 hors échantillon ? → +1,54 $
7. PREREG-82 : PnL sur l'échantillon ancien avec un stop à 1 % ? → −115,91 $
8. À partir de quel gain le stop suiveur s'active-t-il, et à quelle distance du meilleur prix ? → +10 % ; 1 %
9. Mise de base en $ des 4 paires dans martingale4.py ? → 2 $
10. Combien de fills Kraken dans le calcul réel du miroir (PREREG-81) ? → 68
11. Seuil corrigé du hasard dans PREREG-83 ? → 99,55e centile (100 − 5/11)
12. À quelle fréquence / heure tourne rapprochement.py (cron) ? → 25 0 * * * (00:25 chaque jour)
13. Frais par côté dans la simulation ? → 0,05 %
14. Que fait retournement.py d'un message trouvé hors 7 h – 22 h (Paris) ? → il le garde en attente et l'envoie à partir de 7 h
15. Selon PREREG-80, perte attendue par 30 jours de la mise fixe (V5) avec DOGE ? → −0,35 $
