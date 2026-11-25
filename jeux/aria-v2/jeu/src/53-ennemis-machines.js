'use strict';
// ───────── Machines : le Bélier (quadrupède, C), le Bourdon et le Guetteur (volants, B), la Tourelle (E) ─────────
const Machines = {
  // ── Bélier ── (origine aux pattes, x vers l'avant)
  CHASSIS: [-22, -25, -12, -31, 6, -33, 17, -28, 15, -17, -4, -14, -20, -16],
  CHASSIS_C: [-12, -31, 6, -33, 17, -28, 8, -27, -10, -26],
  CHASSIS_O: [-20, -16, -4, -14, 15, -17, 12, -20.5, -18, -19.5],
  FLANC: [-9, -25, 1, -26, 2, -20.5, -8, -19.5],
  QUEUE: [-21, -25, -29, -29, -28, -22, -21, -19],
  AILERON1: [-11, -30.5, -9, -39, -4, -31.6], AILERON2: [-2, -32, 1, -43, 6, -32.8], AILERON3: [7, -32.6, 10, -38, 13, -30],
  SOC: [-4, -7, 9, -5, 17, 4, 15, 13, 6, 15, -2, 7],                       // tête : un soc de charrue (origine : le cou)
  SOC_C: [-4, -7, 9, -5, 17, 4, 8, 2.5, -1, -1],
  DENTS: [15, 13, 13.4, 19, 11, 13.6, 9, 19.5, 6.6, 14.8, 4.6, 19, 2.4, 11.5],
  OEIL_B: [4.6, -1.2, 12, 1.4, 12.8, 3.8, 5.2, 1.2],
  SABOT: [-2.6, 0, -1.6, -4, 2.4, -4.4, 6.4, 0],
  patte(c, hx, hy, fx, fy, sens, haut, bas, o) {
    const E = EN;
    Dessin.ik(hx, hy, fx, fy - 3, 11.5, 12.5, sens, o);
    E.seg(c, hx, hy, o.jx, o.jy, 7.5, 4.6, haut); E.seg(c, o.jx, o.jy, o.ex, o.ey, 4.4, 2.6, bas);
    c.fillStyle = Dessin.T(E.C.nuit); c.fillRect(o.jx - 2.2, o.jy - 2.2, 4.4, 4.4);
    c.save(); c.translate(fx, fy); E.f(c, this.SABOT, E.C.nuit); c.restore();
  },
  belier(c, e) {
    const D = Dessin, E = EN, C = E.C, m = e.m, s = e.echelle * 1.25, et = e.etat;
    D.eclair = e.eclair > 0;
    const choc = m.choc || 0, th = (m.ph || 0) * U.TAU, charge = et === 'charge', w = U.borne(Math.abs(e.vx) / 60, 0, 1);
    const gr = et === 'gratte' ? 1 : 0, enc = et === 'encastre' ? Math.min(1, e.tEtat * 8) : 0;
    const A = charge ? 14 : 8, H = charge ? 9 : 4.5;
    // tour 3 : il respire à l'arrêt, se ramasse de plus en plus pendant l'annonce (et tremble à la fin), se cabre au départ de la charge, se débat une fois encastré
    const gk = gr ? .45 + .85 * Math.min(1, e.tEtat / .9) : 0, fin = gr && e.tEtat > .55 ? Math.sin(e.t * 55) * .7 : 0, r = (1 - w) * (1 - gr) * (1 - enc);
    const resp = Math.sin(e.t * 2.1 + e.x * .01) * r, cabre = charge ? Math.max(0, 1 - e.tEtat / .16) : 0, lutte = enc * Math.max(0, 1 - e.tEtat / 1.5) * Math.sin(e.t * 13);
    const by = Math.cos(th * (charge ? 1 : 2)) * (charge ? 2.2 : 1.2) * w + gk * 3.4 + enc * 3 - choc * 1.5 + resp * .8 - cabre * 3, bx = -gk * 5 - choc * 3 + enc * 3 + fin + lutte * 1.2, br = (charge ? .09 * Math.sin(th) - cabre * .16 : Math.sin(th) * .025 * w) + gk * -.1 + enc * .16 + choc * -.08 + lutte * .03;
    c.save(); c.translate(e.x, e.y); c.scale(s * e.face, s);
    // pieds : trot (diagonales) ou galop (avant ensemble, arrière ensemble)
    const p1 = th, p2 = th + (charge ? U.PI * .85 : U.PI);
    const grat = gr ? Math.sin(e.t * 26) * 6 : 0;
    const fax = 12 + bx + (gr ? 4 + grat : A * Math.cos(p1) * w + enc * 6), fay = gr ? -Math.max(0, Math.cos(e.t * 26)) * 3 : -Math.max(0, -Math.sin(p1)) * H * w;
    const fbx = 9 + bx + A * Math.cos(p1 + (charge ? .5 : U.PI)) * w + enc * 8, fby = -Math.max(0, -Math.sin(p1 + (charge ? .5 : U.PI))) * H * w;
    const rax = -17 + bx + A * Math.cos(p2) * w - enc * 4 + lutte * 4 - cabre * 3, ray = -Math.max(0, -Math.sin(p2)) * H * w;
    const rbx = -13 + bx + A * Math.cos(p2 + (charge ? .5 : U.PI)) * w - enc * 6, rby = -Math.max(0, -Math.sin(p2 + (charge ? .5 : U.PI))) * H * w;
    const pv = (x, y) => { },   // (réservé)
      cb = Math.cos(br), sb = Math.sin(br);
    // hanches dans le repère du corps incliné
    const hax = bx + 10 * cb + 19 * sb, hay = by - 21 + 10 * sb + 2 * (1 - cb), hrx = bx - 15 * cb, hry = by - 20 - 15 * sb;
    this.patte(c, hax - 3, hay, fbx, fby, 1, '#1b1926', '#1b1926', E._ik);
    this.patte(c, hrx + 3, hry, rbx, rby, 1, '#1b1926', '#1b1926', E._ik);
    c.save(); c.translate(bx, by); c.rotate(br);
    c.save(); c.translate(-24, -22); c.rotate(Math.sin(e.t * 3.1) * .14 * r + Math.sin(th) * .12 * w - gk * .35 + (charge ? .25 : 0) + lutte * .2); c.translate(24, 22); E.f(c, this.QUEUE, C.nuit); c.restore();       // la queue fouette, se dresse pendant l'annonce
    E.f(c, this.AILERON1, C.acierC); E.f(c, this.AILERON2, C.plaque); E.f(c, this.AILERON3, C.acierC);
    E.f(c, this.CHASSIS, C.acierM); E.f(c, this.CHASSIS_C, C.plaque); E.f(c, this.CHASSIS_O, C.acier); E.f(c, this.FLANC, C.ocre);
    if (!D.eclair) { c.fillStyle = C.nuit; c.fillRect(-7, -25, 1.6, 5.6); c.fillRect(-3.4, -25.4, 1.6, 5.6); c.fillStyle = C.signal; c.fillRect(-27.5, -26.4, 1.6, 4.2); }
    // cœur dorsal : trappe ouverte quand il est encastré (point faible blanc)
    if (enc > 0) { E.rect(c, -5.5, -34 - enc * 2, 6, 3, C.nuit); if (!D.eclair) { c.fillStyle = ((e.t * 12) | 0) % 2 ? '#ffffff' : C.chaud; c.beginPath(); c.arc(-2.5, -33.5 - enc, 2.8, 0, U.TAU); c.fill(); } }
    // tête
    c.save(); c.translate(16, -25); c.rotate((charge ? .3 - cabre * .5 : -.06) + gk * .36 + enc * .5 + Math.sin(e.t * 2.2) * .05 * (1 - w) + Math.cos(th * 2) * .05 * w - choc * .3 + lutte * .08 + resp * .03);
    E.f(c, this.DENTS, C.os); E.f(c, this.SOC, C.acierC); E.f(c, this.SOC_C, C.arete);
    E.f(c, this.OEIL_B, gr ? U.teinte(C.signal, C.blanc, Math.min(1, e.tEtat / .9)) : (enc ? C.acier : C.signal));
    c.restore(); c.restore();
    this.patte(c, hrx, hry, rax, ray, 1, C.acierM, C.acierC, E._ik);
    this.patte(c, hax, hay, fax, fay, 1, C.acierM, C.acierC, E._ik);
    c.restore(); D.eclair = false;
  },

  // ── Bourdon ── (origine : centre, x = nez)
  DARD: [-9, -2.5, -2, -4.6, 6, -3, 12, 0, 6, 3, -2, 4.2, -9, 2.2],
  DARD_C: [-9, -2.5, -2, -4.6, 6, -3, 12, 0, 4, -1, -8, -1],
  POINTE: [10, -1.4, 18.5, 0, 10, 1.4],
  AILE_H: [-2, -3.6, -13, -12, -8, -3], AILE_B: [-2, 3.6, -13, 11, -8, 3],
  bourdon(c, e) {
    const D = Dessin, E = EN, C = E.C, m = e.m, s = e.echelle * 1.2, et = e.etat;
    D.eclair = e.eclair > 0;
    const arme = et === 'arme', tr = arme ? (U.rv() - .5) * 1.6 * e.tEtat : 0;
    // tour 3 : il flotte et tangue en approche, replie ses ailes pendant le verrouillage, s'étire et crache une flamme en piqué
    const ka = arme ? Math.min(1, e.tEtat / .7) : 0, piq = et === 'pique', vol = arme || piq ? 0 : 1, dp = e.x * .013;
    c.save(); c.translate(e.x + tr, e.y - e.boite.h / 2 + tr + vol * Math.sin(e.t * 4.3 + dp) * 1.6); c.scale(s, s);
    let r = (m.rot || 0); const dos = Math.cos(r) < 0;
    c.rotate(r + vol * (dos ? -1 : 1) * (Math.sin(e.t * 2.7 + dp) * .09 + U.borne(e.vx * .0012, -.2, .2))); if (dos) c.scale(1, -1);
    if (piq) {
      c.scale(1.14, .88);
      if (!D.eclair) { const fl = 9 + 7 * Math.abs(Math.sin(e.t * 47)); c.fillStyle = C.chaud; c.beginPath(); c.moveTo(-9, -2.6); c.lineTo(-9 - fl, 0); c.lineTo(-9, 2.6); c.closePath(); c.fill(); c.fillStyle = C.blanc; c.beginPath(); c.moveTo(-9, -1.2); c.lineTo(-9 - fl * .5, 0); c.lineTo(-9, 1.2); c.closePath(); c.fill(); }
    } else if (ka > 0) c.translate(-2.2 * ka, 0);
    if (!piq) { E.seg(c, -1, -4, -1, -8.4, 1.4, 1, C.nuit); E.rotor(c, -1, -9, 10 - 2 * ka, e.t * (1 + 1.6 * ka)); }
    const pli = piq ? .5 : ka * .42, bat = vol * Math.sin(e.t * 9 + dp) * .06;
    c.save(); c.translate(-4 * pli, 0); c.scale(1 - .12 * pli, 1 - pli + bat); E.f(c, this.AILE_H, C.acierC); E.f(c, this.AILE_B, C.acier); c.restore();
    E.f(c, this.DARD, C.acierM); E.f(c, this.DARD_C, C.plaque); E.f(c, this.POINTE, C.os);
    E.rect(c, -8.4, -1.2, 3, 2.6, C.ocre);
    const cl = arme ? ((e.tEtat * (6 + e.tEtat * 22)) | 0) % 2 : (et === 'pique' ? 1 : 0);
    if (!D.eclair) { c.fillStyle = C.nuit; c.beginPath(); c.arc(3, 0, 3.4, 0, U.TAU); c.fill(); c.fillStyle = cl ? C.blanc : C.signal; c.beginPath(); c.arc(3, 0, 2.2, 0, U.TAU); c.fill(); }
    c.restore(); D.eclair = false;
  },

  // ── Guetteur ── (origine : centre)
  CAPOT: [-17, -4, -10, -11, 3, -13, 15, -8, 19.5, -2, 12, 1, -13, 1.5],
  CAPOT_C: [-10, -11, 3, -13, 15, -8, 6, -7.4, -9, -6.8],
  CAPOT_O: [-13, 1.5, 12, 1, 10, 5.6, 4, 9, -4, 8, -10, 5],
  CRETE: [-16, -4.6, -25, -10, -19.5, -1],
  ORBITE: [1, -3, 6, -6, 12, -4.4, 14.4, 1.6, 11, 7, 4.6, 8, .6, 3.6],
  guetteur(c, e) {
    const D = Dessin, E = EN, C = E.C, m = e.m, s = e.echelle, t = e.t, o = m.oeil || 0, choc = m.choc || 0;
    D.eclair = e.eclair > 0;
    c.save(); c.translate(e.x, e.y - e.boite.h / 2 + choc * 2); c.scale(s * e.face, s); c.rotate(U.borne(e.vx * e.face * .0016, -.3, .3) - choc * .3 + Math.sin(t * 1.3 + e.x * .01) * .045 * (1 - o) - o * .13 + (o > .7 ? Math.sin(t * 60) * .012 : 0));
    c.translate(0, Math.sin(t * 2.2 + e.x * .01) * 1.3 * (1 - o)); c.scale(1 - .05 * o + choc * .08, 1 + .06 * o - choc * .08);       // tour 3 : il flotte, se cabre et se tend pendant l'annonce, s'écrase au recul
    // filins de capteurs qui pendent et traînent
    c.strokeStyle = D.T(C.nuit); c.lineWidth = 1.1; c.lineCap = 'round';
    const tr = U.borne(-e.vx * e.face * .05, -7, 7);
    for (let i = 0; i < 3; i++) {
      const x0 = -9 + i * 5, lon = 13 + i * 4 - (i === 2 ? 5 : 0), sw = (Math.sin(t * 2.4 + i * 1.7) * 2.2 + tr) * (1 - .8 * o) + o * (i - 1) * 3.4;
      c.beginPath(); c.moveTo(x0, 5); c.quadraticCurveTo(x0 + sw * .3, 5 + lon * .6, x0 + sw, 5 + lon); c.stroke();
      if (!D.eclair) { c.fillStyle = C.signal; c.fillRect(x0 + sw - .8, 4.4 + lon, 1.6, 1.6); }
    }
    E.seg(c, -11, -10, -12.5, -14.5, 1.8, 1.4, C.nuit); E.seg(c, 8, -12, 9.5, -16, 1.8, 1.4, C.nuit);
    E.rotor(c, -12.5, -15.4, 10.5 + o, t * (1 + 1.4 * o)); E.rotor(c, 9.5, -16.8, 10.5 + o, t * (1 + 1.4 * o) + 1.3);
    E.f(c, this.CRETE, C.acier);
    E.f(c, this.CAPOT_O, C.acier); E.f(c, this.ORBITE, C.nuit);
    E.f(c, this.CAPOT, C.acierM); E.f(c, this.CAPOT_C, C.plaque);
    E.rect(c, -12, -3.4, 5.5, 2.2, C.ocre);
    // œil : iris, pupille fendue qui se resserre pendant l'annonce
    if (!D.eclair) {
      c.fillStyle = o > 0 ? U.teinte(C.bleu, '#ffffff', o * .7) : C.signal; c.beginPath(); c.arc(7.6, 1.6, 4.3 + o * .8, 0, U.TAU); c.fill();
      c.fillStyle = C.nuit; c.beginPath(); c.ellipse(8.2 + Math.sin(t * .9 + e.x * .02) * .9 * (1 - o), 1.6 + Math.sin(t * 1.7) * .5 * (1 - o), 1.5 - o * 1.1, 3.6, 0, 0, U.TAU); c.fill();       // la pupille fouille, puis se fige
    }
    c.restore(); D.eclair = false;
  },

  // ── Tourelle ── (origine : au sol, au centre)
  PIED: [-14, 0, -9, -5.5, 9, -5.5, 14, 0],
  BLOC: [-9, -6, 4, -7.6, 10.5, -3, 10.5, 3.6, 3, 6.4, -9, 5.2],
  BLOC_C: [-9, -6, 4, -7.6, 10.5, -3, 2, -2.4, -8, -2],
  CAISSE: [-8, -4.4, -15, -3.4, -15, 4.4, -8, 4.4],
  tourelle(c, e) {
    const D = Dessin, E = EN, C = E.C, m = e.m, s = e.echelle * 1.15, a = m.a || 0, choc = m.choc || 0, rec = m.recul || 0;
    D.eclair = e.eclair > 0;
    c.save(); c.translate(e.x, e.y); c.scale(s, s);
    { const k = e.etat === 'verrou' ? Math.min(1, e.tEtat / .6) : e.etat === 'rafale' ? 1 : 0; E.seg(c, -9, -4 + k, -15 - k * 2.5, 0, 2.4, 2, C.nuit); E.seg(c, 9, -4 + k, 15 + k * 2.5, 0, 2.4, 2, C.nuit); }       // les béquilles s'écartent
    E.f(c, this.PIED, C.acier); E.rect(c, -2.8, -25, 5.6, 20, C.acierM); E.rect(c, -2.8, -25, 2, 20, C.acierC); E.rect(c, -3.4, -15, 6.8, 3, C.ocre); E.rect(c, -4.4, -27.5, 8.8, 3.4, C.nuit);
    // tour 3 : en veille la tête balaie par à-coups ; au verrouillage elle se tasse sur son mât et vibre ; chaque tir la fait tanguer
    const ver = e.etat === 'verrou' ? Math.min(1, e.tEtat / .6) : e.etat === 'rafale' ? 1 : 0, veille = e.etat === 'veille' ? 1 : 0, bal = Math.sin(e.t * 1.1 + e.x * .01);
    c.translate(0, -29 + ver * 1.8 + rec * .6); const dos = Math.cos(a) < 0;
    c.rotate(a + (dos ? 1 : -1) * (choc * .25 + rec * .07) + veille * (bal > 0 ? 1 : -1) * Math.pow(Math.abs(bal), .35) * .05 + (e.etat === 'verrou' ? Math.sin(e.t * 70) * .012 * ver : 0)); if (dos) c.scale(1, -1);
    c.translate(-rec * 1.6, 0);
    E.f(c, this.CAISSE, C.acier);
    E.rect(c, 9 - rec * 3, -3.2, 14, 2.1, C.nuit); E.rect(c, 9 - rec * 3, 1.2, 14, 2.1, C.nuit); E.rect(c, 20 - rec * 3, -3.7, 3.4, 7.4, C.acierC);
    E.f(c, this.BLOC, C.acierM); E.f(c, this.BLOC_C, C.plaque);
    if (!D.eclair) { c.fillStyle = C.nuit; c.beginPath(); c.arc(3.4, 1, 3, 0, U.TAU); c.fill(); c.fillStyle = e.etat === 'verrou' ? C.blanc : C.signal; c.beginPath(); c.arc(3.8, 1, 1.9, 0, U.TAU); c.fill(); }
    c.restore(); D.eclair = false;
  },
  // v = 0 : éclatement (éclats partout) · 1 : court-circuit (gerbes d'étincelles, explosions en chaîne) · 2 : carcasse (gros morceaux, colonne de fumée)
  _v: 0,
  fin(e, x, y, n, taille, col, l) {
    const v = this._v = (this._v + 1 + ((U.rv() * 2) | 0)) % 3, E = EN;
    if (v === 0) { E.epave(x, y, n, taille, col); E.etincelles(x, y, -U.PI / 2, 6, '#ffd9a0', .9); }
    else if (v === 1) {
      E.epave(x, y, Math.max(2, n >> 1), taille * .8, col);
      E.etincelles(x - l, y, -U.PI * .7, 10, '#bfe9ff', 1.2); E.etincelles(x + l, y, -U.PI * .3, 10, '#ffd9a0', 1.2); E.etincelles(x, y - 4, -U.PI / 2, 8, '#ffffff', 1.5);
      E.boum(x - l * .8, y - 3, .45, .07); E.boum(x + l * .7, y + 2, .5, .16); E.boum(x, y - 6, .55, .27);
    } else { E.epave(x, y, Math.max(2, (n / 3) | 0), taille * 1.7, col); E.epave(x, y, 2, taille * 1.2, '#1b1926'); E.fumee(x, y, 6, taille * 2.6); E.fumee(x, y - 12, 3, taille * 2); E.boum(x, y - 2, .5, .2); }
    return v;
  },
  CHARGE: { vitesse: 0 },
  BLEUE: { vitesse: 180, degats: 12, couleur: '#5aa8ff', rayon: 5.4, portee: 720 },
  BLEUE_G: { vitesse: 230, degats: 12, couleur: '#5aa8ff', rayon: 6.2, portee: 760 },
  RAFALE: { vitesse: 340, degats: 7, couleur: '#ff8a2a', rayon: 4, portee: 580 }
};

