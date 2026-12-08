# Kagé, intégration ronde 2 : juge 1 (aveugle)

Matière : captures `jeu/captures/integ2-*.png` et `integ2-nonreg/`, plus mes propres captures en headless (844×390, DPR 2, port 9941 : titre, `?montre=anims`, `auto=1&graine=7&lieu=melee` à t=5/40/120/240 avec une rafale de 4 images, `auto=1&graine=7` à t=15/200, `essai=maree` à t=10/50). Aucune erreur JS, juste un 404 de ressource sur le titre. Pour B, j'ai repris la mesure de l'arbitre faite avec carte graphique.

| Critère | Note | Preuve |
|---|---|---|
| A. Lisibilité balles + héros | 3 | Les balles de la couleur dangereuse sont vives avec un halo, l'autre couleur est éteinte (teal mat) : on lit bien qui menace (melee-jour, melee-ombre, ma melee-t40). Les shurikens du joueur sont des croix blanches, pas de confusion. Mais dans la Marée, le Nid sombre est une grosse lueur **cyan** au centre de l'arène (integ2-maree-75, ma maree-t50), donc un objet cyan qui n'est pas une balle. Le héros disparaît sous le tapis de sang et la grappe de tofus (integ2-maree-75, integ2-melee-jour, nonreg/06). |
| B. Fluidité | 4 | Mesure de l'arbitre : 60 i/s partout, Marée dense à 58,5 i/s minimum avec une pire image de 50 ms, qui se sentira comme un accroc. |
| C. Courbe de difficulté | 4 | Progression lisible : vague 1/4 calme (integ2-auto-10, 1 ennemi), vagues 2/3 puis 3/4 avec plusieurs tireurs (integ2-foule-340), puis boss Gérard et Madame Parapluie, et « Derniers : N » pour finir. La Marée monte de 11 à 38 démons. Seul bémol : en mêlée, dès la vague 1/3 on a déjà 30+ balles en anneaux autour du héros (nonreg/06, integ2-melee-jour). |
| D. Cohérence du style | 4 | Pixel art japonais homogène (village de jour, version Ombre rouge et organique), ronin bien décliné sur 48 animations. Ce qui détonne : la police lisse de l'interface, les bulles blanches carrées (« PFFFFT… », « ZUT. ») et le grand titre vectoriel « KAGÉ ». |
| E. Retour de coup | 4 | Gerbes de sang, chiffres (« ×2 11 », « 4 », « 6 »), « +1 CŒUR », compteur de combo (78 ×2,75), arcs de katana, bulles du héros. Dans la Marée, le sang s'accumule jusqu'à recouvrir tout le sol : le retour devient du bruit. |
| F. Clarté des menaces | 3 | De bons signaux : « ! » rouge avec un carré de la couleur du prochain tir, cercles pointillés rouges au sol, flèche rouge d'attaque, barres de boss nommées. Mais dans la Marée, les menaces se perdent dans le tapis rouge sombre, et une longue ligne rouge traverse le héros sans qu'on sache si c'est sa visée ou un danger (ma maree-t50). |
| G. Envie de rejouer | 4 | Cartes d'évolution (Muramasa « Combinaison ! »), boss à noms drôles, autel des âmes, chaîne et multiplicateur, Marée chronométrée avec défi Nid clair / Nid sombre. |
| H. Aucune régression visible | 3 | Titre propre et sans chevauchement (le mien comme nonreg/11). Point d'impact rouge visible (nonreg/06). Roulade présente (anim 6, nonreg/09). Défauts : le texte « FURIE ! » est mangé par le remplissage de sa barre dans la Marée (integ2-maree-75, nonreg/05, ma maree-t50). « NIVEAU 7 ! » se pose sur l'objectif « Parler à Mamie Tsuru » (nonreg/10). « PASSE ! » se chevauche avec « +1 CŒUR » (integ2-maree-40). Le « ! » d'un ennemi traverse le texte « POUCE DROIT VISE ET FRAPPE » (integ2-melee-jour). Les étiquettes de la planche d'anims sont tronquées (11, 34, 37, 38, 39). |

**Moyenne : 29 / 8 = 3,6**

## Les 3 défauts les plus visibles

1. **La Marée noie tout.** Le tapis de sang plus la pile de tofus cachent le héros et les menaces, et le Nid sombre fait une grosse tache cyan qui n'est pas une balle, alors que la règle réserve le cyan aux balles « reste en Jour ». À voir : `captures/integ2-maree-75.png`, `captures/integ2-nonreg/05-rideau-dense.png`, Marée à t=50.
2. **Textes qui se chevauchent dans l'interface.** « FURIE ! » est effacé par sa propre barre (Marée, en haut à gauche), « NIVEAU 7 ! » se pose sur l'objectif, « PASSE ! » se chevauche avec « +1 CŒUR ». À voir : `integ2-maree-75.png`, `integ2-nonreg/10-cartes-niveau.png`, `integ2-maree-40.png`.
3. **Le héros enseveli en mêlée.** Quand les tofus collent au héros, avec 4 à 5 « ! » rouges dessus, on ne voit plus que le chapeau ; l'anneau magenta est caché. À voir : `integ2-melee-jour.png` (centre), `integ2-nonreg/06-point-impact.png`.
