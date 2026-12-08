# Kagé — intégration R1, juge 1 (aveugle)

Ce que j'ai regardé : captures/integ-*.png, captures/integ-nonreg/, et le jeu lancé par moi-même (Brave headless sans GPU, profil temporaire, 844×390 DPR 2, http.server port 9931). Mes captures sont dans /tmp/claude-1000/-home-tony/2c25ff3c-37a9-4b0e-a8fd-9600199a4cb4/scratchpad/juge1/.

| Critère | Note | Preuve |
|---|---|---|
| A. Lisibilité balles + héros | 2 | Les éclats de sang (ovales rouge sombre) ont la même teinte et presque la même taille que les balles rouges « losange » (ovale rouge + losange blanc) : integ-maree-75, integ-gerard, b-melee-live (grappe d'ovales rouges collée au héros). Dans la Marée, le héros disparaît sous le sang et les textes (f-maree-t60 : à peine visible sous « CHAÎNE PERDUE », vers 1190,440). En Ombre, le héros rouge-orangé se fond dans le décor rouge (k-ombre). Cyan et chartreuse en Jour sont nets (integ-foule-340, 06-point-impact). |
| B. Fluidité | 3 | 300 images mesurées en mêlée avec le robot (t≈8 s) : médiane 16,7 ms, p95 33,3 ms, max 33,4 ms, 0 image au-dessus de 50 ms. Au moins 5 % d'images doublées, donc de petits à-coups réguliers, sans gros blocage. Mesure faite sans GPU, donc à prendre avec prudence. |
| C. Courbe de difficulté | 2 | Le robot ne perd aucun cœur. Mêlée graine 7 : pv=9 à t=8, 20 et 88 ; pv=10 à t=196 et t=393, morts=0, et la mêlée finit en 3 vagues puis une rue vide (enn=0). Marée : pv=6 constant de t=20 à t=71 avec 43 démons à l'écran. On ne sent aucune montée de la pression sur le joueur, seulement sur le nombre d'ennemis. |
| D. Cohérence du style | 3 | Le héros (planche ?montre=anims, 48 animations lisibles) et les démons (tofus, lanternes, cochons) sont en pixel art cohérent. Les éclats de sang sont des ellipses lisses et floues, les ovales rouges du décor Ombre sont flous en arrière-plan (integ-gerard, en bas) : ces deux éléments sortent du style. La Marée noie le sol sous une nappe rouge pleine (integ-maree-40/75). |
| E. Retour de coup | 4 | Le retour est très riche : chiffres, ×multiplicateur, « BOUM ! », bulles des démons, giclées, traînée de katana (integ-elites-620, integ-gerard). Il y en a même trop : il finit par cacher l'action (voir F). |
| F. Clarté des menaces | 3 | Les « ! » rouges au-dessus des attaquants sont bons (integ-foule-340, integ-elites-620). En revanche, la balle rouge se perd dans le sang, et les bulles « PFFFFT… / HÉ ! REVIENS ! / JE VOIS PLUS RIEN ! » couvrent le centre de l'écran à l'endroit exact où l'on meurt (integ-maree-40, f-maree-t60, j-maree-t90). En Ombre, les balles chartreuse deviennent des points olive sombres, à peine visibles sur le fond rouge-noir (j-maree-t90, integ-melee-ombre). |
| G. Envie de rejouer | 3 | Le jeu est généreux : or, niveaux, cartes, âmes (ames=137 à t=393). Le chaos visuel et l'absence de danger perçue (voir C) affaiblissent pourtant la tension. |
| H. Pas de régression visible | 3 | Titre correct (a-titre, 11-titre), point d'impact visible (06), roulade présente (09, case 6). Je vois en revanche des chevauchements de textes à l'interface : « CHAÎNE PERDUE » et « +1 CŒUR » se superposent (integ-maree-40, haut-centre), la bulle « ÇA GLISSE ! » passe sous le bandeau « NID SOMBRE » (integ-maree-75), « PAS SUR MES… » est coupée par « WOUAAH ! » (j-maree-t90), et « +1 CŒUR » chevauche « ×2 11 ». |

**Moyenne : 23/8 = 2,9 / 5**

## Les 3 défauts les plus visibles

1. **Le sang a la couleur des balles rouges.** Les éclats de sang sont des ovales rouge sombre de la même taille que la balle « losange ». La règle des couleurs est donc violée par le décor et les effets. Où le voir : integ-maree-75 (tout le centre), integ-gerard, b-melee-live (grappe à droite du héros), k-ombre.
2. **Dans la Marée, le héros et la mort sont cachés.** Nappe rouge, bulles de dialogue et chiffres de combo s'empilent sur le héros. Où le voir : f-maree-t60 (héros sous « CHAÎNE PERDUE » et « ×2 55 »), integ-maree-40 (bulles PFFFFT… sur la trajectoire), j-maree-t90.
3. **Aucune pression mesurable sur le joueur, et chartreuse illisible en Ombre.** Le robot finit la mêlée sans perdre un cœur en 400 s, et la Marée en 71 s avec 43 démons. En Ombre, les balles chartreuse ne sont plus que des points olive sombres sur le fond rouge-noir (j-maree-t90, integ-melee-ombre).