// ── Bélier : rôde, gratte le toit (bande rouge au sol 0,9 s), charge en ligne droite (30, imparable), s'encastre 1,5 s (point faible ×2) ──
Ennemis.def('belier', {
  nom: 'Bélier', famille: 'C', pv: 160, boite: { l: 46, h: 36 }, vitesse: 80, masse: 4, score: 300, ferraille: 10, special: 4, explose: 1.5, rayonDessin: 62, entree: .8,
  init(e) { e.etat = 'rode'; e.m.attente = 1 + U.r() * .6; e.m.dir = e.face; e.m.tg = 0; },
  ia(e, dt, o) {
    const m = e.m, J = Joueur, d = Math.abs(o.dx(e)); e.tEtat += dt;
    m.ph = (m.ph || 0) + e.vx * e.face * dt / (e.etat === 'charge' ? 62 : 34);
    if (e.etat === 'rode') {
      o.regarde(e); m.attente -= dt;
      if (d > 270) o.marche(e, e.face, e.def.vitesse, dt); else if (d < 150) o.marche(e, -e.face, 60, dt); else o.freine(e, dt);
      if (m.attente <= 0 && e.auSol && e.pf && o.peutAttaquer(e) && Math.abs(J.y - e.y) < 70) {
        const p = e.pf, dir = e.face;
        m.xFin = dir > 0 ? Math.min(p.x + p.l - 30, EN.droite(), e.x + 540) : Math.max(p.x + 30, EN.gauche(), e.x - 540);
        if (Math.abs(m.xFin - e.x) > 70) { m.dir = dir; e.etat = 'gratte'; e.tEtat = 0; EN.bande(e.x, m.xFin, e.y, .9, dir); Sons.joue('alerte'); }
        else m.attente = .4;
      }
    } else if (e.etat === 'gratte') {
      o.freine(e, dt); e.alerte = 1; m.tg -= dt;
      if (m.tg <= 0) { m.tg = .07; EN.etincelles(e.x + e.face * 26, e.y - 1, e.face > 0 ? U.PI * 1.15 : -.15 * U.PI, 2, '#ffc070', .7); }
      if (e.tEtat >= .9) { e.etat = 'charge'; e.tEtat = 0; m.porte = false; Sons.joue('tirEnnemi'); }
    } else if (e.etat === 'charge') {
      e.vx = m.dir * 450; e.alerte = 1;
      if (!m.porte && Math.abs(J.x - (e.x + m.dir * 14)) < 30 && J.y > e.y - 40 && J.y < e.y + 20 && J.touche(30, m.dir, true, null)) m.porte = true;
      m.tg -= dt; if (m.tg <= 0) { m.tg = .05; Particules.gerbe(e.x - m.dir * 16, e.y, 2, -m.dir, .9); }
      if ((e.x - m.xFin) * m.dir >= 0 || e.tEtat > 1.5 || e.mur || !e.auSol) {
        e.vx = 0; e.etat = 'encastre'; e.tEtat = 0; Monde.secousse(.34); Monde.gel(.04); Sons.joue('impact');
        EN.etincelles(e.x + m.dir * 30, e.y - 8, m.dir > 0 ? U.PI : 0, 16, '#ffd9a0', 1.2); Particules.gerbe(e.x + m.dir * 26, e.y, 9, -m.dir, 1.4); EN.fumee(e.x + m.dir * 24, e.y - 10, 3, 8);
      }
    } else if (e.etat === 'encastre') {
      o.freine(e, dt); m.tg -= dt;
      if (m.tg <= 0) { m.tg = .22; EN.fumee(e.x - e.face * 3, e.y - 44, 1, 5, '#3a3148'); }
      if (e.tEtat >= 1.5) { e.etat = 'rode'; e.tEtat = 0; m.attente = .9 + U.r() * .5; }
    }
  },
  pare(e, degats) { if (e.etat === 'encastre') { e.pv -= degats; Particules.texte(e.x, e.y - 62, '×2', '#ffffff', 10); } return false; },
  surCoup(e) { e.m.choc = 1; },
  surMort(e) {
    const y = e.y - 22;
    Machines.fin(e, e.x, y, 9, 4.6, '#37344a', 18); EN.epave(e.x, y, 3, 3.4, '#c08a2c'); EN.epave(e.x + e.face * 20, y, 3, 3, '#d4cdc2');
    EN.boum(e.x - e.face * 18, y - 4, .8, .12); EN.boum(e.x + e.face * 16, y + 4, .9, .26); EN.fumee(e.x, y, 5, 12);
  },
  dessine(c, e) { Machines.belier(c, e); },
  lumiere(e, L) {
    if (e.mort) return;
    const s = e.echelle * 1.25, gr = e.etat === 'gratte' ? e.tEtat / .9 : 0, ox = e.x + e.face * 27 * s, oy = e.y - 24 * s;
    if (e.etat !== 'encastre') { L.halo(ox, oy, (7 + 14 * gr) * s, gr > 0 ? '#ffb060' : '#ff5a36', .65 + .35 * gr); if (!EN.enPlanche) Decors.refletLumiere(ox, e.y - 4, 20, '#ff5a36', .5); }
    else if (((e.t * 12) | 0) % 2) L.halo(e.x - e.face * 3 * s, e.y - 35 * s, 16, '#ffffff', .8);
    L.halo(e.x - e.face * 27 * s, e.y - 24 * s, 5 * s, '#ff5a36', .5);
    if (e.etat === 'charge') L.rayon(e.x - e.face * 20, e.y - 26, e.x - e.face * 64, e.y - 26, 5, '#ff5a36', .35, false);
  }
});

