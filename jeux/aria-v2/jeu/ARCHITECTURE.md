# ARIA v2 — architecture du jeu

Ce document suffit pour travailler dans `jeu/`. Lisez-le en entier une fois, puis la partie de votre spécialité.

## 1. Vue d'ensemble

- Page web autonome, hors ligne, un `<canvas>`, paysage. Aucune dépendance, aucun réseau, aucun bundler.
- `src/NN-nom.js` : scripts classiques chargés **dans l'ordre des numéros**. Chaque fichier déclare **un objet global** (ou enregistre des données dans un registre). Tout est en français.
- `./assemble.sh` : vérifie chaque source (`node --check`), **régénère `index.html`** (une balise par fichier de `src/`) et produit `aria.html` (tout en un). **Personne n'édite `index.html` à la main** : on ajoute un fichier dans `src/`, on lance `./assemble.sh`.
- Un registre accepte la redéfinition : `X.def('id', …)` appelé deux fois, le dernier chargé gagne.

### Qui écrit où (pour travailler en parallèle sans collision)

| Numéros | Contenu | Propriétaire |
|---|---|---|
| 00–19, 99 | moteur (voir tableau suivant) | programmeur principal — **ne pas modifier sans prévenir** |
| 20–29 | personnages (`Persos.def`) : `20-persos-essai.js` = Solal et ses trois tenues, vigile générique | graphiste personnages |
| 30, 41–45 | armes (`Armes.def`) : `41-armes-arsenal.js` (outils `Arsenal`), 42 à 44 les six armes, 45 le stand d'essai | armes |
| 40, 51–58 | ennemis et boss (`Ennemis.def`) : 51 outils `EN`, 52 vigiles (Tireur, Porte-bouclier, Matraqueur), 53 machines, 54 le Contrôleur, 58 bancs | ennemis |
| 46 | véhicule : `Moto` (dessin de la moto et du pilote, mission 2) | missions |
| 50, 61–63 | décors (`Decors.def`) : `belleville` (50), `denoyez` (61), `canal` (62), `garenord` (63, objet `GareNord`) | décors |
| 55 | boss Valcourt (`Valcourt`, mission 3) ; `motard` et `veilleur` sont définis dans 76 | ennemis |
| 60, 75–77 | missions (`Missions.def`) : `m00` (60), `m01` (75), `m02` moto (76), `m03` gare du Nord (77, écran `choix-m03`) | missions / scénario |
| 70–72 | sons (`Sons.branche`) | son |
| 80–89 | écrans et menus (`Ecrans.def`), affichage en jeu (85) | interface |

Les numéros disent l'ordre de chargement, pas le métier : un registre accepte la redéfinition, le dernier chargé gagne (30 et 40 sont d'anciens exemples, redéfinis par 41–54). `m00` (60) et `belleville` (50) servent de banc d'essai : gardez-les fonctionnels.
Si le moteur vous manque de quelque chose, **ne le contournez pas dans le moteur** : demandez un crochet (voir § 12).

### Modules du moteur

| Fichier | Global | Rôle |
|---|---|---|
| 00-base.js | `U` | maths, hasard, couleurs, paramètres d'URL |
| 01-ecran.js | `Ecran` | canvas, échelle, tampons hors écran |
| 02-entrees.js | `Entrees` | clavier, tactile (schéma A), dessin des boutons |
| 03-dessin.js | `Dessin` | bibliothèque vectorielle (aplats, contours, deux tons, IK, texte) |
| 04-lumiere.js | `Lumiere` | couche additive (halos, rayons), liseré et reflet des personnages |
| 05-particules.js | `Particules` | réserve fixe de particules, effets composés, textes de gain, pluie |
| 06-squelette.js | `Squelette` | corps articulé : poses clés, course à 8 temps, IK |
| 07-persos.js | `Persos` | registre + dessin générique du squelette habillé |
| 08-monde.js | `Monde` | terrain, collisions, caméra, gel d'impact, ralenti, tremblement |
| 09-armes.js | `Armes`, `Tirs` | registre des armes ; réserve de projectiles |
| 10-ennemis.js | `Ennemis`, `Butin` | registre + gestion des ennemis ; ferraille et soins |
| 11-decors.js | `Decors` | registre + rendu (ciel, parallaxe, plateformes, voile) |
| 12-missions.js | `Missions` | registre + déroulé des séquences |
| 13-sons.js | `Sons` | interface sonore vide |
| 14-ecrans.js | `Ecrans` | pile d'écrans |
| 15-joueur.js | `Joueur` | sensation de jeu, vie, bouclier, esquive, tir automatique |
| 16-interface.js | `Interface` | affichage en jeu |
| 17-robot.js | `Robot` | joueur automatique d'essai |
| 18-essai-flux.js | — | essai de bout en bout des écrans (`?essai=flux`) |
| 19-essais.js | `Essais` | essais automatiques : sensation de jeu, robot, boss, mesure (`./essais.sh`, `./perf.sh`) |
| 99-jeu.js | `Jeu` | boucle, ordre de rendu, paramètres d'essai, planche |

## 2. Conventions

- **Unités** : 1 unité = 1 point CSS sur un écran de 390 de haut. L'écran logique fait `Ecran.H = 390` de haut et `Ecran.L` de large (844 sur un téléphone 19,5:9 ; entre 480 et 1100 selon l'appareil). **Ne jamais supposer 844.**
- **Temps** en secondes, vitesses en unités/s, angles en radians (0 = vers la droite, π/2 = vers le bas).
- **Repère monde** : x vers la droite, **y vers le bas**. Sol de référence `Monde.SOL = 300`. Un personnage est repéré par ses **pieds** (`x`, `y`).
- **Plan de jeu (tour 3 — LISEZ § 2 bis)** zoomé de `Ecran.ZM = 1,45` : on voit `Monde.largeurVue()` ≈ **582 unités** de large sur un écran de 844 (675 au tour 2). Le sol de référence s'affiche à l'ordonnée écran `Ecran.SOL = 292` (75 % de la hauteur) : **tout ce qui est sous la ligne de marche appartient aux boutons**, n'y mettez aucune action. Le haut de l'écran (66 points) appartient à l'ATH : un boss ne doit pas y monter.
- **Gabarit** : un humain fait 63 unités, proportions adultes réelles (5,8 têtes, jambes = la moitié du corps). Solal a un gabarit de 1,12 (≈ 70 unités, 102 points d'écran ; le Tireur : 1,09). Il court à 250 u/s, saute 86 de haut (double saut : + 70), esquive sur 140.
- **Repère local d'un personnage** : origine aux pieds, x vers l'avant (le dessin est retourné par `face`), y vers le bas.
- **Hasard** : `U.r()` pour ce qui change le jeu (reproductible), `U.rv()` pour le visuel. Jamais `Math.random()`.
- **Pas d'allocation dans la boucle** : pas de `new`, de tableau ou d'objet littéral par image dans `ia`, `dessine`, `maj`. Rangez votre mémoire dans `e.m` (ennemi) ou `o.m` (arme).
- **Couleurs** : chaînes `'#rrggbb'` (six chiffres) partout où le moteur attend une couleur (il en dérive des halos avec `U.alpha`, `U.teinte`).
- **Direction artistique — règle « Signal », la même pour héros, vigiles, machines et boss** : aplats **anguleux** (polygones, pas de courbes molles), **aucun contour d'encre** sur un personnage, deux tons par volume (face éclairée / face dans l'ombre), membres lointains assombris, pas de gros yeux ni de visage de dessin animé, **un seul accent lumineux par personnage** (le « signal » : fente du masque, visière, œil, hublot) doublé d'un halo, et un **liseré directionnel** fin posé par `Lumiere.silhouette` sur le haut et le dos seulement. Signal du joueur : vermillon `#ff4a2b` (tenue Signal) ou cyan (tenues Encre et Affiche), liseré cyan `#5cecff` (la lumière d'ARIA) ; signal et liseré des ennemis : rouge-orangé `#ff5a36` ; nacre `#bff8ff` = la Régie. Le contour d'encre `Dessin.ENCRE` ne sert plus qu'aux objets de décor et aux armes vues à l'atelier (`Dessin.kEncre = 0` l'efface dans la main d'un personnage). Le plan de jeu est **plus saturé** que le fond. Code des dangers : **orange** = tir normal, **rouge** = imparable (`rouge: true`, traverse le bouclier), **bleu** = renvoyable. Les tirs ennemis sont dessinés au-dessus de tout.

