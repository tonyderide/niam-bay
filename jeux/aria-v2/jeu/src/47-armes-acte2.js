'use strict';
// ───────── Les quatre armes de l'acte II : Aiguille (arbalète à rail), Fil d'Ariane (faisceau), Ruche (essaim guidé), Singularité de poche ─────────
// Aiguille    : un seul trait, instantané, magenta ; il traverse la file. Chargeur d'un coup : l'esquive réarme. Immobile 0,5 s = « CALÉ » (+30 %).
// Fil d'Ariane: un fil turquoise, mou et ondulant au départ, qui se TEND et blanchit en 2 s sur la même cible (40 → 120 dégâts/s). Lâcher = zéro.
// Ruche       : six fléchettes bleues qui partent vers le haut puis plongent chacune sur sa cible, même dans le dos : on tire sans viser, en courant.
// Singularité : un orbe noir, lent, qui se plante, aspire les légers pendant 3 s puis implose. Re-tirer le fait imploser tout de suite.
// États et dessins vivent ici (crochet `calque` des armes, `Jeu.chaquePas` pour les mises à jour) ; les paliers se lisent par Arsenal.palier(id).
(function () {
  const A = Arsenal, P = Particules, D = Dessin, L = Lumiere;
  const ROSE = '#ff5ad0', TURQ = '#3df2c4', BLEU = '#6fa8ff', INDIGO = '#9d7bff';
  const son = (arme, geste) => ({ arme, geste });
  const S_AI = son('aiguille', 'tir'), S_AIS = son('aiguille', 'special'), S_FI = son('fil', 'jet'), S_FIS = son('fil', 'special'), S_FIX = son('fil', 'surchauffe');
  const S_RU = son('ruche', 'tir'), S_RUS = son('ruche', 'special'), S_RUI = son('ruche', 'impact'), S_SI = son('singularite', 'tir'), S_SIX = son('singularite', 'implosion'), S_SIS = son('singularite', 'special');
  Object.assign(P.MOTS, { 'CALÉ': ROSE, 'BALISÉ': ROSE, 'DOUBLÉ': '#ffd66a', 'TRIPLÉ': '#ffd66a', 'PERCÉ': ROSE, 'NŒUD': TURQ, 'FIL TENDU': '#ffffff', 'RELAIS': TURQ, 'INTERCEPTÉ': BLEU, 'RELANCE': BLEU, 'REINE': BLEU, 'IMPLOSION': '#d9ccff', 'FRONDE': '#d9ccff' });

  // ── effets brefs ajoutés au calque de l'Arsenal ──
  // RAIL : trait de l'Aiguille. q.a = angle, q.r = longueur, q.v = nombre de cibles traversées (palier 3 : le trait grossit)
  A.RAIL = A.DESSINS.push(function (c, q, u) {
    c.rotate(q.a); const k = 1 - u, g = 1 + q.v * .3, ec = 2 + u * 9;
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = k * k * .5; c.strokeStyle = q.col; c.lineWidth = 9 * g * k + 1; c.beginPath(); c.moveTo(0, 0); c.lineTo(q.r, 0); c.stroke();
    // deux rails qui s'écartent : la signature de l'arme
    c.globalAlpha = k * .9; c.lineWidth = 1.1; c.beginPath(); c.moveTo(4, -ec); c.lineTo(q.r, -ec * .4); c.moveTo(4, ec); c.lineTo(q.r, ec * .4); c.stroke();
    c.globalAlpha = Math.min(1, k * 1.6); c.strokeStyle = '#ffffff'; c.lineWidth = (2.2 * g) * k + .5; c.beginPath(); c.moveTo(0, 0); c.lineTo(q.r, 0); c.stroke();
    // colliers de choc le long du trait
    c.strokeStyle = q.col; c.lineWidth = 1.2;
    for (let x = 46; x < q.r; x += 92) { const r = 5 + u * 14; c.globalAlpha = k * .8; c.beginPath(); c.ellipse(x + u * 30, 0, r * .28, r, 0, 0, U.TAU); c.stroke(); }
  }) - 1;
  // ZIG : arc électrique ou fil noué entre deux points. (q.x, q.y) → (q.a, q.v) en coordonnées monde ; q.r = amplitude
  A.ZIG = A.DESSINS.push(function (c, q, u) {
    const dx = q.a - q.x, dy = q.v - q.y, lon = Math.hypot(dx, dy) || 1, nx = -dy / lon, ny = dx / lon, n = Math.max(3, Math.round(lon / 16)), k = 1 - u, g = Math.floor(u * 5);
    c.globalCompositeOperation = 'lighter';
    for (let pass = 0; pass < 2; pass++) {
      c.globalAlpha = k * (pass ? 1 : .6); c.strokeStyle = pass ? '#ffffff' : q.col; c.lineWidth = pass ? 1.1 : 3.2; c.beginPath(); c.moveTo(0, 0);
      for (let i = 1; i < n; i++) { const t = i / n, o = Math.sin(i * 12.9898 + g * 78.233 + q.r) * q.r * Math.sin(U.PI * t); c.lineTo(dx * t + nx * o, dy * t + ny * o); }
      c.lineTo(dx, dy); c.stroke();
    }
    Lumiere.halo(q.a, q.v, 14, q.col, k * .8);
  }) - 1;
  // SOUFFLE : rayons qui partent du centre (Fronde) ou y reviennent (implosion, q.v = 1)
  A.SOUFFLE = A.DESSINS.push(function (c, q, u) {
    const k = 1 - u, e = q.v ? 1 - u : 1 - (1 - u) * (1 - u);
    c.globalCompositeOperation = 'lighter'; c.strokeStyle = q.col; c.lineWidth = 2.2 * k + .4; c.globalAlpha = k;
    c.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * U.TAU + q.a, r0 = q.r * (.12 + .7 * e), r1 = q.r * Math.min(1, .3 + .8 * e + (i % 2 ? .1 : 0)); c.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); c.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); } c.stroke();
    c.globalAlpha = k * .9; c.strokeStyle = '#ffffff'; c.lineWidth = 3 * k + .5; c.beginPath(); c.arc(0, 0, q.r * (q.v ? 1 - u * .9 : .15 + .85 * e), 0, U.TAU); c.stroke();
  }) - 1;
  // libellé des paliers 2 et 3 : affiché une fois par mission, la première fois que l'effet joue
  const vus = {};
  function annonce(cle, x, y, txt, col) { if (vus[cle] === Joueur.stats) return; vus[cle] = Joueur.stats; P.texte(x, y, txt, col, 12); }

  // ═════════════════════════ AIGUILLE ═════════════════════════
  const LIG = []; for (let i = 0; i < 14; i++) LIG.push({ e: null, t: 0 });
  const BALISE = {
    couleur: ROSE, rayon: 5, portee: 620, poussee: 0,
    dessineTir(c, q) {
      const a = Math.atan2(q.vy, q.vx); c.save(); c.translate(q.x, q.y); c.rotate(a);
      c.fillStyle = ROSE; c.beginPath(); c.moveTo(7, 0); c.lineTo(0, -3.4); c.lineTo(-9, 0); c.lineTo(0, 3.4); c.closePath(); c.fill(); c.fillStyle = '#ffffff'; c.fillRect(-2, -.8, 6, 1.6);
      c.restore(); L.rayon(q.x - Math.cos(a) * 26, q.y - Math.sin(a) * 26, q.x, q.y, 2.2, ROSE, .7, false); L.halo(q.x, q.y, 12, ROSE, .9);
    },
    surImpact(q, touche) {
      P.impact(q.x, q.y, Math.atan2(-q.vy, -q.vx), ROSE, 6);
      const e = touche ? A.dans(q.x, q.y, 10) : null;
      if (e) { e.m.aBalise = 5; P.anneau(e.x, A.cy(e), 40, ROSE, .35); P.texte(e.x, e.y - e.boite.h - 12, 'BALISÉ +25 %', ROSE, 12); Sons.joue('pare', S_AIS); }
    }
  };
  Armes.def('aiguille', {
    nom: 'Aiguille', prise: 2, garde: 14, bouche: [37, -4.4], couleur: ROSE,
    degats: 120, cadence: 3, portee: 640, vitesse: 3000, chargeur: 1, recharge: 1.3, cone: .5,
    recul: 150, secousse: .3, poussee: 170, rayon: 3, douille: false, son: 'tirLourd',
    perces: 3,                                  // ennemis traversés
    paliers: [{ recharge: 1.05 }, {}, {}],      // 2 : perce tout, boucliers compris · 3 : +25 % par ennemi traversé
    dessine(c, K) {
      const moi = K === Joueur.corps, J = Joueur, mu = moi ? J.mun[J.iArme] : null, pret = !mu || mu.reste > 0, T = Monde.t;
      const tend = pret ? 1 : (mu && mu.recharge > 0 ? 1 - mu.recharge / this.recharge : 0);        // la corde se retend pendant la recharge
      c.beginPath(); c.moveTo(-3, -4.4); c.lineTo(-14, -2.6); c.lineTo(-15, 3.4); c.lineTo(-10, 3.8); c.lineTo(-4, .8); c.closePath(); D.aplat(c, '#2b2742', 1.2);        // crosse évidée
      c.beginPath(); c.moveTo(-1.8, -1); c.lineTo(2.6, -1); c.lineTo(1.3, 4.8); c.lineTo(-2.9, 4.2); c.closePath(); D.aplat(c, '#2b2742', 1.2);
      D.rrect(c, -4, -6.2, 41, 1.5, .6); D.aplat(c, '#dfe2ee', 1); D.rrect(c, -4, -3.2, 41, 1.5, .6); D.aplat(c, '#8f95b5', 1);              // deux rails très longs
      D.forme(c, q => D.rrect(q, -5, -7.2, 13, 6.4, 1.4), '#3a3658', '#24213a', 1.2, 0, -2.2);                                              // boîtier
      // branches d'arbalète, repliées vers l'avant quand la corde est lâchée
      const ou = 7 + 3 * (1 - tend), xb = 27;
      c.beginPath(); c.moveTo(xb, -6.4); c.lineTo(xb - 4 - tend * 3, -6.4 - ou); c.lineTo(xb - 2.4 - tend * 3, -7 - ou); c.lineTo(xb + 3, -6.4); c.closePath(); D.aplat(c, '#55507a', 1);
      c.beginPath(); c.moveTo(xb, -1.8); c.lineTo(xb - 4 - tend * 3, -1.8 + ou); c.lineTo(xb - 2.4 - tend * 3, -1.2 + ou); c.lineTo(xb + 3, -1.8); c.closePath(); D.aplat(c, '#3a3658', 1);
      if (!D.eclair) {
        // corde d'énergie : tendue jusqu'au verrou quand le trait est prêt
        const xc = xb - 3.2 - tend * 3, xv = U.mix(xb - 2, 9, tend);
        c.strokeStyle = pret ? '#ffffff' : ROSE; c.lineWidth = pret ? 1 : .8; c.beginPath(); c.moveTo(xc, -6.6 - ou); c.lineTo(xv, -4.6); c.lineTo(xc, -1.4 + ou); c.stroke();
        if (pret) { c.fillStyle = ROSE; c.fillRect(xv, -5.4, 37 - xv, 1.6); c.fillStyle = '#ffffff'; c.fillRect(33, -5.2, 4.6, 1.2); }                // le trait engagé entre les rails
        c.fillStyle = ROSE; c.fillRect(-3, -5.6, 2, 3.2); c.fillRect(0, -5.6, 2, 3.2);
      }
      D.rrect(c, 3, -10, 9, 2.6, 1); D.aplat(c, '#2b2742', 1); if (!D.eclair) { c.fillStyle = '#ff9be6'; c.fillRect(10.6, -9.4, 1.4, 1.4); }            // lunette
      A.marque(c, 'aiguille', 14, -8.6, ROSE);
      if (moi && pret) { const b = K.bouche(); L.halo(b[0], b[1], 5 + Math.sin(T * 9) * 1.2, ROSE, .7); }
    },
    maj(o, dt) {
      const J = o.J, m = o.m, mu = J.mun[J.iArme];
      const immo = J.auSol && Math.abs(J.vx) < 14 && J.etat === '' && mu.reste > 0;
      const av = m.immo || 0; m.immo = immo ? av + dt : 0;
      if (av < .5 && m.immo >= .5 && o.cible) { P.texte(J.x, J.y - 78, 'CALÉ +30 %', ROSE, 11); Sons.joue('charge', S_AI); }
      m.cx = o.cible ? o.cible.x : null; if (o.cible) m.cy = A.cy(o.cible);
    },
    // trait instantané : tout ce qui est sur la ligne, du plus proche au plus lointain
    tir(o) {
      const K = o.K, J = o.J, m = o.m, b = K.bouche(), ca = Math.cos(o.ang), sa = Math.sin(o.ang), pal = A.palier('aiguille'), cale = (m.immo || 0) >= .5, n0 = J.stats.elimines;
      let lon = this.portee, n = 0, deg = this.degats * (cale ? 1.3 : 1), nl = 0;
      let cx3 = 0, cy3 = 0;
      for (let t = 12; t < lon; t += 10) if (Monde.plein(b[0] + ca * t, b[1] + sa * t)) { lon = t; break; }
      for (const e of Ennemis.actifs) {
        if (e.mort || e.intouchable) continue;
        const dx = e.x - b[0], dy = A.cy(e) - b[1], t = dx * ca + dy * sa, d = Math.abs(dy * ca - dx * sa);
        if (t < -4 || t > lon + e.boite.l * .5 || d > Math.abs(sa) * e.boite.l * .5 + Math.abs(ca) * e.boite.h * .5 + 5 || nl >= LIG.length) continue;
        let i = nl++; while (i > 0 && LIG[i - 1].t > t) { LIG[i].e = LIG[i - 1].e; LIG[i].t = LIG[i - 1].t; i--; } LIG[i].e = e; LIG[i].t = t;
      }
      for (let i = 0; i < nl; i++) {
        const e = LIG[i].e, t = Math.max(6, LIG[i].t), x = b[0] + ca * t, y = b[1] + sa * t, pv0 = e.pv, dir = ca >= 0 ? 1 : -1;
        Ennemis.blesse(e, deg, dir, this.poussee);
        if (!e.mort && e.pv >= pv0 - .01) {                  // paré (bouclier, blindage)
          if (pal >= 2 && !e.boss) {                         // palier 2 : le trait passe quand même
            e.pv -= deg; e.eclair = .09; if (e.corps) e.corps.eclair = .09; J.coupPorte(deg); P.texte(x, y - 20, 'PERCÉ', ROSE, 12);
            if (e.pv <= 0) Ennemis.tue(e, dir);
          } else { lon = t; P.impact(x, y, o.ang + U.PI, '#ffffff', 10); break; }
        }
        n++; P.impact(x, y, o.ang, '#ffffff', 9); P.emet(P.ECLAT, x, y, 0, 0, .1, 15, ROSE); P.anneau(x, y, 22 + n * 4, ROSE, .22);
        if (pal >= 3) { deg *= 1.25; cx3 = x; cy3 = y; }
        if (pal < 2 && n > this.perces) { lon = t; break; }
      }
      LIG.forEach(l => { l.e = null; });
      if (pal >= 3 && n >= 2) P.texte(cx3, cy3 - 40, 'CHAÎNE +' + Math.round((Math.pow(1.25, n - 1) - 1) * 100) + ' %', '#ffd66a', 13);
      const tues = J.stats.elimines - n0;
      if (tues >= 2) { P.texte(b[0] + ca * Math.min(lon, 200), b[1] + sa * Math.min(lon, 200) - 46, tues >= 3 ? 'TRIPLÉ' : 'DOUBLÉ', '#ffd66a', 15); J.jauge = Math.min(100, J.jauge + 4 * tues); }
      A.effet(A.RAIL, b[0], b[1], o.ang, .3, lon, ROSE, 1, pal >= 3 ? n : 0); A.effet(A.CROIX, b[0], b[1], o.ang, .12, 20, '#ffd0f4');
      P.emet(P.ECLAT, b[0], b[1], 0, 0, .1, 15, ROSE); P.anneau(b[0], b[1], 20, '#ffd0f4', .2);
      for (let i = 0; i < 5; i++) P.emet(P.ETINCELLE, b[0], b[1], -ca * (80 + U.rv() * 160) + (U.rv() - .5) * 120, -sa * 120 - 40 - U.rv() * 120, .22, 1.1, '#ffd0f4', 500);
      K.recul = 2.3; Monde.gel(n ? .05 : .02); Monde.coup(-ca * 9, -sa * 6); m.immo = 0;
      Sons.joue('tirLourd', S_AI);
    },
    // ligne de mire : pointillé discret, plein et serti d'un losange quand le tireur est calé
    calque(c, o) {
      const J = Joueur, a = J.arme(); if (a !== this || !J.vivant) return;
      const mu = J.mun[J.iArme], m = mu.m; if (!(mu.reste > 0) || m.cx == null || !J.cible) return;
      const b = J.corps.bouche(), cale = (m.immo || 0) >= .5, T = Monde.t;
      c.save(); c.globalAlpha = cale ? .75 : .32; c.strokeStyle = cale ? '#ffffff' : ROSE; c.lineWidth = cale ? 1 : .8; c.setLineDash(cale ? [] : [3, 5]); c.lineDashOffset = -T * 30;
      c.beginPath(); c.moveTo(b[0], b[1]); c.lineTo(m.cx, m.cy); c.stroke(); c.setLineDash([]);
      if (cale) { const r = 9 + Math.sin(T * 10) * 1.2; c.strokeStyle = ROSE; c.lineWidth = 1.4; c.globalAlpha = .95; c.beginPath(); c.moveTo(m.cx, m.cy - r); c.lineTo(m.cx + r, m.cy); c.lineTo(m.cx, m.cy + r); c.lineTo(m.cx - r, m.cy); c.closePath(); c.stroke(); L.halo(m.cx, m.cy, 16, ROSE, .5); }
      c.restore();
    },
    special: {
      nom: 'Balise', charge: .3, recharge: 9,
      tir(o) {
        const K = o.K, b = K.bouche();
        Tirs.tire(b[0], b[1], o.ang, 1100, 6, true, BALISE);
        K.recul = 1; A.effet(A.CROIX, b[0], b[1], o.ang, .1, 14, ROSE); P.emet(P.ECLAT, b[0], b[1], 0, 0, .08, 10, ROSE); Sons.joue('tir', S_AIS);
      }
    }
  });

  // ═════════════════════════ FIL D'ARIANE ═════════════════════════
  const F = A.fil = { jet: 0, m: 0, chaleur: 0, bloque: 0, e: null, x: 0, y: 0, tx: 0, ty: 0, tLache: 9, plein: false };
  const N = A.noeud = { t: 0, n: 0, e: [null, null, null, null], pulse: 0 };
  A.apresCoup.push((e, perte) => {                         // Nœud : les dégâts sont partagés à 60 %
    if (!(N.t > 0)) return; let dedans = false; for (let i = 0; i < N.n; i++) if (N.e[i] === e) dedans = true; if (!dedans) return;
    N.pulse = 1;
    for (let i = 0; i < N.n; i++) { const v = N.e[i]; if (v === e || !A.vif(v)) continue; Ennemis.blesse(v, perte * .6, 0, 0); if (!v.mort && (Monde.t * 10 | 0) % 3) { v.eclair = 0; if (v.corps) v.corps.eclair = 0; } }
  });
  Armes.def('fil', {
    nom: 'Fil d\'Ariane', prise: 2, garde: 12, bouche: [27.5, -3.6], couleur: TURQ,
    degats: 4, cadence: 10, portee: 340, chargeur: 0, cone: .7,
    recul: 0, secousse: 0, poussee: 0, douille: false, son: 'charge',
    duree: 6, froid: 1.6, montee: 2, dps0: 40, dps1: 120,
    paliers: [{ montee: 1.4 }, {}, {}],         // 2 : le fil saute sur une autre cible sans perdre sa montée · 3 : à pleine puissance, le Nœud relie 4 ennemis
    dessine(c, K) {
      const moi = K === Joueur.corps, m = moi ? F.m : 0, ch = moi ? F.chaleur : 0, T = Monde.t;
      c.beginPath(); c.moveTo(-3, -4); c.lineTo(-11.5, -2.4); c.lineTo(-12, 3); c.lineTo(-4, 1.4); c.closePath(); D.aplat(c, '#2b2742', 1.2);
      c.beginPath(); c.moveTo(-1.8, -1); c.lineTo(2.6, -1); c.lineTo(1.3, 4.8); c.lineTo(-2.9, 4.2); c.closePath(); D.aplat(c, '#2b2742', 1.2);
      // bobine : le fil s'y enroule, elle tourne avec la montée
      D.disque(c, 1, -9.4, 5.2); D.aplat(c, '#24213a', 1.2);
      if (!D.eclair) { c.strokeStyle = TURQ; c.lineWidth = 1.5; const r = moi ? T * (2 + 16 * m) : 0; c.beginPath(); c.arc(1, -9.4, 3.2, r, r + 4.4); c.stroke(); c.fillStyle = '#ffffff'; c.fillRect(.3, -10.1, 1.4, 1.4); }
      D.forme(c, q => D.rrect(q, -4.6, -6.8, 15, 6, 1.4), '#dfe2ee', '#9a9fbd', 1.2, 0, -2.2);
      // fourche : deux dents entre lesquelles le fil se tend
      D.rrect(c, 10, -7.6, 17, 1.8, .7); D.aplat(c, ch > .05 ? U.teinte('#55507a', '#ff5a2a', Math.min(1, ch)) : '#55507a', 1);
      D.rrect(c, 10, -1.2, 17, 1.8, .7); D.aplat(c, ch > .05 ? U.teinte('#3a3658', '#ff5a2a', Math.min(1, ch)) : '#3a3658', 1);
      if (!D.eclair) { c.fillStyle = m > .95 ? '#ffffff' : TURQ; c.fillRect(11, -4.4, 16 * (.25 + .75 * m), 1.4 + m); c.fillStyle = TURQ; c.fillRect(-2, -5.4, 6, 1.2); }
      A.marque(c, 'fil', 4, -3.2, TURQ);
      if (moi && F.jet > .05) { const b = K.bouche(); L.halo(b[0], b[1], 6 + 8 * m, m > .95 ? '#ffffff' : TURQ, .8); }
    },
    maj(o, dt) {
      const J = o.J, K = o.K, e = o.cible, b = K.bouche(), pal = A.palier('fil');
      F.x = b[0]; F.y = b[1];
      if (F.bloque > 0) { F.bloque -= dt; F.chaleur = Math.max(0, F.chaleur - dt / this.froid); if (U.rv() < .5) P.vapeur(b[0], b[1], 1, '#c9fff0'); if (F.bloque <= 0) Sons.joue('recharge', S_FI); }
      const tire = !!e && F.bloque <= 0 && J.etat === '' && K.arme > .55;
      if (tire) {
        if (F.e !== e) {
          const relais = pal >= 2 && F.e && F.m > .2;        // palier 2 : la montée est gardée d'une cible à l'autre
          if (relais) { A.effet(A.ZIG, F.tx, F.ty, e.x, .25, 7, TURQ, 1, A.cy(e)); annonce('filRelais', e.x, e.y - e.boite.h - 12, 'RELAIS', TURQ); }
          else F.m = 0;
          F.e = e; if (F.jet < .1) { F.tx = e.x; F.ty = A.cy(e); }
        }
        F.tLache = 0; F.jet = U.vers(F.jet, 1, 18, dt);
        const av = F.m; F.m = Math.min(1, F.m + dt / this.montee);
        if (av < 1 && F.m >= 1) { P.texte(J.x, J.y - 78, 'FIL TENDU', '#ffffff', 12); P.anneau(F.tx, F.ty, 34, '#ffffff', .3); Sons.joue('bouclierPlein', S_FI); }
        F.tx = U.vers(F.tx, e.x, 22, dt); F.ty = U.vers(F.ty, A.cy(e), 22, dt);
        F.chaleur += dt / this.duree;
        if (F.chaleur >= 1) { F.chaleur = 1; F.bloque = this.froid; F.m = 0; F.e = null; P.vapeur(b[0], b[1], 12, '#c9fff0'); P.texte(J.x, J.y - 74, 'SURCHAUFFE', '#ff7a5a', 12); Sons.joue('chargeurVide', S_FIX); }
      } else {
        F.jet = U.vers(F.jet, 0, 14, dt); F.tLache += dt;
        if (F.tLache > (pal >= 2 ? .7 : .22)) { F.m = 0; F.e = null; }      // lâcher = retour à zéro (un changement de cible ou une esquive brève ne le casse pas tout de suite)
        if (F.bloque <= 0) F.chaleur = Math.max(0, F.chaleur - dt / this.froid);
      }
      if (N.t > 0) { N.t -= dt; N.pulse = Math.max(0, N.pulse - dt * 4); }
    },
    peutTirer() { return F.bloque <= 0; },
    jauge() { return F.chaleur; },
    tir(o) {
      const e = F.e && !F.e.mort ? F.e : o.cible, m = o.m; if (!e) return;
      m.n = (m.n || 0) + 1;
      const pv0 = e.pv; Ennemis.blesse(e, (this.dps0 + (this.dps1 - this.dps0) * F.m) / 10, e.x >= o.J.x ? 1 : -1, 0);
      if (!e.mort && e.pv >= pv0 - .001 && m.n % 3 === 0) P.impact(F.tx, F.ty, U.PI, '#ffffff', 4);          // paré (bouclier levé) : le fil ne mord pas
      if (!e.mort && m.n % 3) { e.eclair = 0; if (e.corps) e.corps.eclair = 0; }
      const a = U.rv() * U.TAU, v = 80 + 240 * F.m; P.emet(P.ETINCELLE, F.tx, F.ty, Math.cos(a) * v, Math.sin(a) * v - 40, .2 + .15 * F.m, .9 + F.m * .6, F.m > .95 ? '#ffffff' : TURQ, 300);
      if (F.m >= 1 && m.n % 2 === 0) P.emet(P.ECLAT, F.tx, F.ty, 0, 0, .07, 9, TURQ);
      if (m.n % 3 === 1) Sons.joue('charge', S_FI);
    },
    // le fil : deux brins qui ondulent, se resserrent et blanchissent avec la montée
    calque(c, o) {
      const T = Monde.t;
      if (F.jet > .03 && Joueur.arme() === this) {
        const dx = F.tx - F.x, dy = F.ty - F.y, lon = Math.hypot(dx, dy) || 1, nx = -dy / lon, ny = dx / lon, m = F.m, mou = Math.pow(1 - m, 1.4), n = 16, j = F.jet;
        c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.globalCompositeOperation = 'lighter';
        for (let brin = 0; brin < 2; brin++) {
          c.globalAlpha = j * (.75 + .25 * m); c.strokeStyle = m > .97 ? '#ffffff' : (brin ? '#c9fff0' : TURQ); c.lineWidth = (brin ? .9 : 1.4) + 2.2 * m; c.beginPath(); c.moveTo(F.x, F.y);
          for (let i = 1; i < n; i++) { const t = i / n, o2 = Math.sin(t * (9 + brin * 3) - T * (16 + brin * 5) + brin * U.PI) * (2 + 11 * mou) * Math.sin(U.PI * t); c.lineTo(F.x + dx * t * j + nx * o2, F.y + dy * t * j + ny * o2); }
          c.lineTo(F.x + dx * j, F.y + dy * j); c.stroke();
        }
        // perles de lumière qui courent le long du fil, de plus en plus vite
        c.fillStyle = '#ffffff';
        for (let i = 0; i < 3 + Math.round(4 * m); i++) { const t = (T * (1.2 + 3 * m) + i / (3 + Math.round(4 * m))) % 1, r = 1 + 1.3 * m; c.globalAlpha = j * (.5 + .5 * m); c.beginPath(); c.arc(F.x + dx * t, F.y + dy * t, r, 0, U.TAU); c.fill(); }
        // nœud d'attache sur la cible : un losange qui tourne
        const r = 4 + 5 * m; c.translate(F.tx, F.ty); c.rotate(T * (2 + 9 * m)); c.globalAlpha = j; c.strokeStyle = m > .97 ? '#ffffff' : TURQ; c.lineWidth = 1.5; c.strokeRect(-r, -r, r * 2, r * 2);
        c.restore();
        L.rayon(F.x, F.y, F.x + dx * j, F.y + dy * j, 2 + 5 * m, TURQ, (.25 + .45 * m) * j, m > .95); L.halo(F.tx, F.ty, 10 + 18 * m, m > .95 ? '#ffffff' : TURQ, (.5 + .4 * m) * j);
        Decors.refletLumiere(F.tx, F.ty, 20 + 20 * m, TURQ, .5 * j);
      }
      // Nœud : fils tendus entre les ennemis reliés
      if (N.t > 0) {
        let px = 0, py = 0, pe = null;
        c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
        for (let i = 0; i < N.n; i++) {
          const e = N.e[i]; if (!A.vif(e)) continue; const x = e.x, y = A.cy(e);
          if (pe) {
            const a = Math.min(1, N.t * 2), mx = (px + x) / 2, my = (py + y) / 2 + 10 - N.pulse * 8;
            c.globalAlpha = a * (.6 + .4 * N.pulse); c.strokeStyle = N.pulse > .4 ? '#ffffff' : TURQ; c.lineWidth = 1.4 + 2 * N.pulse; c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(mx, my + 8, x, y); c.stroke();
            c.save(); c.translate(mx, my + 4); c.rotate(T * 3); c.fillStyle = '#ffffff'; c.fillRect(-3, -3, 6, 6); c.restore(); L.halo(mx, my + 4, 12 + 10 * N.pulse, TURQ, a * .8);
          }
          c.globalAlpha = Math.min(1, N.t * 2); c.strokeStyle = TURQ; c.lineWidth = 1.3; c.beginPath(); c.arc(x, y, 8 + Math.sin(T * 8 + i) * 1.5, 0, U.TAU); c.stroke();
          px = x; py = y; pe = e;
        }
        c.restore();
      }
    },
    special: {
      nom: 'Nœud', charge: .3, recharge: 8,
      // relie la cible à ses voisins (200) : pendant 4 s, ce que l'un reçoit, les autres en prennent 60 %
      tir(o) {
        const J = o.J, pal = A.palier('fil'), e0 = (F.e && A.vif(F.e) ? F.e : o.cible) || A.proche(J.x + J.face * 120, J.y - 30, 320, null);
        if (!e0) { P.texte(J.x, J.y - 74, 'PAS DE CIBLE', '#ff7a5a', 11); return; }
        const max = pal >= 3 && F.m >= .95 ? 4 : 2; N.n = 0; N.e[N.n++] = e0;
        let d = e0;
        while (N.n < max) {
          let m = null, dm = 200;
          for (const e of Ennemis.actifs) { if (e.mort || e.intouchable) continue; let deja = false; for (let i = 0; i < N.n; i++) if (N.e[i] === e) deja = true; if (deja) continue; const dd = Math.hypot(e.x - d.x, A.cy(e) - A.cy(d)); if (dd < dm) { dm = dd; m = e; } }
          if (!m) break; A.effet(A.ZIG, d.x, A.cy(d), m.x, .35, 9, TURQ, 1, A.cy(m)); N.e[N.n++] = m; d = m;
        }
        if (N.n < 2) { P.texte(e0.x, e0.y - e0.boite.h - 12, 'SEUL', '#ff7a5a', 11); N.t = 0; return; }
        N.t = 4; N.pulse = 1;
        P.texte(e0.x, e0.y - e0.boite.h - 14, N.n > 2 ? 'NŒUD ×' + N.n : 'NŒUD', TURQ, 13); for (let i = 0; i < N.n; i++) P.anneau(N.e[i].x, A.cy(N.e[i]), 28, TURQ, .3);
        o.K.recul = 1; Monde.secousse(.15); Sons.joue('pare', S_FIS);
      }
    }
  });

  // ═════════════════════════ RUCHE ═════════════════════════
  const CIB = []; for (let i = 0; i < 8; i++) CIB.push({ e: null, d: 0 });
  // cibles à portée, de la plus proche à la plus lointaine (à l'écran seulement) ; renvoie leur nombre
  function cibles(x, y, portee) {
    let n = 0;
    for (const e of Ennemis.actifs) {
      if (e.mort || e.intouchable || !Monde.visible(e.x, 0)) continue; const d = Math.hypot(e.x - x, A.cy(e) - y); if (d > portee) continue;
      if (n < CIB.length) n++; else if (d >= CIB[n - 1].d) continue;
      let i = n - 1; while (i > 0 && CIB[i - 1].d > d) { CIB[i].e = CIB[i - 1].e; CIB[i].d = CIB[i - 1].d; i--; } CIB[i].e = e; CIB[i].d = d;
    }
    return n;
  }
  function tirMenace(x, y, r) { let m = null, dm = r; for (const q of Tirs.p) { if (!q.on || q.ami || q.rouge || q.pris) continue; const d = Math.hypot(q.x - x, q.y - y); if (d < dm) { dm = d; m = q; } } return m; }
  const DRONE = {
    couleur: BLEU, rayon: 4.5, portee: 1e9, poussee: 20,
    dessineTir(c, q) {
      const a = Math.atan2(q.vy, q.vx), T = Monde.t, bat = Math.sin(T * 70 + q.ph * 9) * .5 + .5;
      const v = Math.hypot(q.vx, q.vy) || 1, lon = Math.min(34, v * .07) * Math.min(1, q.vie * 8 + .2);
      c.strokeStyle = BLEU; c.globalAlpha = .55; c.lineWidth = 3; c.beginPath(); c.moveTo(q.x - q.vx / v * lon, q.y - q.vy / v * lon); c.lineTo(q.x, q.y); c.stroke(); c.globalAlpha = 1;
      c.save(); c.translate(q.x, q.y); c.rotate(a); c.scale(1.5, 1.5);
      c.globalAlpha = .85; c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-1, 0); c.lineTo(-5, -3 - 4 * bat); c.lineTo(-2.4, -.4); c.closePath(); c.fill(); c.beginPath(); c.moveTo(-1, 0); c.lineTo(-5, 3 + 4 * bat); c.lineTo(-2.4, .4); c.closePath(); c.fill();      // ailes
      c.globalAlpha = 1; c.fillStyle = q.orb ? '#ffffff' : BLEU; c.beginPath(); c.moveTo(6.4, 0); c.lineTo(-3, -2.7); c.lineTo(-5.4, 0); c.lineTo(-3, 2.7); c.closePath(); c.fill();
      c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(6.4, 0); c.lineTo(1, -1.5); c.lineTo(1, 1.5); c.closePath(); c.fill();
      c.restore();
      L.rayon(q.x - q.vx / v * lon, q.y - q.vy / v * lon, q.x, q.y, 2.6, BLEU, .7, false); L.halo(q.x, q.y, 11, BLEU, .85);
    },
    surImpact(q, touche) {
      P.impact(q.x, q.y, Math.atan2(-q.vy, -q.vx), BLEU, touche ? 5 : 3); if (touche) { P.emet(P.ECLAT, q.x, q.y, 0, 0, .08, 9, BLEU); Sons.joue('impact', S_RUI); }
      // palier 3 : un drone qui tue se relance sur une autre cible
      if (touche && A.palier('ruche') >= 3 && A.tueT === Monde.t && A.tueE && Math.hypot(A.tueE.x - q.x, A.cy(A.tueE) - q.y) < 60 && (q.gen || 0) < 3) {
        const e = A.proche(q.x, q.y, 480, A.tueE);
        if (e) { const n = drone(q.x, q.y - 4, -U.PI / 2 + (U.rv() - .5) * 1.2, 260, q.degats, e); if (n) { n.gen = (q.gen || 0) + 1; n.col = '#ffffff'; } P.anneau(q.x, q.y, 22, BLEU, .25); annonce('rucheRelance', q.x, q.y - 26, 'RELANCE', BLEU); }
      }
    }
  };
  function drone(x, y, ang, v, degats, cible) {
    const q = Tirs.tire(x, y, ang, v, degats, true, DRONE); if (!q) return null;
    q.duree = 3.2; q.cibleE = cible; q.ph = U.rv(); q.orb = false; q.tOrb = 0; q.gen = 0; q.cibleQ = null; return q;
  }
  const NID = A.nid = { on: false, x: 0, y: 0, t: 0, tTir: 0, t0: 0 };
  Armes.def('ruche', {
    nom: 'Ruche', prise: 2, garde: 9, bouche: [12, -13.5], couleur: BLEU,
    degats: 14, cadence: 1 / 1.2, portee: 600, vitesse: 300, chargeur: 2, recharge: 2, cone: .95,
    recul: 26, secousse: .1, poussee: 20, rayon: 4.5, douille: false, son: 'tir',
    drones: 6,
    paliers: [{ drones: 8 }, {}, {}],           // 2 : les drones sans cible tournent autour du héros et interceptent une balle · 3 : un drone qui tue se relance
    dessine(c, K) {
      const moi = K === Joueur.corps, J = Joueur, reste = moi && J.mun[J.iArme] ? J.mun[J.iArme].reste : 2, T = Monde.t;
      c.beginPath(); c.moveTo(-3, -4); c.lineTo(-11, -2.4); c.lineTo(-11.4, 3); c.lineTo(-4, 1.4); c.closePath(); D.aplat(c, '#2b2742', 1.2);
      c.beginPath(); c.moveTo(-1.8, -1); c.lineTo(2.6, -1); c.lineTo(1.3, 4.8); c.lineTo(-2.9, 4.2); c.closePath(); D.aplat(c, '#2b2742', 1.2);
      D.forme(c, q => D.rrect(q, -4.6, -6, 24, 5.6, 1.4), '#4a5a86', '#2c3660', 1.2, 0, -2);                                                  // berceau
      // la ruche : un bloc d'alvéoles hexagonales, ouvertes vers le haut
      D.forme(c, q => D.poly(q, [3, -6, 1.6, -11.4, 5, -15.4, 19, -15.4, 22.4, -11.4, 21, -6]), '#dfe6fb', '#98a6d6', 1.2, 0, -3.4);
      if (!D.eclair) {
        for (let i = 0; i < 6; i++) {
          const x = 5.6 + (i % 3) * 5.4 + (i > 2 ? 2.7 : 0), y = i > 2 ? -8.6 : -12.6, plein = i < reste * 3;
          c.beginPath(); for (let k = 0; k < 6; k++) { const a = k * 1.0472 + .5236; if (k) c.lineTo(x + Math.cos(a) * 2.3, y + Math.sin(a) * 2.3); else c.moveTo(x + Math.cos(a) * 2.3, y + Math.sin(a) * 2.3); } c.closePath();
          c.fillStyle = plein ? (((T * 3 + i) | 0) % 6 === 0 ? '#ffffff' : BLEU) : '#1d2444'; c.fill();
        }
        c.fillStyle = BLEU; c.fillRect(-2, -4.6, 6, 1.2);
      }
      D.rrect(c, 19, -5.4, 5, 3.6, 1); D.aplat(c, '#2b2742', 1);
      A.marque(c, 'ruche', 8, -3.4, BLEU);
    },
    // une salve : chaque drone prend une cible, les cibles sont partagées
    tir(o) {
      const K = o.K, J = o.J, b = K.bouche(), n = this.drones, nc = cibles(J.x, J.y - 30, this.portee);
      for (let i = 0; i < n; i++) {
        const a = -U.PI / 2 + (i / (n - 1) - .5) * 1.7 + (U.rv() - .5) * .12;
        const q = drone(b[0], b[1], a, 250 + U.rv() * 130, this.degats, nc ? CIB[i % nc].e : null); if (q && !nc) { q.orb = A.palier('ruche') >= 2; if (!q.orb) q.duree = .7; }
      }
      for (let i = 0; i < CIB.length; i++) CIB[i].e = null;
      K.recul = 1.2; P.emet(P.ECLAT, b[0], b[1], 0, 0, .09, 13, BLEU); A.effet(A.ROND, b[0], b[1] - 2, 0, .22, 16, '#dfeaff', 1, .5);
      for (let i = 0; i < 4; i++) { const s = P.emet(P.FUMEE, b[0] + (U.rv() - .5) * 10, b[1], (U.rv() - .5) * 60, -50 - U.rv() * 50, .4, 4 + U.rv() * 3, '#4a5a86', -16); s.col2 = '#dfeaff'; s.a = .5; }
      Sons.joue('tir', S_RU);
    },
    // « on tire sans viser » : s'il n'y a personne dans le cône mais des cibles à l'écran (dans le dos, au-dessus), la salve part quand même
    maj(o, dt) {
      const J = o.J, mu = J.mun[J.iArme];
      if (o.cible || J.tirT > 0 || !(mu.reste > 0) || mu.recharge > 0 || J.etat !== '' || !J.vivant) return;
      const nc = cibles(J.x, J.y - 30, this.portee * .8), balle = !nc && A.palier('ruche') >= 2 ? tirMenace(J.x, J.y - 30, 260) : null;
      for (let i = 0; i < CIB.length; i++) CIB[i].e = null;
      if (!nc && !balle) return;
      o.ang = -U.PI / 2; this.tir(o); J.tirT = 1 / this.cadence; mu.reste--; J.tSansCible = 0;
      if (mu.reste <= 0) { mu.recharge = this.recharge; Sons.joue('chargeurVide'); }
    },
    calque(c) {
      if (!NID.on) return;
      const T = Monde.t, g = Math.min(1, (T - NID.t0) / .25), fin = Math.min(1, NID.t / .4), x = NID.x, y = NID.y, ou = .5 + .5 * Math.sin(Math.min(1, NID.tTir * 4) * U.PI);
      c.save(); c.translate(x, y); c.scale(g, g); c.globalAlpha = fin; D.cote = 1;
      D.forme(c, q => D.poly(q, [-11, 0, -13, -7, -7, -15, 7, -15, 13, -7, 11, 0]), '#dfe6fb', '#98a6d6', 1.3, 3, -3);
      c.fillStyle = '#1d2444'; c.beginPath(); c.moveTo(-6, -15); c.lineTo(-4 - ou * 3, -19 - ou * 3); c.lineTo(0, -15); c.lineTo(4 + ou * 3, -19 - ou * 3); c.lineTo(6, -15); c.closePath(); c.fill();        // pétales
      for (let i = 0; i < 3; i++) { c.fillStyle = ((T * 4 + i) | 0) % 3 === 0 ? '#ffffff' : BLEU; c.beginPath(); c.arc(-5 + i * 5, -7, 1.7, 0, U.TAU); c.fill(); }
      c.restore();
      const u = (T * 1.2) % 1; c.save(); c.globalAlpha = (1 - u) * .5 * fin; c.strokeStyle = BLEU; c.lineWidth = 1.2; c.beginPath(); c.ellipse(x, y - 1, 20 + u * 60, (20 + u * 60) * .22, 0, 0, U.TAU); c.stroke(); c.restore();
      L.halo(x, y - 9, 22, BLEU, .6 * fin); Decors.refletLumiere(x, y - 4, 18, BLEU, .6 * fin);
    },
    special: {
      nom: 'Reine', charge: .3, recharge: 12,
      // pose un nid qui lâche un drone par seconde pendant 6 s
      tir(o) {
        const J = o.J, x = J.x + J.face * 34, s = Monde.sol(x, J.y - 30);
        NID.on = true; NID.x = x; NID.y = s != null ? s : J.y; NID.t = 6; NID.tTir = .35; NID.t0 = Monde.t;
        P.anneau(x, NID.y - 8, 34, BLEU, .3); P.gerbe(x, NID.y, 6, 0, 1); P.texte(x, NID.y - 34, 'REINE', BLEU, 12); Monde.secousse(.12); Sons.joue('pare', S_RUS);
      }
    }
  });
  function majRuche(dt) {
    const J = Joueur, T = Monde.t, pal = A.palier('ruche');
    if (NID.on) {
      NID.t -= dt; NID.tTir -= dt;
      if (NID.tTir <= 0 && NID.t > 0) {
        NID.tTir = 1; const e = A.proche(NID.x, NID.y - 30, 520, null);
        if (e || pal >= 2) { const q = drone(NID.x, NID.y - 18, -U.PI / 2 + (U.rv() - .5) * .8, 280, Armes.liste.ruche.degats, e); if (q && !e) q.orb = true; P.emet(P.ECLAT, NID.x, NID.y - 18, 0, 0, .08, 9, BLEU); Sons.joue('tir', S_RU); }
      }
      if (NID.t <= 0) { NID.on = false; P.vapeur(NID.x, NID.y - 8, 5, '#dfeaff'); P.impact(NID.x, NID.y - 8, -U.PI / 2, BLEU, 8); }
    }
    for (const q of Tirs.p) q.pris = false;
    for (const q of Tirs.p) if (q.on && q.def === DRONE && q.cibleQ && q.cibleQ.on && !q.cibleQ.ami) q.cibleQ.pris = true;
    for (const q of Tirs.p) {
      if (!q.on || q.def !== DRONE) continue;
      let tx, ty, vmax = 560, tourne = Math.min(15, 2.5 + q.vie * 17);
      if (q.cibleQ && (!q.cibleQ.on || q.cibleQ.ami)) q.cibleQ = null;
      if (!q.orb && !A.vif(q.cibleE)) { q.cibleE = A.proche(q.x, q.y, 460, null); if (!q.cibleE) { if (pal >= 2) q.orb = true; else q.duree = Math.min(q.duree, q.vie + .35); } }
      if (q.orb) {
        // palier 2 : en orbite autour du héros, le drone se jette sur la première balle orange qui approche
        q.tOrb += dt; q.duree = q.vie + .5; if (q.tOrb > 5 || !J.vivant) { q.on = false; P.impact(q.x, q.y, 0, BLEU, 3); continue; }
        if (!q.cibleQ) { const b = tirMenace(J.x, J.y - 30, 110); if (b) { q.cibleQ = b; b.pris = true; } else { const e = q.tOrb > .5 ? A.proche(J.x, J.y - 30, 240, null) : null; if (e) { q.orb = false; q.cibleE = e; q.duree = q.vie + 2; } } }
        if (q.cibleQ) {
          const b = q.cibleQ; tx = b.x + b.vx * .05; ty = b.y + b.vy * .05; vmax = 700; tourne = 30;
          if (Math.hypot(b.x - q.x, b.y - q.y) < 13) {
            b.on = false; b.pris = false; q.on = false; P.impact(b.x, b.y, 0, '#ffffff', 8); P.emet(P.ECLAT, b.x, b.y, 0, 0, .1, 13, BLEU); P.anneau(b.x, b.y, 18, BLEU, .2);
            P.texte(U.borne(b.x, Monde.cam.x + 50, Monde.cam.x + Monde.largeurVue() - 50), b.y - 16, 'INTERCEPTÉ', BLEU, 11); J.jauge = Math.min(100, J.jauge + 1); Sons.joue('pare', S_RUI); continue;
          }
        } else { const a = T * 4.2 + q.ph * U.TAU; tx = J.x + Math.cos(a) * 36; ty = J.y - 36 + Math.sin(a) * 24; vmax = 330; tourne = 16; }
      } else if (q.cibleE) { tx = q.cibleE.x; ty = A.cy(q.cibleE); }
      else continue;
      const v0 = Math.hypot(q.vx, q.vy) || 1, cur = Math.atan2(q.vy, q.vx), ec = U.ecartAngle(cur, Math.atan2(ty - q.y, tx - q.x));
      const a = cur + U.borne(ec, -tourne * dt, tourne * dt), v = U.vers(v0, vmax, 5, dt);
      q.vx = Math.cos(a) * v; q.vy = Math.sin(a) * v;
      if (U.rv() < .25) P.emet(P.ETINCELLE, q.x, q.y, -q.vx * .1, -q.vy * .1, .14, .8, '#dfeaff', 0);
    }
  }

  // ═════════════════════════ SINGULARITÉ DE POCHE ═════════════════════════
  const O = A.orbe = { on: false, phase: 0, x: 0, y: 0, vx: 0, vy: 0, t: 0, d: 0, n: 0, tic: 0, t0: 0, r: 140 };
  const Z = A.zoneLente = { t: 0, x: 0, y: 0, r: 0 };
  function implose() {
    const a = Armes.liste.singularite, r = O.r, deg = 80 + 10 * O.n, x = O.x, y = O.y;
    O.on = false;
    A.effet(A.SOUFFLE, x, y, U.rv() * 6, .28, r * .9, INDIGO, 1, 1);
    P.emet(P.ECLAT, x, y, 0, 0, .16, 30, '#ffffff'); P.explosion(x, y, .75 + O.n * .04, INDIGO); P.anneau(x, y, r * .7, '#d9ccff', .4);
    const s = Monde.sol(x, y - 20); if (s != null && s - y < 50) { A.effet(A.ROND, x, s + 2, 0, .4, r * .7, '#d9ccff', 1, .2); P.gerbe(x, s, 8, 0, 1.4); }
    Monde.secousse(.5); Monde.gel(.07); Sons.joue('explosion', S_SIX);
    const n = A.zone(x, y, r * .62, deg, 200, null);
    if (n >= 3) P.texte(x, y - 40, 'IMPLOSION ×' + n, '#d9ccff', 14);
    if (O.n > 0) P.texte(x, y - 56, '+' + O.n * 10 + ' ABSORBÉ', '#ffd66a', 11);
    if (A.palier('singularite') >= 3) { Z.t = 4; Z.x = x; Z.y = y; Z.r = r * .75; annonce('singuZone', x, y - 70, 'ZONE LENTE', '#d9ccff'); }
    return n;
  }
  Armes.def('singularite', {
    nom: 'Singularité', prise: 2, garde: 11, bouche: [24, -4.6], couleur: INDIGO,
    degats: 30, cadence: 1 / 2.5, portee: 300, vitesse: 190, chargeur: 0, cone: .7,
    recul: 80, secousse: .14, poussee: 0, douille: false, son: 'tirLourd',
    rayonA: 140, duree: 3,
    paliers: [{ rayonA: 180 }, {}, {}],         // 2 : aspire aussi les tirs orange (+10 à l'implosion par tir) · 3 : l'implosion laisse une zone qui ralentit de 50 % pendant 4 s
    dessine(c, K) {
      const moi = K === Joueur.corps, T = Monde.t, pret = !moi || Joueur.tirT <= 0;
      c.beginPath(); c.moveTo(-3, -4); c.lineTo(-11.5, -2.4); c.lineTo(-12, 3); c.lineTo(-4, 1.4); c.closePath(); D.aplat(c, '#2b2742', 1.2);
      c.beginPath(); c.moveTo(-1.8, -1); c.lineTo(2.6, -1); c.lineTo(1.3, 4.8); c.lineTo(-2.9, 4.2); c.closePath(); D.aplat(c, '#2b2742', 1.2);
      D.forme(c, q => D.rrect(q, -4.6, -7, 14, 6.2, 1.4), '#cfc8ee', '#8a80c0', 1.2, 0, -2.2);
      // cage : deux mâchoires qui tiennent une bille noire
      c.beginPath(); c.moveTo(9, -8.6); c.lineTo(20, -13); c.lineTo(26, -10.6); c.lineTo(24.6, -9); c.lineTo(20, -10.6); c.lineTo(11, -6.4); c.closePath(); D.aplat(c, '#55507a', 1);
      c.beginPath(); c.moveTo(9, -.8); c.lineTo(20, 3.8); c.lineTo(26, 1.4); c.lineTo(24.6, -.2); c.lineTo(20, 1.4); c.lineTo(11, -3); c.closePath(); D.aplat(c, '#3a3658', 1);
      if (!D.eclair) {
        const r = pret ? 4.2 : 4.2 * U.borne(1 - Joueur.tirT / 2.5, .15, 1);
        c.fillStyle = '#05030f'; c.beginPath(); c.arc(19, -4.6, r, 0, U.TAU); c.fill();
        c.strokeStyle = pret ? '#ffffff' : INDIGO; c.lineWidth = .9; c.beginPath(); c.ellipse(19, -4.6, r + 1.6, (r + 1.6) * .34, T * 2.4, 0, U.TAU); c.stroke();
        c.fillStyle = INDIGO; c.fillRect(-2, -5.6, 6, 1.2);
      }
      A.marque(c, 'singularite', 4, -3.2, INDIGO);
      if (moi) { const b = K.bouche(); L.halo(b[0] - 5 * K.face, b[1], pret ? 10 : 5, INDIGO, pret ? .7 : .3); }
    },
    jauge() { return U.borne(Joueur.tirT / 2.5, 0, 1); },
    tir(o) {
      const K = o.K, b = K.bouche(), ca = Math.cos(o.ang), sa = Math.sin(o.ang);
      if (O.on) implose();                                // un seul orbe : re-tirer fait imploser le précédent
      O.on = true; O.phase = 0; O.x = b[0]; O.y = b[1]; O.vx = ca * this.vitesse; O.vy = sa * this.vitesse; O.d = 0; O.n = 0; O.tic = 0; O.t0 = Monde.t; O.r = this.rayonA; O.t = this.duree;
      K.recul = 1.8; A.effet(A.SOUFFLE, b[0], b[1], 0, .2, 26, INDIGO, 1, 1); P.emet(P.ECLAT, b[0], b[1], 0, 0, .1, 13, INDIGO); Monde.coup(-ca * 6, -sa * 4);
      Sons.joue('tirLourd', S_SI);
    },
    calque(c) {
      const T = Monde.t;
      if (Z.t > 0) {                                       // zone lente : disque sombre, rides qui se referment lentement
        const a = Math.min(1, Z.t), x = Z.x, y = Z.y;
        c.save(); c.globalAlpha = .42 * a; c.fillStyle = '#1a0f3a'; c.beginPath(); c.arc(x, y, Z.r, 0, U.TAU); c.fill();
        c.globalAlpha = .9 * a; c.strokeStyle = INDIGO; c.lineWidth = 1.6; c.beginPath(); c.arc(x, y, Z.r, 0, U.TAU); c.stroke();
        c.strokeStyle = '#d9ccff'; c.lineWidth = 1.2; for (let i = 0; i < 3; i++) { const u = 1 - ((T * .35 + i / 3) % 1); c.globalAlpha = .8 * a * (1 - u * .4); c.setLineDash([5, 7]); c.lineDashOffset = T * 6; c.beginPath(); c.arc(x, y, Z.r * u, 0, U.TAU); c.stroke(); }
        c.setLineDash([]); c.restore(); L.halo(x, y, Z.r, INDIGO, .16 * a);
      }
      if (!O.on) return;
      const x = O.x, y = O.y, asp = O.phase === 1, r = asp ? 12 + Math.sin(T * 18) * 1.2 + (1 - O.t / 3) * 3 + O.n * .5 : 7 + Math.min(1, (T - O.t0) * 4) * 2;
      c.save();
      if (asp) {
        // portée de l'aspiration : filets qui tombent vers le centre en spirale
        c.globalCompositeOperation = 'lighter'; c.strokeStyle = INDIGO; c.lineCap = 'round';
        for (let i = 0; i < 16; i++) {
          const u = 1 - ((T * 1.1 + i * .137) % 1), a = i * 2.399 + (1 - u) * 2.2, r0 = r + (O.r - r) * u, r1 = Math.max(r, r0 - 26 * (1.4 - u)), a1 = a + .22;
          c.globalAlpha = .7 * (1 - u * .6); c.lineWidth = .8 + (1 - u) * 1.6; c.beginPath(); c.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); c.lineTo(x + Math.cos(a1) * r1, y + Math.sin(a1) * r1); c.stroke();
        }
        c.globalAlpha = .3; c.lineWidth = 1; c.setLineDash([4, 8]); c.lineDashOffset = T * 20; c.beginPath(); c.arc(x, y, O.r, 0, U.TAU); c.stroke(); c.setLineDash([]);
        c.globalCompositeOperation = 'source-over';
      }
      // l'orbe : disque noir, anneau blanc, disque d'accrétion incliné
      c.globalAlpha = 1; c.fillStyle = '#05030f'; c.beginPath(); c.arc(x, y, r, 0, U.TAU); c.fill();
      c.strokeStyle = '#ffffff'; c.lineWidth = 1.6; c.beginPath(); c.arc(x, y, r + .6, 0, U.TAU); c.stroke();
      c.strokeStyle = INDIGO; c.lineWidth = 2.4; c.beginPath(); c.ellipse(x, y, r * 1.9, r * .5, -.35 + Math.sin(T * 1.7) * .1, 0, U.TAU); c.stroke();
      c.strokeStyle = '#ffffff'; c.lineWidth = 1; c.beginPath(); c.ellipse(x, y, r * 1.9, r * .5, -.35 + Math.sin(T * 1.7) * .1, T * 5, T * 5 + 1.6); c.stroke();
      if (asp) { c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, r + 5, -U.PI / 2, -U.PI / 2 + U.TAU * Math.max(0, O.t / 3)); c.stroke(); }     // compte à rebours
      c.restore();
      L.halo(x, y, r * (asp ? 5 : 3.4), INDIGO, asp ? .75 : .55); L.halo(x, y, r * 1.7, '#ffffff', .35); Decors.refletLumiere(x, y, r * 4, INDIGO, .6);
    },
    special: {
      nom: 'Fronde', charge: .3, recharge: 10,
      // inverse l'orbe : tout ce qu'il tenait est projeté vers l'extérieur
      tir(o) {
        const J = o.J, a = Armes.liste.singularite, x = O.on ? O.x : J.x + J.face * 96, y = O.on ? O.y : J.y - 30, r = (O.on ? O.r : a.rayonA) * .85; let n = 0;
        O.on = false;
        for (let i = Ennemis.actifs.length - 1; i >= 0; i--) {
          const e = Ennemis.actifs[i]; if (e.mort || e.intouchable) continue; const dx = e.x - x, dy = A.cy(e) - y, d = Math.hypot(dx, dy); if (d > r + e.boite.l * .4) continue;
          const dir = dx >= 0 ? 1 : -1; Ennemis.blesse(e, 50, dir, 460); n++;
          if (!e.mort) { e.m.aPousse = .7; if (e.def.vol) { e.vx += dx / (d || 1) * 260; e.vy += dy / (d || 1) * 260; } else { e.vy = -230; e.auSol = false; e.pf = null; } }
        }
        for (const q of Tirs.p) if (q.on && !q.ami && !q.rouge && Math.hypot(q.x - x, q.y - y) < r) { const d = Math.hypot(q.x - x, q.y - y) || 1, v = Math.hypot(q.vx, q.vy) * 1.5; q.vx = (q.x - x) / d * v; q.vy = (q.y - y) / d * v; q.ami = true; q.col = '#d9ccff'; q.degats *= 3; q.vie = 0; q.dernier = null; q.renvoye = true; }
        A.effet(A.SOUFFLE, x, y, U.rv() * 6, .38, r * 1.15, '#d9ccff', 1, 0); A.effet(A.ROND, x, y, 0, .4, r * 1.1, INDIGO, 1, 1);
        P.emet(P.ECLAT, x, y, 0, 0, .14, 28, '#ffffff'); P.anneau(x, y, r, '#ffffff', .35); if (n) P.texte(x, y - 44, n > 1 ? 'FRONDE ×' + n : 'FRONDE', '#d9ccff', 13);
        o.K.recul = 1.5; Monde.secousse(.42); Monde.gel(.05); Sons.joue('explosion', S_SIS);
      }
    }
  });
  function majOrbe(dt) {
    const pal = A.palier('singularite'), a = Armes.liste.singularite;
    if (Z.t > 0) { Z.t -= dt; for (const e of Ennemis.actifs) if (!e.mort && !e.boss && Math.hypot(e.x - Z.x, A.cy(e) - Z.y) < Z.r + e.boite.l * .4) A.ralentit(e, .5, .15); }
    if (!O.on) return;
    if (O.phase === 0) {
      O.x += O.vx * dt; O.y += O.vy * dt; O.d += Math.hypot(O.vx, O.vy) * dt;
      if (U.rv() < .5) P.emet(P.ETINCELLE, O.x + (U.rv() - .5) * 30, O.y + (U.rv() - .5) * 30, 0, 0, .18, .9, '#d9ccff', 0);
      if (O.d >= a.portee || Monde.plein(O.x, O.y) || A.dans(O.x, O.y, 6)) {
        O.phase = 1; O.t = a.duree; O.tic = 0; if (Monde.plein(O.x, O.y)) { O.x -= O.vx * dt * 2; O.y -= O.vy * dt * 2; }
        P.anneau(O.x, O.y, O.r, INDIGO, .45); A.effet(A.SOUFFLE, O.x, O.y, 0, .35, O.r, INDIGO, 1, 1); Monde.secousse(.16); Sons.joue('charge', S_SI);
      }
      return;
    }
    O.t -= dt; O.tic += dt; const tic = O.tic >= .25; if (tic) O.tic -= .25;
    for (let i = Ennemis.actifs.length - 1; i >= 0; i--) {
      const e = Ennemis.actifs[i]; if (e.mort || e.intouchable) continue;
      const dx = O.x - e.x, dy = O.y - A.cy(e), d = Math.hypot(dx, dy); if (d > O.r + e.boite.l * .4) continue;
      if (!e.boss && e.def.masse <= 2) {                  // les légers sont aspirés
        const f = 210 * (1 - d / O.r * .45) / Math.max(.6, e.def.masse) * dt;
        if (e.def.vol) { if (d > 6) { e.x += dx / d * Math.min(d, f); e.y += dy / d * Math.min(d, f); } e.vx *= 1 - Math.min(1, dt * 6); e.vy *= 1 - Math.min(1, dt * 6); }
        else if (Math.abs(dx) > 8) { let nx = e.x + Math.sign(dx) * Math.min(Math.abs(dx), f); const p = e.pf; if (p) nx = U.borne(nx, p.x + 8, p.x + p.l - 8); e.x = nx; e.vx *= 1 - Math.min(1, dt * 8); }
      }
      if (tic) { Ennemis.blesse(e, a.degats * .25, 0, 0); if (!e.mort) { e.eclair = 0; if (e.corps) e.corps.eclair = 0; } }
    }
    if (pal >= 2) for (const q of Tirs.p) {              // palier 2 : les tirs orange tombent dans l'orbe
      if (!q.on || q.ami || q.rouge) continue; const dx = O.x - q.x, dy = O.y - q.y, d = Math.hypot(dx, dy); if (d > O.r) continue;
      if (d < 14) { q.on = false; O.n++; P.impact(q.x, q.y, 0, '#d9ccff', 5); P.emet(P.ECLAT, O.x, O.y, 0, 0, .08, 16, '#ffffff'); annonce('singuAbs', O.x, O.y - 30, 'ABSORBÉ', '#d9ccff'); continue; }
      const v = Math.hypot(q.vx, q.vy), k = Math.min(1, dt * 9); q.vx += (dx / d * v - q.vx) * k; q.vy += (dy / d * v - q.vy) * k; q.col = '#c9b8ff';
    }
    if (O.t <= 0) implose();
  }

  let stats0 = null;
  addEventListener('load', () => {
    if (typeof Jeu === 'undefined' || !Jeu.chaquePas) return;
    Jeu.chaquePas.push(dt => {
      if (!Missions.m || !Joueur.corps) return;
      if (stats0 !== Joueur.stats || !Joueur.vivant) {     // nouvelle mission ou mort : rien ne traîne
        stats0 = Joueur.stats; O.on = false; Z.t = 0; NID.on = false; N.t = 0; F.m = 0; F.e = null; F.jet = 0; F.chaleur = 0; F.bloque = 0;
        if (!Joueur.vivant) return;
      }
      majRuche(dt); majOrbe(dt);
      if (N.t > 0 && Joueur.arme() !== Armes.liste.fil) { N.t -= dt; N.pulse = Math.max(0, N.pulse - dt * 4); }
      if (Joueur.arme() !== Armes.liste.fil) { F.jet = 0; F.m = 0; F.e = null; F.chaleur = Math.max(0, F.chaleur - dt / 2); F.bloque = Math.max(0, F.bloque - dt); }
    });
  });
  Arsenal.regleTout();
})();