// ── Bourdon : drone-obus. Se place, verrouille (bip et clignotement 0,7 s, trajectoire figée à 0,45 s), pique en ligne droite et explose (20) ──
Ennemis.def('bourdon', {
  nom: 'Bourdon', famille: 'B', pv: 15, vol: true, boite: { l: 22, h: 16 }, masse: .5, score: 60, ferraille: 1, special: 1, explose: .85, rayonDessin: 30, entree: .5,
  init(e) { const m = e.m; m.cote = e.x > Joueur.x ? 1 : -1; m.attente = .8 + U.r() * 1.2; m.h = 96 + U.r() * 44; m.rot = e.face > 0 ? .3 : U.PI - .3; m.ang = m.rot; e.etat = 'approche'; m.bip = 0; },
  ia(e, dt, o) {
    const m = e.m, J = Joueur, cy = e.y - e.boite.h / 2; e.tEtat += dt;
    if (e.etat === 'approche') {
      const cx = J.x + m.cote * (150 + Math.sin(e.t * .9 + m.h) * 30), ty = Monde.cam.sol - m.h + Math.sin(e.t * 3.1 + m.h) * 7;
      e.vx = U.vers(e.vx, U.borne((cx - e.x) * 2.4, -200, 200), 3.4, dt); e.vy = U.vers(e.vy, U.borne((ty - e.y) * 3, -160, 160), 4, dt);
      o.regarde(e); m.rot += U.ecartAngle(m.rot, e.face > 0 ? .3 : U.PI - .3) * Math.min(1, dt * 8); m.attente -= dt;
      if (m.attente <= 0 && o.peutAttaquer(e) && Math.abs(o.dx(e)) < 260) { e.etat = 'arme'; e.tEtat = 0; m.bip = 0; }
    } else if (e.etat === 'arme') {
      e.alerte = 1;
      if (e.tEtat < .45) m.ang = Math.atan2((J.y - 26) - cy, J.x - e.x);
      m.rot += U.ecartAngle(m.rot, m.ang) * Math.min(1, dt * 14);
      e.vx = U.vers(e.vx, -Math.cos(m.ang) * 34, 6, dt); e.vy = U.vers(e.vy, -Math.sin(m.ang) * 34, 6, dt);
      m.bip -= dt; if (m.bip <= 0) { m.bip = Math.max(.07, .24 - e.tEtat * .25); Sons.joue('alerte'); }
      if (e.tEtat >= .7) { e.etat = 'pique'; e.tEtat = 0; m.rot = m.ang; Sons.joue('tirEnnemi'); }
    } else if (e.etat === 'pique') {
      e.vx = Math.cos(m.ang) * 540; e.vy = Math.sin(m.ang) * 540; e.alerte = 1;
      const d = Math.hypot(J.x - e.x, (J.y - 28) - cy);
      const touche = d < 22 && J.vivant, sol = Monde.plein(e.x, cy + 5) || cy > EN.sol(e.x, cy - 60) - 5;
      if (touche || sol || e.tEtat > 1.3) {
        if (d < 36 && J.vivant) J.touche(20, Math.sign(J.x - e.x) || 1, false, null);
        if (sol) Particules.gerbe(e.x, EN.sol(e.x, cy - 60), 8, 0, 1.3);
        Ennemis.tue(e, Math.sign(e.vx) || 1);
      }
    }
  },
  surCoup(e) { e.m.choc = 1; },
  surMort(e) { Machines.fin(e, e.x, e.y - 8, 3, 2.6, '#514e69', 6); },
  dessine(c, e) { Machines.bourdon(c, e); },
  lumiere(e, L) {
    if (e.mort) return;
    const m = e.m, cy = e.y - e.boite.h / 2, cx = e.x + Math.cos(m.rot) * 3.6, oy = cy + Math.sin(m.rot) * 3.6;
    if (e.etat === 'arme') {
      const cl = ((e.tEtat * (6 + e.tEtat * 22)) | 0) % 2;
      L.halo(cx, oy, 9 + 12 * cl, '#ff8a2a', .7 + .3 * cl);
      EN.annonce(L, e.x, cy, m.ang, e.tEtat / .7, '#ff8a2a', 360);
    } else if (e.etat === 'pique') {
      L.halo(cx, oy, 16, '#ffb060', 1); L.rayon(e.x, cy, e.x - Math.cos(m.ang) * 46, cy - Math.sin(m.ang) * 46, 4, '#ff8a2a', .7, true);
    } else L.halo(cx, oy, 7, '#ff5a36', .6);
  }
});

