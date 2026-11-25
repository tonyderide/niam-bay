'use strict';
// ───────── Moineau (pistolet à rail) et Parapluie (fusil à dispersion) ─────────
// Moineau : aiguilles cyan rectilignes, très rapides, éclair en croix. Sec, précis, sans douille.
// Parapluie : éventail de dix plombs ambrés, gueule de feu large, cartouche rouge, gros recul. Brutal et court.
(function () {
  const A = Arsenal, P = Particules;
  const SON_M = { arme: 'moineau', geste: 'tir' }, SON_MR = { arme: 'moineau', geste: 'ricochet' }, SON_MS = { arme: 'moineau', geste: 'special' };
  const SON_P = { arme: 'parapluie', geste: 'tir' }, SON_PS = { arme: 'parapluie', geste: 'special' }, SON_PR = { arme: 'parapluie', geste: 'renvoi' };

  function aiguille(c, q) {
    const v = Math.hypot(q.vx, q.vy) || 1, ux = q.vx / v, uy = q.vy / v, lon = 34 * Math.min(1, q.vie * 26 + .3);
    // sillage de rail : fil lumineux jusqu'à la bouche, qui s'éteint vite
    if (q.ox != null && q.vie < .16) {
      c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = (1 - q.vie / .16) * .55; c.strokeStyle = q.col; c.lineWidth = 1.1;
      c.beginPath(); c.moveTo(q.ox, q.oy); c.lineTo(q.x, q.y); c.stroke(); c.restore();
    }
    c.strokeStyle = Dessin.ENCRE; c.lineWidth = 4; c.beginPath(); c.moveTo(q.x - ux * lon, q.y - uy * lon); c.lineTo(q.x, q.y); c.stroke();
    c.strokeStyle = q.col; c.lineWidth = 2.2; c.stroke();
    c.strokeStyle = '#ffffff'; c.lineWidth = 1; c.beginPath(); c.moveTo(q.x - ux * lon * .7, q.y - uy * lon * .7); c.lineTo(q.x + ux * 2, q.y + uy * 2); c.stroke();
    Lumiere.halo(q.x - ux * 5, q.y - uy * 5, 11, q.col, .8);
  }
  const RICOCHET = {
    couleur: '#ffffff', rayon: 3, portee: 320, poussee: 30, dessineTir: aiguille,
    surImpact(q, touche) { P.impact(q.x, q.y, Math.atan2(-q.vy, -q.vx), '#bff8ff', touche ? 5 : 3); }
  };

  Armes.def('moineau', {
    nom: 'Moineau', prise: 1, bouche: [17.5, -3.9], couleur: '#7ff2ff',
    degats: 12, cadence: 5, portee: 520, vitesse: 1250, chargeur: 15, recharge: .9, cone: .62,
    recul: 16, secousse: .045, poussee: 45, rayon: 3.2, douille: false, son: 'tir',
    paliers: [{ chargeur: 20 }, {}, {}],        // 2 : chaque 5ᵉ aiguille ricoche (60 %) · 3 : un Coup de bec qui tue rend le chargeur
    dessine(c, K) {
      const D = Dessin, ch = K.charge || 0;
      c.beginPath(); c.moveTo(-2.4, -1.6); c.lineTo(2.8, -1.6); c.lineTo(1.5, 5.6); c.lineTo(-3.5, 4.8); c.closePath(); D.aplat(c, '#2b2742', 1.2);          // poignée
      D.poly(c, [-4, -6.2, -8.2, -8.6, -3, -3.2]); D.aplat(c, '#7ff2ff', 1.1);                                                                              // empennage (la queue du moineau)
      D.rrect(c, 6, -6.9, 12, 1.9, .7); D.aplat(c, '#3a3658', 1.1); D.rrect(c, 6, -2.8, 12, 1.9, .7); D.aplat(c, '#3a3658', 1.1);                           // deux rails
      if (!D.eclair) { c.fillStyle = ch > 0 ? U.teinte('#7ff2ff', '#ffffff', ch) : '#7ff2ff'; c.fillRect(7, -4.8, 10.2, 1.8 + ch * .4); }                    // arc entre les rails
      D.forme(c, q => D.rrect(q, -4.4, -6.6, 11.6, 5.4, 1.4), '#f1f4fb', '#a9afcb', 1.2, 0, -1.9);                                                           // culasse céramique
      if (!D.eclair) { c.fillStyle = '#2b2742'; c.fillRect(-1.6, -4.4, 5.2, 1); }
      A.marque(c, 'moineau', -2.6, -8.2, '#7ff2ff');
      if (ch > 0) { const b = K.bouche(); Lumiere.halo(b[0], b[1], 5 + 9 * ch, '#7ff2ff', .9); }
    },
    tir(o) {
      const K = o.K, b = K.bouche(), m = o.m; m.n = (m.n || 0) + 1;
      const q = Tirs.tire(b[0], b[1], o.ang, this.vitesse, this.degats, true, this);
      if (q) { q.ox = b[0]; q.oy = b[1]; q.ric = A.palier('moineau') >= 2 && m.n % 5 === 0; if (q.ric) q.col = '#ffffff'; }
      K.recul = 1; A.effet(A.CROIX, b[0], b[1], o.ang, .07, 12, this.couleur);
      P.emet(P.ETINCELLE, b[0], b[1] - 2, -Math.cos(o.ang) * 60, -110, .14, 1, '#bff8ff', 500);
      Sons.joue('tir', SON_M);
    },
    maj(o, dt) { A.maj(dt); },
    dessineTir: aiguille,
    surImpact(q, touche) {
      const a = Math.atan2(-q.vy, -q.vx);
      P.impact(q.x, q.y, a, q.col, touche ? 5 : 3);
      if (touche) { const r = P.emet(P.ANNEAU, q.x, q.y, 0, 0, .14, 9, '#bff8ff'); r.a = 1; }
      if (touche && q.ric) {
        const e0 = A.dans(q.x, q.y, 8), e1 = A.proche(q.x, q.y, 260, e0);
        if (e1) {
          const n = Tirs.tire(q.x, q.y, Math.atan2(A.cy(e1) - q.y, e1.x - q.x), 1100, q.degats * .6, true, RICOCHET);
          if (n) { n.ox = q.x; n.oy = q.y; n.dernier = e0; } Sons.joue('pare', SON_MR);
        }
      }
    },
    special: {
      nom: 'Coup de bec', charge: .6, recharge: 4,
      // lance instantanée : 90 dégâts à tout ce qu'elle traverse
      tir(o) {
        const K = o.K, J = o.J, b = K.bouche(), ca = Math.cos(o.ang), sa = Math.sin(o.ang), lon = 640, n0 = J.stats.elimines;
        for (let i = Ennemis.actifs.length - 1; i >= 0; i--) {
          const e = Ennemis.actifs[i]; if (e.mort || e.intouchable) continue;
          const dx = e.x - b[0], dy = A.cy(e) - b[1], t = dx * ca + dy * sa, d = Math.abs(dy * ca - dx * sa);
          if (t < -6 || t > lon || d > e.boite.h * .5 + 7) continue;
          P.impact(b[0] + ca * t, b[1] + sa * t, o.ang, '#ffffff', 9); P.anneau(b[0] + ca * t, b[1] + sa * t, 20, '#bff8ff', .22);
          Ennemis.blesse(e, 90, ca >= 0 ? 1 : -1, 220);
        }
        if (A.palier('moineau') >= 3 && J.stats.elimines > n0) {          // palier 3 : le Coup de bec a tué → chargeur rendu
          const mun = J.mun[J.iArme]; mun.reste = Armes.liste.moineau.chargeur; mun.recharge = 0; P.texte(J.x, J.y - 74, 'CHARGEUR RENDU', '#7ff2ff', 11); Sons.joue('recharge', SON_M);
        }
        A.effet(A.BEC, b[0], b[1], o.ang, .3, lon, '#7ff2ff'); A.effet(A.CROIX, b[0], b[1], o.ang, .16, 26, '#bff8ff');
        P.anneau(b[0], b[1], 26, '#bff8ff', .25); P.emet(P.ECLAT, b[0], b[1], 0, 0, .12, 16, '#7ff2ff');
        K.recul = 1.8; Monde.secousse(.34); Monde.gel(.04); Monde.coup(-ca * 8, -sa * 5); if (J.auSol) J.vx -= ca * 150;
        Sons.joue('tirLourd', SON_MS);
      }
    }
  });

  // ── Parapluie ──
  Armes.def('parapluie', {
    nom: 'Parapluie', prise: 2, garde: 13, bouche: [27, -3.6], couleur: '#ffc46a',
    degats: 7, plombs: 10, dispersion: .52, cadence: 1.1, portee: 220, vitesse: 800, chargeur: 4, recharge: 1.2, cone: .75,
    recul: 120, secousse: .22, poussee: 45, rayon: 2.6, son: 'tirLourd',
    paliers: [{ recharge: .9 }, {}, {}],        // 2 : repoussé contre un mur ou un autre ennemi = 30 dégâts · 3 : tirer vers le bas en l'air = second saut
    dessine(c, K) {
      const D = Dessin;
      c.beginPath(); c.moveTo(-3, -3.6); c.lineTo(-12.5, -1.6); c.lineTo(-12.8, 3.6); c.lineTo(-4, 1.6); c.closePath(); D.aplat(c, '#6a4034', 1.2);        // crosse
      c.beginPath(); c.moveTo(-1.8, -1); c.lineTo(2.6, -1); c.lineTo(1.3, 4.8); c.lineTo(-2.9, 4.2); c.closePath(); D.aplat(c, '#2b2742', 1.2);
      D.rrect(c, 8, -5.9, 14.5, 4.6, 1.2); D.aplat(c, '#35314d', 1.2);                                                                                      // canon épais
      D.rrect(c, 10, -1.6, 9, 3.2, 1.2); D.aplat(c, '#8a5a3c', 1.1);                                                                                        // pompe
      D.forme(c, q => D.rrect(q, -4.6, -6.4, 13.6, 5.6, 1.3), '#dfe2ee', '#9a9fbd', 1.2, 0, -2);                                                             // boîtier
      D.forme(c, q => D.poly(q, [21, -6.6, 27.5, -9.4, 28.4, 2, 21, -.8]), '#55507a', '#2b2742', 1.2, 0, -3);                                                // gueule évasée (le tromblon)
      if (!D.eclair) { c.fillStyle = '#ffc46a'; c.fillRect(-1.4, -4.9, 7, 1.3); c.fillStyle = '#ff5a4a'; c.fillRect(3.2, -2.6, 2.6, 1.6); }
      A.marque(c, 'parapluie', 10, -7.6, '#ffc46a');
    },
    tir(o) {
      const K = o.K, J = o.J, b = K.bouche(), ang = o.ang;
      for (let i = 0; i < 10; i++) {
        const d = (i / 9 - .5) * this.dispersion + (U.rv() - .5) * .07, v = this.vitesse * (.82 + U.rv() * .36);
        const q = Tirs.tire(b[0], b[1], ang + d, v, this.degats, true, this); if (q) q.v0 = v;
      }
      K.recul = 1.9; A.effet(A.EVENTAIL, b[0], b[1], ang, .1, 46, this.couleur);
      P.emet(P.ECLAT, b[0] + Math.cos(ang) * 6, b[1] + Math.sin(ang) * 6, 0, 0, .08, 15, '#ffb04a');
      for (let i = 0; i < 4; i++) { const q = P.emet(P.FUMEE, b[0] + Math.cos(ang) * (8 + i * 7), b[1] + Math.sin(ang) * (8 + i * 7), Math.cos(ang) * (60 + i * 30), Math.sin(ang) * 60 - 14, .45 + U.rv() * .3, 6 + i * 1.6, '#6a5676', -18); q.col2 = '#b9a7b6'; q.a = .55; }
      const dl = P.emet(P.DOUILLE, b[0] - Math.cos(ang) * 22, b[1] - Math.sin(ang) * 22 - 2, -Math.cos(ang) * 70, -170 - U.rv() * 50, 1.3, 2, '#ff5a4a', 760); dl.vr = 24;
      if (!J.auSol && Math.sin(ang) > .45 && A.palier('parapluie') >= 3 && J.vy > -200) {       // palier 3 : recul propulseur
        J.vy = -480; P.anneau(J.x, J.y - 6, 26, '#ffc46a', .25); P.texte(J.x, J.y - 70, 'REBOND', '#ffc46a', 11);
      }
      Monde.gel(.02); Sons.joue('tirLourd', SON_P);
    },
    maj(o, dt) {
      A.maj(dt);
      // les plombs s'essoufflent après 120 unités
      for (const q of Tirs.p) if (q.on && q.def === this) { const d = q.vie * (q.v0 || this.vitesse); q.degats = this.degats * (d < 120 ? 1 : Math.max(.3, 1 - (d - 120) / 100 * .7)); }
    },
    dessineTir(c, q) {
      const d = q.vie * (q.v0 || 800), f = d < 120 ? 1 : Math.max(.35, 1 - (d - 120) / 130);
      c.globalAlpha = Math.min(1, f + .2); A.trainee(c, q, 11 * f + 2, 2.8 * f + .6, f > .6 ? '#ffc46a' : '#e08a3c', f > .6 ? .4 : 0); c.globalAlpha = 1;
      if (f > .7) Lumiere.halo(q.x, q.y, 7, '#ffb04a', .6);
    },
    surImpact(q, touche) {
      P.impact(q.x, q.y, Math.atan2(-q.vy, -q.vx), '#ffc46a', 2);
      if (touche && A.palier('parapluie') >= 2) { const e = A.dans(q.x, q.y, 6); if (e) e.m.aPousse = .45; }
    },
    special: {
      nom: 'Coup de vent', charge: .35, recharge: 6,
      // souffle court : repousse, étourdit, fait tomber les gardes, renvoie les tirs orange
      tir(o) {
        const J = o.J, f = J.face, y = J.y - 30; let n = 0;
        for (const e of Ennemis.actifs) {
          if (e.mort) continue; const dx = (e.x - J.x) * f;
          if (dx > -10 && dx < 130 && Math.abs(A.cy(e) - y) < 70) { Ennemis.blesse(e, 14, f, 380); e.sonne = Math.max(e.sonne, .9); e.m.gardeBrisee = 1.5; if (!e.mort && !e.def.vol) { e.vy = -160; e.auSol = false; e.pf = null; } if (A.palier('parapluie') >= 2) e.m.aPousse = .6; }
        }
        for (const q of Tirs.p) if (q.on && !q.ami && !q.rouge && (q.x - J.x) * f > -14 && (q.x - J.x) * f < 140 && Math.abs(q.y - y) < 70) {
          q.ami = true; q.vx = -q.vx * 1.6; q.vy = -q.vy * 1.6; q.col = '#bff8ff'; q.degats *= 3; q.vie = 0; q.dernier = null; q.renvoye = true; J.jauge = Math.min(100, J.jauge + 3); n++;
          P.impact(q.x, q.y, f > 0 ? 0 : U.PI, '#bff8ff', 6);
        }
        if (n) { P.texte(J.x + f * 50, y - 34, n > 1 ? 'RENVOI ×' + n : 'RENVOI', '#bff8ff', 12); Sons.joue('pare', SON_PR); }
        A.effet(A.VENT, J.x + f * 22, y, 0, .34, 78, '#eaf6ff', f);
        P.gerbe(J.x + f * 50, J.y, 12, f, 1.6); P.gerbe(J.x + f * 95, J.y, 8, f, 1.2); P.vapeur(J.x + f * 60, y, 8, '#cfe2ff');
        o.K.recul = 1.5; Monde.secousse(.3); Monde.coup(-f * 6, 0); if (J.auSol) J.vx -= f * 90; Sons.joue('tirLourd', SON_PS);
      }
    }
  });
})();
