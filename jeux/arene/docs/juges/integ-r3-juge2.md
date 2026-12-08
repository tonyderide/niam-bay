# Kagé : juge aveugle 2, intégration, round 3 (2026-12-09)

Matière : le jeu lancé en headless (Brave, profil temporaire, 844×390 DPR 2 en mode mobile tactile, servi sur le port 9952) avec ?auto=1&graine=7 à t=10/60/200/400/700, &lieu=melee t=12, &essai=maree t=40/50 (série)/75/100, ?montre=anims, le titre ; plus les captures jeu/captures/integ3-*.png et integ3-nonreg/. Aucun rapport ni doc lu.

| Critère | Note | Preuve |
|---|---|---|
| A lisibilité des balles et du héros | 3 | Mêlée : la couleur dangereuse brille et la couleur sans danger s'éteint (en Jour, chartreuse vive et cyan terne ; en Ombre, l'inverse : integ3-melee-jour/ombre), c'est très net. Mais dans la Marée en Jour (integ3-maree-40/75, mon maree40), le sol est couvert de taches de sang brun foncé, les balles cyan ternes sont de petits points sarcelle presque invisibles et le héros disparaît dans le paquet de tofus. Dans le monde Ombre rouge (auto t=700), de petits carrés rouges lumineux à traînée (des tirs ?) se distinguent mal du sang et du décor rouge. |
| B fluidité | 5 | Mesure de l'arbitre (carte graphique, machine calme) : 60 i/s, pire image 17 ms partout, Marée dense comprise. Non remesuré en headless. |
| C courbe de difficulté | 3 | Ça monte bien (vagues 1/4 vers s6, nv 1 vers 18, Marée de 21 à 49 démons vivants entre 34 s et 78 s, PV 3/3 tombés à 2 en s6 à t=674). Mais le robot ne meurt jamais en 11 minutes (morts=0 partout) et la Marée garde 6/6 PV à 78 s. Le jeu ne lui oppose aucune vraie menace : la pression arrive tard, ou pas du tout. |
| D cohérence du style | 4 | Rônin de braise très homogène sur 48 animations (?montre=anims), deux mondes Jour/Ombre bien différents mais de la même famille. Petit décalage : la police lisse et épaisse de l'interface et des bulles à côté du pixel art. |
| E retour de coup | 4 | Gerbes de sang, chiffres, compteur de série « 22 ×1,5 », « CONTRE-JOUR ! ×10 », bulles comiques (« OUPS ! », « PFFFFT… »), point d'impact intact (06-point-impact). En Marée, tout ce retour s'accumule jusqu'à ne plus être que du bruit (tapis de sang). |
| F clarté des menaces | 3 | Les « ! » au-dessus des tireurs et les anneaux de télégraphe se lisent bien en mêlée. En Marée, les télégraphes jaunes et le grand yin-yang au sol se noient sous le sang, et les marqueurs rouges en Ombre se confondent avec le décor rouge. |
| G envie de rejouer | 4 | Cartes d'évolution (« MURAMASA COMBINAISON ! »), boss nommés (« GÉRARD, ROI DES TOFUS », « MADAME PARAPLUIE »), humour, mode Marée chronométré, autel des âmes au titre. |
| H aucune régression visible | 3 | Le titre, la roulade (09) et le point d'impact (06) sont intacts. En revanche, des textes se chevauchent : la bannière « CHAÎNE-FOUET ! À TOI POUR 40 SECONDES. » recouvre « NID SOMBRE : FRAPPE EN JOUR » (Marée t=100). Le « 40 S » déborde du cadre jaune du pouvoir en bas. « CHAÎNE PERDUE » s'empile sous d'autres textes flottants (« PASSE ! », « +1 CŒUR », integ3-maree-40). L'astuce « TON OMBRE NE PÈSE RIEN… » est traversée par des étoiles (auto t=200). Sur les cartes, les lignes de texte sont trop serrées et le « 1 » mord le bord du cadre. |

**Moyenne : 29/8 = 3,6**

## Les 3 défauts les plus visibles

1. **Le sang devient un tapis en Marée.** Sur tout le sol de l'arène Jour, les taches brunes noient les balles cyan, les télégraphes jaunes et le héros. À voir : integ3-maree-40.png et integ3-maree-75.png, ou `?auto=1&graine=7&essai=maree&t=40`.
2. **Des textes se chevauchent dans le bandeau du haut et dans le cadre du pouvoir.** « CHAÎNE-FOUET ! À TOI POUR 40 SECONDES. » est posé sur « NID SOMBRE : FRAPPE EN JOUR », et « CHAÎNE-FOUET 40 S » sort de son cadre jaune. À voir : `?auto=1&graine=7&essai=maree&t=100` (vers 1:18). S'y ajoutent les textes flottants empilés d'integ3-maree-40 et l'astuce traversée par des étoiles à `?auto=1&graine=7&t=200`.
3. **En monde Ombre rouge, le rouge se confond.** Le héros est rouge et noir sur un sol rouge (integ3-heros-ombre.png). Les petits tirs ou carrés rouges sont difficiles à séparer du sang et des flammes du décor (`?auto=1&graine=7&t=700`, autour du tofu blanc à gauche du héros). Cela touche directement la règle « rouge = losange ».
