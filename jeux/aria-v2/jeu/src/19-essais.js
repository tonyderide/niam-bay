'use strict';
// ───────── Essais automatiques : ./essais.sh les lance sans fenêtre et renvoie OK / ÉCHEC ─────────
// ?essai=sensation : un essai par bogue de sensation de jeu corrigé (résultat dans <pre id="essais">)
// ?essai=robot&mission=m01[&maladroit=1] : le robot joue toute la mission sans rendu ; bilan chiffré (temps, morts, densité d'action)
// ?essai=boss : le robot affronte le boss du banc ; on vérifie qu'il reste dans le cadre, hors de l'ATH
// Terrain des essais : un sol plein, une passerelle fine, un bloc haut (mur), une marche trop haute de 9 unités, un bord de toit.
Missions.def('essais', {
  nom: 'Essais', lieu: 'banc de mesure', decor: 'belleville', perso: 'solal', armes: ['moineau', 'parapluie'],
  sequences: [{ id: 'banc', longueur: 3000, depart: 200,
    terrain: [
      { x: 0, l: 1500 },                         // sol plein (y = 300)
      { x: 500, l: 300, y: 245, fine: true },    // passerelle
      { x: 1100, l: 60, y: 180 },                // mur haut
      { x: 1700, l: 300, y: 300 },               // toit isolé (bords à 1700 et 2000)
      { x: 2200, l: 300, y: 300 }, { x: 2500, l: 200, y: 208 }      // marche de 92 : un saut simple (sommet ≈ 86) bute 6 unités dessous
    ] }]
});

