'use strict';
// ───────── Famille A — les Vigiles d'Hélianthe : le Tireur (humain armé) et le Porte-bouclier (lourd à bouclier) ─────────
// Corps articulé propre aux ennemis (adulte, 6 têtes, 62 unités), dessiné en aplats anguleux sans contour.
// Repère local : origine aux pieds, x vers l'avant, y vers le bas.
const Vigiles = {
  TORSE: [-4.6, 2.5, -5.6, -9, -6.8, -19.5, -2, -22.5, 4.5, -21.5, 7, -14, 5, -5.5, 5, 2.5],
  PLASTRON: [.5, -20.5, 4.8, -20, 6.4, -14, 4.4, -7, 1, -8.5],
  DOS: [-4.6, 2.5, -5.6, -9, -6.8, -19.5, -4, -21, -2.6, -8, -2, 2.5],
  EPAULE: [-4.4, -2.6, 1, -4.8, 5.2, -1.6, 3.6, 3.6, -3.2, 3],
  BOTTE: [-3.2, 0, -3.4, -4.6, 1.2, -5.2, 3.5, -2.6, 7.6, -1.4, 7.8, 0],
  GENOU: [-2.4, -2.8, 2.6, -2.2, 3, 2.4, -1.6, 3],
  // têtes (origine : centre du crâne)
  CASQUE_T: [-5.2, -3.8, -2, -6.2, 3.2, -5.6, 5.8, -2, 5.2, 2.2, 2.2, 5.6, -2.8, 5, -5.4, 1.2],
  CASQUE_T_C: [-2, -6.2, 3.2, -5.6, 5.8, -2, 1, -2.6, -3.6, -3.4],
  MENTON_T: [.5, 1.2, 5.3, 1.7, 2.2, 5.6, -1, 5],
  FENTE_T: [.8, -2.3, 5.9, -1.9, 5.6, -.2, 1.2, -.4],
  CASQUE_B: [-6, -4, -4, -6.6, 4, -6.6, 6.8, -3.6, 6.4, 2.6, 3, 6, -3.6, 5.6, -6.3, 1.5],
  CASQUE_B_C: [-4, -6.6, 4, -6.6, 6.8, -3.6, 1, -3.4, -5, -3.6],
  // carabine longue à silencieux (origine : poignée, x le long du canon)
  CROSSE: [-11.5, -2.8, -3, -3.8, -3, 1.2, -11.5, 2.8],
  BOITIER: [-4, -5.2, 12, -5.2, 12, -1.2, 3, -.6, 2, 4.2, -2, 4.2, -2.6, -.6, -4, -.6],
  CHARGEUR: [4, -1, 8, -1, 9.6, 5.2, 6.2, 5.8],
  // bouclier (origine : son centre)
  PAVOIS: [-6, -27, 5, -23, 8.4, -2, 6, 21, -5, 26, -8.4, 0],
  PAVOIS_C: [-4.2, -24.6, 4, -21.6, 6.4, -2.4, 0, -1.2, -6.4, -1],
  PAVOIS_O: [-8.4, 0, 0, -1.2, 6.4, -2.4, 8.4, -2, 6, 21, -5, 26],
  BANDE: [-7.8, 3.2, 7.9, 1.2, 7.4, 6.8, -7.2, 9.2],
  HUBLOT: [-2.2, -17.6, 4.6, -16, 4.9, -13.4, -2, -14.6],

  jambe(c, hx, hy, fx, fy, k, cuisse, tibia, botte) {
    const E = EN, o = E._ik, lift = -fy;
    Dessin.ik(hx, hy, fx - 1, fy - 3.4, 13.6, 13.4, -1, o);
    E.seg(c, hx, hy, o.jx, o.jy, 7.4 * k, 5.6 * k, cuisse);
    E.seg(c, o.jx, o.jy, o.ex, o.ey, 5.4 * k, 3.9 * k, tibia);
    c.save(); c.translate(o.jx, o.jy); c.rotate(Math.atan2(o.ey - o.jy, o.ex - o.jx) - 1.57); c.scale(k, k); E.f(c, this.GENOU, botte); c.restore();
    c.save(); c.translate(fx, fy); c.rotate(Math.min(.7, lift * .09)); c.scale(k, 1); E.f(c, this.BOTTE, botte); c.restore();
  },
  bras(c, o, k, haut, bas, gant) {
    const E = EN;
    E.seg(c, o.x0, o.y0, o.jx, o.jy, 5.6 * k, 4.6 * k, haut);
    E.seg(c, o.jx, o.jy, o.ex, o.ey, 4.6 * k, 3.6 * k, bas);
    c.fillStyle = Dessin.T(gant); c.fillRect(o.ex - 2.2, o.ey - 2.2, 4.4, 4.4);
  },
  _b1: { x0: 0, y0: 0, jx: 0, jy: 0, ex: 0, ey: 0 }, _b2: { x0: 0, y0: 0, jx: 0, jy: 0, ex: 0, ey: 0 },

  // dessin complet ; S = fiche de style (constante) de l'ennemi
  dessine(c, e, S) {
    const D = Dessin, E = EN, C = E.C, m = e.m, s = e.echelle * S.ech, k = S.car;
    D.eclair = e.eclair > 0;
    const mort = e.mort, km = mort ? Math.min(1, e.tMort / .38) : 0;
    const w = mort ? 0 : U.borne(Math.abs(e.vx) / 45, 0, 1), sens = e.vx * e.face < -4 ? -1 : 1;
    const th = (m.ph || 0) * U.TAU, vise = mort ? 0 : (m.vise || 0), choc = mort ? 0 : (m.choc || 0), a = m.angV || 0, bas = m.bas || 0;
    const hx = -choc * 2.4 - bas * 3, hy = -27 + 1.1 * Math.cos(2 * th) * w + 2.2 * vise * (1 - w) + choc * 1.4 + bas * 5;
    const lean = .11 * w * sens + .1 * vise - choc * .34 + bas * .2 + Math.sin(e.t * 1.7) * .012;
    const ecart = S.bouclier ? 5 : 3.5 * vise;
    const ax = U.mix(4.5 + ecart, hx + 10 * Math.cos(th), w), ay = -U.mix(0, Math.max(0, -Math.sin(th)) * 6, w);
    const bx = U.mix(-5 - ecart, hx - 10 * Math.cos(th), w) - 4 * km, by = -U.mix(0, Math.max(0, Math.sin(th)) * 6, w);
    const sx = hx + Math.sin(lean) * 20, sy = hy - Math.cos(lean) * 20;
    const tx = sx + Math.sin(lean * .5 - choc * .5) * 8.6 + .8, ty = sy - 8.4 + choc;
    const b1 = this._b1, b2 = this._b2;
    // arme ou bouclier : position de la main proche
    let gx, gy, ga = 0, cg = 1, sg = 0, px = 0, py = 0, pr = 0;
    if (S.bouclier) {
      const ouv = m.ouv || 0, pou = m.pousse || 0;
      px = sx + 9.5 + pou * 11 - ouv * 5 - choc * 2; py = sy + 9 + ouv * 15; pr = ouv * .95 - pou * .12 + choc * .1;
      gx = px - 3; gy = py - 5;
    } else {
      ga = U.mix(S.repos, a, vise); cg = Math.cos(ga); sg = Math.sin(ga);
      const rec = m.recul || 0;
      gx = U.mix(sx + 5.5, sx + 9.5 * Math.cos(a) - choc * 3, vise) - rec * 2.4 * cg; gy = U.mix(sy + 13, sy + 2.6 + 9.5 * Math.sin(a), vise) - rec * 2.4 * sg;
    }
    if (mort) { gx = sx - 5; gy = sy - 12; }
    D.ik(sx - 1.5, sy + 1.6, gx, gy, 9.6, 9.6, 1, b1); b1.x0 = sx - 1.5; b1.y0 = sy + 1.6;
    let fx, fy;
    if (S.bouclier) { const ch = m.charge || 0; fx = sx - 5 - ch * 3; fy = sy + 12 - ch * 15; }
    else { fx = gx + cg * S.garde + sg; fy = gy + sg * S.garde - cg; }
    if (mort) { fx = sx - 9; fy = sy - 6; }
    D.ik(sx + 2.4, sy + 1.4, fx, fy, 9.6, 9.6, 1, b2); b2.x0 = sx + 2.4; b2.y0 = sy + 1.4;
    // repères monde pour l'IA et les lumières
    const F = e.face * s, rot = mort ? -1.48 * km * (m.chute || 1) : 0;
    if (!S.bouclier) { const lx = gx + cg * S.bouche[0] - sg * S.bouche[1], ly = gy + sg * S.bouche[0] + cg * S.bouche[1]; m.bx = e.x + F * lx; m.by = e.y + s * ly; }
    const cr = Math.cos(rot), sr = Math.sin(rot), ox = tx + 3.4, oy = ty - 1.2;
    m.tx = e.x + F * (ox * cr - oy * sr); m.ty = e.y + s * (ox * sr + oy * cr - 3 * km);

    c.save(); c.translate(e.x, e.y); c.scale(F, s);
    if (mort) { c.translate(0, -3 * km); c.rotate(rot); }
    // plan lointain
    if (S.bouclier && !mort) {            // matraque dans la main lointaine
      const ch = m.charge || 0, an = -1.9 + ch * .5;
      E.seg(c, fx, fy, fx + Math.cos(an) * 17, fy + Math.sin(an) * 17, 2.2, 2.2, ch > 0 ? U.teinte(S.loin, C.chaud, ch) : S.loin);
    }
    this.bras(c, b2, k, S.loin, S.loin, C.nuit);
    this.jambe(c, hx - 1, hy, bx, by, k, S.loin, S.loin, C.nuit);
    if (S.pan) {                           // pan de manteau rigide, derrière la hanche
      const sw = U.borne(e.vx * e.face * .012, -.6, 1) + Math.sin(e.t * 2.3) * .1;
      c.beginPath(); c.moveTo(hx - 4.4, hy - 6); c.lineTo(hx - 9 - sw * 7, hy + 13 - sw * 3); c.lineTo(hx - 3 - sw * 4, hy + 16.5); c.lineTo(hx + 1.5, hy + 1); c.closePath(); c.fillStyle = D.T(S.pan); c.fill();
    }
    this.jambe(c, hx + 1, hy, ax, ay, k, S.bas, S.basC, S.botte);
    // torse
    c.save(); c.translate(hx, hy); c.rotate(lean); c.scale(k, 1);
    E.f(c, this.TORSE, S.haut); E.f(c, this.PLASTRON, S.hautC); E.f(c, this.DOS, S.hautO);
    E.rect(c, -4.8, -.6, 9.8, 2.4, C.nuit);
    if (!D.eclair) { c.fillStyle = C.signal; c.fillRect(2.2, -.2, 2.2, 1.3); c.fillStyle = S.marque; c.fillRect(1.6, -18.6, 3.6, 1.6); }
    c.restore();
    E.seg(c, sx + .3, sy - 1, tx - .6, ty + 3, 4.2, 3.8, C.nuit);
    // tête
    c.save(); c.translate(tx, ty); c.rotate(lean * .4 - choc * .45 + (vise ? a * .25 : 0));
    S.tete(c, e, this);
    c.restore();
    // arme, bras proche, épaulière
    if (!S.bouclier && !mort) { c.save(); c.translate(gx, gy); c.rotate(ga); S.arme(c, e, this); c.restore(); }
    this.bras(c, b1, k, S.haut, S.hautO, C.nuit);
    c.save(); c.translate(sx - .6, sy + 1); c.rotate(lean); c.scale(k * 1.12, k * 1.12); E.f(c, this.EPAULE, S.marque); c.restore();
    if (S.bouclier && !mort) {
      c.save(); c.translate(px, py); c.rotate(pr);
      const ec = m.eclatB || 0, ch = m.charge || 0;
      E.f(c, this.PAVOIS, ec > 0 ? U.teinte(C.plaque, '#ffffff', ec) : C.plaque); E.f(c, this.PAVOIS_O, C.acierC); E.f(c, this.PAVOIS_C, ec > 0 ? U.teinte(C.arete, '#ffffff', ec) : C.arete);
      E.f(c, this.BANDE, C.ocre);
      if (!D.eclair) { c.fillStyle = C.nuit; c.fillRect(-7.4, 4.4, 3, 2.6); c.fillRect(-1.4, 3.6, 3, 2.6); c.fillRect(4.4, 2.8, 3, 2.6); }
      E.f(c, this.HUBLOT, ch > 0 ? U.teinte(C.signal, C.blanc, ch) : C.signal);
      c.restore();
    }
    c.restore(); D.eclair = false;
  },
  teteTireur(c, e, V) {
    const E = EN, C = E.C;
    E.seg(c, -3, -5, -6.4, -12.5, 1.1, .5, C.acierC);
    E.f(c, V.CASQUE_T, C.acier); E.f(c, V.CASQUE_T_C, C.acierC); E.f(c, V.MENTON_T, C.nuit);
    if (!e.mort || (e.tMort < .5 && ((e.tMort * 26) | 0) % 2)) E.f(c, V.FENTE_T, e.etat === 'vise' ? C.chaud : C.signal);
  },
  teteBouclier(c, e, V) {
    const E = EN, C = E.C;
    E.f(c, V.CASQUE_B, C.acier); E.f(c, V.CASQUE_B_C, C.acierM);
    E.rect(c, 2.6, -6.6, 4.6, 1.5, C.nuit);
    if (!Dessin.eclair && (!e.mort || (e.tMort < .5 && ((e.tMort * 26) | 0) % 2))) { c.fillStyle = C.signal; c.fillRect(2.6, -2.4, 1.1, 3.4); c.fillRect(4.3, -2.3, 1.1, 3.4); c.fillRect(6, -2.2, .8, 3.2); }
  },
  carabine(c, e, V) {
    const E = EN, C = E.C;
    E.f(c, V.CROSSE, C.nuit); E.f(c, V.CHARGEUR, C.nuit); E.f(c, V.BOITIER, C.acierM);
    E.rect(c, -4, -5.2, 16, 1.6, C.acierC); E.rect(c, 12, -4.5, 11, 1.8, C.nuit); E.rect(c, 21, -5.3, 9.5, 3.3, C.acierC); E.rect(c, 3, -7.2, 6, 2, C.nuit);
    if (!Dessin.eclair) { c.fillStyle = C.signal; c.fillRect(-.5, -4.3, 3.6, 1); }
  },
  // marche : fait avancer la phase du cycle et lisse la mise en joue
  anime(e, dt, vise) {
    const m = e.m;
    m.ph = (m.ph || 0) + e.vx * e.face * dt / 40;
    m.vise = U.vers(m.vise || 0, vise ? 1 : 0, 14, dt);
    if (m.recul > 0) m.recul = Math.max(0, m.recul - dt * 7);
  },
  // chute : sens de la bascule, arme qui vole, visière qui meurt
  tombe(e) {
    const m = e.m, P = Particules;
    m.chute = e.vx * e.face > 0 ? -1 : 1;
    EN.etincelles(m.tx || e.x, m.ty || e.y - 55, -U.PI / 2, 9, '#ff9a5a', .8);
    P.emet(P.ECLAT, m.tx || e.x, m.ty || e.y - 55, 0, 0, .12, 8, '#ff5a36');
    EN.fumee(e.x, e.y - 34, 2, 6);
  }
};
// Tons relevés d'un cran (ils se fondaient dans les cheminées) et gabarit plus lourd que le héros : ils doivent faire peur.
Vigiles.STYLE_T = { ech: 1.09, car: 1.1, bouclier: false, repos: .5, garde: 13, bouche: [30.5, -3.6], pan: '#242132',
  haut: '#34324a', hautC: '#4b4866', hautO: '#232031', bas: '#55526e', basC: '#413e57', botte: '#17151f', loin: '#1f1d2c', marque: '#c8902c',
  tete: Vigiles.teteTireur, arme: Vigiles.carabine };
