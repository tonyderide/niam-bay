'use strict';
// ───────── Persos : registre des personnages humanoïdes + dessin « Signal » du squelette habillé ─────────
// Règle graphique unique (héros, vigiles, machines, boss) : aplats anguleux, AUCUN contour d'encre, deux tons par volume
// (face éclairée / face dans l'ombre), membres lointains assombris, un seul accent lumineux (« signal ») par personnage,
// liseré directionnel posé par Lumiere.silhouette (haut et dos). Tout se dessine en unités de corps (100 = taille du personnage).
// Persos.def(id, {nom, indicatif, lisere, gabarit, couleurs, tenue, apres?}) — voir ARCHITECTURE.md § 6
const Persos = {
  liste: {},
  // palette par défaut = tenue « Signal » : encre, os, vermillon
  COULEURS: {
    encre: '#262842', encre2: '#3f4366',          // buste, capuche, bottes : base et plan éclairé (tour 3 : un cran plus clair, le héros se détache des façades sombres)
    os: '#ece5d6', os2: '#9d97a3',                // jambes, avant-bras, masque : clair et ombre
    sig: '#ff4a2b', sig2: '#a52a22',              // le signal (fente, ceinture, gant, semelle, fil de la cape) et son ton sombre
    loin: '#1b1c30', loinOs: '#6d6a80', loinOs2: '#56546a',     // membres lointains
    peau: '#d9a07a', peauO: '#a8704f', cheveux: '#16121a'
  },
  // champs dérivés quand la tenue ne les donne pas
  DERIVES: { botte: 'encre', semelle: 'sig', ceinture: 'sig', gant: 'sig', gantLoin: 'os2', manche: 'encre2', avant: 'os', avantO: 'os2', epaule: 'encre', bassin: 'os2',
    drape: 'encre', drapeO: 'encre2', drapeFil: 'sig', drapeLoin: 'sig2', drapeLoinO: 'sig2', coiffe: 'encre', coiffe2: 'encre2', masque: 'os', masqueO: 'os2', fente: 'sig', garrot: 'sig', bande: 'os', col: 'encre' },
  TENUE: { coiffe: 'capuche', drape: 'cape', garrot: true, bandes: false, filDos: false, epaulieres: false },
  def(id, d) {
    const p = { id, nom: d.nom || id, indicatif: d.indicatif || '', lisere: d.lisere || '#ff6a3c', apres: d.apres || null };
    p.gabarit = Object.assign({}, Squelette.GABARIT, d.gabarit || {});
    p.c = Object.assign({}, this.COULEURS, d.couleurs || {});
    for (const k in this.DERIVES) if (!p.c[k]) p.c[k] = p.c[this.DERIVES[k]];
    p.tenue = Object.assign({}, this.TENUE, d.tenue || {});
    p.lueur = d.lueur || p.c.fente;               // couleur du halo de la tête (fente du masque, visière, oreillette)
    return this.liste[id] = p;
  },

  // ── formes constantes (listes plates x, y) ──
  F: {
    // profils de membres : t le long du segment, demi-largeur arrière, demi-largeur avant
    CUISSE: [-.04, 6.6, 6.6, .3, 7, 6.6, 1.04, 4.4, 4.4], CUISSE_O: [-.04, 6.6, 0, .3, 7, -1.2, 1.04, 4.4, -1],
    TIBIA: [-.06, 4.4, 4.4, .28, 5.4, 3.8, 1, 2.8, 2.7], TIBIA_O: [-.06, 4.4, -.6, .28, 5.4, -1.2, 1, 2.8, -.6],
    GARROT: [.5, 6.3, 6.1, .6, 5.9, 5.7], TIGE: [0, 4.5, 3.9, 1.1, 3.2, 3.2], BANDE_TIGE: [.16, 4.3, 3.8, .36, 4, 3.6],
    PIED: [-3.8, -3.6, 2.8, -3.8, 11.6, 2.6, 11.6, 4.5, -3.8, 4.5], SEMELLE: [-3.8, 3.4, 11.6, 3.4, 11.6, 4.5, -3.8, 4.5],
    BRAS: [0, 5, 5, .3, 5.2, 4.3, 1, 3.9, 3.9], AVANT: [0, 4, 4, .3, 4.3, 3.5, 1, 2.9, 2.9], AVANT_O: [0, 4, -.6, .3, 4.3, -1, 1, 2.9, -.5],
    BRAS_L: [0, 4.4, 4.4, .3, 4.6, 3.8, 1, 3.5, 3.5], AVANT_L: [0, 3.6, 3.6, .3, 3.9, 3.2, 1, 2.6, 2.6],
    BANDE_AVANT: [.5, 3.9, 3.3, .68, 3.5, 3.1], BANDE_BRAS: [.52, 4.9, 4.2, .7, 4.5, 4.1],
    EPAULE: [-5.2, -3.6, .4, -6, 5.4, -2.6, 4, 3.6, -4.6, 2.6], EPAULIERE: [-6.4, -4.2, .6, -7.4, 6.8, -3.2, 5.6, 2.2, -5.6, 1.6],
    MAIN: [-2.8, -3, 1.8, -3.2, 3.4, -1.2, 3.2, 1.8, 1.2, 3, -2.6, 2.6], DOIGT: [2.4, -3.1, 5.6, -2.8, 5.6, -1.8, 2.8, -1.6],
    MAIN_L: [-3, -3.2, 2.8, -3.2, 3.4, 1, 1.6, 2.6, -2.4, 2.6, -3.4, .6],
    // têtes (origine : centre du crâne, x vers le visage)
    CAPUCHE: [-10.5, 3.4, -8.4, -4.6, -2.4, -9.4, 4.4, -8.8, 9, -5, 6.4, -3.4, 6, 7, -3, 8.6, -7.4, 6.4],
    CAPUCHE_2: [-10.5, 3.4, -8.4, -4.6, -2.4, -9.4, .2, -9, -5.4, -3.4, -7, 5.4],
    MASQUE: [2.6, -5.4, 7.2, -3.6, 8.4, 1.4, 6.2, 6.2, 2.4, 6.6, .8, 0], MASQUE_O: [2.4, 6.6, .8, 0, 2.6, -5.4, 3.6, -4.6, 2.4, 0, 3.6, 6.4],
    FENTE: [2.4, -3.2, 8.2, -2.2, 8.6, .7, 2.8, -.2],          // fente vermillon élargie : elle doit se lire quand le héros fait 40 pixels de haut
    CASQUE: [-7.6, 2.8, -8.2, -3.4, -4.8, -8.6, 1.8, -9.8, 6.8, -7.4, 8.8, -2.2, 8, 4.2, 3, 7.6, -4.4, 6.8],
    CASQUE_2: [-7.6, 2.8, -8.2, -3.4, -4.8, -8.6, -2.4, -9.1, -4.6, -2, -3.4, 6.9, -4.4, 6.8],
    VISIERE: [.6, -4, 8.5, -3, 8.6, 1.4, 1.6, 2.4], LUEUR: [2.2, -1.7, 8.55, -1, 8.6, .2, 2.4, -.1],
    RAIE: [-3.4, -9.3, .4, -9.7, -.6, -3.6, -3.6, -3.1], MENTON: [1.8, 2.8, 8.1, 2, 7.9, 4.3, 3, 7.6],
    CRANE: [-6.4, 1.6, -6.6, -4, -3, -8.6, 3, -8.8, 6.6, -5.6, 7.2, -1.6, 8.6, .8, 7, 1.6, 6.8, 4.8, 4.4, 7.6, -.6, 7.2, -4.4, 5.4],
    CRANE_O: [-6.4, 1.6, -4.4, 5.4, -.6, 7.2, 4.4, 7.6, 1.4, 3.4, -2.4, .6],
    CHEVEUX: [-7.4, 2.4, -7.8, -4.6, -4, -9.8, 3.4, -10.4, 7.8, -6.8, 6.4, -4.8, 2.4, -5.8, -1, -3.8, -2.4, .2, -4.6, 3],
    REGARD: [3.2, -2.5, 7, -1.9, 6.9, -1, 3.5, -1.4], OREILLETTE: [-2.6, -1, -.6, -1, -.3, 1.6, -2.4, 1.5],
    INTEGRAL_FENTE: [1.4, -2.6, 8.7, -1.7, 8.6, -.1, 1.8, -.5]
  },
  _ch: new Float32Array(16), _L: new Float32Array(16), _R: new Float32Array(16),
  _s1: 0, _c1: 1, _s2: 0, _c2: 1,

  // polygone constant T posé en (ox, oy), tourné de a, mis à l'échelle k
  pl(c, T, ox, oy, a, col, k) {
    const s = Math.sin(a) * (k || 1), q = Math.cos(a) * (k || 1);
    c.beginPath(); c.moveTo(ox + T[0] * q - T[1] * s, oy + T[0] * s + T[1] * q);
    for (let i = 2; i < T.length; i += 2) c.lineTo(ox + T[i] * q - T[i + 1] * s, oy + T[i] * s + T[i + 1] * q);
    c.closePath(); c.fillStyle = Dessin.T(col); c.fill();
  },
  // fuseau anguleux de a vers b selon un profil PR ; k = carrure
  fus(c, a, bx, by, PR, k, col) {
    const ax = a[0], ay = a[1], dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, n = PR.length;
    c.beginPath(); c.moveTo(ax + dx * PR[0] + nx * PR[1] * k, ay + dy * PR[0] + ny * PR[1] * k);
    for (let i = 3; i < n; i += 3) c.lineTo(ax + dx * PR[i] + nx * PR[i + 1] * k, ay + dy * PR[i] + ny * PR[i + 1] * k);
    for (let i = n - 3; i >= 0; i -= 3) c.lineTo(ax + dx * PR[i] - nx * PR[i + 2] * k, ay + dy * PR[i] - ny * PR[i + 2] * k);
    c.closePath(); c.fillStyle = Dessin.T(col); c.fill();
  },
  // point d'un tracé dans le repère du bassin (f = 1) ou du haut du buste (f = 2) : lu vers le haut du corps, lf vers l'avant
  q(c, i, O, f, lu, lf) {
    const s = f === 1 ? this._s1 : this._s2, k = f === 1 ? this._c1 : this._c2, x = O[0] + s * lu + k * lf, y = O[1] - k * lu + s * lf;
    if (i) c.lineTo(x, y); else { c.beginPath(); c.moveTo(x, y); }
  },
  fin(c, col) { c.closePath(); c.fillStyle = Dessin.T(col); c.fill(); },
  // ── tissu sans état : une chaîne de n segments qui suit le vent relatif (−vitesse) et la gravité, parcourue d'une onde ──
  chaine(K, ax, ay, n, seg, a0, amp, freq, kk, ph, suit, g) {
    const C = this._ch, wx = -K.vvx - 30 - 17 * Math.sin(K.t * .8 + ph) - 9 * Math.sin(K.t * 2.3 + 1), wy = -K.vvy + g, wa = Math.atan2(wy, wx), k = U.borne(Math.hypot(K.vvx, K.vvy) / 260, 0, 1.3), t = K.t;
    const da = U.ecartAngle(a0, wa), sol = K.sol && !K.rot;
    let x = ax, y = ay; C[0] = x; C[1] = y;
    for (let i = 1; i <= n; i++) {
      const f = i / n, w = U.borne(f * suit, 0, 1), a = a0 + da * w + amp * (.25 + f) * (.3 + k) * Math.sin(t * freq - i * kk + ph);
      x += seg * Math.cos(a); y += seg * Math.sin(a); if (sol && y > -1.2) y = -1.2;
      C[i * 2] = x; C[i * 2 + 1] = y;
    }
  },
  ruban(n, w0, w1, biais) {
    const C = this._ch, L = this._L, R = this._R;
    for (let i = 0; i <= n; i++) {
      const a = Math.max(0, i - 1) * 2, b = Math.min(n, i + 1) * 2; let dx = C[b] - C[a], dy = C[b + 1] - C[a + 1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
      const w = w0 + (w1 - w0) * i / n;
      L[i * 2] = C[i * 2] - dy * w * (1 + biais); L[i * 2 + 1] = C[i * 2 + 1] + dx * w * (1 + biais);
      R[i * 2] = C[i * 2] + dy * w * (1 - biais); R[i * 2 + 1] = C[i * 2 + 1] - dx * w * (1 - biais);
    }
  },
  // pan entier ; pointe > 0 : bas taillé en pointe
  pan(c, n, pointe, col) {
    const C = this._ch, L = this._L, R = this._R;
    c.beginPath(); c.moveTo(L[0], L[1]); for (let i = 1; i <= n; i++) c.lineTo(L[i * 2], L[i * 2 + 1]);
    if (pointe) c.lineTo(C[n * 2] + (C[n * 2] - C[n * 2 - 2]) * pointe, C[n * 2 + 1] + (C[n * 2 + 1] - C[n * 2 - 1]) * pointe);
    for (let i = n; i >= 0; i--) c.lineTo(R[i * 2], R[i * 2 + 1]);
    c.closePath(); c.fillStyle = Dessin.T(col); c.fill();
  },
  // bande le long d'un bord (B = _L ou _R) jusqu'à la fraction m vers le centre : pli, fil de couleur
  pli(c, n, B, m, col) {
    const C = this._ch;
    c.beginPath(); c.moveTo(B[0], B[1]); for (let i = 1; i <= n; i++) c.lineTo(B[i * 2], B[i * 2 + 1]);
    for (let i = n; i >= 0; i--) c.lineTo(B[i * 2] + (C[i * 2] - B[i * 2]) * m, B[i * 2 + 1] + (C[i * 2 + 1] - B[i * 2 + 1]) * m);
    c.closePath(); c.fillStyle = Dessin.T(col); c.fill();
  },

  jambe(c, K, h, g, ch, fa, loin) {
    const F = this.F, col = K.perso.c, t = K.perso.tenue, k = K.g.carrure;
    const os = loin ? col.loinOs : col.os, om = loin ? col.loinOs2 : col.os2, bo = loin ? col.loin : col.botte;
    this.fus(c, h, g[0], g[1], F.CUISSE, k, os); this.fus(c, h, g[0], g[1], F.CUISSE_O, k, om);
    this.fus(c, g, ch[0], ch[1], F.TIBIA, k, os); this.fus(c, g, ch[0], ch[1], F.TIBIA_O, k, om);
    if (!loin && t.garrot && !Dessin.eclair) this.fus(c, h, g[0], g[1], F.GARROT, k, col.garrot);        // garrot : rappel du métier, repère de lecture de la jambe
    const m = this._m; m[0] = g[0] + (ch[0] - g[0]) * .56; m[1] = g[1] + (ch[1] - g[1]) * .56;
    this.fus(c, m, ch[0], ch[1], F.TIGE, k, bo);
    if (t.bandes && !loin && !Dessin.eclair) this.fus(c, m, ch[0], ch[1], F.BANDE_TIGE, k, col.bande);
    this.pl(c, F.PIED, ch[0], ch[1], fa, bo);
    this.pl(c, F.SEMELLE, ch[0], ch[1], fa, loin ? col.sig2 : col.semelle);
  },
  _m: [0, 0],
  tete(c, K) {
    const F = this.F, J = K.J, col = K.perso.c, t = K.perso.tenue, H = J.tete, a = J.teteA, s = K.g.tete, D = Dessin, co = t.coiffe;
    // col / cou : relie le haut du buste à la tête
    const sa = Math.sin(a), ca = Math.cos(a);
    this.q(c, 0, J.cou, 2, -2, -5.6); this.q(c, 1, J.cou, 2, -2.4, 5);
    c.lineTo(H[0] + (3 * ca - 5 * sa) * s, H[1] + (3 * sa + 5 * ca) * s); c.lineTo(H[0] + (-5 * ca - 3 * sa) * s, H[1] + (-5 * sa + 3 * ca) * s);
    this.fin(c, co === 'nue' ? col.peauO : col.col);
    const vivant = K.mort < .6 || ((K.tMort * 24) | 0) % 2 === 0 && K.tMort < .9;       // le signal grésille puis s'éteint à la mort
    if (co === 'capuche') {
      this.pl(c, F.CAPUCHE, H[0], H[1], a, col.coiffe, s); this.pl(c, F.CAPUCHE_2, H[0], H[1], a, col.coiffe2, s);
      this.pl(c, F.MASQUE, H[0], H[1], a, col.masque, s); this.pl(c, F.MASQUE_O, H[0], H[1], a, col.masqueO, s);
      if (vivant && !D.eclair) this.pl(c, F.FENTE, H[0], H[1], a, col.fente, s);
    } else if (co === 'casque' || co === 'integral') {
      this.pl(c, F.CASQUE, H[0], H[1], a, col.coiffe, s); this.pl(c, F.CASQUE_2, H[0], H[1], a, col.coiffe2, s);
      if (co === 'casque') {
        this.pl(c, F.MENTON, H[0], H[1], a, col.coiffe2, s); this.pl(c, F.VISIERE, H[0], H[1], a, col.masqueO, s);
        if (!D.eclair) { this.pl(c, F.RAIE, H[0], H[1], a, col.drapeFil, s); if (vivant) this.pl(c, F.LUEUR, H[0], H[1], a, col.fente, s); }
      } else if (vivant && !D.eclair) this.pl(c, F.INTEGRAL_FENTE, H[0], H[1], a, col.fente, s);
    } else {
      this.pl(c, F.CRANE, H[0], H[1], a, col.peau, s); this.pl(c, F.CRANE_O, H[0], H[1], a, col.peauO, s);
      this.pl(c, F.CHEVEUX, H[0], H[1], a, col.cheveux, s);
      if (!D.eclair) { this.pl(c, F.REGARD, H[0], H[1], a, col.encre, s); if (vivant) this.pl(c, F.OREILLETTE, H[0], H[1], a, col.fente, s); }
    }
  },
  // point lumineux de la tête (fente du masque, visière, oreillette), en coordonnées monde : pour y poser un halo
  oreille(K) {
    const J = K.J, a = J.teteA, nue = K.perso.tenue.coiffe === 'nue', lx = nue ? -1.5 : 6, ly = nue ? .3 : -.9, k = Squelette.KU * K.g.tete;
    return K.monde((J.tete[0]) * Squelette.KU + (lx * Math.cos(a) - ly * Math.sin(a)) * k, J.tete[1] * Squelette.KU + (lx * Math.sin(a) + ly * Math.cos(a)) * k);
  },

  // dessine le corps K (coordonnées monde). Ne pose aucune lumière : c'est l'appelant qui gère liseré et halos.
  dessine(c, K) {
    const D = Dessin, F = this.F, p = K.perso, col = p.c, t = p.tenue, g = K.g, J = K.J, KU = Squelette.KU, e = g.echelle * KU, k = g.carrure, PI = U.PI;
    const sxx = K.face * (1 + (1 - K.sy) * .6);
    D.eclair = K.eclair > 0; D.cote = K.face;
    c.save(); c.translate(K.x, K.y); c.scale(sxx * e, K.sy * e);
    if (K.rot) { c.translate(0, -30 / KU); c.rotate(K.rot); c.translate(0, 30 / KU); }
    c.lineJoin = 'miter';
    const B = J.bassin, TH = J.thorax, S0 = J.s0, CO = J.cou;
    this._s1 = Math.sin(J.a1); this._c1 = Math.cos(J.a1); this._s2 = Math.sin(J.a2); this._c2 = Math.cos(J.a2);
    const s2 = this._s2, c2 = this._c2, s1 = this._s1, c1 = this._c1;
    // ancre des tissus : haut du dos (cape, écharpe) ou reins (manteau)
    const ax = S0[0] + s2 * 1.5 - c2 * 6.2, ay = S0[1] - c2 * 1.5 - s2 * 6.2, rx = B[0] + s1 * 3 - c1 * 4.6, ry = B[1] - c1 * 3 - s1 * 4.6;
    // 0. glissade : traits de vitesse derrière le dos et gerbe d'eau fendue par le talon (tour 3)
    if (K.gli > .25 && K.sol && !D.eclair) {
      const w = K.gli, T = K.t, lc = p.lisere || '#bff8ff', fx = Math.max(J.c1[0], J.c2[0]) + 8;
      c.globalAlpha = .5 * w; c.fillStyle = lc;
      for (let i = 0; i < 4; i++) { const u = (T * 3.1 + i * .37) % 1, y = -6 - i * 8.5 - 3 * Math.sin(T * 9 + i), x0 = -16 - i * 5 - u * 26, l = (34 + i * 9) * (1 - u * .5); c.beginPath(); c.moveTo(x0, y); c.lineTo(x0 - l, y + .2); c.lineTo(x0 - l * .55, y + 1.5); c.closePath(); c.fill(); }
      c.globalAlpha = .62 * w; c.fillStyle = '#dff6ff';
      for (let i = 0; i < 5; i++) { const u = (T * 4.3 + i * .21) % 1, x0 = fx - 4 - u * (30 + i * 9), h = (7 + i * 2.6) * Math.sin(u * U.PI) * (1.2 - u); c.beginPath(); c.moveTo(x0 + 5, -.4); c.lineTo(x0 - 3 - i, -h - 1); c.lineTo(x0 - 7 - i * 1.5, -.4); c.closePath(); c.fill(); }
      c.globalAlpha = 1;
    }
    // 1. tissu lointain (on en voit l'envers)
    if (t.drape === 'cape') { this.chaine(K, ax, ay, 4, 8.6, PI / 2 + .38, .3, 7.6, .9, 1.6, 1.1, 120); this.ruban(4, 3, 10.5, .5); this.pan(c, 4, 0, col.drapeLoin); }
    else if (t.drape === 'manteau') { this.chaine(K, rx + c1 * 1.5, ry + s1 * 1.5, 5, 8.2, PI / 2 + .12, .34, 8.5, .85, 1.7, 1.25, 150); this.ruban(5, 5.5, 10.5, .15); this.pan(c, 5, .5, col.drapeLoinO); this.pli(c, 5, this._L, .35, col.drapeLoin); }
    else if (t.drape === 'echarpe') { this.chaine(K, CO[0] - c2 * 4, CO[1] - s2 * 4 + 1, 5, 7, PI * .62, .4, 7.5, .8, 1.4, 2.4, 95); this.ruban(5, 3, 1, 0); this.pan(c, 5, .6, col.drapeLoin); }
    // 2. bras lointain · 3. jambe lointaine
    this.fus(c, J.e2, J.b2.jx, J.b2.jy, F.BRAS_L, k, col.loin); this._m2[0] = J.b2.jx; this._m2[1] = J.b2.jy; this.fus(c, this._m2, J.b2.ex, J.b2.ey, F.AVANT_L, k, col.loin);
    if (J.mainLibre > .5) this.pl(c, F.MAIN_L, J.b2.ex, J.b2.ey, Math.atan2(J.b2.ey - J.b2.jy, J.b2.ex - J.b2.jx), col.loin);
    this.jambe(c, K, J.h2, J.g2, J.c2, J.f2, true);
    // 4. bassin, pan proche du manteau (sous la jambe proche), jambe proche
    this.q(c, 0, B, 1, 2, -7.2 * k); this.q(c, 1, B, 1, 2, 6.8 * k); this.q(c, 1, B, 1, -5.4, 6.4 * k); this.q(c, 1, B, 1, -7.4, 0); this.q(c, 1, B, 1, -5, -6.8 * k); this.fin(c, col.bassin);
    if (t.drape === 'manteau') { this.chaine(K, rx, ry, 5, 7.6, PI / 2 + .3, .34, 8.5, .85, 0, 1.25, 150); this.ruban(5, 5.5, 10, .15); this.pan(c, 5, .5, col.drape); this.pli(c, 5, this._L, .35, col.drapeO); if (!D.eclair) this.pli(c, 5, this._R, .14, col.drapeFil); }
    this.jambe(c, K, J.h1, J.g1, J.c1, J.f1, false);
    // 5. buste : trapèze, plan éclairé sur la poitrine, ceinture
    this.q(c, 0, CO, 2, 1, -4.2 * k); this.q(c, 1, S0, 2, 0, -8.6 * k); this.q(c, 1, B, 1, .4, -7.3 * k); this.q(c, 1, B, 1, 0, 7 * k); this.q(c, 1, TH, 1, -2, 7.6 * k); this.q(c, 1, S0, 2, -1, 8.2 * k); this.q(c, 1, CO, 2, 1, 3.8 * k); this.fin(c, col.encre);
    this.q(c, 0, S0, 2, -1, 8.2 * k); this.q(c, 1, CO, 2, 1, 3.8 * k); this.q(c, 1, CO, 2, 0, 1); this.q(c, 1, TH, 1, -2, 3.2 * k); this.q(c, 1, B, 1, 0, 3 * k); this.q(c, 1, B, 1, 0, 7 * k); this.q(c, 1, TH, 1, -2, 7.6 * k); this.fin(c, col.encre2);
    if (!D.eclair) {
      this.q(c, 0, B, 1, 2.2, -7.4 * k); this.q(c, 1, B, 1, 1.8, 7.1 * k); this.q(c, 1, B, 1, 0, 7 * k); this.q(c, 1, B, 1, .4, -7.3 * k); this.fin(c, col.ceinture);
      if (t.filDos) { this.q(c, 0, B, 1, 2.4, -7.3 * k); this.q(c, 1, S0, 2, 0, -8.6 * k); this.q(c, 1, CO, 2, 1, -4.2 * k); this.q(c, 1, CO, 2, .4, -3); this.q(c, 1, S0, 2, 0, -7.3 * k); this.q(c, 1, B, 1, 2.4, -6.1 * k); this.fin(c, col.drapeFil); }
      if (t.bandes) {                     // bandes rétro-réfléchissantes : poitrine et taille
        this.q(c, 0, TH, 1, 3.4, -8.3 * k); this.q(c, 1, TH, 1, 2.6, 7.8 * k); this.q(c, 1, TH, 1, .6, 7.7 * k); this.q(c, 1, TH, 1, 1.4, -8.2 * k); this.fin(c, col.bande);
        this.q(c, 0, B, 1, 6.6, -7.7 * k); this.q(c, 1, B, 1, 6, 7.2 * k); this.q(c, 1, B, 1, 4.4, 7.2 * k); this.q(c, 1, B, 1, 5, -7.7 * k); this.fin(c, col.bande);
      }
      if (t.plastron) { this.q(c, 0, S0, 2, 1, 8.4 * k); this.q(c, 1, S0, 2, -1, 1); this.q(c, 1, TH, 1, -3, 2.4); this.q(c, 1, B, 1, 5, 4 * k); this.q(c, 1, B, 1, 4.6, 7.4 * k); this.q(c, 1, TH, 1, -2, 8.2 * k); this.fin(c, col.plastron || col.loin); }
    }
    // 6. tissu proche
    if (t.drape === 'cape') {
      this.chaine(K, ax, ay, 4, 8.2, PI / 2 + .3, .3, 7.6, .9, 0, 1.1, 120); this.ruban(4, 3.4, 11.5, .5);
      this.pan(c, 4, 0, col.drape); this.pli(c, 4, this._R, .55, col.drapeO); if (!D.eclair) this.pli(c, 4, this._L, .16, col.drapeFil);
    } else if (t.drape === 'echarpe') {
      this.chaine(K, CO[0] - c2 * 3.4, CO[1] - s2 * 3.4, 6, 7.5, PI * .62, .4, 7.5, .8, 0, 2.4, 95); this.ruban(6, 3.6, 1.1, 0);
      this.pan(c, 6, .6, col.drape); this.pli(c, 6, this._R, .45, col.drapeO);
    }
    // 7. tête (col compris)
    this.tete(c, K);
    if (t.drape === 'echarpe') { this.q(c, 0, CO, 2, 3.4, -5.4); this.q(c, 1, CO, 2, 4, 4.6); this.q(c, 1, CO, 2, .2, 6.2); this.q(c, 1, CO, 2, -2.6, 3); this.q(c, 1, CO, 2, -1.4, -6.2); this.fin(c, col.drape); }
    // 8. arme (dessinée dans ses propres unités, sans contour d'encre) · main lointaine posée dessus
    const ad = K.armeDef;
    if (ad && ad.dessine) {
      const ke = D.kEncre; D.kEncre = 0;
      c.save(); c.translate(J.arme[0], J.arme[1]); c.rotate(J.armeA); c.scale(1 / KU, 1 / KU); ad.dessine(c, K); c.restore();
      D.kEncre = ke;
      if (J.mainLibre < .5) this.pl(c, F.MAIN_L, J.b2.ex, J.b2.ey, J.armeA, col.gantLoin);
    }
    // 9. bras proche : manche, avant-bras deux tons, épaule, gant
    this.fus(c, J.e1, J.b1.jx, J.b1.jy, F.BRAS, k, col.manche);
    this._m2[0] = J.b1.jx; this._m2[1] = J.b1.jy;
    this.fus(c, this._m2, J.b1.ex, J.b1.ey, F.AVANT, k, col.avant); this.fus(c, this._m2, J.b1.ex, J.b1.ey, F.AVANT_O, k, col.avantO);
    if (t.bandes && !D.eclair) { this.fus(c, this._m2, J.b1.ex, J.b1.ey, F.BANDE_AVANT, k, col.bande); this.fus(c, J.e1, J.b1.jx, J.b1.jy, F.BANDE_BRAS, k, col.bande); }
    this.pl(c, t.epaulieres ? F.EPAULIERE : F.EPAULE, J.e1[0], J.e1[1], J.a2, t.epaulieres ? (col.epauliere || col.loin) : col.epaule, k);
    const am = ad ? J.armeA : Math.atan2(J.b1.ey - J.b1.jy, J.b1.ex - J.b1.jx);
    this.pl(c, F.MAIN, J.b1.ex, J.b1.ey, am, col.gant); if (ad) this.pl(c, F.DOIGT, J.b1.ex, J.b1.ey, am, col.gant);
    if (p.apres) { c.scale(1 / KU, 1 / KU); p.apres(c, K); }
    c.restore(); D.eclair = false; D.cote = 1;
  },
  _m2: [0, 0]
};
