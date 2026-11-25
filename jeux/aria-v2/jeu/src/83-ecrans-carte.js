'use strict';
// ───────── Sélection de mission : carte de Paris stylisée (vingt arrondissements en escargot, la Seine), fiche de mission ─────────
(function () {
  const I = IU, D = Dessin;
  // centres approximatifs des 20 arrondissements (0…1, x vers l'est, y vers le sud)
  const GERMES = [[.47, .45], [.5, .385], [.57, .4], [.565, .49], [.53, .6], [.45, .575], [.345, .5], [.365, .35], [.48, .305], [.575, .3],
    [.655, .44], [.73, .6], [.585, .75], [.44, .76], [.295, .69], [.17, .5], [.33, .2], [.5, .14], [.685, .21], [.775, .4]];
  const SEINE = [[1.02, .86], [.86, .74], [.7, .62], [.6, .53], [.52, .475], [.43, .43], [.36, .425], [.29, .47], [.22, .6], [.14, .78], [.05, .93]];
  let cellules = null, sel = 0;

  // découpe : garde la partie du polygone plus proche de a que de b
  function coupe(P, a, b) {
    const nx = b[0] - a[0], ny = b[1] - a[1], d = (b[0] * b[0] + b[1] * b[1] - a[0] * a[0] - a[1] * a[1]) / 2, R = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length], sp = p[0] * nx + p[1] * ny - d, sq = q[0] * nx + q[1] * ny - d;
      if (sp <= 0) R.push(p);
      if ((sp < 0 && sq > 0) || (sp > 0 && sq < 0)) { const u = sp / (sp - sq); R.push([p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]); }
    }
    return R;
  }
  function calcule() {
    const bord = [], r = U.hasard(75);
    for (let i = 0; i < 44; i++) { const a = i / 44 * U.TAU, k = 1 + (r() - .5) * .05 + .04 * Math.cos(a * 2 + .6); bord.push([.5 + Math.cos(a) * .455 * k, .49 + Math.sin(a) * .43 * k]); }
    cellules = GERMES.map((g, i) => { let P = bord; for (let j = 0; j < GERMES.length; j++) if (j !== i) P = coupe(P, g, GERMES[j]); return P; });
  }
  const trace = (c, P, x, y, l, h) => { c.beginPath(); for (let i = 0; i < P.length; i++) c.lineTo(x + P[i][0] * l, y + P[i][1] * h); c.closePath(); };

  // un numéro d'arrondissement est masqué s'il tombe sous un repère de mission
  let masque = null;
  function calculeMasque(l, h) {
    masque = GERMES.map(g => I.MISSIONS.some(m => Math.abs(m.x - g[0]) * l < 17 && Math.abs(m.y - (g[1] + 13 / h)) * h < 15));
  }
  const LISTE = () => I.MISSIONS.concat([I.BOUCLE]);

  I.ecran('carte', {
    opaque: true,
    entre(o) { if (!cellules) calcule(); sel = o && o.boucle ? 13 : o && o.sel != null ? U.borne(o.sel, 0, 13) : I.missionSuivante().n; },
    fond(c, L, H, t) { I.fondMenu(c, L, H, t); },
    dessine(c, VL, H, t) {
      const T = I.t, bx = (VL - 844) / 2, x0 = bx + 22, y0 = 60, l = 458, h = 316, S = Sauvegarde.d, Tous = LISTE(), M = Tous[sel];
      if (!masque) calculeMasque(l, h);
      const nP = I.pretes().length, nM = Sauvegarde.nMedailles(), maxM = (nP + (Missions.liste.boucle ? 1 : 0)) * 3;
      I.entete(c, VL, t, 'MISSIONS', I.nFinies() + ' MISSION' + (I.nFinies() > 1 ? 'S' : '') + ' SUR ' + nP + '  ·  ' + nM + ' MÉDAILLE' + (nM > 1 ? 'S' : '') + ' SUR ' + maxM);

      // ── carte ──
      const faits = {}; for (const m of I.MISSIONS) if (Sauvegarde.finie(m.id)) faits[m.arr] = true;
      c.save(); c.lineJoin = 'round';
      for (let i = 0; i < 20; i++) {
        const a = I.app(t, .1 + i * .028, .3); if (a <= 0) continue;
        c.globalAlpha = a; trace(c, cellules[i], x0, y0, l, h);
        const ici = M.arr === i + 1;
        c.fillStyle = ici ? 'rgba(92,236,255,' + (.17 + .05 * Math.sin(T * 3)) + ')' : faits[i + 1] ? 'rgba(92,236,255,.085)' : 'rgba(150,172,236,.04)'; c.fill();
        c.lineWidth = 1; c.strokeStyle = ici ? 'rgba(92,236,255,.75)' : I.B + '.2)'; c.stroke();
        if (!masque[i]) I.tx(c, '' + (i + 1), x0 + GERMES[i][0] * l, y0 + GERMES[i][1] * h + 13, { taille: 7, graisse: 600, esp: .5, couleur: I.B + (ici ? '.7)' : '.26)') });
      }
      c.globalAlpha = I.app(t, .5, .5);
      // la Seine
      const seine = () => { c.beginPath(); c.moveTo(x0 + SEINE[0][0] * l, y0 + SEINE[0][1] * h); for (let i = 1; i < SEINE.length - 1; i++) { const p = SEINE[i], q = SEINE[i + 1]; c.quadraticCurveTo(x0 + p[0] * l, y0 + p[1] * h, x0 + (p[0] + q[0]) / 2 * l, y0 + (p[1] + q[1]) / 2 * h); } };
      c.save(); c.beginPath(); c.rect(x0 - 6, y0 - 4, l + 12, h + 8); c.clip();
      c.lineCap = 'round'; seine(); c.lineWidth = 8.5; c.strokeStyle = '#0c0a26'; c.stroke(); c.lineWidth = 6; c.strokeStyle = 'rgba(86,132,214,.6)'; c.stroke();
      c.lineWidth = 1; c.strokeStyle = 'rgba(190,230,255,.55)'; c.setLineDash([10, 14]); c.lineDashOffset = -T * 9; seine(); c.stroke(); c.setLineDash([]);
      c.restore();
      D.ovale(c, x0 + .535 * l, y0 + .487 * h, 7.5, 2.6, .5); c.fillStyle = '#1a1840'; c.fill(); c.lineWidth = .8; c.strokeStyle = I.B + '.5)'; c.stroke();
      D.ovale(c, x0 + .567 * l, y0 + .507 * h, 4.5, 2, .5); c.fillStyle = '#1a1840'; c.fill(); c.stroke();
      // itinéraire : les missions construites et ouvertes, reliées dans l'ordre
      c.strokeStyle = 'rgba(92,236,255,.5)'; c.lineWidth = 1.2; c.setLineDash([3, 5]); c.lineDashOffset = -T * 14; c.beginPath();
      for (const m of I.MISSIONS) if (I.missionPrete(m) && I.missionOuverte(m)) c.lineTo(x0 + m.x * l, y0 + m.y * h);
      c.stroke(); c.setLineDash([]);
      // repères de mission
      for (const m of Tous) {
        const x = x0 + m.x * l, y = y0 + m.y * h, prete = I.missionPrete(m), ouverte = m.boucle ? I.boucleOuverte() : prete && I.missionOuverte(m), finie = Sauvegarde.finie(m.id), ici = m.n === sel, a = I.app(t, .6 + m.n * .04, .3);
        if (m.boucle && !prete) continue;
        c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(.6 + .4 * a, .6 + .4 * a);
        if (ici) {
          c.strokeStyle = m.boucle ? I.C.ambre : I.C.cyan; c.lineWidth = 1.4; c.setLineDash([6, 5]); c.lineDashOffset = T * 12; c.beginPath(); c.arc(0, 0, 15, 0, U.TAU); c.stroke(); c.setLineDash([]);
          const u = (T * .8) % 1; c.globalAlpha = a * (1 - u); c.lineWidth = 1; c.beginPath(); c.arc(0, 0, 15 + u * 14, 0, U.TAU); c.stroke(); c.globalAlpha = a;
        }
        if (m.boucle) {          // la boucle : deux arcs qui se poursuivent
          D.disque(c, 0, 0, 10); c.fillStyle = '#0e0b26'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = ouverte ? I.C.ambre : I.B + '.34)'; c.stroke();
          c.save(); c.rotate(ouverte ? T * .9 : 0); c.lineWidth = 1.6; c.lineCap = 'butt';
          for (let k = 0; k < 2; k++) { c.rotate(U.PI); c.beginPath(); c.arc(0, 0, 5, .3, 2.5); c.stroke(); D.poly(c, [5 * Math.cos(2.5) - 3, 5 * Math.sin(2.5) - 1, 5 * Math.cos(2.5) + 2.6, 5 * Math.sin(2.5) - 2.4, 5 * Math.cos(2.5) + .6, 5 * Math.sin(2.5) + 3.4]); c.fillStyle = c.strokeStyle; c.fill(); }
          c.restore();
          I.tx(c, 'BOUCLE', 0, 19, { taille: 6.2, graisse: 700, esp: 1.8, couleur: ouverte ? '#ffe9b0' : I.B + '.4)' });
        } else if (!prete) { D.poly(c, [0, -4, 4, 0, 0, 4, -4, 0]); c.fillStyle = '#141130'; c.fill(); c.lineWidth = 1; c.strokeStyle = I.B + '.22)'; c.stroke(); }
        else if (!ouverte) { D.poly(c, [0, -6, 6, 0, 0, 6, -6, 0]); c.fillStyle = '#141130'; c.fill(); c.lineWidth = 1; c.strokeStyle = I.B + '.45)'; c.stroke(); I.cadenas(c, 0, -1, .55); }
        else {
          D.disque(c, 0, 0, m.boss ? 10 : 8.5); c.fillStyle = finie ? I.C.nacre : '#0e0b26'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = finie ? '#ffffff' : I.C.cyan; c.stroke();
          if (m.boss) { c.lineWidth = 1; c.strokeStyle = finie ? I.B + '.6)' : I.C.rouge; c.beginPath(); c.arc(0, 0, 12.5, 0, U.TAU); c.stroke(); }
          I.tx(c, m.n ? '' + m.n : 'P', 0, .6, { taille: 9, graisse: 700, couleur: finie ? '#0d0a24' : I.C.nacre });
          const nd = Sauvegarde.nDefis(m.id); if (nd) I.medaille(c, 9, -10, 4.2, nd);
        }
        c.restore();
        I.zone(x - 22, y - 22, 44, 44, () => { sel = m.n; });
      }
      c.restore();
      I.tx(c, 'ZONE COUVERTE PAR ARIA', x0 + 22, y0 + h - 6, { taille: 6.5, graisse: 600, esp: 2, align: 'left', couleur: I.B + '.45)' });
      c.fillStyle = 'rgba(92,236,255,.3)'; c.fillRect(x0 + 8, y0 + h - 10, 9, 7); c.strokeStyle = 'rgba(92,236,255,.7)'; c.lineWidth = 1; c.strokeRect(x0 + 8, y0 + h - 10, 9, 7);
      D.poly(c, [x0 + 190, y0 + h - 10.5, x0 + 194, y0 + h - 6.5, x0 + 190, y0 + h - 2.5, x0 + 186, y0 + h - 6.5]); c.fillStyle = '#141130'; c.fill(); c.strokeStyle = I.B + '.3)'; c.stroke();
      I.tx(c, 'À VENIR', x0 + 200, y0 + h - 6, { taille: 6.5, graisse: 600, esp: 2, align: 'left', couleur: I.B + '.45)' });

      // ── fiche de la mission ──
      const px = bx + 500, pl = 322, py = 62, ph = 314, a = I.app(t, .25, .45);
      c.save(); c.globalAlpha = a; c.translate((1 - a) * 30, 0);
      const prete = I.missionPrete(M), ouverte = M.boucle ? I.boucleOuverte() : prete && I.missionOuverte(M), rec = Sauvegarde.mission(M.id), X = px + 20, acc = M.boucle ? I.C.ambre : I.C.cyan;
      I.panneau(c, px, py, pl, ph, { accent: acc });
      I.tx(c, I.ACTES[M.acte], X, py + 18, { taille: 7.5, graisse: 600, esp: 2.6, align: 'left', couleur: acc });
      if (M.boucle) { c.save(); c.translate(X + 24, py + 50); c.strokeStyle = I.B + '.3)'; c.lineWidth = 3; c.beginPath(); c.arc(-9, 0, 9, .7, U.TAU - .7); c.stroke(); c.beginPath(); c.arc(9, 0, 9, U.PI + .7, U.PI - .7 + U.TAU); c.stroke(); c.restore(); }
      else I.tx(c, M.n ? ('0' + M.n).slice(-2) : '00', X - 2, py + 52, { taille: 42, graisse: 200, esp: 1, align: 'left', couleur: I.B + '.3)' });
      I.tx(c, M.titre, X + 58, py + 46, { taille: 21, graisse: 400, esp: .6, align: 'left', couleur: prete ? I.C.nacre : I.B + '.6)' });
      I.tx(c, M.boucle ? 'MODE SANS FIN  ·  MÉDAILLES ET FERRAILLE' : M.arr + 'ᵉ ARRONDISSEMENT' + (M.boss ? '  ·  FACE-À-FACE' : ''), X + 59, py + 65, { taille: 7, graisse: 600, esp: 2, align: 'left', couleur: M.boss ? '#ffb9a4' : I.B + '.55)' });
      c.fillStyle = I.B + '.12)'; c.fillRect(X, py + 80, pl - 40, 1);
      const ligne = (y, k, v, col) => { I.tx(c, k, X, y, { taille: 7, graisse: 600, esp: 2.2, align: 'left', couleur: I.B + '.5)' }); I.tx(c, v, X + 66, y, { taille: 10, graisse: 500, esp: .2, align: 'left', couleur: col || I.C.nacre }); };
      ligne(py + 96, 'LIEU', M.lieu);
      ligne(py + 113, 'STYLE', M.style);
      const eq = S.equipe.map(id => (I.arme(id) || { nom: id }).nom).join('  +  ');
      ligne(py + 130, 'ARMES', eq + '   ›', '#bff3ff');
      I.zone(px, py + 119, pl, 22, () => I.va('atelier'));
      c.fillStyle = I.B + '.12)'; c.fillRect(X, py + 143, pl - 40, 1);
      const yb = py + ph - 58;
      if (!prete) {
        // mission pas encore construite : on le dit, sans cadenas ni fausse promesse
        I.tx(c, 'À VENIR', X, py + 172, { taille: 20, graisse: 300, esp: 6, align: 'left', couleur: I.B + '.75)' });
        I.para(c, 'Signal en attente. Cette mission n\'est pas encore écrite : elle n\'entre ni dans le compteur, ni dans les médailles.', X, py + 196, pl - 40, { taille: 9.2, graisse: 500, esp: .1, align: 'left', couleur: I.B + '.6)' }, 13);
        I.bouton(c, X, yb, pl - 40, 44, 'À VENIR', { inactif: true, sous: 'MISSION EN COURS D\'ÉCRITURE' });
      } else {
        // défis : trois objectifs, une médaille
        const Df = I.defis(M.id), fait = S.defis[M.id] || [], nd = Sauvegarde.nDefis(M.id);
        I.tx(c, 'DÉFIS', X, py + 157, { taille: 7, graisse: 700, esp: 2.4, align: 'left', couleur: I.C.ambre });
        I.tx(c, '+' + I.PRIME_DEFI + ' ◆ CHACUN', X + 40, py + 157, { taille: 6.5, graisse: 600, esp: 1.6, align: 'left', couleur: I.B + '.45)' });
        for (let i = 0; i < 3; i++) {
          const y = py + 175 + i * 17, ok = !!fait[i];
          I.coche(c, X + 5, y, 4.4, ok);
          I.tx(c, Df[i].nom, X + 17, y + .5, { taille: 10, graisse: ok ? 600 : 500, esp: .2, align: 'left', couleur: ok ? '#ffe9b0' : I.C.nacre });
          I.tx(c, Df[i].sous.toUpperCase(), X + 22 + D.largeurTexte(c, Df[i].nom, { taille: 10, graisse: ok ? 600 : 500, esp: .2 }), y + 1, { taille: 6, graisse: 600, esp: 1.2, align: 'left', couleur: I.B + '.4)' });
        }
        I.medaille(c, px + pl - 36, py + 190, 13, nd);
        I.tx(c, nd ? I.NOMS_MEDAILLE[nd] : 'MÉDAILLE', px + pl - 36, py + 215, { taille: 6.2, graisse: 700, esp: 1.8, couleur: nd ? I.MEDAILLE[nd][0] : I.B + '.4)' });
        c.fillStyle = I.B + '.12)'; c.fillRect(X, py + 226, pl - 40, 1);
        // meilleure partie
        if (M.boucle) {
          I.tx(c, 'RECORD', X, py + 241, { taille: 7, graisse: 600, esp: 2.2, align: 'left', couleur: I.B + '.5)' });
          I.tx(c, S.boucle.vague ? 'Vague ' + S.boucle.vague + '   ·   ' + I.nb(S.boucle.score) + ' points' : 'Jamais tentée', X + 66, py + 241, { taille: 11, graisse: 500, esp: .3, align: 'left', couleur: S.boucle.vague ? '#ffe9b0' : I.B + '.6)' });
        } else if (rec && rec.finie) {
          I.etoiles(c, X + 7, py + 241, rec.etoiles, 6.5, 16);
          I.tx(c, rec.note || '', X + 98, py + 241.5, { taille: 17, graisse: 300, couleur: rec.etoiles >= 5 ? I.C.ambre : I.C.nacre });
          I.tx(c, I.temps(rec.temps) + '   ×' + (rec.serie || 0), px + pl - 20, py + 241, { taille: 11, graisse: 500, esp: .6, align: 'right', couleur: I.C.nacre });
        } else {
          I.etoiles(c, X + 7, py + 241, 0, 6.5, 16);
          I.tx(c, ouverte ? 'JAMAIS JOUÉE' : 'VERROUILLÉE', px + pl - 20, py + 241.5, { taille: 7.5, graisse: 600, esp: 2.2, align: 'right', couleur: I.B + '.5)' });
        }
        // lancer
        if (!ouverte) {
          const p = I.precedente(M);
          I.bouton(c, X, yb, pl - 40, 44, 'VERROUILLÉE', { inactif: true, sous: (M.boucle ? I.boucleCond() : 'Terminer « ' + (p ? p.titre : '') + ' »').toUpperCase() });
          I.cadenas(c, X + 22, yb + 20, 1.2);
        } else I.bouton(c, X, yb, pl - 40, 44, M.boucle ? (S.boucle.parties ? 'RELANCER LA BOUCLE' : 'ENTRER DANS LA BOUCLE') : rec && rec.finie ? 'REJOUER' : 'LANCER LA MISSION', { primaire: true, taille: 13, sous: M.boucle ? 'JUSQU\'OÙ TIENS-TU ?' : nd < 3 && rec && rec.finie ? 'IL RESTE ' + (3 - nd) + ' DÉFI' + (3 - nd > 1 ? 'S' : '') : M.titre.toUpperCase() }, () => I.lanceMission(M.id));
      }
      // mission précédente / suivante
      const fl = (x, d) => {
        c.strokeStyle = I.B + '.7)'; c.lineWidth = 1.5; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - d * 3, py + 12); c.lineTo(x + d * 3, py + 18); c.lineTo(x - d * 3, py + 24); c.stroke();
        I.zone(x - 20, py - 4, 40, 44, () => { const n = Tous.length - (Missions.liste.boucle ? 0 : 1); sel = (sel + d + n) % n; });
      };
      fl(px + pl - 54, -1); fl(px + pl - 20, 1);
      c.restore();
    }
  });
})();