Vigiles.STYLE_B = { ech: 1.16, car: 1.34, bouclier: true, repos: 0, garde: 0, bouche: [0, 0], pan: null,
  haut: '#33304a', hautC: '#46435e', hautO: '#211f2e', bas: '#3d3a55', basC: '#312e48', botte: '#15131c', loin: '#1d1b2a', marque: '#5f5c78',
  tete: Vigiles.teteBouclier, arme: null };
// matraque électrique (origine : poignée) ; elle chauffe à blanc pendant l'annonce
Vigiles.matraque = function (c, e, V) {
  const E = EN, C = E.C, ch = e.m.charge || 0;
  E.rect(c, -3.5, -1.8, 8, 3.6, C.nuit); E.rect(c, 4.5, -1.3, 21, 2.6, ch > 0 ? U.teinte(C.acierC, C.chaud, ch) : C.acierC);
  if (!Dessin.eclair) { c.fillStyle = ch > .5 ? C.blanc : C.signal; c.fillRect(21.5, -1.9, 5, 3.8); c.fillRect(8, -1.3, 1.4, 2.6); c.fillRect(13, -1.3, 1.4, 2.6); }
};
Vigiles.STYLE_M = Object.assign({}, Vigiles.STYLE_T, { ech: 1.04, car: 1.16, repos: -1.15, garde: 0, bouche: [24, 0], pan: null, hautC: '#5a3a3e', marque: '#ff5a36', tete: Vigiles.teteBouclier, arme: Vigiles.matraque });
Vigiles.BALLE = { vitesse: 320, degats: 12, couleur: '#ff8a2a', rayon: 4.6, portee: 640 };

