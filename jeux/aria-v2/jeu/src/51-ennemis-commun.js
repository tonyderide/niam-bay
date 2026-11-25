'use strict';
// ───────── EN : outils communs des ennemis (dessin anguleux sans contour, zones rouges au sol, explosions en chaîne, annonces) ─────────
// Langage graphique « Signal » : aplats anguleux, pas de contour noir, masses sombres, un seul accent lumineux par ennemi.
// Les polygones sont des tableaux constants [x0,y0,x1,y1…] déclarés une fois : rien n'est alloué pendant le jeu.
const EN = {
  C: {
    nuit: '#15131f', acier: '#262335', acierM: '#37344a', acierC: '#514e69', plaque: '#74718e', arete: '#9c98b4',
    os: '#d4cdc2', osO: '#948c8c', ocre: '#c08a2c', ocreO: '#7d5720',
    signal: '#ff5a36', chaud: '#ffb060', blanc: '#fff4e0', bleu: '#5aa8ff', rouge: '#ff2a3c'
  },
  enPlanche: false,
  _ik: { jx: 0, jy: 0, ex: 0, ey: 0 }, _ik2: { jx: 0, jy: 0, ex: 0, ey: 0 },

  // ── dessin ──
  // polygone plein (blanc pendant le flash d'impact)
  f(c, p, col) {
    c.beginPath(); c.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
    c.closePath(); c.fillStyle = Dessin.T(col); c.fill();
  },
  // quadrilatère effilé entre deux points (membre anguleux)
  seg(c, x0, y0, x1, y1, w0, w1, col) {
    const a = Math.atan2(y1 - y0, x1 - x0), s = Math.sin(a) * .5, q = Math.cos(a) * .5;
    c.beginPath(); c.moveTo(x0 - s * w0, y0 + q * w0); c.lineTo(x1 - s * w1, y1 + q * w1); c.lineTo(x1 + s * w1, y1 - q * w1); c.lineTo(x0 + s * w0, y0 - q * w0);
    c.closePath(); c.fillStyle = Dessin.T(col); c.fill();
  },
  rect(c, x, y, l, h, col) { c.fillStyle = Dessin.T(col); c.fillRect(x, y, l, h); },
  // rotor : disque flou de pales (ne blanchit pas)
  rotor(c, x, y, r, t) {
    c.globalAlpha = .34; c.fillStyle = '#cfd6ff'; c.beginPath(); c.ellipse(x, y, r * (.86 + .14 * Math.sin(t * 61)), r * .13, 0, 0, U.TAU); c.fill();
    c.globalAlpha = .6; c.fillRect(x - r * Math.abs(Math.sin(t * 47)), y - .5, 2 * r * Math.abs(Math.sin(t * 47)), 1); c.globalAlpha = 1;
  },
  // point local (lx, ly) d'un ennemi → monde, rangé dans EN.px / EN.py
  px: 0, py: 0,
  monde(e, lx, ly, s) { s = s || e.echelle; this.px = e.x + lx * s * e.face; this.py = e.y + ly * s; },

  // ── annonces et tirs ──
  // trait de visée (à appeler dans lumiere) ; force 0…1 ; lon = longueur
  annonce(L, x, y, ang, force, col, lon) {
    lon = lon || 420; col = col || '#ff8a2a';
    L.rayon(x, y, x + Math.cos(ang) * lon, y + Math.sin(ang) * lon, 1 + force * 1.1, col, .22 + .6 * force, force > .7);
    L.halo(x, y, 6 + 10 * force, col, .9);
  },
  // tir ennemi depuis un point précis. r = objet constant de réglages
  tire(x, y, ang, r) {
    const q = Tirs.tire(x, y, ang, r.vitesse || 260, r.degats || 8, false, r);
    Particules.eclairBouche(x, y, ang, r.couleur || '#ff8a2a', r.eclat || 1.3);
    Sons.joue(r.son || 'tirEnnemi');
    return q;
  },
  // sol sous un point (ou sol de la caméra au-dessus du vide)
  sol(x, y) { const s = Monde.sol(x, y); return s == null ? Monde.cam.sol : s; },
  // bornes où un ennemi peut évoluer : arène verrouillée, sinon champ de la caméra
  gauche() { return Math.max(Monde.minX, Monde.cam.x) + Ennemis.MARGE; },
  droite() { return Math.min(Monde.maxX, Monde.cam.x + Monde.largeurVue()) - Ennemis.MARGE; },

  // ── zones rouges au sol (imparables) : annoncées puis frappées ──
  NZ: 8, zones: [],
  // cercle au sol : rx = demi-largeur ; après duree secondes, degats au joueur s'il est dedans et près du sol
  zone(x, y, rx, duree, degats) {
    let z = null; for (const k of this.zones) if (!k.on) { z = k; break; }
    if (!z) z = this.zones[0];
    z.on = true; z.x = x; z.y = y; z.rx = rx; z.t = 0; z.duree = duree; z.degats = degats || 0; z.bande = 0; z.dir = 0;
    return z;
  },
  // bande au sol de x0 à x1 (charge) : simple annonce, les dégâts sont portés par celui qui charge
  bande(x0, x1, y, duree, dir) {
    const z = this.zone((x0 + x1) / 2, y, Math.abs(x1 - x0) / 2, duree, 0); z.bande = 1; z.dir = dir; return z;
  },

  // ── explosions différées (réaction en chaîne après la disparition d'un ennemi) ──
  ND: 24, diff: [],
  boum(x, y, taille, retard, col) {
    let d = null; for (const k of this.diff) if (!k.on) { d = k; break; }
    if (!d) return;
    d.on = true; d.x = x; d.y = y; d.T = taille; d.t = retard || 0; d.col = col || '#ff8a2a';
  },
  // épave : gros éclats anguleux projetés
  epave(x, y, n, taille, col) {
    const P = Particules;
    for (let i = 0; i < n; i++) {
      const a = -U.PI * (.1 + U.rv() * .8), v = 150 + U.rv() * 260;
      const q = P.emet(P.DEBRIS, x + (U.rv() - .5) * 14, y + (U.rv() - .5) * 10, Math.cos(a) * v, Math.sin(a) * v - 60, 1.1 + U.rv() * .9, taille * (.6 + U.rv() * .8), col || '#37344a', 760);
      q.vr = (U.rv() - .5) * 26;
    }
  },
  // gerbe d'étincelles dirigée (meulage, court-circuit)
  etincelles(x, y, ang, n, col, force) {
    const P = Particules; force = force || 1;
    for (let i = 0; i < n; i++) { const a = ang + (U.rv() - .5) * 1.1, v = (90 + U.rv() * 240) * force; P.emet(P.ETINCELLE, x, y, Math.cos(a) * v, Math.sin(a) * v, .16 + U.rv() * .3, .7 + U.rv() * .7, col || '#ffc070', 560); }
  },
  fumee(x, y, n, taille, col) {
    const P = Particules;
    for (let i = 0; i < n; i++) { const q = P.emet(P.FUMEE, x + (U.rv() - .5) * 8, y + (U.rv() - .5) * 6, (U.rv() - .5) * 26, -22 - U.rv() * 26, .7 + U.rv() * .7, taille * (.7 + U.rv() * .6), col || '#241b36', -18); q.col2 = '#6a5676'; q.a = .8; }
  },

  init() {
    for (let i = 0; i < this.NZ; i++) this.zones.push({ on: false, x: 0, y: 0, rx: 0, t: 0, duree: 1, degats: 0, bande: 0, dir: 0 });
    for (let i = 0; i < this.ND; i++) this.diff.push({ on: false, x: 0, y: 0, T: 1, t: 0, col: '#ff8a2a' });
  },
  vide() { for (const z of this.zones) z.on = false; for (const d of this.diff) d.on = false; },
  maj(dt) {
    const J = Joueur;
    for (const e of Ennemis.actifs) { const m = e.m; if (m.choc > 0) m.choc = Math.max(0, m.choc - dt * 5.5); }
    for (const z of this.zones) {
      if (!z.on) continue;
      z.t += dt;
      if (z.t >= z.duree) {
        z.on = false;
        if (z.degats > 0 && J.vivant && Math.abs(J.x - z.x) < z.rx + 5 && J.y > z.y - 44) J.touche(z.degats, Math.sign(J.x - z.x) || 1, true, null);
      }
    }
    for (const d of this.diff) {
      if (!d.on) continue;
      d.t -= dt;
      if (d.t <= 0) { d.on = false; Particules.explosion(d.x, d.y, d.T, d.col); Monde.secousse(.12 + .12 * d.T); Sons.joue('explosion'); }
    }
  },
  // marquage au sol, sous les personnages
  renduSol(c) {
    const L = Lumiere, R = '#ff2a3c', bd = Decors.actuel ? Decors.actuel.ambiance.bande : 14;
    for (const z of this.zones) {
      if (!z.on) continue;
      const u = U.borne(z.t / z.duree, 0, 1), cy = z.y + bd * .46, ry = bd * .42, cl = u > .78 && ((z.t * 22) | 0) % 2 ? .55 : 1;
      c.save();
      if (!z.bande) {
        c.globalAlpha = (.16 + .2 * u) * cl; c.fillStyle = R; c.beginPath(); c.ellipse(z.x, cy, z.rx, ry, 0, 0, U.TAU); c.fill();
        c.globalAlpha = .5 * cl; c.beginPath(); c.ellipse(z.x, cy, z.rx * u, ry * u, 0, 0, U.TAU); c.fill();
        c.globalAlpha = .95 * cl; c.strokeStyle = '#ff6a70'; c.lineWidth = 1.3; c.beginPath(); c.ellipse(z.x, cy, z.rx, ry, 0, 0, U.TAU); c.stroke();
        c.fillStyle = '#ff6a70'; c.fillRect(z.x - z.rx, z.y - 1.2, z.rx * 2, 1.4);
        L.halo(z.x, cy, z.rx * 1.25, R, (.35 + .45 * u) * cl, ry * 2.4);
        L.rayon(z.x - z.rx, z.y - .5, z.x + z.rx, z.y - .5, 1.6, R, .5 + .4 * u, false);
        if (u > .35) L.rayon(z.x, z.y - 230, z.x, z.y, 1.2 + u, R, (u - .35) * .7, false);
      } else {
        const x0 = z.x - z.rx, l = z.rx * 2;
        c.globalAlpha = (.14 + .2 * u) * cl; c.fillStyle = R; c.fillRect(x0, z.y, l, bd * .9);
        c.globalAlpha = .9 * cl; c.fillStyle = '#ff6a70'; c.fillRect(x0, z.y - 1.2, l, 1.5);
        c.strokeStyle = '#ff8a8e'; c.lineWidth = 1.5; c.lineCap = 'butt'; c.beginPath();
        const pas = 24, dec = ((z.t * 150) % pas) * z.dir;
        for (let x = x0 + (dec < 0 ? dec + pas : dec); x < x0 + l - 5; x += pas) { c.moveTo(x - 4 * z.dir, z.y + 2.5); c.lineTo(x, z.y + bd * .42); c.lineTo(x - 4 * z.dir, z.y + bd * .84 - 2); }
        c.stroke();
        L.rayon(x0, z.y - .5, x0 + l, z.y - .5, 2, R, .45 + .45 * u, false);
        L.halo(z.x, cy, Math.min(z.rx, 200), R, .3 + .3 * u, ry * 2);
      }
      c.restore();
    }
  }
};
EN.init();

// Crochets : le moteur n'offre pas de mise à jour ni de rendu « hors ennemi » ; on enveloppe ceux d'Ennemis (voir demandes/ennemis.md).
(function () {
  const maj = Ennemis.maj, rendu = Ennemis.rendu, vide = Ennemis.vide;
  Ennemis.maj = function (dt) { maj.call(this, dt); EN.maj(dt); };
  Ennemis.rendu = function (c) { EN.renduSol(c); rendu.call(this, c); };
  Ennemis.vide = function () { vide.call(this); EN.vide(); };
})();
