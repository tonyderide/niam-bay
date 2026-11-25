'use strict';
// ───────── Persos : registre des personnages humanoïdes + dessin générique du squelette habillé ─────────
// Persos.def(id, {nom, gabarit, couleurs, tenue, lisere, dessineTete?, apres?}) — voir ARCHITECTURE.md
const Persos = {
  liste: {},
  COULEURS: {
    peau: '#e9b48c', peauO: '#b9785f', cheveux: '#2a2030',
    haut: '#3e63d6', hautO: '#27409a', haut2: '#d9ee4a', bandes: '#eef7ff',
    bas: '#35304f', basO: '#231f3a', bottes: '#211c33', bottesO: '#17132a', semelle: '#cfc9dd',
    gants: '#1d1930', coiffe: '#efece4', coiffeO: '#b9b3c9', visiere: '#7fe9ff', visiereO: '#3aa6c9',
    echarpe: '#e8384f', echarpeO: '#a81f45', accent: '#ff7a2e', sac: '#e8562e', sacO: '#a8351f'
  },
  TENUE: { coiffe: 'court', bandes: false, empiecement: false, echarpe: false, sac: false, sangle: false, genouilleres: false, plastron: false, barbe: false, perle: true },
  def(id, d) {
    const p = { id, nom: d.nom || id, indicatif: d.indicatif || '', lisere: d.lisere || '#ff6a3c', dessineTete: d.dessineTete || null, apres: d.apres || null };
    p.gabarit = Object.assign({}, Squelette.GABARIT, d.gabarit || {});
    p.c = Object.assign({}, this.COULEURS, d.couleurs || {});
    p.tenue = Object.assign({}, this.TENUE, d.tenue || {});
    // tons des membres lointains (plus sombres) calculés une fois
    const c = p.c, E = Dessin.ENCRE; p.loin = {};
    for (const k of ['haut', 'hautO', 'bas', 'basO', 'bottes', 'bottesO', 'gants', 'bandes', 'semelle', 'peau']) p.loin[k] = U.teinte(c[k], E, .4);
    return this.liste[id] = p;
  },

  jambe(c, K, hx, hy, J, an, T, proche) {
    const D = Dessin, p = K.perso, k = K.g.carrure, col = p.c;
    D.fuseau(c, hx, hy, J.jx, J.jy, J.ex, J.ey, 6.9 * k, 5.5 * k, 4.3 * k, T.basO, proche ? T.bas : null, 1.5);
    if (p.tenue.genouilleres) { D.ovale(c, J.jx + .9, J.jy + .2, 2.5 * k, 3 * k, Math.atan2(J.ey - J.jy, J.ex - J.jx) - 1.57); D.aplat(c, proche ? col.bottes : T.bottes, 1.1); }
    const mx = U.mix(J.jx, J.ex, .5), my = U.mix(J.jy, J.ey, .5);
    D.membre(c, [mx, my, J.ex, J.ey], 5.1 * k, T.bottes, proche ? col.bas : null, 1.5);
    c.save(); c.translate(J.ex, J.ey); c.rotate(an);
    c.beginPath(); c.moveTo(-3.4, 2.6); c.lineTo(-3.5, -1.4); c.quadraticCurveTo(-3.1, -3.3, -.4, -3.1); c.lineTo(2.6, -2.5); c.quadraticCurveTo(7.6, -1.3, 8.7, 1.2); c.lineTo(8.7, 2.6); c.closePath();
    D.aplat(c, T.bottes, 1.5);
    D.rrect(c, -3.9, 1.7, 13, 1.9, .9); D.aplat(c, T.semelle, 1.1);
    c.restore();
  },
  bras(c, K, E, B, T, proche) {
    const D = Dessin, p = K.perso, k = K.g.carrure;
    D.membre(c, [E[0], E[1], B.jx, B.jy, B.ex, B.ey], 4.9 * k, T.hautO, proche ? T.haut : null, 1.5);
    if (p.tenue.bandes && !D.eclair) {
      c.lineCap = 'butt'; c.strokeStyle = T.bandes; c.lineWidth = 4.9 * k;
      c.beginPath(); c.moveTo(U.mix(E[0], B.jx, .5), U.mix(E[1], B.jy, .5)); c.lineTo(U.mix(E[0], B.jx, .68), U.mix(E[1], B.jy, .68));
      c.moveTo(U.mix(B.jx, B.ex, .62), U.mix(B.jy, B.ey, .62)); c.lineTo(U.mix(B.jx, B.ex, .78), U.mix(B.jy, B.ey, .78)); c.stroke(); c.lineCap = 'round';
    }
    D.disque(c, B.ex, B.ey, 2.25 * k); D.aplat(c, T.gants, 1.4);
  },
  torse(c, K) {
    const D = Dessin, p = K.perso, col = p.c, t = p.tenue, g = K.g, k = g.carrure, T = g.torse, P = K.P;
    c.save(); c.translate(P.hanche[0], P.hanche[1]); c.rotate(P.th);
    if (t.sac) { D.forme(c, q => D.rrect(q, -10.2 * k, -T * .8, 5.6, 10.5, 2), col.sac, col.sacO, 1.5, 1.2, -1); }
    const che = q => {
      q.beginPath(); q.moveTo(-4.4 * k, 2.6); q.quadraticCurveTo(-6.3 * k, -T * .5, -5.2 * k, -T + 2.5);
      q.quadraticCurveTo(-4.6 * k, -T - 1.3, -1.2, -T - 1.7); q.lineTo(2.2, -T - 1.3);
      q.quadraticCurveTo(5.6 * k, -T - .2, 6.1 * k, -T * .66); q.quadraticCurveTo(6.3 * k, -T * .3, 4.5 * k, -1.5);
      q.lineTo(4.9 * k, 3); q.quadraticCurveTo(0, 4.5, -4.4 * k, 2.6); q.closePath();
    };
    D.forme(c, che, col.haut, col.hautO, 0, 2.6, -1.4);
    if (!D.eclair) {
      c.save(); che(c); c.clip();
      if (t.empiecement) { c.fillStyle = col.haut2; c.fillRect(-12, -T - 3, 24, T * .37 + 3); c.fillStyle = 'rgba(21,12,46,.22)'; c.fillRect(-12, -T - 3, 12 - 3.4 * k, T * .37 + 3); }
      if (t.plastron) { c.fillStyle = col.haut2; D.rrect(c, -1.5, -T * .9, 9 * k, T * .62, 2.5); c.fill(); c.fillStyle = col.accent; c.fillRect(1.5 * k, -T * .62, 5 * k, 1.5); }
      c.fillStyle = col.hautO; c.fillRect(-12, 1, 24, 5);                             // ceinture du blouson
      if (t.bandes) { c.fillStyle = col.bandes; c.fillRect(-12, -T * .64 + .3, 24, 1.9); c.fillRect(-12, -3, 24, 1.7); }
      if (t.sangle) { c.strokeStyle = col.bottes; c.lineWidth = 2; c.beginPath(); c.moveTo(-4.5, -T - 1); c.lineTo(5.5 * k, -3.2); c.stroke(); }
      c.strokeStyle = 'rgba(21,12,46,.5)'; c.lineWidth = .8; c.beginPath(); c.moveTo(3.4, -T - 1); c.quadraticCurveTo(5 * k, -T * .5, 3.9 * k, 1); c.stroke();   // fermeture
      c.restore();
    }
    che(c); D.trait(c, 1.5);
    c.restore();
  },
  tete(c, K) {
    const D = Dessin, p = K.perso, col = p.c, t = p.tenue, P = K.P, co = t.coiffe;
    c.save(); c.translate(P.tete[0], P.tete[1]); c.rotate(P.ht); c.scale(K.g.tete, K.g.tete);
    if (p.dessineTete) { p.dessineTete(c, K); c.restore(); return; }
    if (co === 'integral') {
      D.forme(c, q => { q.beginPath(); q.moveTo(5.4, -1.5); q.quadraticCurveTo(5.4, -7, -.4, -7); q.quadraticCurveTo(-6.4, -7, -6.3, -.6); q.quadraticCurveTo(-6.2, 4.4, -3, 5.6); q.lineTo(3.4, 6); q.quadraticCurveTo(6, 4.4, 5.4, -1.5); q.closePath(); }, col.coiffe, col.coiffeO, 1.5, 1.8, -1.3);
      D.rrect(c, .4, -2.6, 5.4, 2.7, 1.1); D.aplat(c, col.visiere, 1.1);
      if (!D.eclair) { c.strokeStyle = col.coiffeO; c.lineWidth = .9; c.beginPath(); c.moveTo(-.6, 2); c.lineTo(4.6, 2.6); c.stroke(); }
      c.restore(); return;
    }
    if (co === 'court' || co === 'capuche') {            // cheveux derrière le crâne
      c.beginPath(); c.moveTo(-2, -5.6); c.lineTo(-6.2, -3.4); c.lineTo(-5.4, 0); c.lineTo(-6, 2.6); c.lineTo(-3, 2.4); c.closePath(); D.aplat(c, col.cheveux, 1.3);
    }
    D.forme(c, q => {
      q.beginPath(); q.moveTo(3.4, -3.6); q.quadraticCurveTo(4.6, -2.4, 4.3, -1.2); q.lineTo(5.9, .9); q.lineTo(4.5, 1.5); q.lineTo(4.7, 2.7);
      q.quadraticCurveTo(4.6, 5.2, 2.6, 5.5); q.quadraticCurveTo(-1, 5.4, -2.2, 3.2); q.quadraticCurveTo(-5, 2.6, -5, -1);
      q.quadraticCurveTo(-5, -5.8, 0, -5.8); q.quadraticCurveTo(2.6, -5.6, 3.4, -3.6); q.closePath();
    }, col.peau, col.peauO, 1.4, 1.5, -.8);
    if (!D.eclair) {
      if (t.barbe) { c.fillStyle = 'rgba(40,26,40,.28)'; c.beginPath(); c.moveTo(-1.8, 2.2); c.quadraticCurveTo(1.6, 2.4, 4.4, 2.2); c.quadraticCurveTo(4.4, 5, 2.6, 5.2); c.quadraticCurveTo(-.8, 5.2, -1.8, 2.2); c.fill(); }
      const ferme = K.ble > .4 || K.mort > .3;
      c.strokeStyle = c.fillStyle = D.ENCRE; c.lineCap = 'round';
      if (ferme) { c.lineWidth = .9; c.beginPath(); c.moveTo(2, -.7); c.lineTo(3.6, -1); c.stroke(); }
      else { D.ovale(c, 2.9, -.95, 1.0, .72, .1); c.fill(); c.fillStyle = '#fff'; c.fillRect(3.1, -1.4, .5, .5); }
      c.lineWidth = 1; c.beginPath(); c.moveTo(1.4, -2.5 - K.air * .3); c.lineTo(4.1, -2.1 + K.arme * .55); c.stroke();
      c.lineWidth = .8; c.beginPath(); c.moveTo(3.3, 3.25); c.lineTo(4.5, 3.1 + (ferme ? .5 : 0)); c.stroke();
    }
    if (co === 'casque') {
      D.forme(c, q => { q.beginPath(); q.moveTo(4.5, -3.0); q.quadraticCurveTo(4.3, -7.3, -.6, -7.2); q.quadraticCurveTo(-6.7, -7, -6.6, -.6); q.quadraticCurveTo(-6.5, 2.6, -5, 4); q.lineTo(-1.5, 4.3); q.quadraticCurveTo(-.3, 2.4, .4, .3); q.quadraticCurveTo(1.2, -2.2, 4.5, -3.0); q.closePath(); }, col.coiffe, col.coiffeO, 1.5, 1.9, -1.2);
      if (!D.eclair) { c.strokeStyle = col.echarpe; c.lineWidth = 1.3; c.lineCap = 'butt'; c.beginPath(); c.moveTo(3.5, -5.1); c.quadraticCurveTo(-1, -8.6, -5.7, -3.4); c.stroke(); c.lineCap = 'round'; }
      D.forme(c, q => { q.beginPath(); q.moveTo(.2, -5.4); q.quadraticCurveTo(4.6, -9.6, 8.2, -7.4); q.lineTo(7.4, -5.7); q.quadraticCurveTo(4.4, -7, 1.7, -3.9); q.closePath(); }, col.visiere, col.visiereO, 1.3, .8, .8);
      D.disque(c, .7, -3.6, 1.05); D.aplat(c, col.coiffeO, 1);
    } else if (co === 'court') {
      c.beginPath(); c.moveTo(3.9, -3.3); c.quadraticCurveTo(3.8, -6.9, -.4, -6.8); c.quadraticCurveTo(-5.9, -6.6, -5.7, -1); c.lineTo(-4.4, 1.6); c.lineTo(-3, .2); c.lineTo(-2.4, -2); c.lineTo(.4, -3.4); c.lineTo(2.2, -2.8); c.closePath(); D.aplat(c, col.cheveux, 1.4);
      D.disque(c, -1.5, .4, 1.1); D.aplat(c, col.peauO, .9);
    } else if (co === 'capuche') {
      D.forme(c, q => { q.beginPath(); q.moveTo(3.8, -4); q.quadraticCurveTo(2, -8, -2.5, -7.2); q.quadraticCurveTo(-7.8, -5.5, -6.6, 2); q.lineTo(-4.8, 6.4); q.lineTo(-.6, 6.2); q.quadraticCurveTo(-2.6, 1, .6, -2.4); q.closePath(); }, col.haut, col.hautO, 1.5, 1.6, -1);
    }
    if (t.perle && !D.eclair) { D.disque(c, co === 'casque' ? -2.3 : -1.5, co === 'casque' ? 2 : .5, .95); c.fillStyle = '#bff8ff'; c.fill(); }
    c.restore();
  },
  // point d'accroche de la perle (oreille), en coordonnées monde : pour y poser un halo
  oreille(K) { const P = K.P; return K.monde(P.tete[0] - 2, P.tete[1] + 1.5); },

  // dessine le corps K (coordonnées monde). Ne pose aucune lumière : c'est l'appelant qui gère liseré et halos.
  dessine(c, K) {
    const D = Dessin, p = K.perso, col = p.c, t = p.tenue, g = K.g, P = K.P, e = g.echelle;
    const sxx = K.face * (1 + (1 - K.sy) * .6);
    D.eclair = K.eclair > 0; D.cote = K.face;
    const entre = () => { c.save(); c.translate(K.x, K.y); c.scale(sxx * e, K.sy * e); if (K.rot) { c.translate(0, -30); c.rotate(K.rot); c.translate(0, 30); } };
    entre();
    this.bras(c, K, P.epB, P.bB, p.loin, false);
    this.jambe(c, K, P.hanche[0] - .8, P.hanche[1], P.jB, P.anB, p.loin, false);
    c.restore();
    if (K.rubans.length) { D.cote = 1; D.ruban(c, K.rubans[1], 3.4 * e, 4.6 * e, col.echarpeO, null, 1.4); D.ruban(c, K.rubans[0], 3.8 * e, 5.6 * e, col.echarpe, U.teinte(col.echarpe, '#ffffff', .35), 1.4); D.cote = K.face; }
    entre();
    this.jambe(c, K, P.hanche[0] + .8, P.hanche[1], P.jA, P.anA, col, true);
    this.torse(c, K);
    D.membre(c, [P.cou[0] + .4, P.cou[1] + .5, P.tete[0] - .5, P.tete[1] + 2.5], 3.7, col.peauO, null, 1.4);
    if (t.echarpe) D.forme(c, q => D.ovale(q, P.cou[0] - .1, P.cou[1] + .9, 5.3, 3.1, P.th - .12), col.echarpe, col.echarpeO, 1.4, 1, -1);
    else { D.ovale(c, P.cou[0] + .2, P.cou[1] + .6, 4.2, 2, P.th - .1); D.aplat(c, col.hautO, 1.3); }
    this.tete(c, K);
    const ad = K.armeDef;
    if (ad && ad.dessine) {
      c.save(); c.translate(P.bF.ex, P.bF.ey); c.rotate(P.ga); ad.dessine(c, K); c.restore();
      if (ad.prise === 2 || K.arme > .5) { D.disque(c, P.bB.ex, P.bB.ey, 2.1 * g.carrure); D.aplat(c, p.loin.gants, 1.3); }
    }
    this.bras(c, K, P.epF, P.bF, col, true);
    if (p.apres) p.apres(c, K);
    c.restore(); D.eclair = false; D.cote = 1;
  }
};