// ── Tireur : garde ses distances, vise (trait orange 0,6 s, figé à 0,42 s), rafale de 3 ──
Ennemis.def('tireur', {
  nom: 'Tireur', famille: 'A', pv: 42, boite: { l: 20, h: 56 }, vitesse: 95, score: 100, ferraille: 4, rayonDessin: 50,
  init(e) { e.etat = 'approche'; e.m.attente = .25 + U.r() * .45; e.m.ang = e.face > 0 ? 0 : U.PI; e.m.bx = e.x; e.m.by = e.y - 44; },
  ia(e, dt, o) {
    const m = e.m, d = Math.abs(o.dx(e)); e.tEtat += dt;
    if (e.etat === 'approche') {
      o.regarde(e); m.attente -= dt;
      if (d > 330 || !Monde.visible(e.x, -16)) o.marche(e, e.face, e.def.vitesse, dt); else if (d < 170) o.marche(e, -e.face, e.def.vitesse * .8, dt); else o.freine(e, dt);
      if (m.attente <= 0 && o.peutAttaquer(e) && d < 440 && Math.abs(o.dy(e)) < 170) { e.etat = 'vise'; e.tEtat = 0; Sons.joue('alerte'); }
    } else if (e.etat === 'vise') {
      o.freine(e, dt); e.alerte = 1;
      if (e.tEtat < .42) { o.regarde(e); m.ang = Math.atan2((Joueur.y - 28) - m.by, Joueur.x - m.bx); }
      if (e.tEtat >= .6) { e.etat = 'rafale'; e.tEtat = 0; m.n = 3; m.c = 0; }
    } else if (e.etat === 'rafale') {
      o.freine(e, dt); m.c -= dt;
      if (m.c <= 0 && m.n > 0) { EN.tire(m.bx, m.by, m.ang + (U.r() - .5) * .05, Vigiles.BALLE); m.recul = 1; m.n--; m.c = .17; }
      if (m.n <= 0 && e.tEtat > .6) { e.etat = 'approche'; e.tEtat = 0; m.attente = .9 + U.r() * .7; }
    }
    m.angV = o.viseeLocale(e, m.ang);
    Vigiles.anime(e, dt, e.etat !== 'approche');
  },
  surCoup(e) { e.m.choc = 1; if (e.etat === 'approche') e.m.attente = Math.min(e.m.attente, .5); },
  surMort(e) {
    Vigiles.tombe(e);
    const q = Particules.emet(Particules.DEBRIS, e.m.bx, e.m.by, -e.face * 60 + e.vx, -210, 1.6, 5, '#37344a', 760); q.vr = 17;
  },
  dessine(c, e) { Vigiles.dessine(c, e, Vigiles.STYLE_T); },
  lumiere(e, L) {
    const m = e.m;
    if (e.mort) { if (e.tMort < .4) L.halo(m.tx, m.ty, 12, '#ff5a36', 1 - e.tMort / .4); return; }
    L.halo(m.tx, m.ty, e.etat === 'vise' ? 10 : 6.5, '#ff5a36', .6);
    if (e.etat === 'vise') EN.annonce(L, m.bx, m.by, m.ang, e.tEtat / .6);
  }
});

