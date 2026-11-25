'use strict';
// ───────── Atelier de Papi Fréquence : les armes forgées (celles du registre Armes), leurs trois paliers payés en ferraille, l'équipement ─────────
(function () {
  const I = IU, D = Dessin;
  let sel = 0, tAchat = 9, refus = 9;
  const FAUX = { charge: 0, recul: 0, t: 0, arme: 1, face: 1, bouche() { return [0, 0]; }, monde() { return [0, 0]; } };

  // profil générique d'une arme (repère de l'arme : origine à la poignée, x le long du canon) — silhouettes et armes pas encore forgées
  function profil(c, id) {
    c.beginPath();
    const R = (x, y, l, h) => c.rect(x, y, l, h), P = pts => { c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); };
    const poignee = () => P([-2.4, -1.5, 2.6, -1.5, 1.4, 5.4, -3.4, 4.6]);
    switch (id) {
      case 'moineau': R(-4, -5.8, 16, 4.8); R(9.5, -4.6, 5.6, 2.6); poignee(); break;
      case 'parapluie': R(-5, -5.4, 30, 3.6); R(8, -2, 10, 3); P([-5, -5.4, -14, -3, -14, 2.5, -5, -1.2]); poignee(); break;
      case 'faucheuse': R(-4, -2, 10, 3.2); P([6, -3.4, 16, -9, 27, -9.5, 34, -5, 27, -6, 17, -4.6, 6, 1.6]); break;
      case 'cigale': R(-7, -6.5, 15, 8.5); R(8, -6.2, 19, 1.7); R(8, -3.4, 19, 1.7); R(8, -.6, 19, 1.7); R(25, -7, 2.4, 9); poignee(); c.moveTo(4, 5); c.arc(1, 5, 4.4, 0, U.TAU); break;
      case 'petanque': R(-5, -7.6, 22, 7); R(17, -8.6, 3.4, 9); poignee(); c.moveTo(11.5, 3); c.arc(6.5, 3, 5, 0, U.TAU); break;
      case 'givre': P([3, -5.6, 21, -8.6, 21, 2.2, 3, -.8]); R(-3, -5.2, 7, 4.4); poignee(); c.moveTo(-1, -1.6); c.arc(-6.5, -1.6, 5.4, 0, U.TAU); break;
      case 'aiguille': R(-9, -4, 39, 2.4); P([22, -13, 24.6, -13, 27.5, -2.8, 24.6, 7.4, 22, 7.4, 24.4, -2.8]); P([-9, -4, -16, -2, -16, 3, -9, -1]); poignee(); break;
      case 'fil': R(-4, -5.6, 15, 5); R(11, -7, 15, 1.7); R(11, -.8, 15, 1.7); poignee(); c.moveTo(4.6, -8); c.arc(1, -8, 3.6, 0, U.TAU); break;
      case 'ruche': P([13, -11, 20, -7, 20, 1, 13, 5, 6, 1, 6, -7]); R(-4, -5, 11, 4.4); poignee(); break;
      default: R(-4, -3, 9, 3.4); poignee(); c.moveTo(22, -4); c.arc(14, -4, 8, 0, U.TAU); c.moveTo(18.4, -4); c.arc(14, -4, 4.4, 0, U.TAU, true);
    }
  }
  // dessine une arme centrée en (x, y). mode : 'vrai' (dessin du registre si présent), 'ombre' (silhouette verrouillée)
  function arme(c, A, x, y, s, mode) {
    const a = Armes.liste[A.id], lg = { moineau: 6, parapluie: 9, faucheuse: 14, cigale: 10, petanque: 8, givre: 8, aiguille: 9, fil: 11, ruche: 8, singularite: 9 }[A.id] || 8;
    c.save(); c.translate(x - lg * s, y + 1.5 * s); c.scale(s, s);
    if (mode !== 'ombre' && a && a.dessine) { try { D.eclair = false; D.cote = 1; a.dessine(c, FAUX); } catch (e) { profil(c, A.id); c.fillStyle = '#a9afcb'; c.fill(); } }
    else {
      profil(c, A.id);
      if (mode === 'ombre') { c.fillStyle = '#17142f'; c.fill(); c.lineWidth = 1 / s; c.strokeStyle = I.B + '.3)'; c.stroke(); }
      else { c.fillStyle = '#c9cee4'; c.fill(); c.lineWidth = 1.3; c.strokeStyle = D.ENCRE; c.lineJoin = 'round'; c.stroke(); c.save(); c.clip(); c.fillStyle = 'rgba(40,36,80,.45)'; c.fillRect(-20, -1.6, 60, 20); c.restore(); }
    }
    c.restore();
  }
  IU.dessineArme = arme;

  function equipe(id) { const S = Sauvegarde.d; if (S.equipe[0] === id) return; S.equipe = [id, S.equipe[0] === id ? S.equipe[1] : S.equipe[0]].filter(Boolean); Sauvegarde.ecrit(); }
  function achete(A) {
    const S = Sauvegarde.d, p = Sauvegarde.palier(A.id), cout = I.COUTS[p];
    if (p >= 3 || S.ferraille < cout || (p === 2 && Sauvegarde.nMedailles() < I.MEDAILLES_PALIER3)) { refus = 0; I.vibre(30); Sons.joue('menuRefus'); return; }
    S.ferraille -= cout; S.paliers[A.id] = p + 1; tAchat = 0; Sauvegarde.ecrit(); I.vibre([12, 30, 20]); Sons.joue('ferraille');
  }

  I.ecran('atelier', {
    opaque: true,
    entre(o) { const LA = I.forgees(); sel = o && o.sel != null ? U.borne(o.sel, 0, LA.length - 1) : Math.max(0, LA.findIndex(a => a.id === Sauvegarde.d.equipe[0])); tAchat = refus = 9; },
    maj(dt) { tAchat += dt; refus += dt; },
    fond(c, L, H, t) { I.fondMenu(c, L, H, t); },
    dessine(c, VL, H, t) {
      const T = I.t, bx = (VL - 844) / 2, S = Sauvegarde.d;
      const LA = I.forgees(), nM = Sauvegarde.nMedailles();
      I.entete(c, VL, t, 'ATELIER', 'STATION FANTÔME SAINT-MARTIN  ·  ' + LA.length + ' ARMES FORGÉES  ·  ' + nM + ' MÉDAILLE' + (nM > 1 ? 'S' : ''));
      // ── les armes forgées : deux colonnes ──
      const nl = Math.max(3, Math.ceil(LA.length / 2)), pas = 313 / nl, h = pas - 5;
      for (let i = 0; i < LA.length; i++) {
        const A = LA[i], x = bx + 22 + (i % 2) * 141, y = 62 + (i / 2 | 0) * pas, l = 137, ouverte = I.armeOuverte(A), ici = i === sel, a = I.app(t, .08 + i * .045, .3), slot = S.equipe.indexOf(A.id), p = Sauvegarde.palier(A.id);
        c.save(); c.globalAlpha = a; c.translate(-(1 - a) * 18, 0);
        I.panneau(c, x, y, l, h, { fond: ici ? 'rgba(30,52,84,.78)' : 'rgba(13,10,34,.7)', trait: ici ? I.C.cyan : I.B + '.13)', accent: ici ? I.C.cyan : false, coupe: 6 });
        c.save(); c.beginPath(); c.rect(x + 2, y + 3, l - 4, h - 40); c.clip();
        if (ouverte && ici) { c.globalCompositeOperation = 'lighter'; const col = Armes.liste[A.id].couleur || '#9fd8ff', g = c.createRadialGradient(x + l / 2, y + (h - 36) / 2, 2, x + l / 2, y + (h - 36) / 2, 60); g.addColorStop(0, U.alpha(col, .22)); g.addColorStop(1, U.alpha(col, 0)); c.fillStyle = g; c.fillRect(x, y, l, h); c.globalCompositeOperation = 'source-over'; }
        arme(c, A, x + l / 2, y + (h - 38) / 2 + 3, Math.min(2.3, (h - 44) / 22), ouverte ? 'vrai' : 'ombre'); c.restore();
        I.tx(c, A.nom.toUpperCase(), x + 9, y + h - 27, { taille: 9.5, graisse: 600, esp: 1.5, align: 'left', couleur: ouverte ? I.C.nacre : I.B + '.5)' });
        if (ouverte) {
          for (let k = 0; k < 3; k++) { c.fillStyle = k < p ? I.C.ambre : I.B + '.2)'; D.poly(c, [x + 13 + k * 11, y + h - 16, x + 17 + k * 11, y + h - 12, x + 13 + k * 11, y + h - 8, x + 9 + k * 11, y + h - 12]); c.fill(); }
          if (slot >= 0) { c.fillStyle = I.C.cyan; c.fillRect(x + l - 21, y + h - 19, 14, 12); I.tx(c, '' + (slot + 1), x + l - 14, y + h - 12.5, { taille: 8.5, graisse: 700, couleur: '#0d0a24' }); }
        } else { I.cadenas(c, x + 13, y + h - 12, .8); I.tx(c, (A.cle && A.cle.medailles ? A.cle.medailles + ' MÉDAILLES' : 'À DÉBLOQUER'), x + 23, y + h - 11.5, { taille: 6.6, graisse: 600, esp: 1.4, align: 'left', couleur: I.B + '.5)' }); }
        c.restore();
        I.zone(x, y, l, h + 3, () => { sel = i; tAchat = refus = 9; });
      }
      // ── fiche ──
      const A = LA[Math.min(sel, LA.length - 1)], px = bx + 314, pl = 508, py = 62, ph = 314, ouverte = I.armeOuverte(A), forge = !!Armes.liste[A.id], p = Sauvegarde.palier(A.id), a = I.app(t, .2, .45);
      c.save(); c.globalAlpha = a; c.translate((1 - a) * 28, 0);
      I.panneau(c, px, py, pl, ph);
      // établi : l'arme en grand
      const ex = px + 14, ey = py + 14, el = 196, eh = 104, col = (Armes.liste[A.id] && Armes.liste[A.id].couleur) || '#9fd8ff';
      c.fillStyle = 'rgba(6,5,18,.6)'; c.fillRect(ex, ey, el, eh);
      c.save(); c.beginPath(); c.rect(ex, ey, el, eh); c.clip();
      c.fillStyle = I.B + '.05)'; for (let x = ex + 12; x < ex + el; x += 16) c.fillRect(x, ey, 1, eh); for (let y = ey + 8; y < ey + eh; y += 16) c.fillRect(ex, y, el, 1);
      if (ouverte) { c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(ex + el / 2, ey + eh / 2, 4, ex + el / 2, ey + eh / 2, 90); g.addColorStop(0, U.alpha(col, .26 + .2 * Math.max(0, 1 - tAchat * 1.6))); g.addColorStop(1, U.alpha(col, 0)); c.fillStyle = g; c.fillRect(ex, ey, el, eh); c.globalCompositeOperation = 'source-over'; }
      arme(c, A, ex + el / 2, ey + eh / 2 + Math.sin(T * 1.4) * 2, 3.7 + Math.max(0, .3 - tAchat) * 2, ouverte ? 'vrai' : 'ombre');
      c.restore();
      c.strokeStyle = I.B + '.16)'; c.lineWidth = 1; c.strokeRect(ex + .5, ey + .5, el - 1, eh - 1);
      I.tx(c, ouverte ? 'ÉTABLI' : 'SOUS CLÉ', ex + 7, ey + eh - 8, { taille: 6, graisse: 600, esp: 1.8, align: 'left', couleur: I.B + '.4)' });
      // nom, rôle, chiffres
      const X = px + 228;
      I.tx(c, A.nom, X, py + 30, { taille: 24, graisse: 300, esp: 1, align: 'left', couleur: I.C.nacre });
      I.tx(c, (ouverte ? A.genre + '  ·  ' + A.role : I.armeCond(A)).toUpperCase(), X + 1, py + 50, { taille: 7.2, graisse: 600, esp: 1.8, align: 'left', couleur: I.C.cyan });
      const st = [['DÉGÂTS', A.d], ['CADENCE', A.c], ['PORTÉE', A.p]];
      for (let i = 0; i < 3; i++) {
        const y = py + 70 + i * 15;
        I.tx(c, st[i][0], X + 1, y, { taille: 6.8, graisse: 600, esp: 2, align: 'left', couleur: I.B + '.5)' });
        I.barre(c, X + 62, y - 1.5, 150, 3, st[i][1] * I.app(t, .4 + i * .08, .5), ouverte ? I.C.nacre : I.B + '.4)');
      }
      I.tx(c, 'RÉSERVE', X + 1, py + 115, { taille: 6.8, graisse: 600, esp: 2, align: 'left', couleur: I.B + '.5)' });
      I.tx(c, A.charge, X + 62, py + 115, { taille: 9.5, graisse: 500, align: 'left', couleur: I.C.nacre });
      c.fillStyle = I.B + '.12)'; c.fillRect(px + 14, py + 130, pl - 28, 1);
      I.tx(c, 'TIR SECONDAIRE', px + 15, py + 144, { taille: 6.8, graisse: 600, esp: 2, align: 'left', couleur: I.B + '.5)' });
      I.tx(c, A.sec, px + 114, py + 144, { taille: 10, graisse: 500, esp: .2, align: 'left', couleur: '#dffaff' });
      // paliers
      const wl = (pl - 28 - 16) / 3;
      for (let k = 0; k < 3; k++) {
        const x = px + 14 + k * (wl + 8), y = py + 158, acquis = k < p, prochain = k === p && ouverte;
        I.panneau(c, x, y, wl, 84, { fond: acquis ? 'rgba(255,214,106,.09)' : 'rgba(6,5,18,.5)', trait: prochain ? U.alpha(I.C.ambre, .7) : I.B + '.12)', accent: false, coupe: 6 });
        I.tx(c, 'PALIER ' + (k + 1), x + 9, y + 13, { taille: 7, graisse: 700, esp: 2.2, align: 'left', couleur: acquis ? I.C.ambre : I.B + '.7)' });
        if (acquis) I.tx(c, 'ACQUIS', x + wl - 9, y + 13, { taille: 6.8, graisse: 700, esp: 1.8, align: 'right', couleur: I.C.ambre });
        else { D.poly(c, [x + wl - 12, y + 9, x + wl - 8, y + 13, x + wl - 12, y + 17, x + wl - 16, y + 13]); c.fillStyle = I.C.ambre; c.fill(); I.tx(c, '' + I.COUTS[k], x + wl - 20, y + 13.5, { taille: 9.5, graisse: 600, align: 'right', couleur: '#ffe9b0' }); }
        I.para(c, A.paliers[k], x + 9, y + 31, wl - 18, { taille: 9, graisse: 500, esp: .1, align: 'left', couleur: I.B + (acquis || prochain ? '.92)' : '.55)') }, 12);
        if (k === 2 && !acquis) { const okM = nM >= I.MEDAILLES_PALIER3; I.medaille(c, x + 14, y + 71, 4.5, okM ? 3 : 0); I.tx(c, I.MEDAILLES_PALIER3 + ' MÉDAILLES REQUISES' + (okM ? '  ·  OK' : ''), x + 24, y + 71.5, { taille: 6, graisse: 700, esp: 1.2, align: 'left', couleur: okM ? '#ffe9b0' : I.C.rose }); }
      }
      // actions
      const yb = py + ph - 58, cout = I.COUTS[p], slot = S.equipe.indexOf(A.id), sec = Math.max(0, 1 - refus * 3) * Math.sin(refus * 50) * 4;
      c.save(); c.translate(sec, 0);
      if (!ouverte) { I.bouton(c, px + 14, yb, 270, 44, 'VERROUILLÉE', { inactif: true, sous: I.armeCond(A).toUpperCase() }); I.cadenas(c, px + 36, yb + 20, 1.2); }
      else if (p >= 3) I.bouton(c, px + 14, yb, 270, 44, 'ARME ACCOMPLIE', { inactif: true, sous: 'TROIS PALIERS SUR TROIS' });
      else if (p === 2 && nM < I.MEDAILLES_PALIER3) I.bouton(c, px + 14, yb, 270, 44, 'PALIER 3 · MAÎTRISE', { inactif: true, sous: 'IL TE MANQUE ' + (I.MEDAILLES_PALIER3 - nM) + ' MÉDAILLE' + (I.MEDAILLES_PALIER3 - nM > 1 ? 'S' : '') + '  ·  DÉFIS DE MISSION' });
      else I.bouton(c, px + 14, yb, 270, 44, 'AMÉLIORER', { primaire: S.ferraille >= cout, sous: S.ferraille >= cout ? 'PALIER ' + (p + 1) + '  ·  ' + cout + ' ◆' : 'IL MANQUE ' + (cout - S.ferraille) + ' ◆', couleur: I.C.nacre }, () => achete(A));
      c.restore();
      if (!ouverte) I.bouton(c, px + 294, yb, pl - 308, 44, 'ÉQUIPER', { inactif: true });
      else if (slot >= 0) I.bouton(c, px + 294, yb, pl - 308, 44, 'ÉQUIPÉE', { actif: true, sous: 'EMPLACEMENT ' + (slot + 1) + (slot ? '  ·  TOUCHER POUR LA PASSER EN 1' : '') }, () => equipe(A.id));
      else I.bouton(c, px + 294, yb, pl - 308, 44, 'ÉQUIPER', { sous: 'REMPLACE ' + ((I.arme(S.equipe[1]) || { nom: '—' }).nom).toUpperCase() }, () => equipe(A.id));
      if (tAchat < 1.2) { c.globalAlpha = Math.min(1, (1.2 - tAchat) * 2); I.tx(c, '− ' + I.COUTS[p - 1] + ' ◆   PALIER ' + p + ' ACQUIS', px + 149, yb - 10 - tAchat * 10, { taille: 9, graisse: 700, esp: 2, couleur: I.C.ambre }); }
      c.restore();
    }
  });
})();
