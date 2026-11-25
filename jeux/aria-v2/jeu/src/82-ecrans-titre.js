'use strict';
// ───────── Écran-titre : Paris la nuit, le quadrillage des lucioles, la perle d'ARIA, Solal sur le zinc. Menu principal. ─────────
(function () {
  const I = IU, D = Dessin;
  let tMenu = -1;                 // secondes depuis l'apparition du menu (−1 : « toucher pour commencer »)
  const LETTRES = ['A', 'R', 'I', 'A'], larg = [0, 0, 0, 0];

  // faisceau de projecteur (additif)
  function faisceau(c, x, y, ang, lg, ouv, a) {
    const g = c.createLinearGradient(x, y, x + Math.cos(ang) * lg, y + Math.sin(ang) * lg);
    g.addColorStop(0, 'rgba(190,232,255,' + a + ')'); g.addColorStop(1, 'rgba(190,232,255,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(ang - ouv) * lg, y + Math.sin(ang - ouv) * lg); c.lineTo(x + Math.cos(ang + ouv) * lg, y + Math.sin(ang + ouv) * lg); c.closePath(); c.fill();
  }
  // le quadrillage du Tamis : des milliers de drones-lucioles rangés au-dessus de la ville
  function quadrillage(c, L, t) {
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let j = 1; j <= 6; j++) {
      const q = .6 + j * .5, y = 214 - 186 / q, pas = 150 / q, der = ((t * (j & 1 ? 3 : -2.2)) % pas + pas) % pas, a = .2 + .7 / j;
      c.fillStyle = 'rgba(190,240,255,' + (.05 * a) + ')'; c.fillRect(0, y, L, .7);
      for (let x = L / 2 % pas - pas + der, i = 0; x < L + pas; x += pas, i++) {
        const s = .5 + .5 * Math.sin(t * 1.4 + i * 2.1 + j * 1.3), r = 1.9 - j * .15;
        c.fillStyle = 'rgba(200,248,255,' + (a * (.35 + .65 * s)) + ')'; c.fillRect(x - r / 2, y - r / 2, r, r);
        if (j < 4) { c.fillStyle = 'rgba(92,236,255,' + (.07 * a * s) + ')'; c.fillRect(x - 4, y - 4, 8, 8); }
      }
    }
    c.restore();
  }

  I.ecran('titre', {
    opaque: true,
    entre(o) { tMenu = o && o.menu ? 0 : -1; },
    maj(dt) { if (tMenu >= 0) tMenu += dt; },
    fond(c, L, H, t) {
      // menu ouvert : le héros glisse de 64 points vers la gauche et rapetisse un peu (le canon passait sous le panneau) ; la perle flotte
      // au-dessus de son épaule arrière, loin de la capuche (elle lui faisait une auréole)
      const T = I.t, gl = tMenu < 0 ? 0 : I.e3(Math.min(1, tMenu / .55)), hx = Math.round(L * .59 - 64 * gl), hy = 334, ech = 3.45 - .33 * gl, pr = 24, px = hx - 86 + 50 * gl + Math.sin(T * .6) * 3, py = 66 + Math.sin(T * 1.1) * 2.5;
      I.fondParis(c, L, H);
      quadrillage(c, L, T);
      c.save(); c.globalCompositeOperation = 'lighter';
      faisceau(c, L * .115, 300, -1.2 + Math.sin(T * .21) * .42, 430, .04, .15);
      faisceau(c, L * .9, 300, -1.95 + Math.sin(T * .17 + 2) * .38, 430, .035, .12);
      faisceau(c, L * .46, 296, -1.5 + Math.sin(T * .13 + 4) * .3, 330, .025, .07);
      // la perle éclaire la brume et le zinc
      let g = c.createRadialGradient(px, py, 10, px, py, 260); g.addColorStop(0, 'rgba(92,220,255,.3)'); g.addColorStop(.4, 'rgba(92,200,255,.1)'); g.addColorStop(1, 'rgba(92,220,255,0)'); c.fillStyle = g; c.fillRect(px - 260, py - 260, 520, 520);
      for (let i = -3; i <= 3; i++) { const w = 7 - Math.abs(i), xx = px + i * 13 + Math.sin(T * 1.3 + i) * 1.5; g = c.createLinearGradient(0, 327, 0, 327 + 44 - Math.abs(i) * 9); g.addColorStop(0, 'rgba(130,228,255,' + (.34 - Math.abs(i) * .07) + ')'); g.addColorStop(1, 'rgba(130,228,255,0)'); c.fillStyle = g; c.fillRect(xx - w / 2, 327, w, 46); }
      c.restore();
      // anneaux de routage autour de la perle
      const pulse = .5 + .5 * Math.sin(T * 1.1);
      c.save(); c.lineWidth = .8;
      for (let i = 0; i < 3; i++) {
        const rr = pr + 13 + i * 13 + pulse * 2, a0 = T * (.25 + i * .12) * (i & 1 ? -1 : 1);
        c.strokeStyle = 'rgba(190,244,255,' + (.34 - i * .09) + ')';
        c.beginPath(); c.arc(px, py, rr, a0, a0 + 1.9); c.stroke(); c.beginPath(); c.arc(px, py, rr, a0 + 2.6, a0 + 3.5); c.stroke(); c.beginPath(); c.arc(px, py, rr, a0 + 4.4, a0 + 5.9); c.stroke();
        c.fillStyle = '#dffaff'; c.fillRect(px + Math.cos(a0) * rr - 1.2, py + Math.sin(a0) * rr - 1.2, 2.4, 2.4);
      }
      c.restore();
      I.perle(c, px, py, pr, .85 + .15 * pulse);
      I.couronne(c, px, py, pr + 4, T, 56, t > 1.4 && t < 6 ? 1 : .25);
      // ── Solal, en grand, à contre-jour devant la perle : le vrai squelette du jeu, sa tenue, son arme, la cape au vent ──
      const k = I.k, oy = I.oy; I.k = 1; I.oy = 0;
      const S = Sauvegarde.d, id = Persos.liste[S.tenues[S.perso]] ? S.tenues[S.perso] : S.perso;
      // rebord de zinc au premier plan, où il se tient
      g = c.createLinearGradient(0, hy, 0, H); g.addColorStop(0, '#15102f'); g.addColorStop(1, '#070514'); c.fillStyle = g;
      D.poly(c, [hx - 250, H, hx - 188, hy, hx + 118, hy, hx + 172, H]); c.fill();
      c.fillStyle = 'rgba(150,232,255,.75)'; c.fillRect(hx - 188, hy, 306, 1.3);
      c.fillStyle = 'rgba(150,232,255,.1)'; for (let x = hx - 168; x < hx + 110; x += 34) c.fillRect(x, hy + 1, 1, H - hy);
      c.save(); c.globalCompositeOperation = 'lighter'; g = c.createRadialGradient(hx, hy + 2, 2, hx, hy + 2, 150); g.addColorStop(0, 'rgba(92,220,255,.34)'); g.addColorStop(1, 'rgba(92,220,255,0)');
      c.translate(hx, hy + 2); c.scale(1, .17); c.translate(-hx, -hy - 2); c.fillStyle = g; c.fillRect(hx - 150, hy - 150, 300, 300); c.restore();
      c.save(); c.fillStyle = 'rgba(4,3,14,.6)'; c.beginPath(); c.ellipse(hx - 4, hy + 2.5, 46, 4.5, 0, 0, U.TAU); c.fill(); c.restore();
      const souffle = Math.sin(T * 1.25);
      I.perso(c, id, hx, hy, ech, { face: 1, vent: 0, lisere: I.C.cyan, epLisere: .8, arme: Armes.liste.moineau ? 'moineau' : null, reflet: .3,
        prep(K) {      // en garde sur le zinc : genoux fléchis, arme à mi-hauteur, la cape prise par le vent
          const raf = Math.max(0, Math.sin(T * .43)) * Math.max(0, Math.sin(T * .43));      // la rafale : elle monte, tient, retombe
          K.vvx = 330 + 150 * raf + 60 * Math.sin(T * .9) + 34 * Math.sin(T * 2.7); K.vvy = -46 - 50 * raf + 22 * Math.sin(T * 1.9);
          K.acc = .2 + souffle * .02 + raf * .05; K.arme = .34 + .05 * raf; K.visee = -.16 + .02 * Math.sin(T * .7); K.course = 0; K.sy = 1 + .006 * souffle;
          K.penche = .11 + .05 * raf + .012 * souffle;                                         // buste engagé contre le vent
        } });
      // le signal : la fente du masque et son halo
      const K = I.persoK(id, Armes.liste.moineau ? 'moineau' : null);
      if (K) {
        const tx = hx + K.P.tete[0] * ech, ty = hy + K.P.tete[1] * ech, col = K.perso.lueur || '#ff4a2b', f = .75 + .25 * Math.sin(T * 2.3);
        c.save(); c.globalCompositeOperation = 'lighter';
        g = c.createRadialGradient(tx + 7, ty, 1, tx + 7, ty, 46); g.addColorStop(0, U.alpha(col, .42 * f)); g.addColorStop(.35, U.alpha(col, .12 * f)); g.addColorStop(1, U.alpha(col, 0)); c.fillStyle = g; c.fillRect(tx - 40, ty - 46, 94, 92);
        c.restore();
      }
      I.k = k; I.oy = oy;
      I.pluie(c, L, H, T, 1);
      // assombrit la droite pour le menu, la gauche pour le titre
      g = c.createLinearGradient(L - 330, 0, L, 0); g.addColorStop(0, 'rgba(7,5,20,0)'); g.addColorStop(.6, 'rgba(7,5,20,.62)'); g.addColorStop(1, 'rgba(7,5,20,.82)'); c.fillStyle = g; c.fillRect(L - 330, 0, 330, H);
      g = c.createLinearGradient(0, 0, 320, 0); g.addColorStop(0, 'rgba(7,5,20,.5)'); g.addColorStop(1, 'rgba(7,5,20,0)'); c.fillStyle = g; c.fillRect(0, 0, 320, 250);
    },
    dessine(c, VL, H, t) {
      const T = I.t, x0 = 54, yL = 112, o = { taille: 98, graisse: 200, align: 'left', base: 'alphabetic', couleur: I.C.nacre };
      // ── logo : A R | A, le I est un trait de lumière ──
      let x = x0;
      for (let i = 0; i < 4; i++) {
        if (!larg[i]) larg[i] = D.largeurTexte(c, LETTRES[i], o);
        const a = I.app(t, .25 + i * .14, .7), dy = (1 - a) * 14;
        c.save(); c.globalAlpha = a;
        if (i === 2) {
          const xi = x + larg[i] / 2, f = .82 + .18 * Math.sin(T * 7.3) * Math.sin(T * 2.1);
          c.globalCompositeOperation = 'lighter';
          const g = c.createLinearGradient(xi - 16, 0, xi + 16, 0); g.addColorStop(0, 'rgba(92,236,255,0)'); g.addColorStop(.5, 'rgba(92,236,255,' + (.5 * f) + ')'); g.addColorStop(1, 'rgba(92,236,255,0)');
          c.fillStyle = g; c.fillRect(xi - 16, yL - 76 + dy, 32, 82);
          c.globalCompositeOperation = 'source-over'; c.fillStyle = '#eaffff'; c.fillRect(xi - 1.7, yL - 69 + dy, 3.4, 69);
        } else I.tx(c, LETTRES[i], x, yL + dy, o);
        c.restore();
        x += larg[i] + 24;
      }
      const a1 = I.app(t, .9, .6);
      c.fillStyle = I.C.cyan; c.fillRect(x0 + 2, yL + 17, 150 * a1, 1.4); c.fillStyle = I.B + '.3)'; c.fillRect(x0 + 2 + 150 * a1, yL + 17, (x - x0 - 30 - 150) * a1, 1);
      c.globalAlpha = a1;
      I.tx(c, 'ASSISTANCE À LA RÉGULATION DES INTERVENTIONS D\'AGGLOMÉRATION', x0 + 2, yL + 31, { taille: 7.2, graisse: 600, esp: 1.9, align: 'left', couleur: I.B + '.72)' });
      I.tx(c, 'PARIS · 2041', x0 + 2, yL + 45, { taille: 7.2, graisse: 600, esp: 3.2, align: 'left', couleur: I.C.cyan });
      c.globalAlpha = 1;
      // la voix
      if (t > 1.5) {
        const s = 'Bonsoir, Voltigeur 12. Trois ans, deux mois, neuf jours.', n = (t - 1.5) * 30;
        c.globalAlpha = .92; I.para(c, s, x0 + 2, yL + 70, 250, { taille: 12, graisse: 400, esp: .3, align: 'left', couleur: '#dffaff' }, 15, n);
        if (n < s.length + 12 && (T * 3 | 0) % 2 === 0) { c.fillStyle = I.C.cyan; c.fillRect(x0 + 2 + Math.min(D.largeurTexte(c, s.slice(0, n | 0), { taille: 12, graisse: 400, esp: .3 }), 330) + 3, yL + 64, 1.5, 12); }
        c.globalAlpha = 1;
      }
      I.tx(c, 'HORS LIGNE · SAUVEGARDE SUR L\'APPAREIL', x0 + 2, H - 16, { taille: 6.5, graisse: 600, esp: 2, align: 'left', couleur: I.B + '.34)' });

      // ── à droite : invitation, puis menu ──
      const xm = VL - 258, lm = 222;
      if (tMenu < 0) {
        const a = I.app(t, 1.2, .6) * (.55 + .45 * Math.sin(T * 3));
        c.globalAlpha = a; I.tx(c, 'TOUCHER POUR COMMENCER', VL - 147, 300, { taille: 10.5, graisse: 600, esp: 4, couleur: '#dff6ff' });
        c.fillStyle = I.C.cyan; c.fillRect(VL - 147 - 16, 312, 32, 1.2); c.globalAlpha = 1;
        I.zone(0, 0, VL, H, () => { tMenu = 0; }); I.defaut = () => { tMenu = 0; };
        return;
      }
      const S = Sauvegarde.d, ms = I.missionSuivante(), neuf = !Object.keys(S.missions).length;
      let y = 104;
      const ap = i => I.app(tMenu, .05 + i * .06, .4);
      c.save(); let a = ap(0); c.globalAlpha = a; c.translate((1 - a) * 26, 0);
      I.bouton(c, xm, y, lm, 46, neuf ? 'COMMENCER' : 'CONTINUER', { primaire: true, taille: 13, sous: (ms.n ? ('0' + ms.n).slice(-2) + ' · ' : '') + ms.titre.toUpperCase() }, () => I.lanceMission(ms.id));
      c.restore();
      y += 54;
      const lignes = [
        ['MISSIONS', I.nFinies() + ' / ' + I.pretes().length, () => I.va('carte')],
        ['BOUCLE', I.boucleOuverte() ? (S.boucle.vague ? 'RECORD · VAGUE ' + S.boucle.vague : 'SANS FIN') : null, () => I.va('carte', { boucle: true })],
        ['ATELIER', I.nb(S.ferraille) + ' ◆', () => I.va('atelier')],
        ['GARDE-ROBE', ((I.JOUABLES[0].tenues.find(q => q.id === (S.tenues.solal || 'solal')) || {}).nom || 'Signal').toUpperCase(), () => I.va('garderobe')],
        ['COLLECTION', Sauvegarde.nMedailles() + ' MÉDAILLES', () => I.va('collection')],
        ['OPTIONS', '', () => I.va('options', { retour: 'titre' })]
      ];
      for (let i = 0; i < lignes.length; i++) {
        const l = lignes[i]; a = ap(i + 1);
        c.save(); c.globalAlpha = a; c.translate((1 - a) * 26, 0);
        const ferme = l[1] === null;
        c.fillStyle = I.B + '.16)'; c.fillRect(xm, y + 34, lm, 1);
        c.fillStyle = ferme ? I.B + '.3)' : l[0] === 'BOUCLE' ? I.C.ambre : I.C.cyan; c.fillRect(xm, y + 12, 2, 12);
        I.tx(c, l[0], xm + 12, y + 18.5, { taille: 12, graisse: 500, esp: 3.6, align: 'left', couleur: ferme ? I.B + '.45)' : I.C.nacre });
        if (ferme) I.cadenas(c, xm + lm - 9, y + 16, .9);
        else {
          if (l[1]) I.tx(c, l[1], xm + lm - 14, y + 18.5, { taille: 8.5, graisse: 600, esp: 1.4, align: 'right', couleur: l[0] === 'BOUCLE' ? '#ffe9b0' : I.B + '.55)' });
          c.strokeStyle = I.B + '.5)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(xm + lm - 7, y + 14.5); c.lineTo(xm + lm - 3, y + 18.5); c.lineTo(xm + lm - 7, y + 22.5); c.stroke();
        }
        c.restore();
        I.zone(xm - 8, y, lm + 16, 35, l[2]);
        y += 35.5;
      }
    }
  });
})();