// ── Porte-bouclier : avance derrière son pavois (invulnérable de face), recule d'un pas (éclat orange 0,5 s), percute, reste ouvert 1 s ──
Ennemis.def('bouclier', {
  nom: 'Porte-bouclier', famille: 'A', pv: 70, boite: { l: 26, h: 62 }, vitesse: 58, masse: 2.6, score: 180, ferraille: 7, rayonDessin: 58,
  init(e) { e.etat = 'avance'; e.m.ouv = 0; e.m.pousse = 0; e.m.charge = 0; e.m.eclatB = 0; e.m.tx = e.x; e.m.ty = e.y - 60; },
  ia(e, dt, o) {
    const m = e.m, J = Joueur, d = Math.abs(o.dx(e)); e.tEtat += dt;
    if (m.eclatB > 0) m.eclatB = Math.max(0, m.eclatB - dt * 6);
    if (e.etat === 'avance') {
      o.regarde(e); m.ouv = U.vers(m.ouv, 0, 9, dt); m.pousse = U.vers(m.pousse, 0, 9, dt); m.charge = 0;
      if (d > 44) o.marche(e, e.face, e.def.vitesse, dt); else o.freine(e, dt);
      if (d < 54 && Math.abs(J.y - e.y) < 70 && o.peutAttaquer(e) && e.tEtat > .5) { e.etat = 'arme'; e.tEtat = 0; Sons.joue('alerte'); }
    } else if (e.etat === 'arme') {                 // annonce : recule d'un pas, le hublot et la matraque virent au blanc
      if (e.tEtat < .26) { if (!o.marche(e, -e.face, 70, dt)) o.freine(e, dt); } else o.freine(e, dt);
      m.charge = Math.min(1, e.tEtat / .5); e.alerte = 1; m.bas = U.vers(m.bas || 0, .5, 10, dt);
      if (e.tEtat >= .52) { e.etat = 'coup'; e.tEtat = 0; m.porte = false; Sons.joue('tirEnnemi'); }
    } else if (e.etat === 'coup') {
      if (o.marche(e, e.face, 340, dt)) e.vx = e.face * 340;
      m.pousse = U.vers(m.pousse, 1, 30, dt); m.bas = U.vers(m.bas || 0, 0, 12, dt); m.charge = 1 - e.tEtat / .22;
      if (!m.porte && Math.abs(J.x - (e.x + e.face * 16)) < 26 && Math.abs(J.y - e.y) < 52 && J.touche(20, e.face, false, null)) { m.porte = true; Monde.secousse(.2); }
      if (e.tEtat >= .22) { e.etat = 'ouvert'; e.tEtat = 0; }
    } else if (e.etat === 'ouvert') {               // garde ouverte : 1 s de vulnérabilité
      o.freine(e, dt); m.ouv = U.vers(m.ouv, 1, 12, dt); m.pousse = U.vers(m.pousse, 0, 6, dt); m.charge = 0; m.bas = U.vers(m.bas || 0, .35, 8, dt);
      if (e.tEtat >= 1) { e.etat = 'avance'; e.tEtat = 0; m.bas = 0; }
    }
    Vigiles.anime(e, dt, false);
  },
  // de face, garde levée : le coup ricoche. Passent : le dos, la cloche, la garde ouverte, l'étourdissement (Coup de vent).
  pare(e, degats, dir, q) {
    if (e.etat === 'ouvert' || e.sonne > 0 || dir !== -e.face) return false;
    if (q && q.vy > Math.abs(q.vx) * .6) return false;
    e.m.eclatB = 1; e.m.choc = .35; return true;
  },
  surCoup(e) { e.m.choc = 1; },
  surMort(e) {
    Vigiles.tombe(e);
    const x = e.x + e.face * 12, y = e.y - 34;
    EN.epave(x, y, 7, 4.2, '#74718e'); EN.epave(x, y, 3, 3, '#c08a2c'); Particules.anneau(x, y, 40, '#ffd0a0', .3); Particules.impact(x, y, e.face > 0 ? 0 : U.PI, '#fff4e0', 12);
    Monde.secousse(.2);
  },
  dessine(c, e) { Vigiles.dessine(c, e, Vigiles.STYLE_B); },
  lumiere(e, L) {
    const m = e.m;
    if (e.mort) return;
    L.halo(m.tx, m.ty, 6, '#ff5a36', .5);
    const s = e.echelle * 1.1, hx = e.x + e.face * 11 * s, hy = e.y - 52 * s;
    if (e.etat === 'arme' || e.etat === 'coup') { L.halo(hx, hy, 9 + 16 * m.charge, '#ff8a2a', .5 + .5 * m.charge); L.halo(e.x - e.face * 6 * s, e.y - 62 * s, 6 + 12 * m.charge, '#ffb060', m.charge); }
    else if (e.etat === 'ouvert') { if (((e.t * 12) | 0) % 2) L.halo(e.x, e.y - 40 * s, 15, '#ffffff', .5); }
    else L.halo(hx, hy, 5, '#ff5a36', .45);
  }
});