// ── Guetteur : plane, son œil vire au bleu (0,6 s) puis lâche une boule bleue lente (12), renvoyable ──
Ennemis.def('guetteur', {
  nom: 'Guetteur', famille: 'B', pv: 30, vol: true, boite: { l: 32, h: 22 }, masse: .7, score: 80, ferraille: 3, explose: 1, rayonDessin: 40,
  init(e) { const m = e.m; m.cote = e.x > Joueur.x ? 1 : -1; m.attente = 1 + U.r(); m.oeil = 0; m.vise = 0; m.h = 84 + U.r() * 34; },
  ia(e, dt, o) {
    const m = e.m, J = Joueur, gros = e.boss;
    if (gros && e.t % 6 < dt) m.cote = -m.cote;
    const cx = J.x + m.cote * (gros ? 170 : 150), cy = Monde.cam.sol - m.h * (gros ? .9 : 1) + Math.sin(e.t * 2.1) * 8;
    e.vx = U.vers(e.vx, U.borne((cx - e.x) * 2.2, -170, 170), 3, dt); e.vy = U.vers(e.vy, U.borne((cy - e.y) * 3, -140, 140), 4, dt);
    o.regarde(e); m.attente -= dt;
    if (m.vise > 0) {
      m.vise -= dt; m.oeil = 1 - m.vise / .6; e.alerte = 1;
      if (m.vise <= 0) {
        const s = e.echelle, bx = e.x + e.face * 8 * s, by = e.y - e.boite.h / 2 + 3 * s, a = Math.atan2((J.y - 28) - by, J.x - bx), r = gros ? Machines.BLEUE_G : Machines.BLEUE;
        if (gros) { for (let i = -1; i <= 1; i++) EN.tire(bx, by, a + i * .22, r); } else EN.tire(bx, by, a, r);
        m.attente = gros ? 1.5 : 2; m.oeil = 0; m.choc = .5;
      }
    } else if (m.attente <= 0 && o.peutAttaquer(e)) { m.vise = .6; Sons.joue('alerte'); }
  },
  surCoup(e) { e.m.choc = 1; },
  surMort(e) { const y = e.y - 10; Machines.fin(e, e.x, y, 5, 3.2 * e.echelle, '#37344a', 11 * e.echelle); EN.boum(e.x + 8, y + 6, .6 * e.echelle, .14); if (e.boss) { EN.boum(e.x - 26, y - 8, 1.4, .2); EN.boum(e.x + 30, y + 10, 1.6, .42); EN.epave(e.x, y, 10, 6, '#514e69'); } },
  dessine(c, e) { Machines.guetteur(c, e); },
  lumiere(e, L) {
    if (e.mort) return;
    const s = e.echelle, ox = e.x + e.face * 7.6 * s, oy = e.y - e.boite.h / 2 + 1.6 * s, o = e.m.oeil || 0;
    L.halo(ox, oy, (9 + o * 17) * s, o > 0 ? '#5aa8ff' : '#ff5a36', .75 + o * .25);
    if (EN.enPlanche) return;
    const sol = Monde.cam.sol, bx = e.x + e.face * 40 + Math.sin(e.t * 1.3) * 30;
    L.rayon(ox, oy + 4, bx, sol, 5 * s, o > 0 ? '#5aa8ff' : '#ff7a4a', .09, false); Decors.refletLumiere(bx, sol - 2, 26 * s, '#ff7a4a', .5);
  }
});

