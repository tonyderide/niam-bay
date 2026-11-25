'use strict';
// ───────── Affichage en jeu : vie, bouclier, arme (chargeur ou chaleur), série, jauge spéciale, bandeau d'ARIA, boss ─────────
// Remplace Interface.dessine du moteur (l'état et Interface.maj restent ceux de 16-interface.js).
// Applique aussi les options : taille et position des boutons, tir manuel (bouton FEU), tremblement, volumes.
(function () {
  const I = IU, D = Dessin, BL = 'rgba(240,247,255,';
  const H = { comboVu: 0, tCombo: 9, jaugeVue: 0, tPlein: 0, pvAff: 100, tIntro: 0 };
  // options de texte réutilisées (aucune allocation par image)
  const oP = { taille: 7, graisse: 600, esp: 2.2, align: 'left', couleur: BL + '.62)' };
  const oN = { taille: 10, graisse: 600, esp: 1.4, align: 'left', couleur: '#f4f8ff' };
  const oR = { taille: 7, graisse: 600, esp: 2.2, align: 'right', couleur: BL + '.6)' };
  const oS = { taille: 19, graisse: 300, esp: 1.4, align: 'right', couleur: '#f4f8ff' };
  const oC = { taille: 8, graisse: 600, esp: 3, align: 'center', couleur: BL + '.85)' };
  const oV = { taille: 12, graisse: 500, esp: .2, align: 'left', couleur: '#f6f9ff' };
  const oQ = { taille: 7.5, graisse: 700, esp: 2.4, align: 'left', couleur: '#5cecff' };
  const oX = { taille: 22, graisse: 700, esp: 0, align: 'right', couleur: '#f4f8ff' };
  const tx = (c, s, x, y, o, col, taille) => { const c0 = o.couleur, t0 = o.taille; if (col) o.couleur = col; if (taille) o.taille = taille; D.texte(c, s, x, y, o); o.couleur = c0; o.taille = t0; };
  // barre penchée (parallélogramme)
  const barre = (c, x, y, l, h, col) => { if (l <= 0) return; c.beginPath(); c.moveTo(x + h * .5, y); c.lineTo(x + l + h * .5, y); c.lineTo(x + l, y + h); c.lineTo(x, y + h); c.closePath(); c.fillStyle = col; c.fill(); };
  const score6 = []; for (let i = 0; i < 10; i++) score6.push('' + i);

  function dessine(c, dtReel) {
    const J = Joueur, N = Interface, L = Ecran.L, HH = Ecran.H, a = J.arme(), dt = Math.min(.05, dtReel || .016), T = Jeu.tReel;
    const X = 16, Y = 13;
    if (Ecrans.pause() && !(Ecrans.sommet().d.id === 'rideau')) return;      // menus posés sur le jeu : l'affichage s'efface
    c.save(); c.globalAlpha = 1; c.lineCap = 'butt'; c.lineJoin = 'miter';
    // ── alerte : bords rouges (dégât reçu, vie basse) ──
    const bas = J.vivant && J.pv <= 25 ? .2 + .12 * Math.sin(J.t * 7) : 0, fl = Math.max(0, 1 - N.tDegat / .35) * .5, r = Math.max(bas, fl);
    if (r > 0) { const g = c.createRadialGradient(L / 2, HH / 2, HH * .62, L / 2, HH / 2, L * .62); g.addColorStop(0, 'rgba(255,40,60,0)'); g.addColorStop(1, 'rgba(255,40,60,' + r + ')'); c.fillStyle = g; c.fillRect(0, 0, L, HH); }
    // voile discret derrière le coin haut-gauche et haut-droit : lisible sur n'importe quel ciel
    let g = c.createLinearGradient(0, 0, 0, 74); g.addColorStop(0, 'rgba(7,5,20,.5)'); g.addColorStop(1, 'rgba(7,5,20,0)'); c.fillStyle = g; c.fillRect(0, 0, L, 74);

    // ── la perle : jauge spéciale en couronne ──
    H.jaugeVue = U.vers(H.jaugeVue, J.jauge || 0, 6, dt);
    const plein = (J.jauge || 0) >= 100, px = X + 15, py = Y + 17, pr = 8.5, rr = 14.5, u = U.borne(H.jaugeVue / 100, 0, 1);
    H.tPlein = plein ? H.tPlein + dt : 0;
    c.lineWidth = 2.4; c.strokeStyle = 'rgba(10,8,26,.6)'; c.beginPath(); c.arc(px, py, rr, 0, U.TAU); c.stroke();
    c.lineWidth = 1.8; c.strokeStyle = BL + '.2)'; c.beginPath(); c.arc(px, py, rr, 0, U.TAU); c.stroke();
    if (u > 0) { c.strokeStyle = plein ? ((T * 4 | 0) & 1 ? '#ffffff' : '#ffd66a') : '#5cecff'; c.lineCap = 'round'; c.beginPath(); c.arc(px, py, rr, -U.PI / 2, -U.PI / 2 + U.TAU * u); c.stroke(); c.lineCap = 'butt'; }
    I.perle(c, px, py, pr, plein ? 1.2 + .5 * Math.sin(T * 8) : .55);
    if (N.voix && N.voix.qui === 'ARIA') I.couronne(c, px, py, pr + 1.5, T, 12, .55);
    if (plein) {
      const p = (H.tPlein * 1.2) % 1; c.globalAlpha = 1 - p; c.lineWidth = 1; c.strokeStyle = '#ffd66a'; c.beginPath(); c.arc(px, py, rr + p * 9, 0, U.TAU); c.stroke(); c.globalAlpha = 1;
    }

    // ── bouclier et vie ──
    const x0 = X + 40, lb = 132 * U.borne(J.pvMax / 100, .6, 1.5), ls = lb * U.borne(J.bouclierMax / Math.max(1, J.pvMax) * 2, 0, 1) * .5 + lb * .5 * (J.bouclierMax > 0 ? 1 : 0);
    if (J.tSurcharge > 0) { tx(c, 'SURCHARGE', x0 + 2, Y + 3, oP, '#bff8ff'); c.lineWidth = 2; c.strokeStyle = '#bff8ff'; c.beginPath(); c.arc(px, py, rr, -U.PI / 2, -U.PI / 2 + U.TAU * J.tSurcharge / J.SURCHARGE.duree); c.stroke(); }
    else if (plein) tx(c, 'SURCHARGE · TOUCHER LA PERLE', x0 + 2, Y + 3, oP, (T * 4 | 0) & 1 ? '#ffffff' : '#ffd66a');
    else tx(c, (J.perso && J.perso.indicatif) || 'VOLTIGEUR 12', x0 + 2, Y + 3, oP);
    // bouclier : filet cyan
    if (J.bouclierMax > 0) {
      barre(c, x0 - 1, Y + 9, ls + 2, 4.6, 'rgba(10,8,26,.55)'); barre(c, x0, Y + 10, ls, 2.6, BL + '.16)');
      barre(c, x0, Y + 10, ls * J.bouclier / J.bouclierMax, 2.6, J.tBouclier < .3 ? '#ffffff' : J.bouclier <= 0 ? '#ff7a5a' : '#62e6ff');
    }
    // vie : barre nacre, retard rouge, crans tous les 10
    const yv = Y + 17, hv = 7;
    barre(c, x0 - 1.5, yv - 1, lb + 3, hv + 2, 'rgba(10,8,26,.6)'); barre(c, x0, yv, lb, hv, BL + '.13)');
    barre(c, x0, yv, lb * Math.max(0, N.pvVu) / J.pvMax, hv, 'rgba(255,84,84,.95)');
    barre(c, x0, yv, lb * Math.max(0, J.pv) / J.pvMax, hv, J.pv <= 25 ? '#ff6474' : '#f4f8ff');
    c.fillStyle = 'rgba(10,8,26,.75)'; const nc = Math.round(J.pvMax / 10); for (let i = 1; i < nc; i++) { const xx = x0 + lb * i / nc; c.beginPath(); c.moveTo(xx + hv * .5 - .5, yv); c.lineTo(xx + hv * .5 + .5, yv); c.lineTo(xx + .5, yv + hv); c.lineTo(xx - .5, yv + hv); c.fill(); }
    H.pvAff = Math.round(Math.max(0, J.pv));
    tx(c, '' + H.pvAff, x0 + lb + 10, yv + hv / 2 + .5, oN, J.pv <= 25 ? '#ff8f9a' : '#f4f8ff', 10.5);
    // charges d'esquive : losanges
    const ne = J.R.esqCharges, xe = x0 + lb + 40;
    for (let i = 0; i < ne; i++) {
      const x = xe + i * 10, ok = i < J.esquives;
      D.poly(c, [x, yv - 1.5, x + 3.6, yv + 3.5, x, yv + 8.5, x - 3.6, yv + 3.5]); c.fillStyle = ok ? '#62e6ff' : 'rgba(10,8,26,.55)'; c.fill(); c.lineWidth = .9; c.strokeStyle = BL + (ok ? '.95)' : '.38)'); c.stroke();
    }

    // ── arme : pictogramme, nom, chargeur en traits ou jauge de chaleur ; arme suivante en retrait ──
    if (a) {
      const m = J.mun[J.iArme], ya = Y + 38, ec = N.tArme < .3 ? 1 - N.tArme / .3 : 0, col = a.couleur || '#7ff2ff';
      c.fillStyle = col; c.fillRect(x0, ya - 5, 2, 10);
      tx(c, a.nom.toUpperCase(), x0 + 7 + ec * 5, ya + .5, oN, ec ? '#ffffff' : null);
      const xg = x0 + 12 + D.largeurTexte(c, a.nom.toUpperCase(), oN) + 8, lg = 84;
      if (a.jauge) {
        const j = U.borne(a.jauge(J._o), 0, 1), chaud = j > .8;
        barre(c, xg - 1, ya - 3.5, lg + 2, 7, 'rgba(10,8,26,.55)'); barre(c, xg, ya - 2.5, lg, 5, BL + '.16)'); barre(c, xg, ya - 2.5, lg * j, 5, chaud ? ((T * 9 | 0) & 1 ? '#ffffff' : '#ff6a4a') : col);
        c.fillStyle = BL + '.5)'; c.fillRect(xg + lg * .8 + 1, ya - 4.5, 1, 9);
        if (chaud) tx(c, 'CHALEUR', xg + lg + 8, ya + .5, oP, '#ff8a6a', 6.5);
      } else if (a.chargeur > 0) {
        const n = Math.min(a.chargeur, 30), pas = Math.min(5, lg / n);
        if (m.recharge > 0) {
          const q = 1 - m.recharge / a.recharge;
          barre(c, xg, ya - 1.5, n * pas, 3, BL + '.18)'); barre(c, xg, ya - 1.5, n * pas * q, 3, col);
          tx(c, 'RECHARGE', xg + n * pas + 8, ya + .5, oP, (T * 6 | 0) & 1 ? '#ffffff' : BL + '.7)', 6.5);
        } else {
          const reste = m.reste * n / a.chargeur, peu = m.reste <= a.chargeur * .25;
          for (let i = 0; i < n; i++) { c.fillStyle = i < reste ? (peu ? '#ffb24a' : col) : BL + '.18)'; const xx = xg + i * pas; c.beginPath(); c.moveTo(xx + 2, ya - 4.5); c.lineTo(xx + 2 + Math.max(1.2, pas - 1.6), ya - 4.5); c.lineTo(xx + Math.max(1.2, pas - 1.6), ya + 4.5); c.lineTo(xx, ya + 4.5); c.fill(); }
          tx(c, '' + m.reste, xg + n * pas + 7, ya + .5, oN, peu ? '#ffb24a' : BL + '.8)', 9);
        }
      }
      if (J.armes.length > 1) {
        const s = J.armes[(J.iArme + 1) % J.armes.length], sd = s && (s.nom ? s : Armes.liste[s]);
        if (sd && sd.nom) { c.strokeStyle = BL + '.4)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x0 + 8, ya + 10.5); c.lineTo(x0 + 11, ya + 13); c.lineTo(x0 + 8, ya + 15.5); c.stroke(); tx(c, sd.nom.toUpperCase(), x0 + 16, ya + 13.5, oP, BL + '.42)', 6.5); }
      }
    }

    // ── à droite : pause, score, ferraille, série ──
    const xr = L - 50;
    c.strokeStyle = BL + '.4)'; c.lineWidth = 1; c.beginPath(); c.arc(L - 24, Y + 9, 12, 0, U.TAU); c.stroke();
    c.fillStyle = BL + '.85)'; c.fillRect(L - 28, Y + 4, 2.6, 10); c.fillRect(L - 22.6, Y + 4, 2.6, 10);
    // score : six chiffres, les zéros de tête en retrait
    { const sc = Math.min(999999, J.score | 0); let v = sc, x = xr, p10 = 1;
      for (let i = 0; i < 6; i++) { const ch = v % 10; v = (v - ch) / 10; tx(c, score6[ch], x - 5.3, Y + 8, oC, i > 0 && sc < p10 ? BL + '.25)' : '#f4f8ff', 19); x -= 10.6; p10 *= 10; } }
    const eg = N.tGain < .25 ? 1 + (1 - N.tGain / .25) * .45 : 1;
    D.poly(c, [xr - 4, Y + 22, xr, Y + 27, xr - 4, Y + 32, xr - 8, Y + 27]); c.fillStyle = '#ffd66a'; c.fill(); D.poly(c, [xr - 4, Y + 22, xr, Y + 27, xr - 4, Y + 27]); c.fillStyle = '#fff1c4'; c.fill();
    tx(c, '' + J.ferraille, xr - 13, Y + 27.5, oR, '#ffe7a8', 10.5 * eg);
    if (N.tGain < 1.2) { c.globalAlpha = Math.min(1, (1.2 - N.tGain) * 3); tx(c, '+' + N.gainCumul, xr - 46, Y + 27.5 - Math.min(1, N.tGain * 6) * 2, oR, '#ffd66a', 9.5); c.globalAlpha = 1; }
    // série : gros chiffre qui saute, palier de multiplicateur, délai
    if (J.combo !== H.comboVu) { if (J.combo > H.comboVu) H.tCombo = 0; H.comboVu = J.combo; }
    H.tCombo += dt;
    if (J.combo >= 3) {
      const m = J.multi(), uu = U.borne(J.comboT / J.R.comboDuree, 0, 1), saut = Math.max(0, 1 - H.tCombo / .16), col = m >= 3 ? '#ff7a5a' : m > 1 ? '#ffb24a' : '#f4f8ff', ys = Y + 58;
      c.save(); c.translate(L - 18, ys); c.rotate(-.05); c.scale(1 + saut * .28, 1 + saut * .28);
      tx(c, '×' + J.combo, 0, 0, oX, saut > .5 ? '#ffffff' : col);
      const w = D.largeurTexte(c, '×' + J.combo, oX);
      tx(c, 'SÉRIE', -w - 7, -4, oR, BL + '.75)', 6.8);
      if (m > 1) tx(c, 'SCORE ×' + m, -w - 7, 5, oR, col, 6.8);
      c.fillStyle = BL + '.18)'; c.fillRect(-78, 14, 78, 1.6); c.fillStyle = col; c.fillRect(-78 * uu, 14, 78 * uu, 1.6);
      c.restore();
    }

    // ── progression des séquences, lieu ──
    const n = N.nSeq, pw = 24, xs = L / 2 - (n * pw + (n - 1) * 4) / 2;
    for (let i = 0; i < n; i++) {
      const x = xs + i * (pw + 4); let f = i < N.iSeq ? 1 : 0;
      if (i === N.iSeq && Missions.seq()) { const S = Missions.seq(); f = U.borne((J.x - S.x0) / (S.x1 - S.x0), 0, 1); }
      if (Missions.finie) f = 1;
      c.fillStyle = BL + '.2)'; c.fillRect(x, Y - 2, pw, 2); c.fillStyle = '#62e6ff'; c.fillRect(x, Y - 2, pw * f, 2);
      if (i === N.iSeq && f > 0 && f < 1) { c.fillStyle = '#ffffff'; c.fillRect(x + pw * f - 1, Y - 3.5, 2, 5); }
    }
    if (Missions.m && N.tSeq < 3.4) {
      const q = N.tSeq, al = Math.min(1, q * 3, (3.4 - q) * 2), premier = N.iSeq === 0;
      c.globalAlpha = al;
      if (premier && Missions.m.nom) {
        const w = 150 * I.e3(Math.min(1, q * 1.6));
        tx(c, Missions.m.nom.toUpperCase(), L / 2, Y + 15, oC, '#f4f8ff', 13);
        c.fillStyle = '#5cecff'; c.fillRect(L / 2 - w / 2, Y + 25, w, 1);
        tx(c, (Missions.m.lieu || '').toUpperCase(), L / 2, Y + 34, oC, BL + '.75)', 7);
      } else tx(c, (Missions.m.lieu || Missions.m.nom || '').toUpperCase(), L / 2, Y + 10, oC);
      c.globalAlpha = 1;
    }
    // ── boss ──
    if (N.bossE && (!N.bossE.mort || N.bossVu > .01)) {
      const w = Math.min(320, L * .38), x = L / 2 - w / 2, y = Y + (N.tSeq < 3.4 && N.iSeq === 0 ? 48 : 20), pv = Math.max(0, N.bossE.pv / N.bossE.pvMax);
      tx(c, N.bossNom.toUpperCase(), L / 2, y, oC, '#ffd9c8', 8.5);
      barre(c, x - 1.5, y + 7, w + 3, 7, 'rgba(10,8,26,.6)'); barre(c, x, y + 8, w, 5, BL + '.12)'); barre(c, x, y + 8, w * N.bossVu, 5, 'rgba(255,255,255,.8)'); barre(c, x, y + 8, w * pv, 5, '#ff5a36');
      c.fillStyle = 'rgba(10,8,26,.7)'; for (let i = 1; i < 4; i++) c.fillRect(x + w * i / 4, y + 8, 1.2, 5);
      c.fillStyle = '#ff5a36'; c.fillRect(x - 9, y + 8.5, 4, 4); c.fillRect(x + w + 7, y + 8.5, 4, 4);
    }
    // ── « avance » après un verrou ──
    if (N.tAvance < 2.4) {
      const q = N.tAvance, al = Math.min(1, q * 5, (2.4 - q) * 2), dx = (q * 2 % 1) * 8;
      c.globalAlpha = al; tx(c, 'AVANCE', L - 96, 118, oR, '#f4f8ff', 10);
      c.strokeStyle = '#62e6ff'; c.lineWidth = 2; c.lineCap = 'round'; c.lineJoin = 'round';
      for (let i = 0; i < 2; i++) { const x = L - 86 + i * 9 + dx; c.beginPath(); c.moveTo(x, 112); c.lineTo(x + 6, 118); c.lineTo(x, 124); c.stroke(); }
      c.globalAlpha = 1; c.lineCap = 'butt'; c.lineJoin = 'miter';
    }

    // ── bandeau de la voix : en bas au centre, entre la manette et les boutons ──
    if (N.voix) {
      const v = N.voix, q = N.tVoix, al = Math.min(1, q * 6, (v.duree - q) * 4), aria = v.qui === 'ARIA', col = aria ? '#5cecff' : v.qui === 'SOLAL' ? '#f4f8ff' : '#ffd9a0';
      let xd = L; const bs = Entrees.boutons(); for (let i = 0; i < bs.length; i++) if (bs[i].y + bs[i].r > HH - 84) xd = Math.min(xd, bs[i].x - bs[i].r);
      const xg = 150, larg = Math.min(xd - 12 - xg, 470), lt = larg - 56;
      if (!v._l || v._lt !== lt) {            // coupe du texte : une fois par réplique
        const Ls = v._l = []; v._lt = lt; let l = '';
        for (const mot of v.texte.split(' ')) { const e = l ? l + ' ' + mot : mot; if (D.largeurTexte(c, e, oV) > lt && l) { Ls.push(l); l = mot; } else l = e; }
        Ls.push(l);
      }
      const Ls = v._l, h = 25 + Ls.length * 14.5, x = xg + (xd - 12 - xg - larg) / 2, y = HH - 16 - h, parle = q * 52 < v.texte.length;
      c.globalAlpha = al; c.save(); c.translate(0, (1 - Math.min(1, q * 6)) * 8);
      I.chemin(c, x, y, larg, h, 7); c.fillStyle = 'rgba(8,6,22,.8)'; c.fill(); c.lineWidth = 1; c.strokeStyle = U.alpha(col, .3); c.stroke();
      c.strokeStyle = col; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x, y + 11); c.lineTo(x, y); c.lineTo(x + 11, y); c.stroke();
      if (aria) { I.perle(c, x + 20, y + h / 2, 6.5, .8); I.couronne(c, x + 20, y + h / 2, 9.5, T, 14, parle ? 1 : .12); }
      else { c.fillStyle = col; for (let i = 0; i < 4; i++) { const hh = parle ? 3 + 8 * Math.abs(Math.sin(q * 9 + i * 1.7)) : 3; c.fillRect(x + 13 + i * 4, y + h / 2 - hh / 2, 2, hh); } }
      oQ.couleur = col; D.texte(c, v.qui, x + 40, y + 11.5, oQ);
      let reste = Math.floor(q * 52);
      for (let i = 0; i < Ls.length && reste > 0; i++) { D.texte(c, reste >= Ls[i].length ? Ls[i] : Ls[i].slice(0, reste), x + 40, y + 26 + i * 14.5, oV); reste -= Ls[i].length + 1; }
      c.restore(); c.globalAlpha = 1;
    }
    if (U.params.fps) { N.fps = U.vers(N.fps, 1 / Math.max(1e-3, dtReel || .016), 2, .016); tx(c, N.fps.toFixed(0) + ' i/s', L / 2, HH - 8, oC, '#99ff99', 9); }
    c.restore();
  }
  Interface.dessineMoteur = Interface.dessine;
  Interface.dessine = function (c, dt) { try { dessine(c, dt); } catch (e) { c.restore(); Interface.dessine = Interface.dessineMoteur; U.erreur('affichage : ' + e.message); } };

  // ── options appliquées au moteur ──
  // boutons : taille (0,8…1,3), écart (rapproche du centre), hauteur (remonte) ; tir manuel : un bouton FEU en plus
  const cache = { L: 0, cle: '', b: null, sans: null };
  const boutonsMoteur = Entrees.boutons;
  let sansFeu = false;
  Entrees.boutons = function () {
    const O = Sauvegarde.d.options, L = Ecran.L, HH = Ecran.H, cle = O.taille + '|' + O.ecart + '|' + O.hauteur + '|' + O.tirManuel;
    if (cache.L !== L || cache.cle !== cle) {
      const m = Math.max(0, (L - 844) * .25) + O.ecart * 60, k = O.taille, dy = O.hauteur * 46, ax = L - 22 - m, ay = HH - 16 - dy;      // ancre : coin bas-droit
      const P = (nom, dx, ddy, r) => ({ nom, x: ax - dx * k, y: ay - ddy * k, r: r * k });
      cache.sans = [P('saut', 38, 44, 42), P('esquive', 128, 27, 31), P('arme', 114, 88, 25)];
      cache.b = O.tirManuel ? cache.sans.concat([P('feu', 44, 118, 27)]) : cache.sans;
      cache.L = L; cache.cle = cle;
    }
    return sansFeu ? cache.sans : cache.b;
  };
  Entrees.boutonsMoteur = boutonsMoteur;
  I.feuTenu = function () {
    if (Entrees.touches.KeyF || Entrees.touches.KeyK || Entrees.robot) return true;
    for (const v of Entrees.doigts.values()) if (v === 'feu') return true;
    return false;
  };
  const dessineBoutons = Entrees.dessine;
  Entrees.dessine = function (c, info) {
    sansFeu = true; try { dessineBoutons.call(Entrees, c, info); } finally { sansFeu = false; }
    if (!Sauvegarde.d.options.tirManuel) return;
    const b = cache.b && cache.b[3]; if (!b) return;
    const a = I.feuTenu() ? 1 : 0, col = (info && info.couleurArme) || '#7ff2ff';
    c.save(); c.beginPath(); c.arc(b.x, b.y, b.r, 0, U.TAU); c.fillStyle = 'rgba(10,8,26,' + (.34 + .2 * a) + ')'; c.fill(); if (a) { c.fillStyle = U.alpha(col, .3); c.fill(); }
    c.lineWidth = 1.4; c.strokeStyle = a ? col : 'rgba(235,244,255,.62)'; c.stroke();
    c.strokeStyle = 'rgba(240,248,255,.9)'; c.lineWidth = 1.6; c.beginPath(); c.arc(b.x, b.y - 3, 7, 0, U.TAU); c.moveTo(b.x - 11, b.y - 3); c.lineTo(b.x - 4, b.y - 3); c.moveTo(b.x + 4, b.y - 3); c.lineTo(b.x + 11, b.y - 3); c.moveTo(b.x, b.y - 14); c.lineTo(b.x, b.y - 7); c.stroke();
    D.texte(c, 'FEU', b.x, b.y + 15, { taille: 7.5, graisse: 600, esp: 1.4, couleur: 'rgba(240,248,255,.8)' });
    c.restore();
  };
  // tir manuel : les armes ne tirent que bouton FEU tenu (crochet peutTirer de chaque arme)
  I.brancheTirManuel = function () {
    for (const id in Armes.liste) {
      const a = Armes.liste[id]; if (a._manuel) continue;
      const avant = a.peutTirer; a._manuel = true;
      a.peutTirer = function (o) { if (Sauvegarde.d.options.tirManuel && o && o.J === Joueur && !I.feuTenu()) return false; return avant ? avant.call(a, o) : true; };
    }
  };
  // tremblement : option 0 / 0,4 / 1
  const secousse = Monde.secousse;
  Monde.secousse = function (v) { const k = Sauvegarde.d.options.tremblement; if (k > 0) secousse.call(Monde, v * k); };
  // volumes : vers le moteur sonore s'il est là
  I.appliqueSon = function () {
    const O = Sauvegarde.d.options;
    try { if (typeof Sono !== 'undefined' && Sono.volume) { Sono.volume('general', O.volume); Sono.volume('musique', O.musique); } } catch (e) { }
  };
  addEventListener('load', () => { try { I.brancheTirManuel(); if (!Sauvegarde.essai) I.appliqueSon(); } catch (e) { } });

  // ── essai : ?ecran=hud — une scène de jeu figée, toutes les jauges visibles ──
  I.essaiHud = function () {
    Jeu.auto = true; Entrees.robot = true; if (U.params.manuel) { Sauvegarde.d.options.tirManuel = true; Sauvegarde.d.options.taille = 1.1; }
    for (let i = 0; i < 9 * 60; i++) Jeu.pas(1 / 60);
    const J = Joueur; J.combo = 14; J.comboT = J.R.comboDuree * .7; J.jauge = U.params.plein ? 100 : 72; J.pv = 64; J.bouclier = 18; J.score += 12840;
    Interface.file.length = 0; Interface.voix = null; Interface.gain(12);
    Interface.dit('ARIA', U.params.plein ? 'Jauge pleine. Dis-moi quand, et je ralentis le monde pour toi.' : 'Trois vigiles sur le toit d\'en face. Le deuxième recharge : commence par lui.', 9);
    for (let i = 0; i < 70; i++) { Interface.maj(1 / 60); H.tCombo += 1 / 60; }
    H.jaugeVue = J.jauge; H.tCombo = .05; Jeu.fige = true;
  };
})();