// ── Matraqueur : fonce au contact, lève sa matraque (elle chauffe à blanc 0,42 s), fend l'air d'un bond, puis souffle 0,75 s ──
// Il oblige à bouger : esquiver à travers lui, sauter, ou l'abattre avant qu'il arrive. 18 dégâts, que le bouclier encaisse.
Ennemis.def('matraqueur', {
  nom: 'Matraqueur', famille: 'A', pv: 46, boite: { l: 20, h: 56 }, vitesse: 158, masse: 1.2, score: 130, ferraille: 5, rayonDessin: 52,
  init(e) { e.etat = 'fonce'; e.m.charge = 0; e.m.angV = -1.15; e.m.bx = e.x; e.m.by = e.y - 44; e.m.tx = e.x; e.m.ty = e.y - 58; },
  ia(e, dt, o) {
    const m = e.m, J = Joueur, d = Math.abs(o.dx(e)); e.tEtat += dt;
    if (e.etat === 'fonce') {
      o.regarde(e); m.charge = 0; m.angV = U.vers(m.angV, -1.15, 10, dt);
      if (!e.auSol) e.vx = e.face * e.def.vitesse;                    // en l'air : il garde son élan
      else if (d > 58) { o.marche(e, e.face, e.def.vitesse, dt); if (e.mur === e.face) { e.vy = -600; e.auSol = false; e.pf = null; e.vx = e.face * e.def.vitesse; } }      // un obstacle : il le saute
      else o.freine(e, dt);
      if (d < 74 && Math.abs(J.y - e.y) < 64 && o.peutAttaquer(e) && e.tEtat > .25) { e.etat = 'arme'; e.tEtat = 0; Sons.joue('alerte'); }
    } else if (e.etat === 'arme') {                 // annonce : il s'arrête, la matraque part en arrière et chauffe
      o.freine(e, dt); e.alerte = 1; m.charge = Math.min(1, e.tEtat / .42); m.angV = U.vers(m.angV, -2.3, 16, dt); m.bas = U.vers(m.bas || 0, .5, 10, dt);
      if (e.tEtat >= .42) { e.etat = 'coup'; e.tEtat = 0; m.porte = false; Sons.joue('tirEnnemi'); }
    } else if (e.etat === 'coup') {
      if (o.marche(e, e.face, 330, dt)) e.vx = e.face * 330;
      m.angV = U.vers(m.angV, .7, 30, dt); m.bas = U.vers(m.bas || 0, 0, 12, dt);
      if (!m.porte && Math.abs(J.x - (e.x + e.face * 20)) < 30 && Math.abs(J.y - e.y) < 52 && J.touche(18, e.face, false, null)) { m.porte = true; Monde.secousse(.2); Particules.impact(J.x, J.y - 30, e.face > 0 ? 0 : U.PI, '#ffb060', 10); }
      if (e.tEtat >= .2) { e.etat = 'souffle'; e.tEtat = 0; }
    } else {                                        // il reprend son souffle : c'est le moment de le punir
      o.freine(e, dt); m.charge = Math.max(0, m.charge - dt * 3); m.angV = U.vers(m.angV, .9, 8, dt); m.bas = U.vers(m.bas || 0, .3, 8, dt);
      if (e.tEtat >= .75) { e.etat = 'fonce'; e.tEtat = 0; m.bas = 0; }
    }
    Vigiles.anime(e, dt, true);
  },
  surCoup(e) { e.m.choc = 1; },
  surMort(e) { Vigiles.tombe(e); const q = Particules.emet(Particules.DEBRIS, e.m.bx, e.m.by, -e.face * 80 + e.vx, -230, 1.6, 4.5, '#514e69', 760); q.vr = 22; },
  dessine(c, e) { Vigiles.dessine(c, e, Vigiles.STYLE_M); },
  lumiere(e, L) {
    const m = e.m; if (e.mort) return;
    L.halo(m.tx, m.ty, 6, '#ff5a36', .55);
    if (m.charge > 0) L.halo(m.bx, m.by, 6 + 14 * m.charge, '#ffb060', .4 + .6 * m.charge); else L.halo(m.bx, m.by, 5, '#ff5a36', .5);
  }
});
