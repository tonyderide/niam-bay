'use strict';
// ───────── Faucheuse (lame à arc) et Cigale (mitrailleuse rotative) ─────────
// Faucheuse : pas de projectile. Trois croissants violets au contact, arrêt sur impact, le troisième balaie large. Coupe les tirs orange.
// Cigale : un flot continu de traçantes jaunes qui s'accélère, pluie de douilles, canons qui rougissent, vapeur. Elle ralentit le porteur.
(function () {
  const A = Arsenal, P = Particules, VIOLET = '#d58bff';
  const SON_F = [{ arme: 'faucheuse', geste: 'coup1' }, { arme: 'faucheuse', geste: 'coup2' }, { arme: 'faucheuse', geste: 'coup3' }, { arme: 'faucheuse', geste: 'onde' }];
  const SON_FS = { arme: 'faucheuse', geste: 'special' }, SON_FC = { arme: 'faucheuse', geste: 'coupe' };
  const SON_C = { arme: 'cigale', geste: 'tir' }, SON_CS = { arme: 'cigale', geste: 'special' }, SON_CX = { arme: 'cigale', geste: 'surchauffe' };
  // balayage de la lame dans la main, par coup : [angle de départ, angle d'arrivée]
  const GESTE = [[-1.9, .9], [1.2, -1.5], [-2.4, 1.3], [-2.6, .6]];
  // croissant à l'écran, par coup : [angle de départ, balayage, rayon (× portée)]
  const ARC = [[-2.0, 2.9, .82], [1.25, -2.8, .82], [-2.7, 4.5, 1.08], [-2.4, 3.0, .9]];
  const DEG = [25, 25, 45, 25];

  // onde de choc du 4ᵉ coup (palier 3) : un croissant qui file
  const ONDE = {
    couleur: VIOLET, rayon: 15, portee: 300, perce: 9, poussee: 140,
    dessineTir(c, q) {
      const f = q.vx >= 0 ? 1 : -1, k = Math.min(1, q.vie * 12);
      c.save(); c.translate(q.x, q.y); c.scale(f, 1);
      c.globalAlpha = .9; c.fillStyle = VIOLET; c.beginPath(); c.moveTo(-6, -26 * k); c.quadraticCurveTo(22, 0, -6, 26 * k); c.quadraticCurveTo(8, 0, -6, -26 * k); c.fill();
      c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-2, -20 * k); c.quadraticCurveTo(17, 0, -2, 20 * k); c.quadraticCurveTo(11, 0, -2, -20 * k); c.fill();
      c.restore(); Lumiere.halo(q.x, q.y, 30, VIOLET, .8);
    },
    surImpact(q) { P.impact(q.x, q.y, Math.atan2(-q.vy, -q.vx), VIOLET, 8); }
  };

  Armes.def('faucheuse', {
    nom: 'Faucheuse', prise: 1, bouche: [25, 9], couleur: VIOLET,
    degats: 25, cadence(o) { return o.m.n === 0 ? 1 / .36 : 1 / .27; }, portee: 70, chargeur: 0, cone: 1.05,
    recul: -55, secousse: .1, poussee: 60, douille: false, son: 'esquive',        // recul négatif : chaque coup fait avancer d'un pas
    paliers: [{ portee: 90 }, {}, {}],          // 2 : chaque coup rend 2 de bouclier · 3 : 4ᵉ coup, onde de choc à distance
    dessine(c, K) {
      const D = Dessin, L = A.lame, T = Monde.t, moi = K === Joueur.corps, al = U.borne(K.arme * 1.4, .25, 1);
      let rot = 0;
      if (moi && T >= L.t0 && T - L.t0 < .3) { const g = GESTE[L.n], u = (T - L.t0) / .13; rot = u < 1 ? U.mix(g[0], g[1], U.lisse(u)) : g[1] * Math.max(0, 1 - (u - 1) / 1.2); }
      c.save(); c.rotate(rot);
      D.membre(c, [-8, 1.2, 23, -1.2], 2.3, '#2b2742', '#6a6590', 1.1);                                              // hampe
      D.rrect(c, -9.5, -.6, 3.4, 3.6, 1); D.aplat(c, VIOLET, 1);
      A.marque(c, 'faucheuse', 2, 0, VIOLET);
      D.rrect(c, 19.5, -4.4, 5.2, 6, 1.2); D.aplat(c, '#dfe2ee', 1.1);                                               // émetteur
      // lame d'arc : un croissant qui s'allume quand l'arme se lève
      c.save(); c.translate(22, -1); c.scale(al, al);
      c.beginPath(); c.moveTo(-1, -3); c.quadraticCurveTo(13, -2, 9.5, 13); c.quadraticCurveTo(6.5, 22, -5.5, 25); c.quadraticCurveTo(3.2, 17.5, 2.8, 9.5); c.quadraticCurveTo(2.4, 3.4, -1, 2.4); c.closePath();
      c.fillStyle = D.T(VIOLET); c.fill(); c.lineWidth = 1; c.strokeStyle = D.ENCRE; c.stroke();
      if (!D.eclair) { c.strokeStyle = '#ffffff'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(1.5, -1.5); c.quadraticCurveTo(10, 0, 7.6, 12); c.quadraticCurveTo(5.4, 19, -2.5, 23); c.stroke(); }
      c.restore(); c.restore();
      const P0 = K.P, ca = Math.cos(P0.ga + rot), sa = Math.sin(P0.ga + rot), lx = 27, ly = 9 * al;
      const w = K.monde(P0.bF.ex + ca * lx - sa * ly, P0.bF.ey + sa * lx + ca * ly);
      Lumiere.halo(w[0], w[1], 9 + 9 * al, VIOLET, .5 + .4 * al);
    },
    tir(o) {
      const J = o.J, K = o.K, m = o.m, f = J.face, pal = A.palier('faucheuse'), nmax = pal >= 3 ? 4 : 3, T = Monde.t;
      if (m.t == null || T < m.t || T - m.t > .75) m.n = 0;
      const n = m.n || 0, large = n === 2, x0 = J.x, y0 = J.y - 32, port = this.portee * (large ? 1.2 : 1), arc = ARC[n];
      m.t = T; m.n = (n + 1) % nmax;
      A.lame.t0 = T; A.lame.n = n; A.lame.f = f;
      A.effet(A.ARC, x0 + f * 6, y0 + (K.visee || 0) * 10, arc[0] + (K.visee || 0) * .7, .2, this.portee * arc[2], large ? '#f0c8ff' : VIOLET, f, arc[1]);
      let touches = 0;
      for (let i = Ennemis.actifs.length - 1; i >= 0; i--) {
        const e = Ennemis.actifs[i]; if (e.mort || e.intouchable) continue;
        const dx = (e.x - x0) * f, dy = A.cy(e) - y0;
        if (dx < (large ? -26 : -12) || dx > port + e.boite.l * .5 || Math.abs(dy) > (large ? 78 : 52) + e.boite.h * .3) continue;
        const cx = e.x - f * e.boite.l * .3, cy = A.cy(e) + (n === 1 ? 8 : -8);
        P.impact(cx, cy, f > 0 ? 0 : U.PI, '#f0c8ff', large ? 12 : 7); P.emet(P.ECLAT, cx, cy, 0, 0, .1, large ? 16 : 11, VIOLET);
        Ennemis.blesse(e, DEG[n], f, large ? 340 : this.poussee); touches++;
        if (large && !e.mort && !e.def.vol) { e.vy = -210; e.auSol = false; e.pf = null; }
      }
      if (n === 3) { const q = Tirs.tire(x0 + f * 20, y0 + 4, f > 0 ? 0 : U.PI, 620, 60, true, ONDE); P.anneau(x0 + f * 20, y0, 34, VIOLET, .25); P.texte(J.x + f * 40, J.y - 84, 'ONDE', VIOLET, 12); }
      if (touches) {
        Monde.gel(large ? .075 : .035); Monde.secousse(large ? .26 : .08); Monde.coup(f * (large ? 7 : 3), 0);
        if (pal >= 2 && J.bouclier < J.bouclierMax) {          // palier 2 : la lame rend du bouclier — un filet cyan remonte de la cible au héros
          J.bouclier = Math.min(J.bouclierMax, J.bouclier + 2 * touches); J.tBouclier = 0;
          P.texte(J.x, J.y - 80, '+' + 2 * touches + ' BOUCLIER', '#9ff6ff', 11);
          for (let i = 0; i < 4; i++) P.emet(P.ETINCELLE, J.x + f * (30 + i * 10), y0 + (U.rv() - .5) * 30, -f * (160 + U.rv() * 120), (U.rv() - .5) * 80, .22, 1.2, '#9ff6ff', 0);
        }
      }
      K.recul = large ? 1.4 : .8;
      Sons.joue(large ? 'tirLourd' : 'esquive', SON_F[n]);
    },
    maj(o, dt) {
      A.maj(dt);
      const J = o.J, L = A.lame, T = Monde.t, F = A.fente, f = J.face;
      // pendant un coup, la lame coupe les tirs orange
      if (T >= L.t0 && T - L.t0 < .2) {
        for (const q of Tirs.p) if (q.on && !q.ami && !q.rouge && (q.x - J.x) * f > -18 && (q.x - J.x) * f < this.portee + 6 && Math.abs(q.y - (J.y - 30)) < 52) {
          q.on = false; P.impact(q.x, q.y, f > 0 ? 0 : U.PI, '#f0c8ff', 8); P.emet(P.ECLAT, q.x, q.y, 0, 0, .1, 12, VIOLET);
          P.emet(P.DEBRIS, q.x, q.y, f * 60, -130, .5, 1.6, q.col, 760); P.emet(P.DEBRIS, q.x, q.y, f * 90, 40, .5, 1.6, q.col, 760);
          P.texte(q.x, q.y - 14, 'COUPÉ', '#f0c8ff', 10); J.jauge = Math.min(100, J.jauge + 1); Sons.joue('pare', SON_FC);
        }
      }
      // Fente en cours : ruée qui traverse
      if (F.t > 0) {
        F.t -= dt; const d = F.f;
        const bord = J.auSol && !Monde.solSous(J.x + d * 26, J.y - 4);
        if (bord || J.etat === 'blesse' || !J.vivant) F.t = 0;
        else {
          J.vx = d * 940; if (!J.auSol) J.vy = 0; J.face = d; J.invul = Math.max(J.invul, .12);
          const q = P.emet(P.FANTOME, J.x, J.y - 26, 0, 0, .2, 26, VIOLET); q.rot = 0; q.vr = 0;
          for (const e of Ennemis.actifs) if (!e.mort && !e.intouchable && e.m.aFente !== F.id && Math.abs(e.x - J.x) < 26 + e.boite.l * .5 && Math.abs(A.cy(e) - (J.y - 30)) < 50) {
            e.m.aFente = F.id; P.impact(e.x, A.cy(e), d > 0 ? 0 : U.PI, '#f0c8ff', 10); P.emet(P.ECLAT, e.x, A.cy(e), 0, 0, .12, 16, VIOLET); Ennemis.blesse(e, 40, d, 120); Monde.gel(.03);
          }
        }
        if (F.t <= 0) { J.vx = d * 150; A.effet(A.TRAIT, J.x, J.y - 30, 0, .3, Math.abs(J.x - F.x0) + 10, VIOLET, d); }
      }
    },
    special: {
      nom: 'Fente', charge: .22, recharge: 3,
      tir(o) {
        const J = o.J, F = A.fente;
        F.t = .2; F.f = J.face; F.x0 = J.x; F.id = (F.id || 0) + 1; J.invul = Math.max(J.invul, .22);
        A.lame.t0 = Monde.t; A.lame.n = 2; o.K.recul = 1.2;
        P.anneau(J.x, J.y - 30, 30, VIOLET, .25); P.gerbe(J.x, J.y, 8, -J.face, 1.3); Monde.secousse(.2); Sons.joue('esquive', SON_FS);
      }
    }
  });

  // ── Cigale ──
  const INCENDIAIRE = {
    couleur: '#ff6a2a', rayon: 3.2, portee: 460, poussee: 14,
    dessineTir(c, q) { A.trainee(c, q, 20, 3.2, '#ff6a2a', .45); Lumiere.halo(q.x, q.y, 12, '#ff6a2a', .9); },
    surImpact(q, touche) { P.impact(q.x, q.y, Math.atan2(-q.vy, -q.vx), '#ff8a2a', 4); if (touche) { const e = A.dans(q.x, q.y, 6); if (e) A.enflamme(e, 3); } }
  };
  Armes.def('cigale', {
    nom: 'Cigale', prise: 2, garde: 15, bouche: [35, -1.6], couleur: '#ffd21a',
    degats: 7, cadence(o) { return 4 + 8 * A.cig.regime; }, portee: 460, vitesse: 1000, chargeur: 0, cone: .6,
    recul: 6, secousse: .03, poussee: 14, rayon: 3, son: 'tir',
    duree: 4,                                   // secondes de tir avant la surchauffe
    paliers: [{ duree: 5.5 }, {}, {}],          // 2 : plus de ralentissement · 3 : au-delà de 70 % de chaleur, balles incendiaires
    dessine(c, K) {
      const D = Dessin, moi = K === Joueur.corps, G = A.cig, ch = moi ? G.chaleur : 0, rot = moi ? G.rot : K.t * 3;
      D.rrect(c, -13, -4.6, 9, 3.4, 1.2); D.aplat(c, '#2b2742', 1.1);                                                       // poignée arrière
      // faisceau de canons : trois visibles, qui tournent
      const metal = ch > .05 ? U.teinte('#55507a', '#ff5a2a', Math.min(1, ch * 1.1)) : '#55507a';
      for (let i = 0; i < 3; i++) { const y = -1.9 + 3.3 * Math.sin(rot + i * 2.094); D.rrect(c, 9, y - 1.1, 25.5, 2.2, .9); D.aplat(c, i === 1 ? U.teinte(metal, '#ffffff', .25) : metal, 1); }
      D.rrect(c, 18.5, -6.3, 2.6, 8.8, 1); D.aplat(c, '#2b2742', 1.1); D.rrect(c, 31, -6.5, 3.4, 9.2, 1.2); D.aplat(c, '#dfe2ee', 1.1);  // bagues
      D.forme(c, q => D.rrect(q, -5.6, -7.6, 16, 10.4, 2), '#4a5a66', '#2c3944', 1.2, 0, -3);                                // carter
      D.disque(c, 2, 5.4, 6.2); D.aplat(c, '#2b2742', 1.2);                                                                 // tambour
      if (!D.eclair) {
        c.strokeStyle = '#ffd21a'; c.lineWidth = 1.6; c.beginPath(); c.arc(2, 5.4, 3.6, rot * .5, rot * .5 + 4.2); c.stroke();
        c.fillStyle = '#ffd21a'; c.beginPath(); c.moveTo(-4, -6.2); c.lineTo(-.5, -6.2); c.lineTo(-3, -1.2); c.lineTo(-6.5, -1.2); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(2, -6.2); c.lineTo(5.5, -6.2); c.lineTo(3, -1.2); c.lineTo(-.5, -1.2); c.closePath(); c.fill();
      }
      c.strokeStyle = D.ENCRE; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-1, -7.6); c.lineTo(1, -10.4); c.lineTo(9, -10.4); c.lineTo(11, -7.6); c.stroke();    // anse
      c.strokeStyle = D.T('#8a93a6'); c.lineWidth = 1.2; c.stroke();
      A.marque(c, 'cigale', -3, 1, '#ffd21a');
      if (ch > .35) { const b = K.bouche(); Lumiere.halo(b[0] - Math.cos(K.P.ga) * 8 * K.face, b[1], 8 + 10 * ch, '#ff5a2a', ch * .8); }
    },
    maj(o, dt) {
      A.maj(dt);
      const J = o.J, K = o.K, G = A.cig, pal = A.palier('cigale');
      const tire = !!o.cible && G.bloque <= 0 && J.etat === '' && K.arme > .55;
      G.regime = U.borne(G.regime + (tire ? dt : -dt * 2.5), 0, 1);
      G.rot += dt * (3 + 34 * G.regime);
      if (G.bloque > 0) { G.bloque -= dt; G.chaleur = Math.max(0, G.chaleur - dt / 2.5); if (U.rv() < .5) { const b = K.bouche(); P.vapeur(b[0], b[1], 1, '#d9d2e6'); } if (G.bloque <= 0) Sons.joue('recharge', SON_C); }
      else if (tire) {
        G.chaleur += dt / this.duree;
        if (G.chaleur >= 1) {
          G.chaleur = 1; G.bloque = 2.5; G.regime = 0; const b = K.bouche();
          P.vapeur(b[0], b[1], 14, '#e6e0f0'); P.texte(J.x, J.y - 74, 'SURCHAUFFE', '#ff7a5a', 12); Sons.joue('chargeurVide', SON_CX);
        }
        if (pal < 2 && J.auSol) J.vx = U.borne(J.vx, -J.R.vitesse * .7, J.R.vitesse * .7);        // elle pèse : −30 % en tirant
        else if (pal >= 2 && J.auSol && Math.abs(J.vx) > J.R.vitesse * .8) {                            // palier 2 : tir en pleine course — gerbes sous les bottes, annonce une fois
          if (U.rv() < .5) P.emet(P.GOUTTE, J.x - J.face * 6, J.y - 1, -Math.sign(J.vx) * (60 + U.rv() * 120), -90 - U.rv() * 90, .3, 1.4, '#ffe9a0', 640);
          if (G.vuCourse !== J.stats) { G.vuCourse = J.stats; P.texte(J.x, J.y - 80, 'TIR EN COURSE', '#ffd21a', 12); }
        }
        if (G.chaleur > .6 && U.rv() < .3) { const b = K.bouche(); P.vapeur(b[0], b[1] - 2, 1, '#b9b2c9'); }
      } else G.chaleur = Math.max(0, G.chaleur - dt / 1.5);
    },
    peutTirer() { return A.cig.bloque <= 0; },
    jauge() { return A.cig.chaleur; },
    tir(o) {
      const K = o.K, b = K.bouche(), G = A.cig, m = o.m, ang = o.ang + (U.rv() - .5) * .09;
      const feu = A.palier('cigale') >= 3 && G.chaleur > .7;
      m.n = (m.n || 0) + 1;
      if (feu && !m.feuVu) P.texte(o.J.x, o.J.y - 84, 'INCENDIAIRE', '#ff8a2a', 12);         // annoncé une fois par montée en chaleur
      m.feuVu = feu;
      const q = Tirs.tire(b[0], b[1], ang, this.vitesse, this.degats, true, feu ? INCENDIAIRE : this); if (q) q.gros = m.n % 3 === 0;
      K.recul = .55; A.effet(A.FLEUR, b[0], b[1], o.ang, .055, 11 + G.regime * 5, this.couleur, 1, U.rv());
      const ca = Math.cos(o.ang), sa = Math.sin(o.ang);
      P.douille(b[0] - ca * 30, b[1] - sa * 30 - 3, ca >= 0 ? 1 : -1);
      Sons.joue('tir', SON_C);
    },
    dessineTir(c, q) {
      A.trainee(c, q, q.gros ? 24 : 15, q.gros ? 3.2 : 2.4, q.gros ? '#fff0a0' : '#ffd21a', q.gros ? .5 : .35);
      Lumiere.halo(q.x, q.y, q.gros ? 11 : 7, '#ffc23a', .75);
    },
    surImpact(q, touche) { P.impact(q.x, q.y, Math.atan2(-q.vy, -q.vx), '#ffd21a', touche ? 3 : 2); },
    special: {
      nom: 'Purge', charge: .3, recharge: 8,
      // vide la chaleur en un jet de vapeur qui étourdit autour de soi
      tir(o) {
        const J = o.J, G = A.cig, x = J.x, y = J.y - 28;
        G.chaleur = 0; G.bloque = 0;
        for (const e of Ennemis.actifs) if (!e.mort && Math.hypot(e.x - x, A.cy(e) - y) < 90 + e.boite.l * .5) { Ennemis.blesse(e, 5, e.x > x ? 1 : -1, 160); e.sonne = Math.max(e.sonne, 1); }
        A.effet(A.ROND, x, J.y - 3, 0, .4, 92, '#ffffff', 1, .2); A.effet(A.ROND, x, y, 0, .32, 90, '#f2eef8', 1, 1);
        for (let i = 0; i < 18; i++) { const a = i / 18 * U.TAU, q = P.emet(P.FUMEE, x + Math.cos(a) * 14, y + Math.sin(a) * 14, Math.cos(a) * 260, Math.sin(a) * 200 - 20, .5 + U.rv() * .4, 9 + U.rv() * 7, '#d9d2e6', -30); q.col2 = '#ffffff'; q.a = .8; }
        P.gerbe(x, J.y, 10, 0, 1.2); Monde.secousse(.26); Sons.joue('explosion', SON_CS);
      }
    }
  });
})();
