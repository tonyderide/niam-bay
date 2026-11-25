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
| 20–29 | personnages (`Persos.def`) | graphiste personnages |
| 30–39 | armes (`Armes.def`) | armes |
| 40–49 | ennemis et boss (`Ennemis.def`) | ennemis |
| 50–59 | décors (`Decors.def`) | décors |
| 60–69 | missions (`Missions.def`) | missions / scénario |
| 70–79 | sons (`Sons.branche`) | son |
| 80–89 | écrans et menus (`Ecrans.def`) | interface |

Les fichiers `*-essai.js` déjà présents (20, 30, 40, 80) sont des exemples vivants : leur propriétaire peut les remplacer. `m00` (60) et `belleville` (50) servent de banc d'essai : gardez-les fonctionnels.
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
| 99-jeu.js | `Jeu` | boucle, ordre de rendu, paramètres d'essai, planche |

## 2. Conventions

- **Unités** : 1 unité = 1 point CSS sur un écran de 390 de haut. L'écran logique fait `Ecran.H = 390` de haut et `Ecran.L` de large (844 sur un téléphone 19,5:9 ; entre 480 et 1100 selon l'appareil). **Ne jamais supposer 844.**
- **Temps** en secondes, vitesses en unités/s, angles en radians (0 = vers la droite, π/2 = vers le bas).
- **Repère monde** : x vers la droite, **y vers le bas**. Sol de référence `Monde.SOL = 300`. Un personnage est repéré par ses **pieds** (`x`, `y`).
- **Plan de jeu** zoomé de `Ecran.ZM = 1,25` : on voit `Monde.largeurVue()` ≈ 675 unités de large. Le sol de référence s'affiche à l'ordonnée écran 248 : **tout ce qui est sous la ligne de marche appartient aux boutons**, n'y mettez aucune action.
- **Gabarit** : un humain fait ≈ 60 unités (5,7 têtes). Solal court à 232 u/s, saute 82 de haut (double saut : + 70), esquive sur 140.
- **Repère local d'un personnage** : origine aux pieds, x vers l'avant (le dessin est retourné par `face`), y vers le bas.
- **Hasard** : `U.r()` pour ce qui change le jeu (reproductible), `U.rv()` pour le visuel. Jamais `Math.random()`.
- **Pas d'allocation dans la boucle** : pas de `new`, de tableau ou d'objet littéral par image dans `ia`, `dessine`, `maj`. Rangez votre mémoire dans `e.m` (ennemi) ou `o.m` (arme).
- **Couleurs** : chaînes `'#rrggbb'` (six chiffres) partout où le moteur attend une couleur (il en dérive des halos avec `U.alpha`, `U.teinte`).
- **Direction artistique** : aplats, contour d'encre `Dessin.ENCRE` (≈ 1,5 unité sur un personnage), deux tons. Le plan de jeu est **plus saturé** que le fond. Liseré cyan `#5cecff` = héros/ARIA ; rouge-orangé `#ff5a36` = ennemis ; nacre `#bff8ff` = la Régie. Code des dangers : **orange** = tir normal, **rouge** = imparable (`rouge: true`, traverse le bouclier), **bleu** = renvoyable. Les tirs ennemis sont dessinés au-dessus de tout.

### Ordre de rendu d'une image (`Jeu.rendu`)

1. `Decors.fond` : ciel, plans 1 à 4 (parallaxe), `anime` du décor, pluie lointaine — espace écran.
2. Repère monde (`Monde.entre`) : plateformes → ennemis (reflet, liseré, corps) → joueur → butin → particules normales (fumée, débris, douilles) → tirs du joueur.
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
| `?planche=1` | planche de 10 poses (`&perso=id`, `&arme=id`) |
| `?fps=1` | images par seconde en bas de l'écran |
| `?maladroit=1` | le robot n'esquive plus (voir les blessures) |
| `?mortel=1` | 1 PV, pas de bouclier (voir la mort et la reprise) |
| `?pv=20` | démarre avec 20 PV et le bouclier vide |
| `?debug=1` | ajoute caméra, verrou et liste des ennemis à `__etat()` |
| `?calme=1` | tremblement réduit |

`window.__etat()` renvoie `{mission, x, y, vie, bouclier, score, ferraille, sequence, sequences, fini, vivant, morts, chutes, elimines, ennemis, tirs, arme, t, ecran}` ; il est recopié dans `document.title` huit fois par seconde.

```bash
./assemble.sh                                   # toujours, après avoir touché src/
./cap.sh captures/x.png "auto=1&t=8&fige=1" 2   # capture 844×390 à l'échelle 2 (regardez-la vraiment)
# état en JSON, sans fenêtre :
brave-browser --headless=new --disable-gpu --no-sandbox --window-size=844,390 --virtual-time-budget=1500 \
  --dump-dom "file://$PWD/index.html?auto=1&t=75" | grep -o '<title>.*</title>'
```
Une erreur JavaScript s'affiche en bandeau rouge en haut de la page (et dans `<pre id="err">` du `--dump-dom`). **Le robot doit toujours finir `m00`** (`"fini":true` vers 50 s).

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
| `D.ENCRE`, `D.cote`, `D.eclair` | encre du contour ; côté éclairé (±1) ; flash en cours |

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

