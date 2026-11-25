'use strict';
// ───────── Stand de tir : ?mission=stand&arme=moineau (ou une liste : arme=givre,moineau) · &palier=0…3 · &demo=special|brise ─────────
// Cibles propres au stand (elles ne font pas partie du bestiaire) : plaque fixe, plaque roulante, disque volant, lance-balles.
// Les dégâts s'affichent en chiffres ; une cible détruite revient au bout de deux secondes.
(function () {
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
    givre: [['cibleRoulante', 95], ['cibleRoulante', 135], ['cibleStand', 172], ['cibleDisque', 120, 78]]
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
    const plan = PLANS[liste[0]] || PLANS.moineau, sol = Monde.SOL;
    for (const f of file) f.on = false;
    for (const p of plan) { const vol = Ennemis.liste[p[0]].vol, x = DEPART + p[1], y = vol ? sol - p[2] : sol, e = Ennemis.cree(p[0], x, y, { face: -1 }); if (e) { e.m.x0 = x; e.m.y0 = y; } }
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
  if (U.params.mission === 'stand' && !U.params.bouge && typeof Robot !== 'undefined') {
    const majRobot = Robot.maj;
    Robot.maj = function (dt) {
      majRobot.call(this, dt); if (!Entrees.esquiveP) Entrees.mx = 0;
      if (U.params.demo === 'special') Entrees.special = false;      // le spécial est gardé pour l'instant ?ts= (voir pose)
    };
  }
  Missions.def('stand', {
    nom: 'Stand de tir', lieu: 'Stand de tir · ' + liste.map(id => Armes.liste[id].nom).join(' · ') + (A.palier(liste[0]) ? ' · palier ' + A.palier(liste[0]) : ''),
    decor: 'belleville', perso: 'solal', armes: liste, musique: null,
    sequences: [{
      id: 'stand', longueur: 2400, depart: DEPART,
      terrain: [{ x: 0, l: 1500, deco: [['cheminee', 90], ['antenne', 200], ['enseigne', 560, { texte: 'STAND', couleur: '#7ff2ff' }], ['clim', 900], ['cheminee', 1200]] }],
      evenements: [{ quand: { debut: true }, fait() { pose(); } }]
    }]
  });
})();
