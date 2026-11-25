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

  I.ecran('carte', {
    opaque: true,
    entre(o) { if (!cellules) calcule(); sel = o && o.sel != null ? U.borne(o.sel, 0, I.MISSIONS.length - 1) : I.missionSuivante().n; },
    fond(c, L, H, t) { I.fondMenu(c, L, H, t); },
    dessine(c, VL, H, t) {
      const T = I.t, bx = (VL - 844) / 2, x0 = bx + 22, y0 = 60, l = 458, h = 316, S = Sauvegarde.d, M = I.MISSIONS[sel];
      I.entete(c, VL, t, 'MISSIONS', 'RÉGULATION · PARIS · NUIT ' + Math.min(5, 1 + (Object.keys(S.missions).length / 3 | 0)) + ' SUR 5');

      // ── carte ──
      const faits = {}; for (const m of I.MISSIONS) if (Sauvegarde.finie(m.id)) faits[m.arr] = true;
      c.save(); c.lineJoin = 'round';
      for (let i = 0; i < 20; i++) {
        const a = I.app(t, .1 + i * .028, .3); if (a <= 0) continue;
        c.globalAlpha = a; trace(c, cellules[i], x0, y0, l, h);
        const ici = M.arr === i + 1;
        c.fillStyle = ici ? 'rgba(92,236,255,' + (.17 + .05 * Math.sin(T * 3)) + ')' : faits[i + 1] ? 'rgba(92,236,255,.085)' : 'rgba(150,172,236,.04)'; c.fill();
        c.lineWidth = 1; c.strokeStyle = ici ? 'rgba(92,236,255,.75)' : I.B + '.2)'; c.stroke();
        I.tx(c, '' + (i + 1), x0 + GERMES[i][0] * l, y0 + GERMES[i][1] * h + 13, { taille: 7, graisse: 600, esp: .5, couleur: I.B + (ici ? '.7)' : '.26)') });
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
      // itinéraire : les missions terminées reliées dans l'ordre
      c.strokeStyle = 'rgba(92,236,255,.5)'; c.lineWidth = 1.2; c.setLineDash([3, 5]); c.lineDashOffset = -T * 14; c.beginPath();
      let dernier = 0; for (const m of I.MISSIONS) if (m.n >= 1 && I.missionOuverte(m)) dernier = m.n;
      for (let n = 1; n <= dernier; n++) { const m = I.MISSIONS[n]; c.lineTo(x0 + m.x * l, y0 + m.y * h); }
      c.stroke(); c.setLineDash([]);
      // repères de mission
      for (const m of I.MISSIONS) {
        const x = x0 + m.x * l, y = y0 + m.y * h, ouverte = I.missionOuverte(m), finie = Sauvegarde.finie(m.id), ici = m.n === sel, a = I.app(t, .6 + m.n * .04, .3);
        c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(.6 + .4 * a, .6 + .4 * a);
        if (ici) {
          c.strokeStyle = I.C.cyan; c.lineWidth = 1.4; c.setLineDash([6, 5]); c.lineDashOffset = T * 12; c.beginPath(); c.arc(0, 0, 15, 0, U.TAU); c.stroke(); c.setLineDash([]);
          const u = (T * .8) % 1; c.globalAlpha = a * (1 - u); c.lineWidth = 1; c.beginPath(); c.arc(0, 0, 15 + u * 14, 0, U.TAU); c.stroke(); c.globalAlpha = a;
        }
        if (!ouverte) { D.poly(c, [0, -5, 5, 0, 0, 5, -5, 0]); c.fillStyle = '#141130'; c.fill(); c.lineWidth = 1; c.strokeStyle = I.B + '.34)'; c.stroke(); }
        else {
          D.disque(c, 0, 0, m.boss ? 10 : 8.5); c.fillStyle = finie ? I.C.nacre : '#0e0b26'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = finie ? '#ffffff' : I.C.cyan; c.stroke();
          if (m.boss) { c.lineWidth = 1; c.strokeStyle = finie ? I.B + '.6)' : I.C.rouge; c.beginPath(); c.arc(0, 0, 12.5, 0, U.TAU); c.stroke(); }
          I.tx(c, m.n ? '' + m.n : 'P', 0, .6, { taille: 9, graisse: 700, couleur: finie ? '#0d0a24' : I.C.nacre });
        }
        c.restore();
        I.zone(x - 19, y - 19, 38, 38, () => { sel = m.n; });
      }
      c.restore();
      I.tx(c, 'ZONE COUVERTE PAR ARIA', x0 + 22, y0 + h - 6, { taille: 6.5, graisse: 600, esp: 2, align: 'left', couleur: I.B + '.45)' });
      c.fillStyle = 'rgba(92,236,255,.3)'; c.fillRect(x0 + 8, y0 + h - 10, 9, 7); c.strokeStyle = 'rgba(92,236,255,.7)'; c.lineWidth = 1; c.strokeRect(x0 + 8, y0 + h - 10, 9, 7);

      // ── fiche de la mission ──
      const px = bx + 500, pl = 322, py = 66, ph = 306, a = I.app(t, .25, .45);
      c.save(); c.globalAlpha = a; c.translate((1 - a) * 30, 0);
      I.panneau(c, px, py, pl, ph);
      const ouverte = I.missionOuverte(M), prete = I.missionPrete(M), rec = Sauvegarde.mission(M.id), X = px + 20;
      I.tx(c, I.ACTES[M.acte], X, py + 20, { taille: 7.5, graisse: 600, esp: 2.6, align: 'left', couleur: I.C.cyan });
      I.tx(c, M.n ? ('0' + M.n).slice(-2) : '00', X - 2, py + 56, { taille: 44, graisse: 200, esp: 1, align: 'left', couleur: I.B + '.3)' });
      I.tx(c, ouverte ? M.titre : '— — —', X + 58, py + 50, { taille: 21, graisse: 400, esp: .6, align: 'left', couleur: I.C.nacre });
      I.tx(c, M.arr + 'ᵉ ARRONDISSEMENT' + (M.boss ? '  ·  FACE-À-FACE' : ''), X + 59, py + 69, { taille: 7, graisse: 600, esp: 2, align: 'left', couleur: M.boss ? '#ffb9a4' : I.B + '.55)' });
      c.fillStyle = I.B + '.12)'; c.fillRect(X, py + 86, pl - 40, 1);
      const ligne = (y, k, v, col) => { I.tx(c, k, X, y, { taille: 7, graisse: 600, esp: 2.2, align: 'left', couleur: I.B + '.5)' }); I.tx(c, v, X + 82, y, { taille: 10.5, graisse: 500, esp: .3, align: 'left', couleur: col || I.C.nacre }); };
      ligne(py + 104, 'LIEU', ouverte ? M.lieu : 'Signal brouillé');
      ligne(py + 124, 'STYLE', ouverte ? M.style : '—');
      ligne(py + 144, 'TEMPS VISÉ', I.temps(M.cible));
      const eq = S.equipe.map(id => (I.arme(id) || { nom: id }).nom).join('  +  ');
      ligne(py + 164, 'ARMES', eq, '#bff3ff');
      I.zone(px, py + 152, pl, 24, () => I.va('atelier'));
      c.fillStyle = I.B + '.12)'; c.fillRect(X, py + 181, pl - 40, 1);
      // meilleure note
      if (rec && rec.finie) {
        I.etoiles(c, X + 9, py + 205, rec.etoiles, 8.5, 21);
        I.tx(c, rec.note || '', X + 130, py + 205.5, { taille: 22, graisse: 300, couleur: rec.etoiles >= 5 ? I.C.ambre : I.C.nacre });
        I.tx(c, 'MEILLEUR TEMPS', px + pl - 20, py + 198, { taille: 6.5, graisse: 600, esp: 2, align: 'right', couleur: I.B + '.5)' });
        I.tx(c, I.temps(rec.temps) + '   ×' + (rec.serie || 0), px + pl - 20, py + 211, { taille: 11, graisse: 500, esp: .6, align: 'right', couleur: I.C.nacre });
      } else {
        I.etoiles(c, X + 9, py + 205, 0, 8.5, 21);
        I.tx(c, ouverte ? 'JAMAIS JOUÉE' : 'VERROUILLÉE', px + pl - 20, py + 205.5, { taille: 7.5, graisse: 600, esp: 2.2, align: 'right', couleur: I.B + '.5)' });
      }
      // lancer
      const yb = py + ph - 68;
      if (!ouverte) {
        I.bouton(c, X, yb, pl - 40, 46, 'VERROUILLÉE', { inactif: true, sous: 'TERMINER « ' + I.MISSIONS[M.n - 1].titre.toUpperCase() + ' »' });
        I.cadenas(c, X + 22, yb + 20, 1.2);
      } else if (!prete) I.bouton(c, X, yb, pl - 40, 46, 'SIGNAL EN ATTENTE', { inactif: true, sous: 'MISSION EN COURS D\'ÉCRITURE' });
      else I.bouton(c, X, yb, pl - 40, 46, rec && rec.finie ? 'REJOUER' : 'LANCER LA MISSION', { primaire: true, taille: 13, sous: M.titre.toUpperCase() }, () => I.lanceMission(M.id));
      // mission précédente / suivante
      const fl = (x, d) => {
        c.strokeStyle = I.B + '.7)'; c.lineWidth = 1.5; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - d * 3, py + 14); c.lineTo(x + d * 3, py + 20); c.lineTo(x - d * 3, py + 26); c.stroke();
        I.zone(x - 20, py - 2, 40, 44, () => { sel = (sel + d + I.MISSIONS.length) % I.MISSIONS.length; });
      };
      fl(px + pl - 54, -1); fl(px + pl - 20, 1);
      c.restore();
    }
  });
})();