### 2 bis. Le cadre du tour 3 (constantes auxquelles se fier)

| Constante | Valeur | Sens |
|---|---|---|
| `Ecran.ZM` | 1,45 (`?zm=1.25` pour comparer) | zoom du plan de jeu ; 1 unité monde = 1,45 point d'écran |
| `Ecran.SOL` | 292 (`?sol=262`) | ordonnée écran de la ligne de sol : 75 % de la hauteur |
| `Ecran.SOL_FOND` | 262 | ordonnée de sol pour laquelle les fonds ont été peints. `Decors.fond` décale d'office les plans, `entre` et `anime` de `SOL − SOL_FOND` = 30 points vers le bas : **continuez à peindre vos fonds pour un sol à 262**. L'avant-plan (`avant`) et la pluie ne sont pas décalés |
| `Monde.largeurVue()` | 582 unités (à 844 de large) | une arène verrouillée fait cette largeur : un ennemi posé à plus de 582 du bord gauche de l'arène est hors champ |
| hauteur visible au-dessus du sol | 201 unités, dont 45 sous l'ATH | inchangée (210 et 53 au tour 2) : les cadrages verticaux des boss tiennent |
| `Joueur.R.margeArene` / `margeAreneD` | 44 / 160 unités | en arène, le héros reste entre 64 et 612 points d'écran (sur 844) |
| `Ennemis.MARGE` / `MARGE_D` | 60 / 150 unités | en arène, un marcheur reste entre 87 et 627 points d'écran. `EN.gauche()` / `EN.droite()` (51) utilisent encore `MARGE` des deux côtés : voir `demandes/tour3-moteur.md` |
| boutons (`Entrees.boutons()`, enveloppés par 85) | SAUT (L−60, H−60) r 42 · ESQUIVE (L−150, H−43) r 31 · ARME (L−236, H−46) r 30 · SURCHARGE (L−152, H−110) r 27 | SAUT, ESQUIVE et ARME sont **entièrement sous la ligne de sol** ; SURCHARGE (jauge pleine seulement) dépasse de 41 points au-dessus, entre x = L−179 et L−125 ; aucun chevauchement (essai) |
| `Ecran.PT` | 390 / hauteur réelle de l'appareil (≥ 1) | plancher des textes de l'ATH : `11 × Ecran.PT` points logiques = 11 points réels |