const Essais = {
  J: [], echecs: 0,
  note(ok, nom, detail) { if (!ok) this.echecs++; this.J.push((ok ? 'OK    ' : 'ÉCHEC ') + nom + (detail ? ' — ' + detail : '')); },
  // remet le banc à neuf : héros posé au sol en x, manette au repos, aucun écran
  neuf(x) {
    Ecrans.fermeTout(); Missions.lance('essais'); Jeu.auto = false; Entrees.robot = true;
    const E = Entrees; E.mx = 0; E.my = 0; E.saut = E.sautP = E.esquiveP = E.armeP = E.surchargeP = E.special = E.pauseP = false;
    Joueur.x = x == null ? 200 : x; Joueur.invul = 0; Interface.tais();
    this.pas(40); Joueur.invul = 0;
    return Joueur;
  },
  pose(J, y) { J.y = y; J.vy = 0; J.auSol = false; J.pf = null; this.pas(20); },
  pas(n, f) { for (let i = 0; i < n; i++) { if (f) f(i); Jeu.pas(1 / 60); } },
  ennemi(type, x, y, o) { const e = Ennemis.cree(type, x, y == null ? 300 : y, o || {}); e.tVu = 9; return e; },

  sensation() {
    const E = Entrees, M = Monde, N = (ok, nom, d) => this.note(ok, nom, d);
    let J, a, b, c;

    // 1. appuis pressés pendant un arrêt sur impact (gel) : ils doivent partir à la reprise
    for (const g of [.045, .08, .14]) {
      J = this.neuf(); M.gel(g); E.sautP = true; this.pas(1); a = J.auSol; this.pas(Math.ceil(g * 60) + 3);
      N(a && !J.auSol && J.y < 299, 'SAUT pressé à la première image d\'un gel de ' + g + ' s', 'y = ' + J.y.toFixed(1));
      J = this.neuf(); M.gel(g); E.esquiveP = true; this.pas(Math.ceil(g * 60) + 3);
      N(J.etat === 'esquive', 'ESQUIVE pressée pendant un gel de ' + g + ' s', 'état « ' + J.etat + ' »');
    }
    J = this.neuf(); M.gel(.08); E.armeP = true; this.pas(8); N(J.iArme === 1, 'ARME pressée pendant un gel', 'arme n° ' + J.iArme);
    J = this.neuf(); J.jauge = 100; M.gel(.08); E.surchargeP = true; this.pas(8); N(J.tSurcharge > 0, 'SURCHARGE pressée pendant un gel', 'tSurcharge = ' + J.tSurcharge.toFixed(2));

    // 2. passerelles : jamais traversées en courant avec le pouce trop bas ; bas tenu ou bas + SAUT pour descendre
    J = this.neuf(520); this.pose(J, 244); a = J.pf && J.pf.fine;
    this.pas(40, () => { E.mx = 1; E.my = .65; }); b = J.pf && J.pf.fine && Math.abs(J.y - 245) < 1;
    N(a && b, 'passerelle : courir avec le pouce 23 px trop bas ne la traverse pas', 'y = ' + J.y.toFixed(0) + ', x = ' + J.x.toFixed(0));
    J = this.neuf(560); this.pose(J, 244); this.pas(12, () => { E.mx = 0; E.my = 1; }); a = J.y < 246; this.pas(20, () => { E.my = 1; }); E.my = 0;
    N(a && J.y > 250, 'passerelle : bas tenu 0,25 s (manette centrée) la traverse', 'à 0,2 s encore dessus : ' + a + ', puis y = ' + J.y.toFixed(0));
    J = this.neuf(560); this.pose(J, 244); E.my = 1; E.sautP = true; this.pas(1); E.sautP = false; this.pas(8, () => { E.my = 1; }); E.my = 0;
    N(J.y > 246 && J.vy >= 0, 'passerelle : bas + SAUT descend tout de suite (sans sauter)', 'y = ' + J.y.toFixed(0));

    // 3. esquive manette au repos : dans le dernier sens donné, quel que soit le retournement automatique du tir
    J = this.neuf(700); this.pas(6, () => { E.mx = 1; }); E.mx = 0; this.pas(20); this.ennemi('tireur', 520).m.attente = 99; this.pas(30);
    a = J.face; b = J.x; E.esquiveP = true; this.pas(1); E.esquiveP = false; this.pas(12);
    N(a === -1 && J.x > b + 30, 'esquive au repos : part dans le dernier sens donné (droite) alors que le tir a retourné le héros', 'face ' + a + ', déplacement ' + (J.x - b).toFixed(0));

    // 4. blessure au bord d'un toit : pas de recul dans le vide, pas de seconde peine
    J = this.neuf(1705); this.pas(10); J.bouclier = 0; J.invul = 0; a = J.pv; J.touche(10, -1, false, null); this.pas(60);
    N(J.x >= 1700 && J.stats.chutes === 0 && Math.abs(a - J.pv - 10) < .01, 'blessure au bord d\'un toit : le héros reste sur son appui', 'x = ' + J.x.toFixed(0) + ', chutes ' + J.stats.chutes + ', PV perdus ' + (a - J.pv));
    J = this.neuf(1705); J.bouclier = 0; J.invul = 0; a = J.pv; J.touche(10, -1, false, null); J.x = 1650; J.y = 900; J.auSol = false; J.pf = null; this.pas(30);
    N(J.stats.chutes === 1 && Math.abs(a - J.pv - 10) < .01, 'chute pendant l\'invulnérabilité d\'un coup : pas de dégâts de chute en plus', 'PV perdus ' + (a - J.pv));

    // 5. arène verrouillée : le héros ne sort pas du cadre
    J = this.neuf(700); const mm = Missions.maj; Missions.maj = function () { };          // le verrou est posé à la main : la mission ne doit pas le défaire
    c = M.cam.x; const verrou = () => { M.minX = c; M.maxX = c + M.largeurVue(); }; verrou();
    this.pas(150, () => { verrou(); E.mx = -1; }); a = (J.x - M.cam.x) * Ecran.ZM;
    this.pas(260, () => { verrou(); E.mx = 1; }); b = (J.x - M.cam.x) * Ecran.ZM; E.mx = 0;
    N(a >= 55 && b <= Ecran.L - 220, 'arène : le héros reste à 55 points du bord gauche et à 220 du bord droit (pouce droit)', 'gauche ' + a.toFixed(0) + ', droite ' + b.toFixed(0) + ' sur ' + Ecran.L);
    // 5 bis. caméra : en arène, le retournement du héros ne fait pas glisser la vue
    a = M.cam.x; J.face = -J.face; J.sens = -J.sens; this.pas(60, verrou); Missions.maj = mm; N(Math.abs(M.cam.x - a) < 1, 'arène : la caméra ne balance pas quand le héros se retourne', 'glissement ' + (M.cam.x - a).toFixed(1));
    // 5 ter. hors arène, le retournement automatique (face) ne déplace pas la caméra : seul le sens donné à la manette compte
    J = this.neuf(700); this.pas(120); a = M.cam.x; J.face = -1; this.pas(90, () => { J.face = -1; }); N(Math.abs(M.cam.x - a) < 2, 'caméra : le retournement automatique du tir ne la fait pas glisser', 'glissement ' + (M.cam.x - a).toFixed(1));

    // 6. visée : mémoire de cible, priorité à qui vise, ligne de vue
    J = this.neuf(700); a = this.ennemi('tireur', 900); a.m.attente = 99; this.pas(30); b = this.ennemi('tireur', 888); b.m.attente = 99; this.pas(20);
    N(J.cible === a, 'visée : la cible tenue est gardée quand une autre passe à peine plus près', J.cible === a ? '' : 'cible changée');
    J = this.neuf(700); a = this.ennemi('tireur', 880); a.m.attente = 99; b = this.ennemi('tireur', 940); b.m.attente = 99; this.pas(3); b.etat = 'vise'; b.tEtat = 0; this.pas(4, () => { b.etat = 'vise'; b.tEtat = 0; });
    N(J.cible === b, 'visée : priorité à l\'ennemi qui met en joue', J.cible === b ? '' : 'vise encore le plus proche');
    J = this.neuf(1000); a = this.ennemi('tireur', 1240); a.m.attente = 99; this.pas(30);
    N(J.cible === null, 'visée : une cible masquée par un mur plein est ignorée', J.cible ? 'tire dans le mur' : '');

    // 7. saut : descente plus sèche que la montée ; aide au rebord
    J = this.neuf(300); E.sautP = true; E.saut = true; a = 0; b = 0; c = 300;
    this.pas(90, i => { if (i > 0) E.sautP = false; if (!J.auSol) { if (J.vy < 0) a++; else b++; } if (J.y < c) c = J.y; }); E.saut = false;
    N(b < a && b > 4, 'saut : la descente (' + b + ' images) est plus courte que la montée (' + a + ')', 'sommet ' + (300 - c).toFixed(0) + ' unités');
    J = this.neuf(2440); E.sautP = true; E.saut = true; this.pas(50, i => { if (i > 0) E.sautP = false; E.mx = 1; }); E.saut = false; E.mx = 0;
    N(J.auSol && Math.abs(J.y - 208) < 1, 'aide au rebord : un saut trop court de quelques unités pose le héros sur l\'arête', 'y = ' + J.y.toFixed(0) + ' (rebord à 208, sommet du saut 86)');

    // 8. projectiles : pas de traversée à 30 images par seconde
    J = this.neuf(300); a = this.ennemi('tireur', 500); a.m.attente = 99; b = a.pv; Tirs.vide();
    Tirs.tire(470, 270, 0, 1250, 5, true, Armes.liste.moineau); for (let i = 0; i < 3; i++) Tirs.maj(1 / 30);
    N(a.pv < b, 'projectile : une aiguille à 1 250 u/s ne traverse pas une cible de 20 de large à 30 i/s', 'PV ' + b + ' → ' + a.pv);

    // 9. mort : écran à moins d'une seconde, toucher accepté tout de suite
    J = this.neuf(300); J.bouclier = 0; J.pv = 5; J.invul = 0; J.touche(50, 1, false, null); a = 0;
    for (let i = 0; i < 200 && !Ecrans.ouvert('mort'); i++) { Jeu.pas(1 / 60); a += 1 / 60; }
    b = Ecrans.ouvert('mort'); this.pas(6); try { Jeu.rendu(1 / 60); } catch (e) { }
    Ecrans.touche(Ecran.L / 2, 200); this.pas(3);
    N(b && a < 1.3 && J.vivant && !Ecrans.ouvert('mort'), 'mort : écran ouvert en ' + a.toFixed(2) + ' s (ralenti compris), reprise au premier toucher', 'vivant ' + J.vivant);

    // 10. boutons : ARME assez grand et écarté d'ESQUIVE ; SURCHARGE près du pouce, seulement jauge pleine
    J = this.neuf(300); const bs = Entrees.boutons(), B = n => bs.find(q => q.nom === n); a = B('arme'); b = B('esquive'); c = B('surcharge');
    N(!!a && a.r >= 29.9 && Math.hypot(a.x - b.x, a.y - b.y) >= 75, 'bouton ARME : rayon ≥ 30, à 75 points au moins d\'ESQUIVE', a ? 'r = ' + a.r.toFixed(0) + ', écart ' + Math.hypot(a.x - b.x, a.y - b.y).toFixed(0) : 'absent');
    // 10 bis. cadre : ARME, ESQUIVE et SAUT entièrement sous la ligne de sol ; aucun bouton n'en chevauche un autre (SURCHARGE comprise)
    { let haut = 1e9, chev = ''; for (const p of bs) { if (p.nom !== 'surcharge' && p.nom !== 'feu' && p.y - p.r < haut) haut = p.y - p.r; for (const q of bs) if (p !== q && p.nom < q.nom && Math.hypot(p.x - q.x, p.y - q.y) < p.r + q.r + 4) chev += p.nom + '/' + q.nom + ' '; }
      N(haut >= Ecran.SOL - 6 && !chev, 'boutons : ARME, ESQUIVE et SAUT sous la ligne de sol (' + Ecran.SOL + '), aucun chevauchement', 'bouton le plus haut à ' + haut.toFixed(0) + (chev ? ', se chevauchent : ' + chev : '')); }
    N(Math.abs(Ecran.SOL / Ecran.H - .75) < .02 && Ecran.ZM >= 1.4, 'cadre : sol à 75 % de la hauteur, zoom ≥ 1,4', 'sol ' + Ecran.SOL + ' / ' + Ecran.H + ', zoom ' + Ecran.ZM);
    N(Joueur.corps.g.echelle >= 1.09, 'héros : au moins aussi grand que le Tireur', 'gabarit ' + Joueur.corps.g.echelle + ' (Tireur 1,09)');
    Entrees.surchargePrete = false; const sans = c ? Entrees.boutonSous(c.x, c.y) : '?'; J.jauge = 100; this.pas(2); try { Jeu.rendu(1 / 60); } catch (e) { }
    const avec = c ? Entrees.boutonSous(c.x, c.y) : '?'; if (c) Entrees.presse('surcharge'); this.pas(2);
    N(!!c && c.x > Ecran.L * .6 && c.y > Ecran.H * .55 && sans !== 'surcharge' && avec === 'surcharge' && J.tSurcharge > 0, 'bouton SURCHARGE : côté pouce droit, actif seulement jauge pleine, déclenche la Surcharge', c ? 'x ' + c.x.toFixed(0) + ', y ' + c.y.toFixed(0) + ', vide « ' + sans + ' », pleine « ' + avec + ' »' : 'absent');
    // changement d'arme dès l'appui quand le spécial est en recharge
    J = this.neuf(300); J.spe[0] = 3; this.pas(1); try { Jeu.rendu(1 / 60); } catch (e) { } Entrees.presse('arme'); this.pas(2);
    N(J.iArme === 1, 'bouton ARME : l\'arme change dès l\'appui quand le tir spécial recharge', 'arme n° ' + J.iArme);

    // 11. textes flottants : un même mot n'est pas répété, les gains proches s'empilent sans se recouvrir
    J = this.neuf(300); Particules.vide(); for (let i = 0; i < 5; i++) Particules.texte(400, 200, 'BLINDÉ', '#ffb24a', 13);
    a = Particules.textes.filter(t => t.on).length; Particules.vide(); for (let i = 0; i < 3; i++) Particules.texte(400, 200, '+100', '#fff', 14);
    const ys = Particules.textes.filter(t => t.on).map(t => t.y).sort((p, q) => p - q);
    N(a === 1 && ys.length === 3 && ys[1] - ys[0] >= 12 && ys[2] - ys[1] >= 12, 'textes : « BLINDÉ » ×5 → ' + a + ' affiché ; trois « +100 » au même point → décalés', 'ordonnées ' + ys.map(v => v.toFixed(0)).join(', '));
    // 11 bis. deux mots différents au même point ne se recouvrent pas ; un texte né sur le héros est poussé au-dessus de sa tête ; couleur imposée d'un mot d'état
    Particules.vide(); Particules.texte(900, 200, 'RAIL ARRACHÉ', '#ffd0a0', 12); Particules.texte(905, 203, 'POINT FAIBLE', '#444444', 13); Particules.texte(J.x + 5, J.y - 30, '+9', '#fff', 13);
    { const T = Particules.textes.filter(t => t.on), p = T.find(t => t.txt === 'POINT FAIBLE'), r = T.find(t => t.txt === 'RAIL ARRACHÉ'), g = T.find(t => t.txt === '+9');
      N(p && r && Math.abs(p.y - r.y) >= 12 && p.col === '#ffd66a' && g && g.y <= J.y - 80, 'textes : mots différents décalés, mot d\'état recoloré, rien sur le héros', p && r && g ? 'écart ' + Math.abs(p.y - r.y).toFixed(0) + ', couleur ' + p.col + ', gain à ' + (J.y - g.y).toFixed(0) + ' au-dessus des pieds' : 'texte manquant'); }
    // 11 ter. boss : les coups d'un quart de seconde donnent UN nombre cumulé
    J = this.neuf(300); Particules.vide(); a = this.ennemi('tireur', 600); a.boss = true; a.pv = a.pvMax = 5000; for (let i = 0; i < 4; i++) Ennemis.blesse(a, 10, 1, 0, null); this.pas(22);
    { const T = Particules.textes.filter(t => t.on && t.petit); N(T.length === 1 && +T[0].txt >= 40 && T[0].taille >= 17, 'boss : les coups d\'un quart de seconde (quatre de 10, plus ceux du héros) → un seul chiffre cumulé, gros', T.map(t => t.txt + ' (' + t.taille + ')').join(', ') || 'aucun chiffre'); }
    a.mort = true;
    // 11 quater. recharge active : esquiver remet le chargeur plein
    J = this.neuf(300); J.mun[0].reste = 2; E.esquiveP = true; this.pas(2); N(J.mun[0].reste === J.armes[0].chargeur && J.mun[0].recharge <= 0, 'recharge active : l\'esquive remet le chargeur plein', 'reste ' + J.mun[0].reste + ' / ' + J.armes[0].chargeur);
    // 11 quinquies. esquive parfaite : fenêtre de 0,12 s, et le ralenti ne touche que les ennemis et leurs tirs
    J = this.neuf(300); E.esquiveP = true; this.pas(1); E.esquiveP = false; this.pas(4); J.touche(10, 1, false, null); a = J.parfaite; b = Monde.ralentiT; c = J.tempsEnnemi();
    J = this.neuf(300); E.esquiveP = true; this.pas(1); E.esquiveP = false; this.pas(10); J.touche(10, 1, false, null);
    N(a && !J.parfaite && !(b > 0) && c < .6, 'esquive parfaite : accordée à 0,08 s, refusée à 0,18 s ; le héros n\'est pas ralenti, les ennemis oui', 'à 0,08 s ' + a + ', à 0,18 s ' + J.parfaite + ', ralenti général ' + (b > 0) + ', temps des ennemis ×' + c.toFixed(2));
    // 11 sexies. visée libre (véhicule) : pouce tenu à droite, le héros tire quand même sur un poursuivant dans son dos
    J = this.neuf(700); J.viseLibre = true; a = this.ennemi('tireur', 520); a.m.attente = 99; b = a.pv; this.pas(50, () => { E.mx = 1; J.vx = 0; J.x = 700; }); E.mx = 0; c = a.pv;
    J = this.neuf(700); a = this.ennemi('tireur', 520); a.m.attente = 99; this.pas(50, () => { E.mx = 1; J.vx = 0; J.x = 700; }); E.mx = 0;
    N(c < b && a.pv === a.pvMax, 'visée libre : pouce à droite, la cible dans le dos est touchée (et pas sans le drapeau)', 'PV ' + b + ' → ' + c + ' ; sans drapeau ' + a.pv + ' / ' + a.pvMax);
    // 11 septies. sélecteur d'arme : glisser depuis ARME vers une pastille prend cette arme, sans passer par les autres
    J = this.neuf(300); J.armes = [Armes.liste.moineau, Armes.liste.parapluie, Armes.liste.faucheuse || Armes.liste.moineau]; J.mun = J.armes.map(q => ({ reste: q.chargeur, recharge: 0, m: {} })); J.spe = [0, 0, 0];
    try { Jeu.rendu(1 / 60); } catch (e) { }
    { const ba = Entrees.boutons().find(q => q.nom === 'arme'), p = { x: 0, y: 0 }; Entrees.presse('arme'); Entrees.glisseArme(ba.x, ba.y - 50); Entrees.pastille(1, 2, ba, p); const ouvert = Entrees.choix.on; Entrees.glisseArme(p.x, p.y); let dess = true; try { Jeu.rendu(1 / 60); } catch (e) { dess = e.message; } Entrees.relache('arme'); this.pas(2);
      N(ouvert && J.iArme === 2 && dess === true, 'sélecteur d\'arme : glisser de ARME à la 2e pastille prend la 3e arme', 'ouvert ' + ouvert + ', arme n° ' + J.iArme + ', dessin ' + dess); }

    // 12. danger : immobile devant un seul tireur, le héros meurt
    J = this.neuf(300); a = this.ennemi('tireur', 560); a.pv = a.pvMax = 9999; J.armes = []; b = 0;
    for (let i = 0; i < 60 * 40 && J.vivant; i++) { Jeu.pas(1 / 60); b += 1 / 60; }
    N(!J.vivant && b < 25, 'danger : immobile et désarmé devant un tireur, le héros meurt', J.vivant ? 'encore vivant après 40 s (' + Math.round(J.pv) + ' PV)' : 'mort en ' + b.toFixed(1) + ' s');

    // 12 bis. « MAINTENIR » : 2 s, trois fois au plus, jamais quand un personnage est dessous, plus jamais une fois le tir spécial lancé
    J = this.neuf(300); { const I = Jeu.ind, ba = Entrees.boutons().find(q => q.nom === 'arme'), ar = J.arme(); I.n = 0; I.t = 0; I.repos = 0;
      const loin = this.ennemi('tireur', 600); loin.m.attente = 99; loin.x = Monde.cam.x + 100 / Ecran.ZM; let vus = 0, tVu = 0, av = false;
      for (let i = 0; i < 60 * 60; i++) { J.spe[J.iArme] = 0; const m = Jeu.indiceMaintenir(1 / 60, J, ar); if (m) tVu += 1 / 60; if (m && !av) vus++; av = m; }
      I.n = 0; I.t = 2; loin.x = Monde.cam.x + ba.x / Ecran.ZM; loin.y = J.y + 20; const cache = !Jeu.indiceMaintenir(1 / 60, J, ar);
      I.n = 0; I.t = 2; loin.x = Monde.cam.x + 100 / Ecran.ZM; J.stats.speciaux = 1; const su = !Jeu.indiceMaintenir(1 / 60, J, ar) && I.n === 3; loin.mort = true; I.n = 0; I.t = 0; I.repos = 4;
      N(vus === 3 && tVu < 6.2 && cache && su, '« MAINTENIR » : trois apparitions de 2 s en une minute puis plus rien ; caché si un personnage (sur un appui plus bas) passe dessous ; plus jamais après un tir spécial', vus + ' apparitions, ' + tVu.toFixed(1) + ' s en tout, caché ' + cache + ', appris ' + su); }
    // 13. ATH : aucun texte sous 11 points (boutons compris)
    J = this.neuf(300); J.combo = 12; J.comboT = 2; J.jauge = 100; Interface.dit('ARIA', 'Essai de lisibilité de l\'affichage en jeu.', 5); this.pas(30);
    const tx = Dessin.texte, tv = Dessin.texteVite; let min = 99, quoi = ''; Dessin.texte = function (q, s, x, y, o) { const t = (o && o.taille) || 11; if (t < min) { min = t; quoi = s; } return tx.call(this, q, s, x, y, o); };
    Dessin.texteVite = function (q, s, x, y, o, res, k) { const t = (o && o.taille) || 11; if (t < min && !(res > Ecran.RS)) { min = t; quoi = s; } return tv.call(this, q, s, x, y, o, res, k); };      // res > RS : texte du monde (zoomé), pas de l'ATH
    Particules.vide(); Entrees.surchargePrete = true; Jeu.ind.t = 1; Jeu.ind.n = 0;
    try { Jeu.rendu(1 / 60); } catch (e) { quoi = 'erreur ' + e.message; } Dessin.texte = tx; Dessin.texteVite = tv;
    N(min >= 10.99, 'ATH : plus petit texte ' + min.toFixed(1) + ' points (plancher 11)', '« ' + quoi + ' »');
  },

  // le robot joue toute une mission, sans rendu ; relevé de densité d'action
  robot() {
    const id = U.params.mission || 'm01', E = Ennemis; Ecrans.fermeTout(); Missions.lance(id); Jeu.auto = true;
    // journal des coups reçus (pour comprendre une mort) : dégâts, nature, état du boss
    const coups = [], tt = Joueur.touche; Joueur.touche = function (d, dir, rouge, q) { const pv = this.pv, r = tt.call(this, d, dir, rouge, q); if (r && this.pv < pv) { coups.push(Missions.t.toFixed(1) + 's −' + Math.round(pv - this.pv) + (rouge ? ' rouge' : '') + (q ? ' tir' : ' contact/zone') + ' x=' + Math.round(this.x - Monde.minX) + (this.auSol ? '' : ' en l\'air')); if (coups.length > 14) coups.shift(); } return r; };
    let n = 0, vus = [0, 0, 0, 0], tirs = 0, pire = 0, mortsVues = 0; const lieux = []; const jal = [], max = 60 * (+(U.params.duree || 420)); let seq = -1;
    while (!Missions.finie && n < max) {
      Jeu.pas(1 / 60); n++;
      if (Missions.i !== seq) { seq = Missions.i; jal.push(seq + ' à ' + Missions.t.toFixed(0) + ' s'); }
      if (Joueur.stats.morts > mortsVues) { mortsVues = Joueur.stats.morts; lieux.push('séq. ' + Missions.i + ' x=' + Math.round(Joueur.x - Missions.seq().x0) + ' à ' + Missions.t.toFixed(0) + ' s [' + E.actifs.filter(e => !e.mort).map(e => e.def.id + ':' + e.etat).join(',') + ']'); }
      let k = 0; for (const e of E.actifs) if (!e.mort && Monde.visible(e.x, 0)) k++;
      vus[Math.min(3, k)]++; if (k > pire) pire = k;
      for (const q of Tirs.p) if (q.on && !q.ami) { tirs++; break; }
    }
    const J = Joueur, p = v => (100 * v / n).toFixed(0) + ' %';
    this.note(Missions.finie || !!U.params.maladroit, 'robot' + (U.params.maladroit ? ' maladroit' : '') + ' : mission ' + id + (Missions.finie ? ' finie' : ' NON finie') + ' en ' + Missions.t.toFixed(0) + ' s',
      'séquences ' + jal.join(', ') + ' · morts ' + J.stats.morts + ' · chutes ' + J.stats.chutes + ' · PV perdus ' + Math.round(J.stats.pvPerdus) + ' · éliminés ' + J.stats.elimines + ' · esquives ' + J.stats.esquives + ' (parfaites ' + J.stats.esquivesParfaites + ')');
    this.J.push('      ennemis à l\'écran : 0 → ' + p(vus[0]) + ', 1 → ' + p(vus[1]) + ', 2 → ' + p(vus[2]) + ', 3 et plus → ' + p(vus[3]) + ' (maximum ' + pire + ') · tir ennemi en vol ' + p(tirs) + ' du temps');
    Joueur.touche = tt;
    if (lieux.length) this.J.push('      morts : ' + lieux.join(' · '));
    if (U.params.coups) this.J.push('      derniers coups : ' + coups.join(' · '));
    this.J.push('      ' + JSON.stringify({ fini: Missions.finie, t: +Missions.t.toFixed(1), morts: J.stats.morts, chutes: J.stats.chutes, pvPerdus: Math.round(J.stats.pvPerdus), elimines: J.stats.elimines }));
  },

  // le boss reste dans le cadre et sous l'ATH pendant tout le combat joué par le robot
  boss() {
    Ecrans.fermeTout(); Missions.lance(U.params.mission || 'banc-boss'); Jeu.auto = true;
    let n = 0, hautMin = 1e9, gMin = 1e9, dMin = 1e9, jg = 1e9, jd = 1e9, vu = false, tue = false; const Z = Ecran.ZM;
    while (n < 60 * 150 && !Missions.finie) {
      Jeu.pas(1 / 60); n++;
      for (const e of Ennemis.actifs) {
        if (!e.boss || e.mort) continue; if (e.tVu < 1.2) continue; vu = true;
        const sx = (e.x - Monde.cam.x) * Z, haut = (e.y - e.boite.h - Monde.cam.y) * Z, dl = e.boite.l * .5 * Z;
        if (haut < hautMin) hautMin = haut; if (sx - dl < gMin) gMin = sx - dl; if (Ecran.L - (sx + dl) < dMin) dMin = Ecran.L - (sx + dl);
      }
      if (vu && Monde.arene() && Joueur.vivant) { const sx = (Joueur.x - Monde.cam.x) * Z; if (sx < jg) jg = sx; if (Ecran.L - sx < jd) jd = Ecran.L - sx; }
      if (Interface.bossE && Interface.bossE.mort) tue = true;
    }
    this.note(vu && hautMin >= 66, 'boss : sa boîte ne monte jamais dans l\'ATH (haut de l\'écran)', 'point le plus haut à ' + hautMin.toFixed(0) + ' points du bord (ATH : 66)');
    this.note(vu && gMin >= 0 && dMin >= 0, 'boss : toujours entier dans le cadre', 'marge gauche ' + gMin.toFixed(0) + ', droite ' + dMin.toFixed(0));
    this.note(jg >= 55 && jd >= 220, 'boss : le héros reste dans le cadre, loin du pouce droit (220 points)', 'marge gauche ' + jg.toFixed(0) + ', droite ' + jd.toFixed(0));
    this.J.push('      boss ' + (tue ? 'vaincu' : 'non vaincu') + ' en ' + (n / 60).toFixed(0) + ' s · morts ' + Joueur.stats.morts + ' · score ' + Joueur.score);
  }
};
// ───────── Mesure : ?essai=perf[&mission=m01][&n=images] — coût JavaScript et mémoire allouée, par poste ─────────
// Le robot joue toute la mission ; chaque image est simulée ET dessinée. On chronomètre séparément chaque poste (simulation, fond,
// plateformes, ennemis, héros, particules et lumières, affichage, boutons) et on mesure la mémoire allouée par image.
// Sans carte graphique le tracé réel des pixels est différé : ces chiffres mesurent le JavaScript, pas le remplissage (voir outils/mesure.js).
Essais.perf = function () {
  // &mem=1 : mémoire allouée PAR POSTE (lire performance.memory coûte ≈ 0,15 ms : les temps sont alors faussés, ne lire que les Ko)
  const n = +(U.params.n || 30000), c = Ecran.c, P = performance, parPoste = !!U.params.mem, mem0 = () => (P.memory ? P.memory.usedJSHeapSize : 0), mem = parPoste ? mem0 : () => 0;
  Ecrans.fermeTout(); Missions.lance(U.params.mission || 'm01'); Jeu.auto = true;
  const postes = [], enrobe = (o, f, nom) => { const g = o[f], S = { nom, t: 0, m: 0, max: 0 }; postes.push(S); o[f] = function () { const m0 = mem(), t0 = P.now(), r = g.apply(this, arguments), d = P.now() - t0, dm = mem() - m0; S.t += d; if (d > S.max) S.max = d; if (dm > 0) S.m += dm; return r; }; S.defait = () => { o[f] = g; }; };
  enrobe(Jeu, 'pas', 'simulation'); enrobe(Decors, 'fond', 'fond du décor'); enrobe(Decors, 'plateformes', 'plateformes'); enrobe(Ennemis, 'rendu', 'ennemis'); enrobe(Joueur, 'rendu', 'héros');
  enrobe(Particules, 'rendu', 'particules'); enrobe(Tirs, 'rendu', 'tirs'); enrobe(Lumiere, 'rendu', 'lumières'); enrobe(Decors, 'dessus', 'avant-plan, pluie, voile'); enrobe(Interface, 'dessine', 'affichage (ATH)'); enrobe(Entrees, 'dessine', 'boutons');
  if (U.params.detail) { enrobe(Robot, 'maj', '· robot'); enrobe(Entrees, 'maj', '· entrées'); enrobe(Joueur, 'maj', '· joueur'); enrobe(Ennemis, 'maj', '· ennemis (ia)'); enrobe(Tirs, 'maj', '· tirs'); enrobe(Butin, 'maj', '· butin'); enrobe(Missions, 'maj', '· missions'); enrobe(Particules, 'maj', '· particules'); enrobe(Monde, 'cadre', '· caméra'); enrobe(Interface, 'maj', '· interface'); enrobe(Jeu, 'ambiance', '· ambiance'); enrobe(Ecrans, 'maj', '· écrans'); }
  const tout = []; let k = 0, lents = 0, alloc = 0, js = 0, pire = 0, pireT = 0, xDern = 0, tImmo = 0, immoMax = 0, immoX = 0, immoT = 0; if (U.params.journal) Dessin._tcJournal = [];
  const bruit = (() => { let b = 0; for (let i = 0; i < 50; i++) { const a = mem0(), q = mem0(); if (q > a) b += q - a; } return b / 50; })();
  let mA = mem0();
  for (let i = 0; i < n && !Missions.finie; i++) {
    const t0 = P.now(); Jeu.pas(1 / 60); Jeu.rendu(1 / 60);
    const d = P.now() - t0; js += d; tout.push(d); if (d > 16.7) lents++; if (d > pire && i > 30) { pire = d; pireT = Missions.t; } k++;
    // robot planté : plus longue durée passée sans avancer de 30 unités (une partie « non finie » vient de là, pas de la machine)
    if (Math.abs(Joueur.x - xDern) > 30) { xDern = Joueur.x; tImmo = 0; } else { tImmo += 1 / 60; if (tImmo > immoMax) { immoMax = tImmo; immoX = Joueur.x; immoT = Missions.t; } }
    if (k % 10 === 0) { const b = mem0(); if (b > mA) alloc += b - mA; mA = b; }       // mémoire : relevée toutes les 10 images (un ramasse-miettes entre deux relevés fait perdre ce relevé)
    if (k % 60 === 0) c.getImageData(0, 0, 1, 1);          // vide la file de tracé de temps en temps (hors chronomètre)
  }
  for (const S of postes) S.defait();
  tout.sort((x, y) => x - y); const N = tout.length || 1, J = this.J, f = (v, d) => v.toFixed(d == null ? 2 : d);
  J.push('écran ' + Ecran.cv.width + '×' + Ecran.cv.height + ' px (' + Ecran.L + '×' + Ecran.H + ' points, densité ' + f(Ecran.RS) + ') · mission ' + Missions.m.id + (Missions.finie ? ' finie' : ' non finie') + ' à ' + f(Missions.t, 0) + ' s · ' + N + ' images');
  J.push('robot : séquence ' + (Missions.i + 1) + ' / ' + Missions.seqs.length + ' · x = ' + f(Joueur.x, 0) + ' · morts ' + Joueur.stats.morts + ' · chutes ' + Joueur.stats.chutes + ' · éliminés ' + Joueur.stats.elimines + ' · plus long sur-place ' + f(immoMax, 0) + ' s (x = ' + f(immoX, 0) + ', à ' + f(immoT, 0) + ' s) · ' + f(k / 60, 0) + ' s réelles pour ' + f(Missions.t, 0) + ' s de jeu (le reste : arrêts sur image et ralentis)');
  J.push('JavaScript par image (simulation + dessin) : moyenne ' + f(js / N) + ' ms · médiane ' + f(tout[N >> 1]) + ' · 95e centile ' + f(tout[(N * .95) | 0]) + ' · 99e ' + f(tout[(N * .99) | 0]) + ' · pire ' + f(pire, 1) + ' ms (à ' + f(pireT, 0) + ' s) · images > 16,7 ms : ' + lents);
  J.push('mémoire allouée : ' + f(alloc / N / 1024) + ' Ko par image' + (P.memory ? ' (bruit de mesure ' + f(bruit / 1024) + ' Ko par relevé)' : ' (non mesurable ici)'));
  J.push('images de texte fabriquées : ' + (Dessin._tcTotal || 0) + ' en ' + N + ' images' + (Dessin._tcJournal ? ' · ' + Dessin._tcJournal.join(' ; ') : ''));
  J.push(parPoste ? 'par poste (Ko alloués par image ; les temps sont faussés par la mesure de mémoire) :' : 'par poste (ms moyen · ms maxi) — ajouter &mem=1 pour la mémoire par poste :');
  for (const S of postes) J.push('  ' + (S.nom + '                          ').slice(0, 26) + (parPoste ? f(S.m / N / 1024) + ' Ko' : (' ' + f(S.t / N, 3)).slice(-7) + ' ms · maxi ' + (' ' + f(S.max, 1)).slice(-5)));
};

addEventListener('load', () => Jeu.apresInit.push(() => {
  const q = U.params.essai; if (!Essais[q] || q === 'note' || q === 'pas' || q === 'neuf' || q === 'ennemi') return;
  try { Jeu.fige = true; Essais[q](); } catch (e) { Essais.note(false, 'ERREUR ' + e.message, (e.stack || '').split('\n').slice(0, 4).join(' | ')); }
  Essais.J.push(Essais.echecs ? 'BILAN : ' + Essais.echecs + ' ÉCHEC(S)' : 'BILAN : TOUT EST OK');
  const p = document.createElement('pre'); p.id = 'essais'; p.textContent = Essais.J.join('\n'); document.body.appendChild(p);
}));
