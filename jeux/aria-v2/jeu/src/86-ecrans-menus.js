'use strict';
// ───────── Garde-robe (jouables et tenues), collection (40 objets, silhouettes et conditions), options ─────────
(function () {
  const I = IU, D = Dessin;

  // ══ GARDE-ROBE ══
  let selJ = 0, selT = 0, tChoix = 9;
  const SIGNAL = { solal: '#5cecff', tess: '#ffd66a', valcourt: '#ff5a36', moineau7: '#8df0b8', guepe: '#ff7aa8', chassis: '#bff8ff' };
  // engins : silhouettes vectorielles (origine au sol, au centre ; ≈ 60 de haut)
  function engin(c, sorte, col, plein) {
    const corps = plein ? '#1a1636' : '#100d26', clair = plein ? '#e9e4d8' : '#17142f';
    c.lineJoin = 'miter';
    if (sorte === 'drone') {
      c.translate(0, -34);
      D.poly(c, [-20, -3, -6, -9, 12, -8, 22, -2, 14, 6, -8, 7]); c.fillStyle = corps; c.fill();
      D.poly(c, [-6, -9, 12, -8, 16, -5, -10, -5]); c.fillStyle = clair; c.fill();
      c.fillStyle = corps; c.fillRect(-30, -13, 22, 2.2); c.fillRect(8, -12, 24, 2.2); c.fillRect(-20, -12, 2, 8); c.fillRect(19, -11, 2, 8);
      D.poly(c, [-4, 7, 6, 7, 3, 13, -1, 13]); c.fill();
      c.fillStyle = col; c.fillRect(10, -2, 9, 2.4);
    } else if (sorte === 'moto') {
      c.fillStyle = corps; D.disque(c, -24, -11, 11); c.fill(); D.disque(c, 25, -11, 11); c.fill();
      c.fillStyle = plein ? '#0b0820' : '#0b0820'; D.disque(c, -24, -11, 5.5); c.fill(); D.disque(c, 25, -11, 5.5); c.fill();
      D.poly(c, [-30, -22, -12, -30, 6, -30, 16, -40, 24, -38, 20, -26, 26, -12, 8, -10, -6, -16, -26, -16]); c.fillStyle = corps; c.fill();
      D.poly(c, [-10, -30, 6, -30, 14, -38, 20, -37, 13, -26, -8, -25]); c.fillStyle = clair; c.fill();
      D.poly(c, [-32, -27, -14, -32, -12, -28, -30, -23]); c.fillStyle = col; c.fill();
      c.fillStyle = col; c.fillRect(22, -36, 4, 2.4);
    } else {      // le Châssis : corps prêté, flottant, tête en perle
      c.translate(0, -8);
      D.poly(c, [-9, -44, 9, -44, 13, -30, 6, -12, 2, 0, -2, 0, -6, -12, -13, -30]); c.fillStyle = corps; c.fill();
      D.poly(c, [-9, -44, 0, -44, -2, -14, -6, -12, -13, -30]); c.fillStyle = clair; c.fill();
      D.poly(c, [-13, -42, -17, -40, -22, -20, -18, -19]); c.fillStyle = corps; c.fill(); D.poly(c, [13, -42, 17, -40, 22, -20, 18, -19]); c.fill();
      if (plein) I.perle(c, 0, -53, 6, .9); else { D.disque(c, 0, -53, 6); c.fillStyle = corps; c.fill(); }
      c.fillStyle = col; c.fillRect(-4, -34, 8, 1.6);
    }
  }
  // un jouable sur scène. plein : débloqué ; sinon silhouette
  function figure(c, Jb, tenue, x, y, s, plein) {
    const col = SIGNAL[Jb.id] || I.C.cyan;
    if (Jb.engin) { c.save(); c.translate(x, y); c.scale(s, s); engin(c, Jb.engin, plein ? col : I.B + '.25)', plein); c.restore(); return; }
    const id = Persos.liste[tenue] ? tenue : Persos.liste[Jb.id] ? Jb.id : null;
    if (plein && id) I.perso(c, id, x, y, s, { face: 1, vent: 8 });
    else I.perso(c, id || 'solal', x, y, s, { face: 1, vent: 8, ombre: plein ? '#15112e' : '#0e0b24', lisere: plein ? col : 'rgba(232,240,255,.28)' });
  }

  I.ecran('garderobe', {
    opaque: true,
    entre(o) { const S = Sauvegarde.d; selJ = o && o.sel != null ? U.borne(o.sel, 0, 5) : Math.max(0, I.JOUABLES.findIndex(j => j.id === S.perso)); const Jb = I.JOUABLES[selJ]; selT = Math.max(0, Jb.tenues.findIndex(t => t.id === (S.tenues[Jb.id] || Jb.id))); tChoix = 9; },
    maj(dt) { tChoix += dt; },
    fond(c, L, H, t) { I.fondMenu(c, L, H, t); },
    dessine(c, VL, H, t) {
      const T = I.t, bx = (VL - 844) / 2, S = Sauvegarde.d, Jb = I.JOUABLES[selJ], ouvert = Jb.ouvert(), col = SIGNAL[Jb.id], te = Jb.tenues[selT] || Jb.tenues[0];
      I.entete(c, VL, t, 'GARDE-ROBE', 'SIX FAÇONS DE TRAVERSER LA NUIT');
      // ── scène : le jouable choisi, sous un faisceau, sur le zinc mouillé ──
      const sx = bx + 190, sy = 268, a0 = I.app(t, .1, .5);
      c.save(); c.globalAlpha = a0;
      c.globalCompositeOperation = 'lighter';
      let g = c.createLinearGradient(0, 56, 0, sy); g.addColorStop(0, U.alpha(col, 0)); g.addColorStop(1, U.alpha(col, ouvert ? .16 : .05));
      c.fillStyle = g; c.beginPath(); c.moveTo(sx - 26, 56); c.lineTo(sx + 26, 56); c.lineTo(sx + 96, sy); c.lineTo(sx - 96, sy); c.closePath(); c.fill();
      g = c.createRadialGradient(sx, sy, 4, sx, sy, 120); g.addColorStop(0, U.alpha(col, ouvert ? .3 : .08)); g.addColorStop(1, U.alpha(col, 0)); c.save(); c.translate(sx, sy); c.scale(1, .16); c.translate(-sx, -sy); c.fillStyle = g; c.fillRect(sx - 120, sy - 120, 240, 240); c.restore();
      c.globalCompositeOperation = 'source-over';
      c.fillStyle = I.B + '.3)'; c.fillRect(sx - 150, sy, 300, 1);
      for (let i = -6; i <= 6; i++) { c.fillStyle = I.B + (.1 - Math.abs(i) * .012) + ')'; c.fillRect(sx + i * 23, sy, 1, 14); }
      c.restore();
      c.save(); c.globalAlpha = a0;
      figure(c, Jb, te.id, sx + (Jb.engin ? 0 : -4), sy - (Jb.engin === 'chassis' ? 4 + Math.sin(T * 1.6) * 3 : Jb.engin === 'drone' ? Math.sin(T * 2) * 4 : 0), Jb.engin ? 2.7 : 3.05, ouvert && te.ouvert());
      c.restore();
      if (!ouvert) { I.cadenas(c, sx, 150, 2, I.B + '.5)'); }
      else if (!Jb.engin && !Persos.liste[te.id] && !Persos.liste[Jb.id]) I.tx(c, 'MODÈLE EN COURS DE COUTURE', sx, sy + 12, { taille: 6.2, graisse: 600, esp: 2, couleur: I.B + '.4)' });
      // bande des six jouables
      for (let i = 0; i < 6; i++) {
        const Q = I.JOUABLES[i], x = bx + 22 + i * 57, y = 300, l = 53, h = 70, ici = i === selJ, ok = Q.ouvert(), a = I.app(t, .15 + i * .05, .3), actif = S.perso === Q.id;
        c.save(); c.globalAlpha = a; c.translate(0, (1 - a) * 12);
        I.panneau(c, x, y, l, h, { fond: ici ? 'rgba(30,52,84,.78)' : 'rgba(13,10,34,.7)', trait: ici ? I.C.cyan : I.B + '.13)', accent: ici ? I.C.cyan : false, coupe: 6 });
        c.save(); c.beginPath(); c.rect(x + 1, y + 1, l - 2, h - 15); c.clip();
        figure(c, Q, (S.tenues[Q.id] || Q.id), x + l / 2 - (Q.engin ? 0 : 1), y + (Q.engin ? 50 : 86), Q.engin ? .62 : 1.3, ok);
        c.restore();
        I.tx(c, Q.surnom.split(' ')[0], x + l / 2, y + h - 7.5, { taille: 5.6, graisse: 700, esp: 1.2, couleur: ok ? I.C.nacre : I.B + '.4)' });
        if (actif) { c.fillStyle = I.C.cyan; c.fillRect(x + l - 9, y + 4, 5, 5); }
        if (!ok) I.cadenas(c, x + l - 9, y + 9, .7);
        c.restore();
        I.zone(x, y, l + 4, h, () => { selJ = i; const J2 = I.JOUABLES[i]; selT = Math.max(0, J2.tenues.findIndex(q => q.id === (S.tenues[J2.id] || J2.id))); tChoix = 9; });
      }
      // ── fiche ──
      const px = bx + 376, pl = 446, py = 62, ph = 314, a = I.app(t, .2, .45), X = px + 20;
      c.save(); c.globalAlpha = a; c.translate((1 - a) * 28, 0);
      I.panneau(c, px, py, pl, ph, { accent: col });
      I.tx(c, Jb.surnom, X, py + 20, { taille: 7.5, graisse: 700, esp: 2.6, align: 'left', couleur: col });
      I.tx(c, ouvert ? Jb.nom : '— — —', X - 1, py + 44, { taille: 23, graisse: 300, esp: .8, align: 'left', couleur: I.C.nacre });
      // vie et bouclier comparés au plus solide
      const st = (y, nom, v, max, cl) => { I.tx(c, nom, X, y, { taille: 6.8, graisse: 600, esp: 2, align: 'left', couleur: I.B + '.5)' }); I.barre(c, X + 66, y - 1.5, 120, 3, v / max * I.app(t, .4, .5), cl); I.tx(c, '' + v, X + 196, y + .5, { taille: 9.5, graisse: 600, align: 'left', couleur: I.C.nacre }); };
      st(py + 68, 'VIE', Jb.pv, 160, I.C.nacre); st(py + 83, 'BOUCLIER', Jb.bou, 80, I.C.cyan);
      I.tx(c, 'MOBILITÉ', X + 236, py + 68, { taille: 6.8, graisse: 600, esp: 2, align: 'left', couleur: I.B + '.5)' });
      I.para(c, Jb.mob, X + 236, py + 82, pl - 276, { taille: 9.5, graisse: 500, esp: .1, align: 'left', couleur: I.C.nacre }, 12);
      c.fillStyle = I.B + '.12)'; c.fillRect(X, py + 104, pl - 40, 1);
      I.tx(c, 'PARTICULARITÉ', X, py + 119, { taille: 6.8, graisse: 600, esp: 2, align: 'left', couleur: I.B + '.5)' });
      I.para(c, Jb.trait, X, py + 134, pl - 40, { taille: 10, graisse: 500, esp: .1, align: 'left', couleur: '#e8eeff' }, 13);
      I.tx(c, 'ATTAQUE SPÉCIALE', X, py + 167, { taille: 6.8, graisse: 600, esp: 2, align: 'left', couleur: I.B + '.5)' });
      I.para(c, Jb.special, X, py + 182, pl - 40, { taille: 10, graisse: 500, esp: .1, align: 'left', couleur: '#dffaff' }, 13);
      c.fillStyle = I.B + '.12)'; c.fillRect(X, py + 204, pl - 40, 1);
      // tenues
      I.tx(c, 'TENUES', X, py + 218, { taille: 6.8, graisse: 600, esp: 2, align: 'left', couleur: I.B + '.5)' });
      const nt = Jb.tenues.length, wt = Math.min(128, (pl - 40 - (nt - 1) * 8) / nt);
      for (let k = 0; k < nt; k++) {
        const q = Jb.tenues[k], x = X + k * (wt + 8), y = py + 227, ok = ouvert && q.ouvert(), ici = k === selT, porte = (S.tenues[Jb.id] || Jb.id) === q.id;
        I.panneau(c, x, y, wt, 26, { fond: ici ? 'rgba(92,236,255,.14)' : 'rgba(6,5,18,.5)', trait: ici ? I.C.cyan : I.B + '.14)', accent: false, coupe: 5 });
        I.tx(c, q.nom.toUpperCase(), x + 9, y + 13.5, { taille: 7.8, graisse: 600, esp: 1.5, align: 'left', couleur: ok ? I.C.nacre : I.B + '.42)' });
        if (!ok) I.cadenas(c, x + wt - 11, y + 11, .7); else if (porte) { c.fillStyle = I.C.cyan; c.fillRect(x + wt - 12, y + 10.5, 5, 5); }
        I.zone(x, y - 3, wt + 6, 32, () => { selT = k; });
      }
      // action
      const yb = py + ph - 52, teOk = ouvert && te.ouvert(), deja = S.perso === Jb.id && (S.tenues[Jb.id] || Jb.id) === te.id;
      if (!ouvert) { I.bouton(c, X, yb, pl - 40, 40, 'VERROUILLÉ', { inactif: true, sous: Jb.cond.toUpperCase() }); }
      else if (!teOk) I.bouton(c, X, yb, pl - 40, 40, 'TENUE VERROUILLÉE', { inactif: true, sous: te.cond.toUpperCase() });
      else if (deja) I.bouton(c, X, yb, pl - 40, 40, 'EN SERVICE', { actif: true, sous: (Jb.surnom + '  ·  ' + te.nom).toUpperCase() });
      else I.bouton(c, X, yb, pl - 40, 40, 'CHOISIR', { primaire: true, taille: 13, sous: (Jb.nom + '  ·  ' + te.nom).toUpperCase() }, () => { S.perso = Jb.id; S.tenues[Jb.id] = te.id; Sauvegarde.ecrit(); tChoix = 0; I.vibre([10, 30, 14]); });
      if (tChoix < 1.1) { c.globalAlpha = Math.min(1, (1.1 - tChoix) * 2); c.strokeStyle = col; c.lineWidth = 1.2; c.strokeRect(X - tChoix * 14, yb - tChoix * 14, pl - 40 + tChoix * 28, 40 + tChoix * 28); }
      c.restore();
    }
  });

  // ══ COLLECTION ══
  let selO = 0, tSel = 0;
  // pictogramme d'un objet (centré, ≈ 26 de large). f : famille ; col : couleur ou null (silhouette)
  function picto(c, f, x, y, s, col, graine) {
    c.save(); c.translate(x, y); c.scale(s, s);
    const plein = !!col, fond = plein ? col : '#15122e', sombre = plein ? U.teinte(col, '#0a0720', .5) : '#0f0c25', clair = plein ? U.teinte(col, '#ffffff', .55) : '#1c1839';
    const fin = () => { if (!plein) { c.lineWidth = 1 / s; c.strokeStyle = I.B + '.26)'; c.stroke(); } };
    if (f === 0) {            // dossier : chemise à onglet, feuillets
      D.poly(c, [-12, -9, -3, -9, -1, -6, 12, -6, 12, 10, -12, 10]); c.fillStyle = sombre; c.fill(); fin();
      if (plein) { D.poly(c, [-9, -4, 10, -7, 11, 8, -9, 8]); c.fillStyle = '#f4f8ff'; c.fill(); c.fillStyle = U.alpha('#0a0720', .5); for (let i = 0; i < 3; i++) c.fillRect(-6, -1 + i * 3, 9 + (graine + i) % 4, 1); }
      D.poly(c, [-12, 0, 12, -2, 12, 10, -12, 10]); c.fillStyle = fond; c.fill();
      if (plein) { c.fillStyle = clair; c.fillRect(-9, 3, 7, 1.6); }
    } else if (f === 1) {     // cassette
      D.poly(c, [-13, -8, 13, -8, 13, 8, 9, 8, 7, 5, -7, 5, -9, 8, -13, 8]); c.fillStyle = fond; c.fill(); fin();
      c.fillStyle = plein ? '#f4f8ff' : '#1c1839'; c.fillRect(-10, -6, 20, 8);
      c.fillStyle = sombre; D.disque(c, -5, -2, 2.6); c.fill(); D.disque(c, 5, -2, 2.6); c.fill(); c.fillRect(-5, -3, 10, 2);
      if (plein) { c.fillStyle = clair; c.fillRect(-10, -6, 20, 1.6); }
    } else if (f === 2) {     // tenue : blouson sur cintre
      c.strokeStyle = plein ? clair : I.B + '.26)'; c.lineWidth = 1.2; c.beginPath(); c.arc(0, -11, 2, U.PI * .9, U.PI * 2.4); c.stroke();
      D.poly(c, [-4, -8, 4, -8, 13, -3, 10, 3, 7, 1, 7, 11, -7, 11, -7, 1, -10, 3, -13, -3]); c.fillStyle = fond; c.fill(); fin();
      D.poly(c, [-4, -8, 0, -3, 4, -8, 2, -8, 0, -5.5, -2, -8]); c.fillStyle = sombre; c.fill();
      if (plein) { c.fillStyle = clair; c.fillRect(-7, 4, 14, 1.6); c.fillStyle = sombre; c.fillRect(-.5, -3, 1, 14); }
    } else {                  // fragment : éclat de perle
      D.poly(c, [-3, -12, 7, -8, 11, 2, 3, 12, -8, 8, -11, -3]); c.fillStyle = fond; c.fill(); fin();
      if (plein) { D.poly(c, [-3, -12, 7, -8, 1, -1, -11, -3]); c.fillStyle = clair; c.fill(); D.poly(c, [1, -1, 11, 2, 3, 12]); c.fillStyle = sombre; c.fill(); D.poly(c, [-3, -12, 1, -1, -11, -3]); c.fillStyle = '#ffffff'; c.fill(); }
    }
    c.restore();
  }
  I.ecran('collection', {
    opaque: true,
    entre(o) { selO = o && o.sel != null ? U.borne(o.sel, 0, I.OBJETS.length - 1) : Math.max(0, I.OBJETS.findIndex(q => Sauvegarde.d.objets[q.id])); tSel = 0; },
    maj(dt) { tSel += dt; },
    fond(c, L, H, t) { I.fondMenu(c, L, H, t); },
    dessine(c, VL, H, t) {
      const T = I.t, bx = (VL - 844) / 2, S = Sauvegarde.d, O = I.OBJETS[selO], F = I.FAMILLES[O.f], eu = !!S.objets[O.id];
      I.entete(c, VL, t, 'COLLECTION', Sauvegarde.nObjets() + ' OBJETS SUR ' + I.OBJETS.length + ' · CE QUE LA NUIT A LAISSÉ TOMBER');
      // ── grille : quatre familles de dix ──
      const gx = bx + 22, gy = 60, cw = 45.4, rh = 79;
      for (let f = 0; f < 4; f++) {
        const Fm = I.FAMILLES[f], y = gy + f * rh, a = I.app(t, .08 + f * .07, .35);
        let n = 0; for (const q of I.OBJETS) if (q.f === f && S.objets[q.id]) n++;
        c.save(); c.globalAlpha = a; c.translate(-(1 - a) * 16, 0);
        c.fillStyle = Fm.col; c.fillRect(gx, y + 3, 2, 8);
        I.tx(c, Fm.nom, gx + 8, y + 7.5, { taille: 7.5, graisse: 700, esp: 2.4, align: 'left', couleur: I.C.nacre });
        I.tx(c, Fm.sous.toUpperCase(), gx + 8 + D.largeurTexte(c, Fm.nom, { taille: 7.5, graisse: 700, esp: 2.4 }) + 10, y + 7.5, { taille: 6.2, graisse: 600, esp: 1.6, align: 'left', couleur: I.B + '.4)' });
        I.tx(c, n + ' / 10', gx + cw * 10 - 4, y + 7.5, { taille: 7.5, graisse: 600, esp: 1.2, align: 'right', couleur: n ? Fm.col : I.B + '.4)' });
        I.barre(c, gx + cw * 10 - 100, y + 6.5, 60, 1.6, n / 10, Fm.col);
        for (let k = 0; k < 10; k++) {
          const i = f * 10 + k, q = I.OBJETS[i], x = gx + k * cw, yc = y + 16, l = cw - 4, h = 56, ok = !!S.objets[q.id], ici = i === selO, ap = I.app(t, .15 + f * .07 + k * .025, .25);
          c.save(); c.globalAlpha = a * ap;
          I.chemin(c, x, yc, l, h, 5); c.fillStyle = ici ? 'rgba(30,52,84,.8)' : ok ? 'rgba(20,16,48,.78)' : 'rgba(9,7,24,.6)'; c.fill();
          c.lineWidth = 1; c.strokeStyle = ici ? I.C.cyan : ok ? U.alpha(Fm.col, .34) : I.B + '.09)'; c.stroke();
          if (ok) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x + l / 2, yc + 24, 1, x + l / 2, yc + 24, 24); g.addColorStop(0, U.alpha(Fm.col, .2)); g.addColorStop(1, U.alpha(Fm.col, 0)); c.fillStyle = g; c.fillRect(x, yc, l, h); c.restore(); }
          picto(c, f, x + l / 2, yc + 24 + (ici ? Math.sin(T * 3) * 1.2 : 0), 1.05, ok ? Fm.col : null, k);
          I.tx(c, ('0' + (k + 1)).slice(-2), x + l / 2, yc + h - 8, { taille: 6.4, graisse: 600, esp: 1.2, couleur: ok ? I.B + '.75)' : I.B + '.26)' });
          c.restore();
          I.zone(x - 2, yc - 1, cw, h + 4, () => { selO = i; tSel = 0; });
        }
        c.restore();
      }
      // ── fiche de l'objet ──
      const px = bx + 492, pl = 330, py = 62, ph = 314, a = I.app(t, .2, .45), X = px + 20;
      c.save(); c.globalAlpha = a; c.translate((1 - a) * 28, 0);
      I.panneau(c, px, py, pl, ph, { accent: F.col });
      // vitrine
      const vx = px + 14, vy = py + 14, vl = pl - 28, vh = 96;
      c.fillStyle = 'rgba(6,5,18,.6)'; c.fillRect(vx, vy, vl, vh);
      c.save(); c.beginPath(); c.rect(vx, vy, vl, vh); c.clip();
      if (eu) { c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(vx + vl / 2, vy + vh / 2, 4, vx + vl / 2, vy + vh / 2, 110); g.addColorStop(0, U.alpha(F.col, .3)); g.addColorStop(1, U.alpha(F.col, 0)); c.fillStyle = g; c.fillRect(vx, vy, vl, vh); c.globalCompositeOperation = 'source-over'; }
      else { c.fillStyle = I.B + '.035)'; for (let x = vx - vh + ((T * 8) % 12); x < vx + vl; x += 12) { c.beginPath(); c.moveTo(x, vy + vh); c.lineTo(x + vh, vy); c.lineTo(x + vh + 3, vy); c.lineTo(x + 3, vy + vh); c.fill(); } }
      const pop = 1 + Math.max(0, .2 - tSel) * .9;
      picto(c, O.f, vx + vl / 2, vy + vh / 2 + Math.sin(T * 1.5) * 2, 3 * pop, eu ? F.col : null, selO % 10);
      c.restore();
      c.strokeStyle = I.B + '.16)'; c.lineWidth = 1; c.strokeRect(vx + .5, vy + .5, vl - 1, vh - 1);
      I.tx(c, F.nom.slice(0, -1) + ' ' + ('0' + (selO % 10 + 1)).slice(-2), vx + 8, vy + 11, { taille: 6.8, graisse: 700, esp: 2.2, align: 'left', couleur: F.col });
      I.tx(c, eu ? 'TROUVÉ' : 'MANQUANT', vx + vl - 8, vy + 11, { taille: 6.8, graisse: 700, esp: 2.2, align: 'right', couleur: eu ? I.C.nacre : I.B + '.45)' });
      // nom : on ne cache que le contenu, jamais la piste
      let y = py + 132;
      y += 17 * I.para(c, eu ? O.nom : '? ? ?', X, y, pl - 40, { taille: 16, graisse: 400, esp: .4, align: 'left', couleur: eu ? I.C.nacre : I.B + '.5)' }, 17);
      c.fillStyle = I.B + '.12)'; c.fillRect(X, y - 3, pl - 40, 1);
      I.tx(c, eu ? 'TROUVÉ ICI' : 'OÙ CHERCHER', X, y + 12, { taille: 6.8, graisse: 600, esp: 2, align: 'left', couleur: I.B + '.5)' });
      y += 27; y += 13 * I.para(c, O.ou, X, y, pl - 40, { taille: 10.5, graisse: 500, esp: .1, align: 'left', couleur: eu ? '#e8eeff' : '#ffe9b0' }, 13);
      I.tx(c, eu ? 'A DÉBLOQUÉ' : 'DÉBLOQUERA', X, y + 12, { taille: 6.8, graisse: 600, esp: 2, align: 'left', couleur: I.B + '.5)' });
      y += 27; I.para(c, O.don, X, y, pl - 40, { taille: 10.5, graisse: 500, esp: .1, align: 'left', couleur: eu ? '#dffaff' : I.B + '.7)' }, 13);
      // ARIA commente
      if (t > .7) { const r = I.REPLIQUES.collection; I.bandeau(c, px + 10, py + ph - 62, pl - 20, r[Sauvegarde.nObjets() % r.length], t - .7); }
      c.restore();
    }
  });

  // ══ OPTIONS ══
  let tEfface = 9, confirme = false;
  I.ecran('options', {
    opaque: true,
    entre() { confirme = false; tEfface = 9; },
    maj(dt) { tEfface += dt; },
    fond(c, L, H, t) { I.fondMenu(c, L, H, t); },
    dessine(c, VL, H, t, o) {
      const bx = (VL - 844) / 2, S = Sauvegarde.d, O = S.options, enJeu = Ecrans.pile.length > 1;
      const sauve = () => { Sauvegarde.ecrit(); if (I.appliqueSon) I.appliqueSon(); };
      I.entete(c, VL, t, 'OPTIONS', 'RÉGLAGES DE L\'OREILLETTE', () => { if (enJeu) I.retour(); else I.va('titre', { menu: true }); });
      const titre = (x, y, s) => { c.fillStyle = I.C.cyan; c.fillRect(x, y - 4, 2, 8); I.tx(c, s, x + 8, y + .5, { taille: 7.5, graisse: 700, esp: 2.6, align: 'left', couleur: I.C.nacre }); };
      const nom = (x, y, s, v) => { I.tx(c, s, x, y, { taille: 9.5, graisse: 500, esp: .6, align: 'left', couleur: '#e8eeff' }); if (v != null) I.tx(c, v, x + 98, y, { taille: 8, graisse: 600, esp: 1, align: 'right', couleur: I.C.cyan }); };
      // ── colonne de gauche : son, confort, tir ──
      const px = bx + 22, pl = 392, py = 62, ph = 314, a = I.app(t, .1, .4), X = px + 18, XC = px + 134, LC = pl - 152;
      c.save(); c.globalAlpha = a; c.translate(-(1 - a) * 20, 0);
      I.panneau(c, px, py, pl, ph);
      titre(X, py + 20, 'SON');
      nom(X, py + 50, 'Volume', Math.round(O.volume * 100) + ' %'); I.curseur(c, XC, py + 52, LC, O.volume, 0, 1, v => { O.volume = v; sauve(); });
      nom(X, py + 86, 'Musique', Math.round(O.musique * 100) + ' %'); I.curseur(c, XC, py + 88, LC, O.musique, 0, 1, v => { O.musique = v; sauve(); });
      c.fillStyle = I.B + '.1)'; c.fillRect(X, py + 108, pl - 36, 1);
      titre(X, py + 126, 'CONFORT');
      nom(X, py + 153, 'Tremblement'); I.choix(c, XC - 2, py + 153, LC + 4, ['COUPÉ', 'RÉDUIT', 'PLEIN'], O.tremblement <= 0 ? 0 : O.tremblement < 1 ? 1 : 2, k => { O.tremblement = [0, .4, 1][k]; sauve(); });
      nom(X, py + 187, 'Vibrations'); I.choix(c, XC - 2, py + 187, LC + 4, ['NON', 'OUI'], O.vibrations ? 1 : 0, k => { O.vibrations = !!k; sauve(); if (k) I.vibre(30); });
      c.fillStyle = I.B + '.1)'; c.fillRect(X, py + 210, pl - 36, 1);
      titre(X, py + 228, 'TIR');
      nom(X, py + 255, 'Déclenchement'); I.choix(c, XC - 2, py + 255, LC + 4, ['AUTOMATIQUE', 'MANUEL'], O.tirManuel ? 1 : 0, k => { O.tirManuel = !!k; sauve(); });
      I.para(c, O.tirManuel ? 'Un bouton FEU s\'ajoute : Solal vise seul, tu décides quand il tire.' : 'Solal vise et tire seul sur la cible la plus proche. Tu cours, tu sautes, tu esquives.', X, py + 284, pl - 36, { taille: 8.8, graisse: 500, esp: .1, align: 'left', couleur: I.B + '.6)' }, 12);
      c.restore();
      // ── colonne de droite : boutons (aperçu en direct) et sauvegarde ──
      const qx = bx + 426, ql = 396, a2 = I.app(t, .2, .4), QX = qx + 18;
      c.save(); c.globalAlpha = a2; c.translate((1 - a2) * 20, 0);
      I.panneau(c, qx, py, ql, ph);
      titre(QX, py + 20, 'BOUTONS');
      // aperçu : l'écran du téléphone en réduction, avec les vraies positions
      const el = 200, eh = el * 390 / Ecran.L, ex = qx + ql - el - 18, ey = py + 38, k = el / Ecran.L;
      D.rrect(c, ex - 4, ey - 4, el + 8, eh + 8, 7); c.fillStyle = '#06051a'; c.fill(); c.lineWidth = 1; c.strokeStyle = I.B + '.3)'; c.stroke();
      c.save(); D.rrect(c, ex, ey, el, eh, 4); c.clip();
      let g = c.createLinearGradient(0, ey, 0, ey + eh); g.addColorStop(0, '#171238'); g.addColorStop(.62, '#6a3a5a'); g.addColorStop(.64, '#141030'); g.addColorStop(1, '#0a0720'); c.fillStyle = g; c.fillRect(ex, ey, el, eh);
      c.fillStyle = I.B + '.3)'; c.fillRect(ex, ey + eh * .636, el, .8);
      c.fillStyle = '#0b0820'; c.fillRect(ex + el * .4, ey + eh * .636 - 15, 4, 15); c.fillRect(ex + el * .4 - 1, ey + eh * .636 - 18, 6, 4);
      for (const b of Entrees.boutons()) {
        const feu = b.nom === 'feu';
        c.beginPath(); c.arc(ex + b.x * k, ey + b.y * k, b.r * k, 0, U.TAU); c.fillStyle = feu ? 'rgba(255,214,106,.2)' : 'rgba(92,236,255,.16)'; c.fill(); c.lineWidth = 1; c.strokeStyle = feu ? I.C.ambre : I.C.cyan; c.stroke();
        I.tx(c, b.nom.toUpperCase(), ex + b.x * k, ey + b.y * k + .5, { taille: Math.max(3.6, b.r * k * .42), graisse: 700, esp: .3, couleur: I.C.nacre });
      }
      c.beginPath(); c.arc(ex + 92 * k, ey + (390 - 78) * k, 44 * k, 0, U.TAU); c.strokeStyle = I.B + '.4)'; c.stroke(); c.beginPath(); c.arc(ex + 92 * k, ey + (390 - 78) * k, 19 * k, 0, U.TAU); c.fillStyle = I.B + '.25)'; c.fill();
      c.restore();
      I.tx(c, 'APERÇU', ex, ey + eh + 14, { taille: 6.2, graisse: 600, esp: 2, align: 'left', couleur: I.B + '.4)' });
      const lc = ql - el - 62;
      const reg = (y, s, v, val, min, max, cle) => { I.tx(c, s, QX, y - 19, { taille: 9.5, graisse: 500, esp: .6, align: 'left', couleur: '#e8eeff' }); I.tx(c, v, QX + lc, y - 19, { taille: 8, graisse: 600, esp: 1, align: 'right', couleur: I.C.cyan }); I.curseur(c, QX + 2, y + 2, lc - 4, val, min, max, x => { O[cle] = x; sauve(); }, true); };
      reg(py + 66, 'Taille', Math.round(O.taille * 100) + ' %', O.taille, .8, 1.3, 'taille');
      reg(py + 112, 'Vers le centre', '+' + Math.round(O.ecart * 60), O.ecart, 0, 1, 'ecart');
      reg(py + 158, 'Vers le haut', '+' + Math.round(O.hauteur * 46), O.hauteur, 0, 1, 'hauteur');
      I.bouton(c, QX, py + 178, 104, 22, 'RÉTABLIR', { taille: 7.5 }, () => { O.taille = 1; O.ecart = 0; O.hauteur = 0; sauve(); });
      c.fillStyle = I.B + '.1)'; c.fillRect(QX, py + 210, ql - 36, 1);
      titre(QX, py + 228, 'SAUVEGARDE');
      I.para(c, 'Enregistrée sur cet appareil, hors ligne. ' + Object.keys(S.missions).length + ' mission(s), ' + Sauvegarde.nObjets() + ' objet(s), ' + I.nb(S.ferraille) + ' de ferraille.', QX, py + 250, ql - 36, { taille: 8.8, graisse: 500, esp: .1, align: 'left', couleur: I.B + '.6)' }, 12);
      if (tEfface < 2.5) I.tx(c, 'SAUVEGARDE EFFACÉE', QX, py + 291, { taille: 8, graisse: 700, esp: 2.4, align: 'left', couleur: I.C.rouge });
      else if (!confirme) I.bouton(c, QX, py + 276, 170, 28, 'EFFACER LA PROGRESSION', { taille: 7.5, couleur: '#ffb9a4' }, () => { confirme = true; });
      else {
        I.bouton(c, QX, py + 276, 170, 28, 'OUI, TOUT EFFACER', { taille: 7.5, couleur: I.C.rouge, actif: true }, () => { Sauvegarde.efface(); confirme = false; tEfface = 0; I.vibre([40, 40, 40]); });
        I.bouton(c, QX + 180, py + 276, 100, 28, 'ANNULER', { taille: 7.5 }, () => { confirme = false; });
      }
      c.restore();
    }
  });
})();
