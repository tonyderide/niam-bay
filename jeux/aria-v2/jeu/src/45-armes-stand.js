'use strict';
// ───────── Stand de tir : ?mission=stand&arme=moineau (ou une liste : arme=givre,moineau) · &palier=0…3 · &demo=special|brise ─────────
// Cibles propres au stand (elles ne font pas partie du bestiaire) : plaque fixe, plaque roulante, disque volant, lance-balles.
// Les dégâts s'affichent en chiffres ; une cible détruite revient au bout de deux secondes.
// (tour 3) défini au chargement de la page : les armes de 47 sont enregistrées après ce fichier.
addEventListener('load', function () {
  const A = Arsenal, P = Particules, ROUGE = '#ff5a36';
  const liste = (U.params.arme || A.NOMS.join(',')).split(',').filter(id => Armes.liste[id]);
  if (!liste.length) liste.push('moineau');
  const DEPART = 320;
  // disposition des cibles selon l'arme essayée : [type, distance devant le tireur, hauteur au-dessus du sol (volants)]
  const PLANS = {
    moineau: [['cibleStand', 210], ['cibleStand', 300], ['cibleStand', 390], ['cibleDisque', 255, 105]],
    parapluie: [['cibleRoulante', 105], ['cibleRoulante', 150], ['cibleStand', 200], ['cibleLanceur', 330]],
    faucheuse: [['cibleRoulante', 62], ['cibleRoulante', 120], ['cibleRoulante', 185], ['cibleLanceur', 300]],
    cigale: [['cibleStand', 190], ['cibleStand', 255], ['cibleStand', 320], ['cibleStand', 385], ['cibleDisque', 230, 110], ['cibleDisque', 340, 125]],
    petanque: [['cibleStand', 235], ['cibleStand', 265], ['cibleStand', 298], ['cibleRoulante', 380]],
    givre: [['cibleRoulante', 95], ['cibleRoulante', 135], ['cibleStand', 172], ['cibleDisque', 120, 78]],
    aiguille: [['cibleStand', 170], ['cibleStand', 235], ['cibleStand', 300], ['cibleStand', 365], ['cibleStand', 420]],
    fil: [['cibleStand', 150], ['cibleRoulante', 215], ['cibleStand', 280], ['cibleDisque', 190, 100]],
    ruche: [['cibleStand', 190], ['cibleStand', 300], ['cibleDisque', 120, 120], ['cibleDisque', 250, 105], ['cibleStand', -150], ['cibleDisque', -110, 110]],
    singularite: [['cibleRoulante', 150], ['cibleRoulante', 200], ['cibleRoulante', 255], ['cibleDisque', 185, 80], ['cibleDisque', 240, 110]]
  };
  // variantes par palier : la cible qui montre l'effet (porte-bouclier pour l'Aiguille 2, lance-balles pour la Ruche 2 et la Singularité 2…)
  const PLANS_P = {
    aiguille2: [['bouclier', 150], ['cibleStand', 235], ['cibleStand', 300], ['cibleStand', 365]],
    aiguille3: [['cibleRoulante', 150], ['cibleRoulante', 205], ['cibleRoulante', 260], ['cibleRoulante', 315], ['cibleRoulante', 370]],
    ruche2: [['cibleLanceur', 250], ['cibleLanceur', 330]],
    ruche3: [['cibleDisque', 150, 110], ['cibleDisque', 210, 90], ['cibleDisque', 270, 120], ['cibleDisque', -120, 100], ['cibleStand', 330]],
    singularite2: [['cibleLanceur', 300], ['cibleRoulante', 150], ['cibleRoulante', 205], ['cibleLanceur', 380]],
    fil2: [['cibleDisque', 150, 80], ['cibleDisque', 200, 100], ['cibleStand', 250], ['cibleDisque', 260, 60]],
    fil3: [['cibleStand', 140], ['cibleStand', 190], ['cibleStand', 240], ['cibleStand', 290]],
    moineau2: [['cibleStand', 180], ['cibleStand', 250], ['cibleDisque', 215, 95], ['cibleStand', 330]],
    parapluie2: [['cibleRoulante', 95], ['cibleRoulante', 125], ['cibleRoulante', 150], ['cibleStand', 185]],
    petanque3: [['cibleStand', 215], ['cibleStand', 250], ['cibleStand', 285], ['cibleRoulante', 330]]
  };
  const file = [];            // cibles à faire revenir : {type, x, y, t}
  for (let i = 0; i < 10; i++) file.push({ on: false, type: '', x: 0, y: 0, t: 0 });
  function retour(e) { for (const f of file) if (!f.on) { f.on = true; f.type = e.def.id; f.x = e.m.x0; f.y = e.m.y0; f.t = 2; return; } }
  function plaque(c, e, roul) {
    const D = Dessin, s = e.echelle, m = e.m, tombe = e.mort ? Math.min(1, e.tMort * 3) : 0;
    D.eclair = e.eclair > 0; D.cote = 1;
    c.save(); c.translate(e.x, e.y); c.scale(s * e.face, s);
    if (roul) { for (const k of [-7, 7]) { D.disque(c, k, -3.2, 3.2); D.aplat(c, '#24212f', 1.2); } D.rrect(c, -11, -8, 22, 4, 1.4); D.aplat(c, '#4d485e', 1.2); }
    else { D.rrect(c, -9, -3.4, 18, 3.4, 1); D.aplat(c, '#34303f', 1.2); }
    c.translate(0, roul ? -8 : -3); c.rotate((m.bal || 0) + tombe * 1.35);
    D.rrect(c, -1.6, -14, 3.2, 14, 1); D.aplat(c, '#34303f', 1.1);                                              // ressort
    // silhouette d'acier, proportions adultes
    D.forme(c, q => { q.beginPath(); q.moveTo(-8.5, -13); q.lineTo(-10, -37); q.lineTo(-4.4, -41); q.lineTo(-4, -45); q.quadraticCurveTo(-5.4, -52.5, 0, -53); q.quadraticCurveTo(5.4, -52.5, 4, -45); q.lineTo(4.4, -41); q.lineTo(10, -37); q.lineTo(8.5, -13); q.closePath(); }, '#6a6580', '#454058', 1.5, 3, -2);
    if (!D.eclair) {
      c.strokeStyle = ROUGE; c.lineWidth = 1.5; c.beginPath(); c.arc(0, -28, 5.4, 0, U.TAU); c.stroke(); c.fillStyle = ROUGE; c.beginPath(); c.arc(0, -28, 1.8, 0, U.TAU); c.fill();
      c.fillRect(-2.6, -48.6, 5.2, 1.6);
      const dg = 1 - e.pv / e.pvMax;                        // impacts qui s'accumulent
      c.fillStyle = D.ENCRE; for (let i = 0; i < 7; i++) if (dg > (i + 1) / 8) { c.beginPath(); c.arc(Math.sin(i * 7.3) * 6, -20 - (i * 5.3) % 22, 1.3, 0, U.TAU); c.fill(); }
    }
    c.restore(); D.eclair = false;
  }
  function balance(e, dt) { const m = e.m; m.vb = (m.vb || 0) + (-(m.bal || 0) * 140 - m.vb * 7) * dt; m.bal = (m.bal || 0) + m.vb * dt; }
  const commun = {
    surCoup(e, degats, dir) { e.m.vb = (e.m.vb || 0) + (dir || .3) * Math.min(7, 2 + degats * .12); },
    surMort(e) { retour(e); }
  };
  Ennemis.def('cibleStand', Object.assign({
    nom: 'Cible', famille: 'stand', pv: 140, boite: { l: 20, h: 54 }, masse: 6, vitesse: 0, score: 50, ferraille: 2, special: 1, rayonDessin: 48, entree: 0,
    ia(e, dt, o) { o.freine(e, dt); balance(e, dt); },
    dessine(c, e) { plaque(c, e, false); }
  }, commun));
  Ennemis.def('cibleRoulante', Object.assign({
    nom: 'Cible roulante', famille: 'stand', pv: 90, boite: { l: 20, h: 58 }, masse: 1.4, vitesse: 34, score: 60, ferraille: 2, special: 1, rayonDessin: 50, entree: 0,
    ia(e, dt, o) { balance(e, dt); o.regarde(e); if (Math.abs(o.dx(e)) > 58) o.marche(e, e.face, e.def.vitesse, dt); else o.freine(e, dt); },
    dessine(c, e) { plaque(c, e, true); }
  }, commun));
  Ennemis.def('cibleDisque', Object.assign({
    nom: 'Disque', famille: 'stand', pv: 45, vol: true, boite: { l: 26, h: 18 }, masse: 1, score: 80, ferraille: 3, special: 1, explose: .9, rayonDessin: 30, entree: 0,
    ia(e, dt) { e.vx = U.vers(e.vx, (e.m.x0 - e.x) * 3, 4, dt); e.vy = U.vers(e.vy, (e.m.y0 + Math.sin(e.t * 2.2) * 7 - e.y) * 4, 4, dt); },
    dessine(c, e) {
      const D = Dessin; D.eclair = e.eclair > 0; D.cote = 1;
      c.save(); c.translate(e.x, e.y - e.boite.h / 2); c.rotate(U.borne(e.vx * .003, -.3, .3));
      D.membre(c, [-12, -3, 12, -3], 1.6, '#24212f', null, 1); c.globalAlpha = .5; D.ovale(c, -12, -5, 8 + Math.sin(e.t * 50) * 1.5, 1.4, 0); c.fillStyle = D.T('#cfd6ff'); c.fill(); D.ovale(c, 12, -5, 8 + Math.cos(e.t * 50) * 1.5, 1.4, 0); c.fill(); c.globalAlpha = 1;
      D.forme(c, q => D.ovale(q, 0, 1, 11, 7.4, 0), '#6a6580', '#454058', 1.5, 2, -2);
      if (!D.eclair) { c.strokeStyle = ROUGE; c.lineWidth = 1.4; c.beginPath(); c.arc(0, 1, 4.2, 0, U.TAU); c.stroke(); c.fillStyle = ROUGE; c.beginPath(); c.arc(0, 1, 1.5, 0, U.TAU); c.fill(); }
      c.restore(); D.eclair = false;
    },
    lumiere(e, L) { if (!e.mort) L.halo(e.x, e.y - e.boite.h / 2 + 1, 9, ROUGE, .6); }
  }, commun));
  const BALLE = { vitesse: 190, degats: 6, couleur: '#ff8a2a', rayon: 5, portee: 620 };
  Ennemis.def('cibleLanceur', Object.assign({
    nom: 'Lance-balles', famille: 'stand', pv: 160, boite: { l: 26, h: 40 }, masse: 8, vitesse: 0, score: 90, ferraille: 3, special: 1, explose: 1, rayonDessin: 40, entree: .3,
    init(e) { e.m.att = 1.1; e.m.vise = 0; },
    ia(e, dt, o) {
      const m = e.m; o.freine(e, dt); o.regarde(e);
      if (m.vise > 0) { m.vise -= dt; if (m.vise > .15) m.ang = o.angle(e); o.annonce(e, m.ang, 1 - m.vise / .55); if (m.vise <= 0) { o.tire(e, m.ang, BALLE); m.att = 1.5; } }
      else if ((m.att -= dt) <= 0 && o.peutAttaquer(e)) { m.vise = .55; Sons.joue('alerte'); }
    },
    dessine(c, e) {
      const D = Dessin; D.eclair = e.eclair > 0; D.cote = 1;
      c.save(); c.translate(e.x, e.y); c.scale(e.face, 1);
      D.membre(c, [-9, 0, 0, -16, 9, 0], 2.4, '#34303f', '#55507a', 1.2);                                         // trépied
      D.forme(c, q => D.rrect(q, -11, -34, 22, 19, 5), '#6a6580', '#454058', 1.5, 2, -3);
      D.rrect(c, 8, -29, 11, 7, 2); D.aplat(c, '#24212f', 1.3);                                                  // canon
      if (!D.eclair) { c.fillStyle = ROUGE; c.fillRect(-7, -30, 9, 2); c.fillRect(-7, -26, 5, 2); D.disque(c, 19, -25.5, 2.4); c.fillStyle = e.laser > 0 ? '#ffe0b0' : '#ff8a2a'; c.fill(); }
      c.restore(); D.eclair = false;
    }
  }, commun));
  // la bouche du lance-balles : le moteur prend le centre de la boîte, ce qui tombe sur le canon à 5 unités près

  function pose() {
    const plan = PLANS_P[liste[0] + A.palier(liste[0])] || PLANS[liste[0]] || PLANS.moineau, sol = Monde.SOL;
    for (const f of file) f.on = false;
    for (const p of plan) { if (!Ennemis.liste[p[0]]) continue; const vol = Ennemis.liste[p[0]].vol, x = DEPART + p[1], y = vol ? sol - p[2] : sol, e = Ennemis.cree(p[0], x, y, { face: -1 }); if (e) { e.m.x0 = x; e.m.y0 = y; } }
    const demo = U.params.demo || '', ts = parseFloat(U.params.ts || 1.6);
    let change = false;
    A.surMaj = function (dt) {
      const J = Joueur, T = Monde.t;
      for (const f of file) if (f.on && (f.t -= dt) <= 0) { f.on = false; const e = Ennemis.cree(f.type, f.x, f.y, { face: -1 }); if (e) { e.m.x0 = f.x; e.m.y0 = f.y; P.anneau(f.x, f.y - 26, 24, '#ffd0a0', .25); } }
      // chiffres de dégâts, groupés par quart de seconde
      for (const e of Ennemis.actifs) {
        const m = e.m; if (m.pvVu == null) { m.pvVu = e.pv; m.tc = 0; }
        if (e.pv < m.pvVu - .01) { m.tc += dt; if (m.tc >= .25 || e.mort) { P.texte(e.x + (U.rv() - .5) * 10, e.y - e.boite.h - 12, '' + Math.round(m.pvVu - e.pv), '#fff2c8', 11); m.pvVu = e.pv; m.tc = 0; } }
      }
      // pilote de démonstration (captures)
      if (demo === 'special' && T >= ts) Entrees.special = true;
      if (demo === 'brise' && !change && liste.length > 1) for (const e of Ennemis.actifs) if (e.m.aGel > 0 && e.m.aGel < 2.1) { change = true; J.iArme = 1; J.corps.armeDef = J.arme(); Interface.armeChange(); break; }
    };
  }
  // Le robot recule devant une cible proche (distance idéale 210) : avec une arme courte il tourne le dos à ce qu'il arrose.
  // Au stand, le tireur reste planté (sauf ?bouge=1) : ce sont les cibles roulantes qui viennent à lui.
  // Captures : ?arret=tir3 (au 3ᵉ coup) ou ?arret=MOT (dès qu'un texte flottant contient MOT), puis &apres=0.08 s : le jeu se fige de lui-même.
  if (U.params.mission === 'stand' && U.params.arret) {
    const arret = String(U.params.arret), nTir = /^tir\d+$/.test(arret) ? +arret.slice(3) : 0, apres = parseFloat(U.params.apres || .05);
    let n = 0, tStop = -1, fige = false, tAv = 0; const pas0 = Jeu.pas, texte0 = P.texte;
    P.texte = function (x, y, txt) { if (!nTir && tStop < 0 && String(txt).indexOf(arret) >= 0) tStop = Monde.t + apres; return texte0.apply(this, arguments); };
    Jeu.pas = function (dt) {
      if (fige) return;
      pas0.call(this, dt);
      if (nTir) { const t = Joueur.tirT; if (t > tAv + .01 && tStop < 0 && ++n >= nTir) tStop = Monde.t + apres; tAv = t; }
      if (tStop >= 0 && Monde.t >= tStop) fige = true;
    };
  }
  if (U.params.mission === 'stand' && U.params.demo === 'saut' && typeof Robot !== 'undefined') {     // tir vers le bas en l'air (Parapluie 3)
    const majR = Robot.maj; let ts = .6;
    Robot.maj = function (dt) { majR.call(this, dt); Entrees.mx = 0; if ((ts -= dt) <= 0) { ts = 1.5; this.tenir = .5; Entrees.sautP = true; } Entrees.saut = this.tenir > 0; };
  } else if (U.params.mission === 'stand' && !U.params.bouge && typeof Robot !== 'undefined') {
    const majRobot = Robot.maj;
    Robot.maj = function (dt) {
      majRobot.call(this, dt); if (!Entrees.esquiveP) Entrees.mx = 0;
      if (U.params.demo === 'special') Entrees.special = Monde.t >= parseFloat(U.params.ts || 1.6);      // le spécial est gardé pour l'instant ?ts=
      if (U.params.demo === 'brise' && Joueur.iArme === 0) Entrees.armeP = false;                        // l'arme ne change qu'une fois la cible gelée (voir pose)
    };
  }
  Missions.def('stand', {
    nom: 'Stand de tir', lieu: 'Stand de tir · ' + liste.map(id => Armes.liste[id].nom).join(' · ') + (A.palier(liste[0]) ? ' · palier ' + A.palier(liste[0]) : ''),
    decor: 'belleville', perso: 'solal', armes: liste, musique: null,
    sequences: [{
      id: 'stand', longueur: 2400, depart: DEPART,
      terrain: [{ x: 0, l: 1500, deco: [['cheminee', 90], ['antenne', 200], ['enseigne', 560, { texte: 'STAND', couleur: '#7ff2ff' }], ['clim', 900], ['cheminee', 1200]] }],
      evenements: [{ quand: { debut: true }, fait() { pose(); } }]
    }],
    // légende : arme, palier et ce que ce palier apporte (texte de l'atelier)
    dessineMonde(c) {
      const id = liste[0], p = A.palier(id), I = typeof IU !== 'undefined' && IU.arme ? IU.arme(id) : null, Z = Ecran.ZM, x = Monde.cam.x + (Ecran.L / 2 - 40) / Z, y = Monde.cam.y + 338 / Z;
      Dessin.texte(c, LEG.t1 || (LEG.t1 = Armes.liste[id].nom.toUpperCase() + '  ·  PALIER ' + p), x, y, LEG.o1);
      Dessin.texte(c, LEG.t2 || (LEG.t2 = p && I ? I.paliers[p - 1] : 'arme de base'), x, y + 11, LEG.o2);
    }
  });
  const LEG = { t1: '', t2: '', o1: { taille: 9, graisse: 800, esp: 1.4, couleur: '#ffffff', ombre: 'rgba(10,8,26,.9)', epOmbre: 3 }, o2: { taille: 8, graisse: 600, esp: .4, couleur: '#ffd66a', ombre: 'rgba(10,8,26,.9)', epOmbre: 3 } };

  // ── banc de mesure : ?mission=ttk&arme=moineau&palier=0&auto=1&t=240 — temps pour abattre chaque famille d'ennemis (3 fois chacune) ──
  // Le tireur ne peut pas mourir (on mesure l'arme, pas le pilote), il ne se sert ni de l'esquive ni du tir spécial ; l'ennemi, lui, joue son vrai jeu.
  const FAM = (U.params.e || 'tireur,matraqueur,bouclier,belier,bourdon,guetteur,tourelle').split(',').filter(k => Ennemis.liste[k]);
  if (!U.params.e) FAM.push('sac');                       // « sac » : cible de 4 000 PV, dégâts par seconde tenus sur 10 s
  const B = { i: 0, rep: 0, e: null, t0: 0, t1: -1, att: 1, res: {}, fini: false, dps: 0 };
  function banc(dt) {
    const J = Joueur, a = J.arme(), T = Monde.t; if (!a || B.fini) return;
    J.invul = Math.max(J.invul, .5); J.pv = J.pvMax;
    if (!B.e) {
      if ((B.att -= dt) > 0) return;
      if (FAM[B.i] === 'sac') { B.e = Ennemis.cree('cibleStand', J.x + Math.min(a.portee * .7, 180), Monde.SOL, { face: -1, pv: 4000 }); B.t0 = T; B.sac = true; return; }
      const type = FAM[B.i], d = Ennemis.liste[type], dist = type === 'tourelle' ? Math.min(a.portee * .7, 170) : Math.min(a.portee * .75, 220);
      B.e = Ennemis.cree(type, J.x + dist, d.vol ? Monde.SOL - 95 : Monde.SOL, { face: -1 }); B.t0 = T; B.t1 = -1; B.pv = B.e.pv; return;
    }
    const e = B.e;
    if (B.sac) { if (T - B.t0 >= 10) { B.dps = Math.round((4000 - e.pv) / 10); B.fini = true; } return; }
    if (B.t1 < 0 && e.pv < B.pv) B.t1 = T;
    if (e.mort || T - B.t0 > 30) {
      const k = e.def.id, r = B.res[k] || (B.res[k] = { feu: [], tout: [] });
      r.feu.push(e.mort && B.t1 >= 0 ? +(T - B.t1).toFixed(2) : null); r.tout.push(e.mort ? +(T - B.t0).toFixed(2) : null);
      if (!e.mort) { e.mort = true; e.tMort = 9; }
      B.e = null; B.att = .3; if (++B.rep >= 3) { B.rep = 0; if (++B.i >= FAM.length) B.fini = true; }
    }
  }
  if (U.params.mission === 'ttk' && typeof Robot !== 'undefined') {
    Robot.maj = function (dt) {
      const E = Entrees, J = Joueur, a = J.arme(), e = B.e; E.robot = true; E.mx = 0; E.my = 0; E.special = false; E.saut = false;
      if (!e || e.mort || !a) return;
      const dx = e.x - J.x, ideal = Math.min(a.portee * .7, 200);
      if (Math.abs(dx) > Math.min(ideal + 30, a.portee * .72)) E.mx = Math.sign(dx); else if (Math.abs(dx) < Math.min(40, ideal * .5)) E.mx = -Math.sign(dx) * (a.portee > 120 ? 1 : 0);
      if (e.def.vol && e.y < J.y - 90 && Math.abs(dx) < 200) E.my = -1;
      // un bord du banc : on revient au milieu
      if (J.x < 300) E.mx = 1; else if (J.x > 2600) E.mx = -1;
    };
  }
  Missions.def('ttk', {
    nom: 'Banc de mesure', lieu: 'Banc de mesure · ' + Armes.liste[liste[0]].nom, decor: 'belleville', perso: 'solal', armes: [liste[0]], musique: null, clemence: false,
    sequences: [{ id: 'ttk', longueur: 3000, depart: 1200, terrain: [{ x: 0, l: 3000 }], evenements: [{ quand: { debut: true }, fait() { A.surMaj = banc; } }] }],
    etatEssai() { return { arme: liste[0], palier: A.palier(liste[0]), fini: B.fini, dps: B.dps, res: B.res }; }
  });
});
