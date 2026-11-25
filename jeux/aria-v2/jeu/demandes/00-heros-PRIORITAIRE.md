# Demande prioritaire de la direction (25/11) : remplacer le héros

Tony a rejeté le héros « cartoon » du prototype peint (« laid, on dirait un cartoon, fais-le stylé »).
Trois propositions ont été dessinées dans `../protos/heros/` (A.html, B.html, C.html ; captures A.png, B.png, C.png à regarder).

Décision :
- Le héros par défaut (Solal) devient la proposition **C « Signal »** : capuche, masque d'os à fente vermillon, cape courte, jambes claires, trois couleurs, aucun contour noir épais.
- **A « Encre »** (long manteau, casque blanc d'urgentiste) et **B « Affiche »** (tête nue, blouson à bandes réfléchissantes, écharpe rouge) deviennent des tenues à débloquer.
- Chaque fichier contient un bloc SQUELETTE (commun) et un bloc STYLE : `STYLE.dessine(ctx, J, t, {feu})`, repère 100 unités = taille du héros, sol à y = 0. Soit reprendre ce squelette et ses poses (`poseCourse`, `poseTir`, `POSES`, `mixPose`), soit remplir `J` depuis le squelette du moteur avec les mêmes noms d'articulations.
- Les ennemis humains et tous les personnages doivent être redessinés dans ce même langage graphique (aplats anguleux, pas de contour noir de dessin animé, pas de gros yeux), avec leur propre couleur de signal.
- Défauts connus à corriger au passage : la glissade fait « assis », l'arme de C est trop fine, pas d'image d'anticipation entre les poses.