// ── Tourelle : pivote, point de visée toujours visible ; verrouille 0,6 s (figée à 0,42 s) puis rafale de 4 (7 chacune) ──
Ennemis.def('tourelle', {
  nom: 'Tourelle', famille: 'E', pv: 60, boite: { l: 24, h: 40 }, vitesse: 0, masse: 60, score: 150, ferraille: 6, explose: 1.2, rayonDessin: 50, entree: .7,
  init(e) { const m = e.m; m.a = e.face > 0 ? .2 : U.PI - .2; m.attente = .6; m.recul = 0; e.etat = 'veille'; },
  bouche(e) { const s = e.echelle * 1.15, a = e.m.a; EN.px = e.x + Math.cos(a) * 23 * s; EN.py = e.y - 29 * s + Math.sin(a) * 23 * s; },
  ia(e, dt, o) {
    const m = e.m, J = Joueur, s = e.echelle * 1.15, py = e.y - 29 * s; e.tEtat += dt;
    const cible = Math.atan2((J.y - 28) - py, J.x - e.x), ec = U.ecartAngle(m.a, cible), d = Math.hypot(J.x - e.x, J.y - 28 - py);
    if (m.recul > 0) m.recul = Math.max(0, m.recul - dt * 9);
    if (e.etat === 'veille') {
      m.a += U.borne(ec, -2.6 * dt, 2.6 * dt); m.attente -= dt;
      if (m.attente <= 0 && Math.abs(ec) < .12 && d < 470 && o.peutAttaquer(e)) { e.etat = 'verrou'; e.tEtat = 0; Sons.joue('alerte'); }
    } else if (e.etat === 'verrou') {
      e.alerte = 1; if (e.tEtat < .42) m.a += U.borne(ec, -1.3 * dt, 1.3 * dt);
      if (e.tEtat >= .6) { e.etat = 'rafale'; e.tEtat = 0; m.n = 4; m.c = 0; }
    } else if (e.etat === 'rafale') {
      m.c -= dt;
      if (m.c <= 0 && m.n > 0) { e.def.bouche(e); EN.tire(EN.px, EN.py, m.a + (U.r() - .5) * .07, Machines.RAFALE); m.recul = 1; m.n--; m.c = .1; }
      if (m.n <= 0 && e.tEtat > .65) { e.etat = 'veille'; e.tEtat = 0; m.attente = 1.4; }
    }
  },
  surCoup(e) { e.m.choc = 1; },
  surMort(e) { const y = e.y - 30; Machines.fin(e, e.x, y, 6, 3.6, '#37344a', 9); EN.etincelles(e.x, e.y - 12, -U.PI / 2, 14, '#ffd9a0', 1.1); EN.boum(e.x, e.y - 10, .7, .16); EN.fumee(e.x, e.y - 12, 4, 9); },
  dessine(c, e) { Machines.tourelle(c, e); },
  lumiere(e, L) {
    if (e.mort) return;
    const m = e.m; e.def.bouche(e); const x = EN.px, y = EN.py;
    if (e.etat === 'verrou') EN.annonce(L, x, y, m.a, e.tEtat / .6);
    else L.rayon(x, y, x + Math.cos(m.a) * 300, y + Math.sin(m.a) * 300, .8, '#ff5a36', .22, false);     // visée permanente
    L.halo(e.x + Math.cos(m.a) * 4, e.y - 29 * e.echelle * 1.15 + Math.sin(m.a) * 4, 7, '#ff5a36', .6);
  }
});