- **Caméra verticale** : elle se cale sur le **sol de base**. Monté sur une caisse, un conteneur ou une passerelle (70 unités au plus au-dessus d'un sol plein), le héros s'élève dans le cadre et la rue reste sur la ligne de sol — ceux qui s'y battent ne descendent plus sous les boutons.
- **Combat hors arène** : le héros qui court vers la droite est cadré entre 26 et 35 % de la largeur (calculé à pleine vitesse, 35 % vu sur une capture) ; tourné vers la gauche, vers 57 % (calculé, non vu).
- **Ordre de rendu** : les lumières des ennemis (traits de visée compris) sont peintes AVANT le héros : il n'est plus recouvert.

### Ordre de rendu d'une image (`Jeu.rendu`)

1. `Decors.fond` : ciel, plans 1 à 4 (parallaxe), `anime` du décor, pluie lointaine — espace écran.
2. Repère monde (`Monde.entre`) : plateformes → ennemis (reflet, liseré, corps) → **lumières des ennemis (traits de visée)** → joueur → butin → particules normales (fumée, débris, douilles) → tirs du joueur.
3. Couche de lumière additive (`Lumiere.rendu`) : tout ce qui a été déposé par `Lumiere.halo/rayon` pendant l'étape 2, plus les particules lumineuses.
4. Tirs ennemis + leur lumière, puis anneaux de choc et textes de gain.
5. Espace écran : avant-plan du décor, pluie proche, voile ; `Interface` ; boutons ; `Ecrans`.

## 3. Outils d'essai

Ouvrir `index.html` (ou `aria.html`) dans un navigateur ; au clavier : flèches / A-D, espace ou ↑ = saut, Maj = esquive, X = arme suivante, C (tenu) = tir spécial, P = pause.

| Paramètre | Effet |
|---|---|
| `?auto=1` | le robot joue (avance, saute les vides, s'arrête pour tirer, esquive) ; pas d'écran titre |
| `?t=8` | avance rapide de 8 s avant d'afficher (déterministe) |
| `?fige=1` | gèle la simulation après `?t` : capture d'un instant précis |
| `?mission=id` | mission à lancer (défaut `m00`) |
| `?planche=1` | planches animées : héros, 21 animations jouées par `Corps.maj`, 4 instants chacune (`&page=1…4`, `&perso=id`, `&arme=id`, `&fige=1`) ; `&famille=ennemis` : vigiles et machines (18 animations) ; `?planche=poses` : l'ancienne planche de 10 poses |
| `?fps=1` | images par seconde en bas de l'écran |
| `?maladroit=1` | le robot n'esquive plus (voir les blessures) |
| `?mortel=1` | 1 PV, pas de bouclier (voir la mort et la reprise) |
| `?pv=20` | démarre avec 20 PV et le bouclier vide |
| `?debug=1` | ajoute caméra, verrou et liste des ennemis à `__etat()` |
| `?calme=1` | tremblement réduit |
| `?graine=7` | autre tirage du hasard de jeu (vérifier qu'un réglage tient sur plusieurs parties) |
| `?degats=1.5` | multiplie tous les dégâts reçus (essai de difficulté) |
| `?pouce=1` (ou `-1`) | le robot joue manette tenue à droite (à gauche) : essai de la visée libre à moto |
| `?selecteur=1` | sélecteur d'arme ouvert et icône d'arme affichée (captures) |
| `?indice=1` | « MAINTENIR » montré sans attendre (captures) |
| `?zm=1.25&sol=262` | ancien cadre, pour comparer |

`window.__etat()` renvoie `{mission, x, y, vie, bouclier, score, ferraille, sequence, sequences, fini, vivant, morts, chutes, elimines, ennemis, tirs, arme, t, ecran}` ; il est recopié dans `document.title` huit fois par seconde **pendant les essais seulement** (`?auto`, `?t`, `?debug`, `?essai`, `?ecran`, `?etat=1`).

Autres paramètres : `?seq=k` (démarre à la séquence k) · `?L=844` (largeur logique forcée : indispensable sans fenêtre) · `?sol=248` (ordonnée écran du sol) · `?planche=ennemis[&vue=2]` · `?mission=banc&e=tireur,matraqueur,bouclier…` · `?mission=banc-boss` · `?ecran=titre|menu|carte|atelier|garderobe|collection|options|fin|pause|mort|hud` (`mort` : le héros tombe vraiment à 22 s de `m01`, l'écran s'ouvre et l'image se fige à `&te=1.2` s ; `&t0=` change l'instant).

```bash
./assemble.sh                                   # toujours, après avoir touché src/
./cap.sh captures/x.png "auto=1&t=8&fige=1" 2   # capture 844×390 à l'échelle 2 (L=844 est ajouté d'office ; regardez-la vraiment)
./etat.sh "auto=1&mission=m01&t=120&L=844"      # état en JSON, sans fenêtre
./essais.sh                                     # TOUS les essais automatiques → « RÉSULTAT : OK » ou « ÉCHEC » (code de sortie 0 / 1)
./essais.sh sensation                           # un seul groupe : sensation | robot "mission=m01" | boss
./perf.sh js                                    # coût JavaScript et mémoire allouée par image, par poste (≈ 30 s ; ajouter "mem=1&detail=1" en 3e argument pour la mémoire par poste)
./perf.sh gpu                                   # temps réel par image avec la vraie carte graphique, processeur ralenti ×4
```
Une erreur JavaScript s'affiche en bandeau rouge en haut de la page (et dans `<pre id="err">` du `--dump-dom`).

**Ce que `./essais.sh` vérifie — à relancer avant de rendre un travail :**
- `sensation` (40 essais, `19-essais.js` ; tour 3 : boutons sous la ligne de sol sans chevauchement, cadre 75 % / zoom, taille du héros, textes de mots différents, chiffres de boss cumulés, recharge active, esquive parfaite à 0,12 s sans ralentir le héros, visée libre, sélecteur d'arme, « MAINTENIR » trois fois, plancher de 11 points textes en image compris) — au tour 2 : appuis SAUT / ESQUIVE / ARME / SURCHARGE pressés pendant un arrêt sur impact ; passerelles (jamais traversées en courant) ; esquive au repos ; blessure au bord d'un toit ; marges d'arène ; caméra qui ne balance pas ; mémoire de cible, priorité à qui vise, ligne de vue ; saut (descente plus sèche, aide au rebord) ; projectiles balayés ; écran de mort ; boutons ARME et SURCHARGE ; textes flottants ; danger (immobile devant un tireur = mort) ; plancher de 9 points pour l'ATH.
- `robot` : le robot **doit finir `m00`, `m01`, `m02` et `m03`**, et `m02` pouce tenu à droite avec 30 éliminés au moins ; le relevé donne temps, morts, PV perdus et densité d'action (part du temps avec 0, 1, 2, 3 ennemis à l'écran).
- `boss` : le boss reste entier dans le cadre et sous l'ATH, le héros hors de la zone des boutons.
- robot maladroit (`&maladroit=1`, il n'esquive jamais) : il **doit mourir** au moins deux fois sur `m01`, `m02` et `m03`.
- `campagne` et `parcours` : l'enchaînement complet des écrans et des quatre missions, sauvegarde comprise.
Ajoutez vos propres essais dans `Essais.sensation()` : `J = this.neuf(x)` remet le banc à neuf (mission `essais` : sol plein, passerelle, mur, toit isolé, marche), `this.pas(n, f)` avance de n images en appelant `f(i)` avant chacune, `this.ennemi(type, x)` pose un ennemi, `N(ok, nom, détail)` note le résultat.

## 4. `Dessin` — fonctions disponibles

Toutes prennent le contexte `c` en premier. Les « chemins » appellent `beginPath` ; on les fait suivre d'une peinture.

| Fonction | Rôle |
|---|---|
| `D.rrect(c,x,y,l,h,r)`, `D.disque(c,x,y,r)`, `D.ovale(c,x,y,rx,ry,rot)`, `D.poly(c,[x0,y0,x1,y1…])` | chemins |
| `D.aplat(c, couleur, epContour)` | remplit le chemin courant puis trace le contour d'encre |
| `D.trait(c, ep, couleur?)` | contour seul |
| `D.forme(c, chemin, clair, ombre, epContour, dx, dy)` | forme **deux tons** : `chemin(c)` trace la forme ; le ton clair est décalé de `(dx·cote, dy)` et rogné |
| `D.membre(c, [x0,y0,x1,y1…], ep, couleur, clair, contour)` | ligne brisée épaisse à bouts ronds (bras, câble) avec filet clair |
| `D.fuseau(c, x0,y0,x1,y1,x2,y2, e0,e1,e2, couleur, clair, contour)` | membre effilé en deux segments (jambe) |
| `D.ruban(c, chaine, l0, l1, couleur, clair, contour)` | ruban le long d'une chaîne de points `{x,y}` (écharpe) |
| `D.ik(ax,ay,bx,by,l1,l2,sens,sortie)` | cinématique inverse deux os → `{jx,jy,ex,ey}` |
| `D.texte(c, txt, x, y, {taille, graisse, esp, couleur, align, base, ombre, epOmbre})`, `D.largeurTexte(c, txt, o)` | texte (police condensée du système) |
| `D.T(couleur)` | la couleur, ou blanc pendant un flash d'impact (`D.eclair`) — à utiliser pour tout aplat d'ennemi |
| `D.ENCRE`, `D.kEncre`, `D.cote`, `D.eclair` | encre du contour et son facteur d'épaisseur (0 = pas de contour) ; côté éclairé (±1) ; flash en cours |
| `D.police(graisse, taille)`, `D.px(v)` | chaînes de police / d'interlettrage mises en cache (utilisées par `D.texte`) |

`D.texte` ne fabrique plus de chaîne par appel : passez-lui un **objet d'options constant** (déclaré hors de la boucle), pas un littéral par image.

`U` : `borne, mix, lisse, vers(v,cible,rapidité,dt), pousse(v,cible,pas), ecartAngle(a,b), hasard(graine), choix(r,liste), alpha('#hex',a), teinte('#a','#b',t), TAU, PI`.

## 5. `Lumiere` et `Particules`

À appeler **pendant** le dessin du monde (dans un `dessine`, un `lumiere`, un `dessineTir`) ; tout est peint ensuite en mode additif.

```js
Lumiere.halo(x, y, rayon, '#ff8a2a', 0.8);            // halo rond (rayonY facultatif en 6e argument : halo ovale)
Lumiere.rayon(x1, y1, x2, y2, epaisseur, '#ff8a2a', 0.6, coeurBlanc);   // laser, traînée, faisceau
Decors.refletLumiere(x, y, rayon, couleur, a);        // reflet de cette lumière sur le sol mouillé, s'il y en a un dessous
```
Limites par image : 160 halos, 40 rayons (au-delà, ignorés en silence).

```js
Particules.impact(x, y, angleDeRebond, couleur, n);   // étincelles + éclat
Particules.explosion(x, y, taille, couleur);          // cœur blanc, boule de feu, fumée, étincelles, débris, onde. taille 1 = drone
Particules.gerbe(x, ySol, n, dir, force);             // gerbe d'eau au sol + onde
Particules.vapeur(x, y, n, couleur);  Particules.douille(x, y, dir);
Particules.eclairBouche(x, y, angle, couleur, taille);
Particules.anneau(x, y, rayon, couleur, duree);       // onde de choc
Particules.texte(x, y, '+120', couleur, taille);      // gain qui saute à l'écran
Particules.emet(type, x, y, vx, vy, duree, taille, couleur, gravite);   // brut ; types : ETINCELLE, FUMEE, FEU, DEBRIS, DOUILLE, GOUTTE, ANNEAU, ONDE, ECLAT, FANTOME
```
Sensations (`Monde`) : `Monde.secousse(0…1)` (trauma, amplitude = trauma²), `Monde.gel(s)` (arrêt sur impact, plafonné à 0,16 s), `Monde.ralenti(facteur, s)`, `Monde.coup(dx, dy)` (pousse la caméra, à l'opposé d'un tir). Repères : tir léger 0,05 ; fusil 0,2 ; explosion 0,45 ; coup reçu 0,5.

## 6. `Persos.def` — personnages humanoïdes

Un seul squelette (`06-squelette.js`) et un seul dessin (`07-persos.js`, règle « Signal ») pour Solal, ses tenues et tout humanoïde du registre. Le corps se calcule en **unités de corps** (100 = taille du personnage, 5,8 têtes) et s'affiche à `Squelette.KU = 0,63` unité de jeu par unité de corps.

```js
Persos.def('solal', {
  nom: 'Solal Kerouane',
  indicatif: 'VOLTIGEUR 12',            // affiché en haut à gauche quand c'est le joueur
  lisere: '#5cecff',                    // liseré directionnel (haut et dos)
  lueur: '#ff4a2b',                     // halo de la tête (fente, visière, oreillette) ; défaut : couleurs.fente
  gabarit: { echelle: 1, carrure: 1, tete: 1, jambes: 1 },   // taille globale, largeur des membres et du buste, tête, longueur des jambes
  couleurs: {                           // '#rrggbb'. Les neuf premières suffisent : le reste en est dérivé.
    encre, encre2,                      // buste, capuche, bottes : base et plan éclairé
    os, os2,                            // jambes, avant-bras, masque : clair et ombre
    sig, sig2,                          // le signal et son ton sombre
    loin, loinOs, loinOs2,              // membres lointains
    // facultatifs : botte, semelle, ceinture, gant, gantLoin, manche, avant, avantO, epaule, bassin, garrot, bande,
    //               drape, drapeO, drapeFil, drapeLoin, drapeLoinO, coiffe, coiffe2, masque, masqueO, fente, col,
    //               peau, peauO, cheveux, plastron, epauliere
  },
  tenue: {
    coiffe: 'capuche',                  // 'capuche' (+ masque d'os à fente) | 'casque' (visière lumineuse) | 'nue' (tête nue, oreillette) | 'integral' (casque fermé)
    drape: 'cape',                      // 'cape' (courte, asymétrique) | 'manteau' (deux longs pans doublés) | 'echarpe' | null
    garrot: true,                       // bande de couleur sur la cuisse proche
    bandes: false,                      // bandes réfléchissantes (poitrine, taille, bras, bottes)
    filDos: false,                      // liseré de couleur le long du dos
    plastron: false, epaulieres: false  // armure (vigiles)
  },
  apres(c, K) { }                       // facultatif : accessoires par-dessus, repère local en unités de jeu (origine aux pieds)
});
```
Tenues de Solal (`20-persos-essai.js`) : `solal` = **Signal** (tenue de départ : capuche, masque, cape courte, jambes claires, vermillon), `solal-encre` = **Encre** (long manteau doublé d'orange, casque blanc d'urgentiste), `solal-affiche` = **Affiche** (tête nue, blouson à bandes réfléchissantes, écharpe rouge). La garde-robe (`81-ecrans-donnees.js`) les attend sous ces identifiants.

`K` est un `Squelette.Corps`. Pour le reste du moteur, `K.P` donne des repères **en unités de jeu** (`hanche, cou, ep, epF, epB, tete, bouche` = `[x,y]` ; `th`, `ht` inclinaisons ; `bF`, `bB` = `{jx,jy,ex,ey}` coude et main ; `ga` angle de l'arme) ; `K.J` donne les articulations en unités de corps (ce que lit le dessin : `bassin, thorax, cou, tete, s0, h1/g1/c1` hanche-genou-cheville proches, `h2/g2/c2` lointaines, `f1, f2` angles des pieds, `e1, e2` épaules, `b1, b2` bras, `arme, armeA`). État : `K.t`, `K.arme` (0…1 arme levée), `K.air`, `K.course`, `K.ble`, `K.mort`, `K.gli`, `K.charge`. Fonctions : `K.monde(lx, ly)` → `[x,y]` monde (tableau réutilisé : lisez-le tout de suite), `K.bouche()`, `K.impulsion(v)` (v > 2,5 : image d'appel du saut ; v < −1 : pose de réception), `Persos.oreille(K)` → point lumineux de la tête.

**Poses** (`Squelette.POSES`, 16 nombres : angles en degrés, décrits en tête de `06-squelette.js` ; `Squelette.pose({incl, vout, tete, ep, ha, c1, g1, p1, c2, g2, p2, ax, ay, aa, bas, vol})` en fabrique une) : `repos`, course à 8 clés par jambe (`Squelette.COURSE`, phase de vol comprise), `monte`, `descend`, `vrille`, `accroupi`, `glisse`, `blesse`, `genoux`, `mort`, et trois **images d'anticipation** : `appel` (jambes comprimées au départ d'un saut), `recep` (réception amortie), `plonge` (le corps se ramasse 0,06 s avant de s'allonger en glissade). Le pied le plus bas touche toujours le sol : une pose ne flotte ni ne s'enfonce.
**L'arme est posée d'abord** (au repos selon la pose, puis épaulée ou bras tendus selon `prise`), les deux mains viennent s'y accrocher par cinématique inverse : toute `Armes.def` reste correctement tenue sans rien régler. Les tissus (cape, pans, écharpe) sont sans état : une chaîne qui suit le vent relatif `K.vvx, K.vvy`.

**Contrôle** : `?planche=1&perso=solal-encre&arme=cigale` — les 10 poses doivent rester lisibles (silhouette, membres proches/lointains distincts).

## 7. `Armes.def`

```js
Armes.def('moineau', {
  nom: 'Moineau',
  // ── tenue en main (dessin) ──
  prise: 1,                 // 1 = arme de poing (bras tendus à deux mains en visée, bras libre en course) ; 2 = arme longue tenue à deux mains
  garde: 0,                 // prise 2 : distance de la seconde main le long du canon
  bouche: [14.5, -3.2],     // sortie du canon dans le repère de l'arme (origine : main qui tient la poignée, x le long du canon)
  couleur: '#7ff2ff',       // couleur des tirs, halos, jauge
  // dessin dans le repère de l'arme ; K = corps du porteur (K.charge 0…1, K.recul, K.t)
  dessine(c, K) { },
  // ── chiffres (progression.md) ──
  degats: 12, cadence: 5,   // coups par seconde (ou fonction (o) → coups/s pour une cadence variable)
  portee: 520, vitesse: 1050,
  chargeur: 15, recharge: 0.9,   // chargeur: 0 = pas de chargeur
  cone: 0.62,               // demi-angle (rad) dans lequel la visée automatique accroche une cible
  plombs: 1, dispersion: 0, // plusieurs projectiles en éventail (rad)
  perce: 0,                 // nombre d'ennemis traversés
  gravite: 0,               // tir en cloche si > 0
  rayon: 3.4,               // grosseur du projectile
  poussee: 45,              // recul infligé à la cible
  recul: 16, secousse: 0.045,   // recul du joueur (u/s) et tremblement par coup
  douille: true, son: 'tir',
  // ── facultatif : comportements sur mesure ──
  tir(o) { },               // remplace le tir standard (mêlée, faisceau, essaim…). Sinon : Armes.feu(arme, K, angle, vrai)
  maj(o, dt) { },           // appelé à chaque image tant que l'arme est en main (chaleur, montée en cadence…)
  peutTirer(o) { return true; },   // faux = tir bloqué (surchauffe)
  jauge(o) { return 0; },   // 0…1 : remplace l'affichage du chargeur par une jauge
  dessineTir(c, q) { },     // dessin d'un projectile q {x,y,vx,vy,vie,r,col}
  surImpact(q, aTouche) { },    // remplace les étincelles d'impact (explosion de zone, rebond…)
  special: {                // bouton ARME tenu : le coup part seul à pleine charge
    nom: 'Coup de bec', charge: 0.6, recharge: 4,
    tir(o) { }
  }
});
```
`o` (réutilisé d'un appel à l'autre) : `o.J` = `Joueur`, `o.K` = son corps, `o.ang` = angle monde du tir, `o.cible` = ennemi visé ou `null`, `o.m` = objet libre propre à l'arme (votre mémoire), `o.tient` = secondes de tir continu, `o.dt`.

Outils : `Tirs.tire(x, y, angle, vitesse, degats, ami, d)` crée un projectile (`d` = objet de réglages : `{couleur, rayon, portee, perce, gravite, poussee, rouge, dessineTir, surImpact}` — passez l'arme elle-même ou **un objet constant**, pas un littéral par tir) ; `Ennemis.actifs` (liste), `Ennemis.blesse(e, degats, dir, poussee)`, `e.sonne = 0.9` (étourdit), `Tirs.p` (tous les projectiles ; un tir ennemi a `ami === false`). Exemple complet, y compris un spécial de zone qui renvoie les tirs : `30-armes-essai.js`.

Visée : cible **la plus proche** dans le cône autour du regard (manette vers le haut = cône relevé de 43°) ; manette au repos, le héros se retourne seul vers une cible dans son dos. L'arme d'un ennemi humanoïde est aussi une `Armes.def` (seuls `prise`, `garde`, `bouche`, `dessine` servent).

## 8. `Ennemis.def`

```js
Ennemis.def('tireur', {
  nom: 'Tireur', famille: 'A',
  pv: 35,
  // ── apparence : soit un humanoïde du registre Persos… ──
  perso: 'vigile', arme: 'carabine',
  // ── …soit un dessin libre (coordonnées monde ; e.x, e.y = pieds, ou bas de la boîte pour un volant) ──
  dessine(c, e) { },        // pensez à Dessin.eclair = e.eclair > 0 au début, à le remettre à faux à la fin, et à e.echelle / e.face
  lumiere(e, L) { },        // facultatif : L.halo / L.rayon propres à l'ennemi (œil, phare, faisceau)
  rayonDessin: 48,          // demi-côté du carré où il se dessine, autour de son centre (pour le liseré)
  lisere: '#ff5a36',
  boite: { l: 20, h: 54 },  // zone de collision (généreuse), posée sur (x, y)
  vol: false,               // vrai : pas de gravité, vous gérez e.vx / e.vy
  vitesse: 95, masse: 1,    // masse : résistance au recul
  contact: 0,               // dégâts au contact
  explose: 0,               // > 0 : explose en mourant (taille) ; 0 : humanoïde mis au tapis
  score: 100, ferraille: 4, special: 2,
  entree: 0.6,              // délai à l'écran avant d'avoir le droit d'attaquer
  init(e) { },              // à l'apparition
  ia(e, dt, o) { },         // chaque image, tant qu'il est vivant et pas étourdi
  surCoup(e, degats, dir) { }, surMort(e) { },
  pare(e, degats, dir, q) { return false; }   // vrai = coup bloqué (porte-bouclier)
});
```
Un ennemi `e` : `x, y, vx, vy, face (±1), pv, pvMax, auSol, t (âge), tVu (temps passé à l'écran), etat, tEtat` (à vous), `m` (mémoire libre), `visee` (angle local du squelette), `tire` (arme levée), `boss`, `echelle`, `sonne`, `mort`, `intouchable`, `corps` (humanoïde). Les mots `'blesse'`, `'mort'`, `'genoux'`, `'esquive'` dans `e.etat` déclenchent la pose correspondante du squelette.

Outils `o` de `ia` : `o.dx(e)`, `o.dy(e)`, `o.dist(e)` (vers le joueur) ; `o.regarde(e)` ; `o.marche(e, dir, vitesse, dt)` (ne tombe jamais d'un toit ; renvoie faux s'il est bloqué) ; `o.freine(e, dt)` ; `o.peutAttaquer(e)` (**à respecter** : jamais d'attaque hors écran ni à l'entrée) ; `o.angle(e)` (bouche → joueur) ; `o.annonce(e, angle, force 0…1)` (trait de visée orange : à rappeler chaque image de l'annonce, **0,45 s au moins**) ; `o.tire(e, angle, r)` avec `r = {vitesse, degats, couleur, rayon, portee, rouge, gravite, son}` (objet constant) ; `o.viseeLocale(e, angle)` ; `o.bouche(e)`.

Règles de combat à tenir : tout danger est annoncé ; l'annonce se fige avant le tir pour qu'on puisse l'esquiver ; un ennemi de base tient 0,6 à 1,2 s sous le Moineau. Un **boss** est un ennemi ordinaire lancé par la mission avec `boss: true` (barre de vie en haut, explosion et butin amplifiés) : ses phases se décident dans `ia` d'après `e.pv / e.pvMax`. Exemples : `40-ennemis-essai.js` (un humanoïde, un drone en dessin libre qui sert aussi de boss).

## 9. `Decors.def`

```js
Decors.def('belleville', {
  ambiance: {
    pluie: 1,               // 0…1
    vent: -0.3,             // pente de la pluie
    reflets: 0.34,          // 0 = sol sec ; sinon force des reflets (personnages et lumières)
    bande: 15,              // épaisseur de la bande de sol visible sous la ligne de marche (où vivent les reflets)
    voileBas: '#0a0720', voileForce: 0.62   // assombrissement du bas de l'écran (zone des boutons) et vignette
  },
  ciel(c, L, H, r) { },     // peint une fois ; r = hasard reproductible
  plans: [                  // du plus lointain au plus proche ; chaque plan est une tuile qui se répète
    { parallaxe: 0.035, largeur: 960, finesse: 0.6, peint(c, r, largeur, hauteur) { } },   // finesse < 1 : tampon allégé (plans flous)
    { parallaxe: 0.09, … }, { parallaxe: 0.2, … }, { parallaxe: 0.4, … }
  ],
  anime(c, t, camX, L, H) { },              // facultatif : lumières vivantes du fond, chaque image, espace écran
  avant: { parallaxe: 1.4, largeur: 1500, peint(c, r, largeur, H) { } },   // facultatif : avant-plan (rester en haut et tout en bas)
  // peint une plateforme dans son tampon. Origine : coin haut-gauche de la ligne de marche. p = {l, fine, style}.
  // Pleine : peindre de y = 0 jusqu'à prof (≈ 215). Débord permis : 18 de chaque côté, 130 au-dessus.
  plateforme(c, p, r, prof) { },
  objets: {                 // posés sur les plateformes par les missions ; origine : au sol, au centre de l'objet ; derrière les personnages
    cheminee(c, r, o) { }   // o = options données par la mission
  }
});
```
Avec les 4 plans, le ciel, le plan de jeu et l'avant-plan, on a les couches de profondeur ; chaque plan doit finir par une brume (dégradé vers la couleur de l'air) et être **moins saturé et moins contrasté** que les plateformes. Aucune silhouette de personnage ne doit se confondre avec le fond : gardez la bande où l'on court (écran y ≈ 170–250) calme et moyenne. Les lumières fixes d'un tampon se peignent avec `globalCompositeOperation = 'lighter'`. Les plateformes sont peintes à la demande puis gardées en tampon : `plateforme` peut être coûteuse, pas `anime`. Objets de `belleville` : `cheminee {l,h}`, `antenne {h}`, `lanterneau {l}`, `clim`, `citerne`, `enseigne {texte, couleur}`, `gardecorps {l}`.

## 10. `Missions.def`

Une mission = une suite de **séquences** (≈ 1 minute chacune, point de reprise au début de chacune). Les abscisses sont **relatives au début de la séquence** ; les séquences se suivent bout à bout sur `longueur`.

```js
Missions.def('m00', {
  nom: 'Le réveil', lieu: 'Belleville · toits · 19 h 42',
  decor: 'belleville', perso: 'solal', armes: ['moineau', 'parapluie'], musique: 'toits',
  sequences: [{
    id: 'arene',
    longueur: 1100,                    // la séquence suivante commence 1100 plus loin
    depart: 50,                        // abscisse de reprise (défaut 50) : il faut un toit dessous
    terrain: [                         // y absent = 300. fine: vrai = passerelle qu'on traverse par-dessous (manette vers le bas pour en descendre)
      { x: 80, l: 940, deco: [['cheminee', 110], ['enseigne', 440, { texte: 'TABAC', couleur: '#ff5a8a' }]] },
      { x: 740, l: 150, y: 262, fine: true }
    ],
    vagues: [{
      id: 'siege',
      quand: { x: 420 },               // déclencheur (voir plus bas)
      verrou: true,                    // la caméra se fige en arène jusqu'à la fin de la vague
      ennemis: [
        { type: 'tireur', x: 520 },                       // posé sur le toit à cette abscisse
        { type: 'tireur', cote: 'droite', retard: 1.6 },  // entre par le bord de l'écran (largué d'en haut si le toit s'arrête)
        { type: 'guetteur', x: 900, y: 150, retard: 3, options: { pv: 60, echelle: 1.3 } }
      ]
    }],
    dialogues: [{ quand: { debut: true }, qui: 'ARIA', texte: 'Voltigeur. Respire.', duree: 3 }],   // duree facultative
    evenements: [{ quand: { vague: 'siege' }, fait(M, S) { /* code libre : Monde, Ennemis, Interface… */ } }],
    butin: [{ type: 'soin', x: 500, y: 250, valeur: 50 }],     // 'soin' ou 'ferraille'
    boss: { type: 'guetteur', quand: { x: 560 }, x: 980, y: 130, nom: 'Sentinelle lourde', options: { pv: 900, echelle: 1.9 } }
  }]
});
```
Déclencheurs `quand` : `{debut: true}` · `{x: 420}` (le joueur dépasse cette abscisse de la séquence) · `{t: 12}` (secondes dans la séquence) · `{vague: 'id'}` (cette vague est terminée) · `{boss: true}` (boss vaincu).
On passe à la séquence suivante quand le joueur franchit sa fin, toutes les vagues `verrou` terminées et le boss vaincu. La mission finit de même au bout de la dernière séquence, et ouvre l'écran `'fin'` avec `Missions.bilan()`. Mort : on rejoue la séquence en cours (vagues et boss réarmés, dialogues non rejoués). Chute dans le vide : −15 PV, retour au dernier appui.

Contraintes de terrain pour rester jouable (et pour le robot) : vide ≤ 150 au saut simple, ≤ 240 avec le double saut ; marche montante ≤ 70 ; gardez 40 de toit de part et d'autre d'une frontière de séquence ou laissez un vide franchissable. `Monde.plateformes` contient les plateformes en coordonnées monde si un événement veut en ajouter.

## 11. `Sons`, `Ecrans`, `Interface`

**Sons** — le moteur appelle déjà `Sons.joue(nom, o)` ; rien ne sonne tant qu'aucun moteur n'est branché.
```js
Sons.branche({ joue(nom, o) { }, musique(nom) { }, coupe(vrai) { } });
```
Noms émis (`Sons.NOMS`) : `tir, tirLourd, tirEnnemi, impact, pare, explosion, explosionGrosse, chute, saut, doubleSaut, reception, pas, esquive, esquiveParfaite, degat, bouclierCasse, bouclierPlein, mort, recharge, chargeurVide, armeSuivante, charge, special, ferraille, soin, vague, boss, reprise, victoire, dialogue (o = {qui, texte, duree}), menu, alerte`. Une arme choisit son nom par `son:`. `Sons.musique(mission.musique)` est appelé au lancement d'une mission. `Sons.journal` compte les appels (utile pour vérifier). L'audio doit démarrer au premier toucher (règle des navigateurs).

**Ecrans** — pile ; l'écran du dessus reçoit les touchers ; `pause: true` (défaut) fige le jeu. Les boutons de jeu ne sont pas dessinés tant qu'un écran est ouvert.
```js
Ecrans.def('pause', {
  pause: true,
  entre(o) { }, sort() { }, maj(dt, o, t) { },
  dessine(c, L, H, t, o) { },          // espace écran logique (L × 390), t = secondes depuis l'ouverture
  touche(x, y, o) { Ecrans.ferme(); return true; }   // (−1, −1) = touche Entrée
});
Ecrans.ouvre('pause', options);  Ecrans.ferme();  Ecrans.fermeTout();  Ecrans.ouvert('id');
```
Écrans ouverts par le moteur : `'titre'` au lancement (sauf `?auto`/`?t`), `'pause'` (touche P ou coin haut-droit), `'fin'` avec le bilan `{mission, nom, temps, score, ferraille, morts, pvPerdus, comboMax, esquivesParfaites, elimines}`, et `'mort'` **s'il existe** (il doit alors appeler `Missions.reprend()` puis `Ecrans.ferme()` ; sinon la reprise est automatique). Lancer une mission : `Ecrans.fermeTout(); Missions.lance('id')`.

**Interface** (`16-interface.js`) : `Interface.dit(qui, texte, duree)` (sous-titre ; `'ARIA'` est en cyan), `Interface.boss(e, nom)`, `Interface.avance()`, `Interface.degat()`, `Interface.gain(v)`. L'état du joueur se lit dans `Joueur` : `pv, pvMax, bouclier, bouclierMax, esquives, score, ferraille, combo, multi(), jauge` (0…100, jauge spéciale accumulée selon progression.md § 4.4, pas encore dépensée), `stats`.

**Entrees** : `mx, my` (−1…1), `saut` (tenu), `sautP`, `esquiveP`, `armeP` (toucher bref), `special` (ARME tenu ≥ 0,28 s, ou touche C), `pauseP`. Positions des boutons : `Entrees.boutons()`.

## 12. Sensation de jeu (où régler)

Tout est dans `Joueur.R` (`15-joueur.js`) : vitesse, accélérations, gravité, saut à hauteur variable (`coupe`), gravité allégée au sommet, temps du coyote (0,10 s), tampon d'entrée (0,13 s, saut et esquive), double saut, esquive (140 unités en 0,32 s, invulnérable de 0,04 à 0,26 s, 2 charges, 1,4 s de recharge, parfaite dans les 0,14 premières secondes → ralenti + charge rendue), PV 100, bouclier 30 (recharge après 4,5 s à 12/s, le surplus d'un coup qui le brise est perdu, 0,4 s d'invulnérabilité). Caméra : `Monde.cadre` (anticipe le regard et la vitesse). Ces valeurs suivent progression.md § 4 ; **elles n'ont pas été jouées sur un vrai téléphone**.

### Règles de danger et de cadre (tour 2 — vérifiées par `./essais.sh`)

- **Danger** : PV 100, bouclier 30 (recharge après 4,5 s sans coup, 12/s) ; quand le bouclier cède, **le surplus du coup passe dans la vie** ; 0,4 s d'invulnérabilité après une blessure. Une mission règle sa dureté par `degatsEnnemis` (`m01` : 1,5 ; `m00` : 1). Mesuré sur 9 graines : le robot qui esquive finit `m01` sans mourir (45 à 96 PV perdus), celui qui n'esquive jamais meurt 2 à 17 fois, dès la séquence 1. **Jamais réglé au doigt par un humain** : si c'est trop dur, baisser `degatsEnnemis` d'abord.
- **Arène verrouillée** (`Monde.arene()`) : le héros reste entre `minX + Joueur.R.margeArene` (44) et `maxX − margeAreneD` (160) ; un marcheur entré dans le champ reste entre `Ennemis.MARGE` (60) et `MARGE_D` (150) du bord (unités monde, voir § 2 bis). La caméra n'avance plus selon le regard en arène ; hors arène son avance suit le dernier sens donné à la manette et elle est plafonnée vers la gauche.
- **Boss** : il doit rester entier dans le cadre et à plus de 66 points du haut (ATH) — essai `boss`. Chaque coup affiche son chiffre et rapporte des points (`Ennemis.chiffre`, facteur affiché `e.m.kAff` posé par le `pare` du boss) ; `insensible: true` dans sa définition = jamais étourdi. Un boss qui définit `surMort` met lui-même en scène sa chaîne d'explosions.
- **Entrées** : les appuis brefs (SAUT, ESQUIVE, ARME, SURCHARGE) pressés pendant un arrêt sur impact sont gardés pour l'image suivante (`Entrees.finImage(lu)`). Passerelle : on ne la traverse qu'avec bas tenu 0,25 s manette centrée, ou bas + SAUT. Esquive au repos : dans le dernier sens donné (`Joueur.sens`).
- **Surcharge** : jauge à 100 → bouton SURCHARGE près du pouce droit (`Entrees.surchargeP` → `Joueur.surcharge()`, 4 s de ralenti). Tir spécial : ARME tenu, anneau de charge ; « MAINTENIR » s'affiche 2 s, trois fois au plus dans la vie du joueur (`Jeu.indiceMaintenir`, compte gardé par `U.memo`), jamais si un personnage passe dessous, plus jamais après un premier tir spécial.
- **Textes de l'ATH** : 11 points réels au moins (essai, textes en image compris). `Particules.texte` : opaque 70 % de sa vie ; ne répète pas un même mot dans la seconde ; deux textes récents à moins de 60 unités ne se recouvrent jamais (quel que soit le mot) ; jamais sur le héros (poussé au-dessus de sa tête) ; borné à l'affichage hors du bloc vie/arme, du score, de la barre de boss et de la zone des boutons ; couleur imposée pour les mots d'état (`Particules.MOTS` : PAVOIS et BLINDÉ orange, TUNNEL nacre, RASÉ et POINT FAIBLE or, PARFAIT cyan — ajoutez-y les vôtres) ; 6e argument `petit` = chiffre de dégât. Les textes gardent leur taille d'écran d'avant le zoom.

### Règles ajoutées au tour 3

- **Recharge active** : lancer une esquive remet le chargeur plein (son `recharge`, anneau de la couleur de l'arme).
- **Esquive parfaite** : coup reçu dans les 0,12 premières secondes de l'esquive (`esqInv0 + esqParfaite`, 0,18 s au tour 2). Elle ne lance plus `Monde.ralenti` : `Joueur.tParfait` (0,45 s) ralentit à 40 % **les ennemis et leurs tirs seulement**, par `Joueur.tempsEnnemi()` — tout ce qui doit ralentir avec eux doit lire `tempsEnnemi()`.
- **Visée libre** : `Joueur.viseLibre = true` (véhicules ; remis à faux par `Joueur.nouveau`, donc à poser dans `debut(M)`) — la manette ne commande plus le regard, la meilleure cible est choisie devant ou derrière. Posé par `m02`. Mesuré sur `m02`, robot pouce tenu à droite : 48 éliminés, 0 mort, 31 PV perdus avec ; 5 morts, 630 PV perdus sans (`&sansvise=1`).
- **Changement d'arme** : toucher bref = arme suivante ; glisser le pouce depuis ARME vers le haut ouvre une pastille par autre arme, relâcher dessus la prend (`Entrees.glisseArme`, `Entrees.armeChoix`) ; l'arme prise s'affiche 0,6 s au-dessus du héros (dessin et nom).
- **Boss** : `Ennemis.chiffre` cumule les coups sur 0,25 s et affiche un seul nombre, gros, blanc ou or. La ligne « arme suivante » de l'ATH s'efface tant qu'un boss est là.
- **Corps abattus** : ils s'effacent de 0,35 à 1,2 s (`Ennemis.CADAVRE`) ; plus de tas sombre au sol.
- **Liseré du héros** : `Lumiere.silhouette(…, corps)` — 10e argument = hauteur du corps : le liseré ne reste que sur la tête, les épaules et le dos (`Lumiere.masque`). Même masque dans `IU.perso` (titre, garde-robe) et sur la planche. Les ennemis gardent leur liseré simple.
- **Mort** : arrêt sur image, ralenti à 25 %, vignette sombre qui se referme (`Jeu.voileMort`), écran « SIGNAL PERDU » ≈ 1,2 s après ; titre net après 0,25 s ; premier toucher accepté à 0,05 s.
- **Bulle d'ARIA** : repliée en ligne fine dès qu'un ennemi vivant est à l'écran, qu'un tir ennemi vole ou qu'une zone de `EN.zones` est active.
- **`?graine=n`** change enfin le hasard de jeu (il était lu avant les paramètres : sans effet aux tours 1 et 2).
- **Robot** : planté 2 s sans cible à côté d'un ennemi qu'il ne peut pas viser, il l'ignore 1,5 s et reprend sa route (c'est ce qui laissait des parties « non finies »).

### Crochets ajoutés au tour 2 (ils remplacent les greffes des spécialistes)

| Besoin | Crochet |
|---|---|
| décor vivant dans le repère monde, après les plateformes | `Decors.def({ vivant(c, t) })` |
| dessin par image après le plan `i` du fond | `Decors.def({ entre: [f0, f1…] })`, `f(c, t, decalageX, L, H)` ; `Decors.decalY(parallaxe)` donne le décalage vertical du plan |
| code de mission à chaque pas / dessin de mission dans le monde | `Missions.def({ chaque(M, S, dt), dessineMonde(c, t) })` |
| réplique facultative | dialogue `{ …, libre: true }` (abandonnée si quelqu'un parle) ; `Interface.tais()` vide la file |
| lieu par séquence | `sequences[i].lieu` |
| secrets | `sequences[i].secrets: [...]` (compte le maximum), `Missions.trouve(id)` ; `Missions.bilan()` rend `secrets, secretsMax, objets` |
| équipement de lancement | `Missions.lance(id, o)` garde `o` dans `Missions.tenue` |
| chute ou rebond voulu | `Joueur.chuteLibre = true` ; `Joueur.lance(vy, vx)` (ignore la coupe du saut court) |
| calque d'effets d'une arme | `Armes.def({ calque(c, o) })`, repère monde, passe des tirs amis |
| minuteries globales (états posés sur un ennemi…) | `Jeu.chaquePas.push(f(dt))` |
| sons | `explosionPetite` émis sous la taille 0,8 ; `gain` à chaque texte « + » |
| robot | distance de combat tirée de `arme.portee` ; il lit `EN.zones` (zones rouges) ; `?maladroit=1` l'en empêche |

### Crochets ajoutés à la passe d'intégration du tour 2

| Besoin | Crochet |
|---|---|
| point de reprise dans une séquence | toute vague `verrou` terminée devient point de reprise (sauf `reprise: false`) ; `reprise: true` sur une vague ordinaire fait de même. Après une mort on repart de là : vagues et événements déjà faits ne sont pas rejoués (`S.rep`) |
| clémence | `Missions.durete()` = `sequences[i].degatsEnnemis` (sinon celui de la mission) × (1 − 15 % par mort dans la séquence, plancher 50 %). `clemence: false` dans la mission la coupe. `Joueur.touche` ne lit plus que `Missions.durete()` |
| apparition dans un bloc plein | `Missions.place` décale vers l'intérieur du champ un marcheur entré par un bord qui tomberait dans un bloc |
| déclencheur libre | `quand: { si(M, S) { return … } }` |
| fin décidée par la mission, boss qui s'en va vivant | `Missions.termine()` ; `Missions.bossParti(S)` |
| bilan | `Missions.bilan().stats` = copie de `Joueur.stats` |
| état d'essai d'une mission | `Missions.def({ etatEssai() })` → `__etat().mission_etat` (ne pas appeler ce champ `etat`) |
| robot de mission | `Missions.def({ robot(E, J, dt) })`, appelé à la fin de `Robot.maj` ; `Robot.rate()` dit si le robot « rate » en ce moment (`?maladroit=1` toujours, `?maladroit=0.5` la moitié du temps par tranches de 0,8 s : c'est le « joueur moyen » des réglages) |
| essais de bout en bout | `?essai=campagne` (18) : partie neuve, vrais touchers, titre → m00 → m01 → m02 → m03 (écran du choix) → carte, atelier, garde-robe, relecture de la sauvegarde ; lancé par `./essais.sh` avec le parcours des écrans et le robot sur les quatre missions |

Non repris (les greffes des missions 2 et 3 restent en place, elles marchent) : `Joueur.monture`, `Joueur.vitesseImposee`, `Tirs.derive`, `Decors.def({ calque, devant })`, `Decors.defile`, `butin fixe`, `Interface.dit` avec priorité, peinture des grandes dalles par tranches, boucle sonore de moteur et thème `canal`. Les robots de 76 et 77 enveloppent encore `Robot.maj` / `chaque` au lieu d'utiliser `robot()`.

Dureté réglée à cette passe (robot seulement, jamais au doigt) : `m02` 1,45 · `m03` 1 · `m01` par séquence (inchangé). Mesure sur 2 à 3 graines, morts par mission pour `maladroit` = 0 / 0,5 / 0,75 / 1 : m01 0 / 0–3 / 3–6 / 5 · m02 0 / 0–1 / 1–2 / 6 · m03 0 / 2–3 / 3–7 / 6–9.

### Passe d'intégration du tour 3 (moteur, essais)

- **Campagne complète** : `?essai=campagne` joue les sept missions avec de vrais touchers : écrans `choix-m02` (COUPER), `choix-m03` (ÉPARGNER), `choix-m04` (RATTRAPER TESS), `choix-m06` (LUI RÉPONDRE, document, aveu, SOURDINE), écran `acte` après m03 (ACTE II lance m04) et après m06 (CARTE). Le contournement de 76 (le robot décidait seul pendant la campagne) est retiré. `./essais.sh` joue le robot sur m00 à m06 et le maladroit sur m01 à m06.
- **Victoire** : `Missions.ouvreFin()` (appelé par la fin de séquence et `termine()`) laisse 0,8 s de jeu au ralenti, héros invulnérable, avant `Ecrans.ouvre('fin')` : la pose de victoire se voit. Le bilan est figé à l'instant de la victoire (`Missions.bilanFin`). Un essai qui attend l'écran de fin avance de 90 images, pas 30.
- **Éclair des boss** : un boss touché ne blanchit qu'une fois par 0,22 s (0,05 s) : sous un tir rapide il ne disparaît plus dans le blanc (Fourgon, Pie).
- **Chiffres des boss** : si le nombre précédent est encore en vol (moins de 0,4 s), il grossit au lieu qu'un second identique s'empile dessus.
- **Cadavres** : le fondu commence à 0,5 s (les trois chutes de 0,38 s se voient entières).
- **Étiquette d'arme au-dessus du héros** : passe sous ses pieds quand il est haut dans le cadre (jamais sur l'ATH).
- **`Ennemis.marche`** : le joint entre deux dalles de même hauteur est cherché à 8 unités (au lieu de 2) : plus de porte-bouclier figé au joint.
- **Robot** : `Robot.tForce` n'est plus partagé avec 77 (qui utilise `tForce3`/`dForce3`) ; le cercle rouge près du bord droit utilise `margeAreneD` ; acculé au bord gauche d'une arène par un marcheur au contact, il saute par-dessus ; perché au-dessus d'un ennemi qu'il ne peut pas viser, il descend vers lui (bas + SAUT sur une passerelle fine).
- **Sauvegarde** : la mission 5 reconnaît `choix.tess === 'rattrapee'` (écrit par m04) comme « Tess sauvée ».
- `Sons.NOMS` contient `acte`.

### Performances (mesurées, pas sur un téléphone)

Mesures du tour 3 (25/11, machine au repos, charge 0,3 à 0,7) :
- `./perf.sh gpu` sur `m01` (vraie carte graphique Intel Iris Xe, processeur ralenti ×4, 1688×780 px, 40 s) : **60,0 images/s, 0 image au-dessus de 20,5 ms sur 2 405, pire 17 ms**, JavaScript 5,3 ms par image (max 18,5). Ce n'est pas un téléphone.
- `./perf.sh js` (sans carte graphique) : la simulation coûte 0,05 ms par image ; les pointes de 50 à 75 ms tombent sur n'importe quel poste de DESSIN (fond, héros, lumières, ATH) : c'est le tramage logiciel du navigateur sans fenêtre qui se vide, pas du JavaScript. Les « 5 % d'images au-dessus de 16,7 ms » de ce banc ne disent rien d'un téléphone.
- « 30 Ko alloués par image » : presque tout vient des nombres flottants du code pas encore compilé à chaud, pas d'objets du jeu (les chaînes et mesures de texte fabriquées par image dans l'ATH et les boutons ont été retirées au tour 3).
- La partie « non finie à 446 s » du jury 2 : le banc s'arrête à 30 000 images (500 s réelles, soit ≈ 446 s de jeu une fois ôtés arrêts sur image et ralentis). Le robot était donc planté. Cause reproduite au tour 3 (`?auto=1&mission=m01&t=198` : immobile de 150 à 198 s en séquence 3, à côté d'une tourelle en veille qu'il ne peut pas viser, au bord d'un toit) puis corrigée dans `17-robot.js`. Le banc écrit maintenant séquence, morts et « plus long sur-place ».
- Les plateformes sont peintes une image à l'avance, une seule par image, dès qu'elles approchent à moins de 700 unités du champ.

`./perf.sh js` (30 s) et `./perf.sh gpu` (temps réel, processeur ralenti ×4). **Attention** : ces mesures sont fausses si la machine est chargée — au tour 2, une cinquantaine de navigateurs sans fenêtre orphelins (lancés par d'anciens outils) saturaient le processeur et faisaient croire à 10 images/s ; `outils/mesure.js` tue maintenant tout son groupe de processus. Vérifier `uptime` avant de mesurer.
Règles tenues par le moteur : dégradés et plans de décor en tampons, textes de l'ATH en images mises en cache (`Dessin.texte` avec un objet d'options constant ; jamais pour un texte qui change à chaque image), réserves fixes pour particules, tirs, halos ; `document.title` n'est écrit que pendant les essais.

### Ce qui n'existe pas encore (à demander plutôt qu'à bricoler)

Modules passifs, paliers d'armes 2 et 3 en jeu, choix moraux, véhicules, vol libre, ennemis soignés/reliés, barre de boss segmentée par phase et reprise par phase, `def.facteur` (dégâts modulés : le boss corrige encore `e.pv` dans `pare`), `Entrees.reglages` et tir manuel natifs (encore enveloppés par 85). Les crochets `maj / peutTirer / jauge / tir` des armes et `ia / pare / surCoup / surMort` des ennemis couvrent la plupart des besoins sans toucher au moteur.