Le même squelette donne Solal, Tess, les vigiles : seuls changent gabarit, couleurs, tenue.

```js
Persos.def('solal', {
  nom: 'Solal Kerouane',
  indicatif: 'VOLTIGEUR 12',            // affiché en haut à gauche quand c'est le joueur
  lisere: '#5cecff',                    // couleur du liseré lumineux
  gabarit: {                            // tout est facultatif ; valeurs par défaut entre parenthèses
    echelle: 1,                         // taille globale (1)
    carrure: 1,                         // épaisseur des membres et du torse (1) ; 1,16 = vigile massif
    cuisse: 14, tibia: 14.5, cheville: 3,   // jambes
    torse: 18.5, epaule: 16, cou: 6.8,      // hanche → base du cou, hanche → épaules, cou → centre de la tête
    bras: 9.6, avantBras: 9.4,
    tete: 1                             // échelle de la tête seule (garder 0,95–1,05 : pas de chibi)
  },
  couleurs: {                           // '#rrggbb' ; suffixe O = ton d'ombre
    peau, peauO, cheveux,
    haut, hautO,                        // blouson
    haut2,                              // empiècement d'épaules (ou plastron)
    bandes,                             // bandes réfléchissantes
    bas, basO, bottes, semelle, gants,
    coiffe, coiffeO, visiere, visiereO, // casque
    echarpe, echarpeO, sac, sacO, accent
  },
  tenue: {
    coiffe: 'casque',                   // 'casque' (jet, visière relevée) | 'court' (cheveux) | 'capuche' | 'integral' (casque fermé à visière lumineuse)
    bandes: true,                       // bandes réfléchissantes torse + bras
    empiecement: true,                  // haut du blouson en couleur haut2
    plastron: false,                    // plaque de poitrine (vigiles)
    echarpe: true,                      // col + deux pans simulés (physique)
    sac: true, sangle: true,            // trousse dans le dos + bandoulière
    genouilleres: true, barbe: true,
    perle: true                         // la perle d'ARIA à l'oreille
  },
  // facultatif : remplace entièrement la tête. Repère : centre de la tête, déjà tourné ; rayon du crâne ≈ 5.
  dessineTete(c, K) { },
  // facultatif : accessoires par-dessus le corps, dans le repère local (origine aux pieds)
  apres(c, K) { }
});
```
`K` est un `Squelette.Corps` : `K.P` contient la pose calculée (`hanche, cou, ep, epF, epB, tete` = `[x,y]` ; `th`, `ht` inclinaisons ; `jA, jB, bF, bB` = `{jx,jy,ex,ey}` genou/coude et pied/main ; `ga` angle de l'arme ; `bouche`), `K.t` le temps, `K.arme` (0…1 arme levée), `K.air`, `K.course`, `K.ble`, `K.mort`. Fonctions : `K.monde(lx, ly)` → `[x,y]` monde (tableau réutilisé : lisez-le tout de suite), `K.bouche()`, `K.impulsion(v)` (étirement/écrasement).

Animations fournies par le squelette, sans rien écrire : repos (respiration), course à 8 temps avec rotation d'épaules et balancier du bassin, saut (montée / descente), vrille du double saut, accroupi, glissade d'esquive, blessure, à genoux, chute à terre, visée à une ou deux mains avec recul. Les poses clés sont dans `Squelette.POSES` (14 nombres chacune, décrites en tête de `06-squelette.js`).

**Contrôle** : `?planche=1&perso=votre_id` — les 10 poses doivent rester lisibles (silhouette, membres proches/lointains distincts).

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

Tout est dans `Joueur.R` (`15-joueur.js`) : vitesse, accélérations, gravité, saut à hauteur variable (`coupe`), gravité allégée au sommet, temps du coyote (0,10 s), tampon d'entrée (0,13 s, saut et esquive), double saut, esquive (140 unités en 0,32 s, invulnérable de 0,04 à 0,26 s, 2 charges, 1,4 s de recharge, parfaite dans les 0,14 premières secondes → ralenti + charge rendue), PV 100, bouclier 50 (recharge après 3 s à 20/s, le surplus d'un coup qui le brise est perdu, 0,5 s d'invulnérabilité). Caméra : `Monde.cadre` (anticipe le regard et la vitesse). Ces valeurs suivent progression.md § 4 ; **elles n'ont pas été jouées sur un vrai téléphone**.

### Ce qui n'existe pas encore (à demander plutôt qu'à bricoler)

Sauvegarde, modules passifs, paliers d'armes, dépense de la jauge spéciale (Surcharge), choix moraux, véhicules, vol libre, note de mission, attaques de zone « rouges » tracées au sol, ennemis soignés/reliés. Les crochets `maj / peutTirer / jauge / tir` des armes et `ia / pare / surCoup / surMort` des ennemis couvrent la plupart des besoins sans toucher au moteur.
