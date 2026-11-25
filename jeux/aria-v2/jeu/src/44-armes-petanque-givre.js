'use strict';
// ───────── Pétanque (lance-boules) et Givre (projecteur cryogénique) ─────────
// Pétanque : une boule chromée lente, en cloche, qui rebondit puis explose (boule de feu, fumée, cœur blanc). Peu de coups, gros effet.
// Givre : aucun projectile. Un cône de brume blanche et de cristaux ; les cibles blanchissent, gèlent, puis se brisent sous une autre arme.
(function () {
  const A = Arsenal, P = Particules, VERT = '#a8ff5a', GLACE = '#bfeaff', G_BOULE = 1000;
  const SON_T = { arme: 'petanque', geste: 'tir' }, SON_R = { arme: 'petanque', geste: 'rebond' }, SON_X = { arme: 'petanque', geste: 'explosion' }, SON_XX = { arme: 'petanque', geste: 'carreau' };
  const SON_G = { arme: 'givre', geste: 'jet' }, SON_GS = { arme: 'givre', geste: 'special' }, SON_GV = { arme: 'givre', geste: 'vide' };

  function explose(x, y, degats, rayon, direct, double) {
    const T = rayon / 56 * (double ? 1.25 : 1);
    P.explosion(x, y, T, '#ff8a2a');
    const s = Monde.sol(x, y - 20); if (s != null && s - y < 30) { A.effet(A.ROND, x, s + 2, 0, .4, rayon * 1.25, '#ffe6b8', 1, .2); P.gerbe(x, s, 8, 0, 1.5); }
    Lumiere.halo(x, y, rayon * 1.6, '#ffb04a', 1);
    Monde.secousse(double ? .6 : .42); Monde.gel(double ? .09 : .055); Sons.joue(double ? 'explosionGrosse' : 'explosion', double ? SON_XX : SON_X);
    const n = A.zone(x, y, rayon, degats, 240, direct) + (direct ? 1 : 0);
    if (n >= 3) P.texte(x, y - rayon * .6 - 14, 'CARREAU ×' + n, '#ffe6b8', 14);
    if (A.palier('petanque') >= 3 && !double) for (let i = 0; i < 4; i++) Tirs.tire(x, y - 6, -U.PI / 2 + (i - 1.5) * .55, 250 + U.rv() * 60, 25, true, BILLE);   // palier 3 : quatre billes
    return n;
  }
  function boule(c, q, r, led) {
    const D = Dessin, T = Monde.t;
    // sillage : trois échos de la trajectoire
    for (let i = 3; i >= 1; i--) { const k = i * .03; c.globalAlpha = .28 - i * .07; c.fillStyle = '#dfe6f2'; c.beginPath(); c.arc(q.x - q.vx * k, q.y - (q.vy - q.g * k * .5) * k, r * (1 - i * .16), 0, U.TAU); c.fill(); }
    c.globalAlpha = 1;
    D.disque(c, q.x, q.y, r); c.fillStyle = '#8f9bb5'; c.fill(); c.lineWidth = 1.4; c.strokeStyle = D.ENCRE; c.stroke();
    c.fillStyle = '#dfe6f2'; c.beginPath(); c.arc(q.x - r * .18, q.y - r * .2, r * .72, 0, U.TAU); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(q.x - r * .36, q.y - r * .4, r * .28, 0, U.TAU); c.fill();
    const a = q.vie * 13; c.strokeStyle = 'rgba(21,12,46,.55)'; c.lineWidth = .8; c.beginPath(); c.ellipse(q.x, q.y, r * .95, r * .35, a, 0, U.TAU); c.stroke();     // stries qui roulent
    if (led) { const cl = (T * 9) % 1 < .5; c.fillStyle = cl ? '#ffffff' : led; c.beginPath(); c.arc(q.x + Math.cos(a) * r * .4, q.y + Math.sin(a) * r * .4, 1.2, 0, U.TAU); c.fill(); Lumiere.halo(q.x, q.y, r * (cl ? 3.4 : 2.4), led, cl ? .9 : .55); }
  }
  // boule tendue vers le cochonnet (pas de cloche)
  const DROITE = {
    couleur: '#ff9a3c', rayon: 4.8, portee: 900, poussee: 120,
    dessineTir(c, q) { A.trainee(c, q, 26, 3, '#ff9a3c', .4); boule(c, q, 4.8, '#ff9a3c'); },
    surImpact(q, touche) {
      const C = A.coch, pres = C.on && Math.hypot(C.x - q.x, C.y - q.y) < 46;
      if (pres) { C.on = false; explose(C.x, C.y, 140, Armes.liste.petanque.zone * 1.5, null, true); }
      else explose(q.x, q.y, 70, Armes.liste.petanque.zone, touche ? A.dans(q.x, q.y, 8) : null, false);
    }
  };
  const BILLE = {
    couleur: VERT, rayon: 2.4, portee: 700, gravite: 900, poussee: 60,
    dessineTir(c, q) { boule(c, q, 2.4, null); Lumiere.halo(q.x, q.y, 6, VERT, .6); },
    surImpact(q) { P.explosion(q.x, q.y, .42, '#ff8a2a'); A.zone(q.x, q.y, 24, 25, 80, A.dans(q.x, q.y, 5)); Sons.joue('impact', SON_R); }
  };

  Armes.def('petanque', {
    nom: 'Pétanque', prise: 2, garde: 12, bouche: [27, -4.6], couleur: VERT,
    degats: 70, cadence: 1.2, portee: 380, chargeur: 3, recharge: 1.6, cone: .8,
    recul: 70, secousse: .16, poussee: 120, rayon: 4.8, gravite: G_BOULE, douille: false, son: 'tirLourd',
    zone: 60,                                   // rayon de l'explosion
    paliers: [{ zone: 80 }, {}, {}],            // 2 : deux rebonds, +15 % par rebond · 3 : l'explosion libère 4 billes
    dessine(c, K) {
      const D = Dessin, moi = K === Joueur.corps, J = Joueur, reste = moi && J.mun[J.iArme] ? J.mun[J.iArme].reste : 3;
      c.beginPath(); c.moveTo(-3, -4); c.lineTo(-12, -2.4); c.lineTo(-12.4, 3.2); c.lineTo(-4, 1.4); c.closePath(); D.aplat(c, '#2b2742', 1.2);             // crosse
      c.beginPath(); c.moveTo(-1.8, -1); c.lineTo(2.6, -1); c.lineTo(1.3, 4.8); c.lineTo(-2.9, 4.2); c.closePath(); D.aplat(c, '#2b2742', 1.2);
      // gouttière des boules en attente, sous le tube
      D.rrect(c, 4, -.4, 17, 6.4, 3); D.aplat(c, '#1d2a2e', 1.1);
      for (let i = 0; i < 3; i++) if (i < reste) { D.disque(c, 7.4 + i * 5.2, 2.8, 2.3); c.fillStyle = D.T('#dfe6f2'); c.fill(); c.fillStyle = '#ffffff'; c.fillRect(6.4 + i * 5.2, 1.4, 1, 1); }
      D.forme(c, q => D.rrect(q, -5, -10, 31, 9.6, 3), '#4f8a78', '#2f5a52', 1.3, 0, -3.6);                                                                  // gros tube
      D.rrect(c, 24, -11, 4.4, 11.6, 1.6); D.aplat(c, '#dfe2ee', 1.2);                                                                                      // bague de bouche
      if (!D.eclair) { c.fillStyle = VERT; c.fillRect(-1.5, -8.6, 2, 6.6); c.fillRect(2, -8.6, 2, 6.6); c.fillStyle = D.ENCRE; c.beginPath(); c.ellipse(28.2, -5.2, 1, 4, 0, 0, U.TAU); c.fill(); }
      A.marque(c, 'petanque', 8, -5.2, '#ffffff');
      D.rrect(c, 8, -12.6, 6, 2.6, .8); D.aplat(c, '#2b2742', 1);                                                                                           // hausse
    },
    tir(o) {
      const K = o.K, J = o.J, b = K.bouche(), e = o.cible, C = A.coch, pal = A.palier('petanque');
      let q;
      if (C.on && !C.vol) {                               // le cochonnet attire la boule : tir tendu
        q = Tirs.tire(b[0], b[1], Math.atan2(C.y - b[1], C.x - b[0]), 880, 70, true, DROITE);
      } else {
        const tx = e.x + e.vx * .35, ty = e.def.vol ? A.cy(e) : e.y - 6, dx = tx - b[0], dy = ty - b[1];
        const T = U.borne(Math.hypot(dx, dy) / 400, .46, 1), vx = dx / T, vy = dy / T - G_BOULE * T / 2;
        q = Tirs.tire(b[0], b[1], Math.atan2(vy, vx), Math.hypot(vx, vy), this.degats, true, this);
        if (q) { q.duree = 3.5; q.reb = pal >= 2 ? 2 : 1; }
      }
      const ca = Math.cos(o.ang), sa = Math.sin(o.ang - .5);
      K.recul = 2.1; A.effet(A.ROND, b[0] + ca * 4, b[1] - 3, 0, .22, 15, '#e8ffe0', 1, 1.6);
      P.emet(P.ECLAT, b[0], b[1], 0, 0, .09, 11, VERT);
      for (let i = 0; i < 5; i++) { const s = P.emet(P.FUMEE, b[0] + ca * 5, b[1] - 2, ca * (30 + U.rv() * 70), sa * 60 - 20 - U.rv() * 30, .5 + U.rv() * .3, 5 + U.rv() * 4, '#5a6a6a', -16); s.col2 = '#cfe6d6'; s.a = .6; }
      Sons.joue('tirLourd', SON_T);
    },
    maj(o, dt) { A.maj(dt); },
    dessineTir(c, q) { boule(c, q, 4.8, VERT); },
    surImpact(q, touche) {
      const s = Monde.sol(q.x, q.y - 8), auSol = !touche && s != null && Math.abs(q.y - s) < 4 && q.vy > 0;
      if (auSol && q.reb > 0) {                           // rebond : on relance une boule plus lente
        const vx = q.vx * .6, vy = -Math.max(170, Math.abs(q.vy) * .42);
        const n = Tirs.tire(q.x, s - 3, Math.atan2(vy, vx), Math.hypot(vx, vy), q.degats * (A.palier('petanque') >= 2 ? 1.15 : 1), true, this);
        if (n) { n.duree = 3; n.reb = q.reb - 1; }
        P.gerbe(q.x, s, 5, Math.sign(vx), .9); P.impact(q.x, s - 1, -U.PI / 2, '#dfe6f2', 4); A.effet(A.ROND, q.x, s + 2, 0, .25, 16, '#dfe6f2', 1, .22);
        Monde.secousse(.06); Sons.joue('impact', SON_R);
      } else explose(q.x, q.y - (auSol ? 4 : 0), q.degats, this.zone, touche ? A.dans(q.x, q.y, 8) : null, false);
    },
    special: {
      nom: 'Cochonnet', charge: .3, recharge: 7,
      // lance une mine collante ; la prochaine boule vole droit vers elle : explosion double
      tir(o) {
        const K = o.K, J = o.J, b = K.bouche(), C = A.coch, e = o.cible;
        let dx = J.face * 190, dy = J.y - 8 - b[1]; if (e) { dx = e.x - b[0]; dy = A.cy(e) - b[1]; }
        const T = U.borne(Math.hypot(dx, dy) / 520, .3, .7);
        C.on = true; C.vol = true; C.e = null; C.x = b[0]; C.y = b[1]; C.vx = dx / T; C.vy = dy / T - 900 * T / 2; C.t = 12;
        K.recul = 1; P.emet(P.ECLAT, b[0], b[1], 0, 0, .08, 9, '#ff9a3c'); P.vapeur(b[0], b[1], 3, '#cfe6d6'); Sons.joue('tir', A.SON_COCH);
      }
    }
  });

  // ── Givre ──
  Armes.def('givre', {
    nom: 'Givre', prise: 2, garde: 13, bouche: [29.5, -3.4], couleur: GLACE,
    degats: 5, cadence: 10, portee: 160, chargeur: 0, cone: .7,                 // 50 dégâts/s en cône
    recul: 0, secousse: 0, poussee: 0, douille: false, son: 'charge',
    duree: 3, plein: 2,                         // secondes de jet, secondes pour refaire la pression
    paliers: [{ portee: 200 }, {}, {}],         // 2 : un ennemi brisé refroidit ses voisins de 50 % · 3 : le sol gelé reste 4 s
    dessine(c, K) {
      const D = Dessin, moi = K === Joueur.corps, G = A.giv, res = moi ? G.reserve : 1, jet = moi ? G.jet : 0;
      c.beginPath(); c.moveTo(-1.8, -1); c.lineTo(2.6, -1); c.lineTo(1.3, 4.8); c.lineTo(-2.9, 4.2); c.closePath(); D.aplat(c, '#2b2742', 1.2);
      D.forme(c, q => D.rrect(q, -14.5, -8.6, 13, 9.6, 4.2), '#f1f9ff', '#a8cbe6', 1.3, 0, -3.4);                                                            // bonbonne
      if (!D.eclair) { c.fillStyle = '#2b2742'; c.fillRect(-12.2, -6.6, 2.2, 5.6); c.fillStyle = res > .25 ? '#58c8ff' : '#ff7a5a'; c.fillRect(-12.2, -1 - 5.6 * res, 2.2, 5.6 * res); }
      D.membre(c, [-3, -8, 2, -10.6, 10, -9.4, 15, -6.4], 1.7, '#3a5f86', '#8fd0ff', .9);                                                                    // tuyau
      D.rrect(c, 7, -6, 16.5, 4, 1.2); D.aplat(c, '#35314d', 1.2);                                                                                          // lance
      D.forme(c, q => D.rrect(q, -3.6, -6.6, 12.6, 5.6, 1.3), '#dfe2ee', '#9a9fbd', 1.2, 0, -2);
      D.forme(c, q => D.poly(q, [22, -6.6, 30, -10.6, 30.8, 3.6, 22, -1.4]), '#f1f9ff', '#8ec8ee', 1.2, 0, -4);                                              // buse en éventail
      if (!D.eclair) { c.fillStyle = '#58c8ff'; c.fillRect(-1, -5, 5.5, 1.3); c.strokeStyle = '#ffffff'; c.lineWidth = .8; c.beginPath(); c.moveTo(25, -1); c.lineTo(25, 2.6); c.moveTo(27.6, .4); c.lineTo(27.6, 5); c.stroke(); }   // stalactites
      A.marque(c, 'givre', 9, -8.6, '#58c8ff');
      const b = K.bouche(); Lumiere.halo(b[0], b[1], 6 + 6 * jet, GLACE, .35 + .5 * jet);
    },
    maj(o, dt) {
      A.maj(dt);
      const J = o.J, K = o.K, G = A.giv, e = o.cible, b = K.bouche();
      const jet = !!e && !G.vide && J.etat === '' && K.arme > .55;
      G.portee = this.portee; G.x = b[0]; G.y = b[1];
      if (jet) {
        const ang = Math.atan2(A.cy(e) - b[1], e.x - b[0]); G.ang = G.jet < .05 ? ang : G.ang + U.ecartAngle(G.ang, ang) * Math.min(1, dt * 14);
        G.jet = U.vers(G.jet, 1, 16, dt); G.reserve -= dt / this.duree;
        const ca = Math.cos(G.ang), sa = Math.sin(G.ang);
        if (U.rv() < .55) { const d = (U.rv() - .5) * .6, v = 240 + U.rv() * 200, q = P.emet(P.FUMEE, b[0] + ca * 6, b[1] + sa * 6, Math.cos(G.ang + d) * v, Math.sin(G.ang + d) * v, .45 + U.rv() * .25, 5 + U.rv() * 5, '#dff4ff', -10); q.col2 = '#ffffff'; q.a = .5; }
        if (U.rv() < .4) { const d = (U.rv() - .5) * .7, v = 300 + U.rv() * 260; P.emet(P.ETINCELLE, b[0], b[1], Math.cos(G.ang + d) * v, Math.sin(G.ang + d) * v, .3 + U.rv() * .2, .9, '#ffffff', 60); }
        // palier 3 : le sol gèle sous le jet
        if (A.palier('givre') >= 3) { G.tPlaque = (G.tPlaque || 0) + dt; if (G.tPlaque > .4) { G.tPlaque = 0; const px = b[0] + ca * this.portee * .6, s = Monde.sol(px, J.y - 20); if (s != null) { const p = A.plaques[A.iP]; A.iP = (A.iP + 1) % A.plaques.length; p.x = px; p.y = s; p.t = 4; } } }
        if (G.reserve <= 0) { G.reserve = 0; G.vide = true; P.vapeur(b[0], b[1], 6, '#dff4ff'); P.texte(J.x, J.y - 74, 'PRESSION', '#ff7a5a', 11); Sons.joue('chargeurVide', SON_GV); }
      } else {
        G.jet = U.vers(G.jet, 0, 12, dt); G.reserve = Math.min(1, G.reserve + dt / this.plein);
        if (G.vide && G.reserve >= .5) { G.vide = false; Sons.joue('recharge', SON_G); }
      }
    },
    peutTirer() { return !A.giv.vide; },
    jauge() { return 1 - A.giv.reserve; },
    // un « coup » = un dixième de seconde de jet sur tout ce qui est dans le cône
    tir(o) {
      const J = o.J, K = o.K, G = A.giv, b = K.bouche(), m = o.m, ang = G.jet > .05 ? G.ang : o.ang;
      m.n = (m.n || 0) + 1;
      for (let i = Ennemis.actifs.length - 1; i >= 0; i--) {
        const e = Ennemis.actifs[i]; if (e.mort || e.intouchable) continue;
        const dx = e.x - b[0], dy = A.cy(e) - b[1], d = Math.hypot(dx, dy);
        if (d > this.portee + e.boite.l * .5) continue;
        if (d > 26 && Math.abs(U.ecartAngle(ang, Math.atan2(dy, dx))) > .36 + Math.atan2(e.boite.h * .4, d)) continue;
        Ennemis.blesse(e, this.degats, 0, 0);
        if (e.mort) continue;
        if (m.n % 4) { e.eclair = 0; if (e.corps) e.corps.eclair = 0; }       // pas de flash blanc permanent sous le jet
        A.refroidit(e, .1 / 1.5); e.m.aPv = e.pv;
      }
      if (m.n % 3 === 1) Sons.joue('charge', SON_G);
    },
    special: {
      nom: 'Congère', charge: .3, recharge: 10,
      // dresse un mur de glace (200 PV, 5 s) qui arrête les tirs
      tir(o) {
        const J = o.J, W = A.mur, x = J.x + J.face * 46, s = Monde.sol(x, J.y - 30);
        W.on = true; W.x = x; W.y = s != null ? s : J.y; W.pv = 200; W.t = 5; W.t0 = Monde.t; W.f = J.face;
        P.anneau(x, W.y - 20, 34, '#e8fbff', .3); P.gerbe(x, W.y, 10, 0, 1.4); P.vapeur(x, W.y - 20, 8, '#dff4ff');
        for (let i = 0; i < 8; i++) P.emet(P.ETINCELLE, x, W.y - 4, (U.rv() - .5) * 200, -120 - U.rv() * 240, .35, 1.1, '#ffffff', 500);
        Monde.secousse(.2); Sons.joue('pare', SON_GS);
      }
    }
  });
  Arsenal.regleTout();
})();
