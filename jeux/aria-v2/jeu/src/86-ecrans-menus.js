'use strict';
// ───────── Garde-robe (jouables et tenues), collection (40 objets, silhouettes et conditions), options ─────────
(function () {
  const I = IU, D = Dessin;

  // ══ GARDE-ROBE : les trois tenues de Solal (Signal, Encre, Affiche), côte à côte, avec le vrai squelette du jeu ══
  let selT = 0, tChoix = 9;
  const TENUES = () => I.JOUABLES[0].tenues;
  const portee = () => { const S = Sauvegarde.d, id = S.tenues.solal || 'solal'; return Math.max(0, TENUES().findIndex(q => q.id === id)); };
  I.ecran('garderobe', {
    opaque: true,
    entre(o) { selT = o && o.sel != null ? U.borne(o.sel, 0, 2) : portee(); tChoix = 9; },
    maj(dt) { tChoix += dt; },
    fond(c, L, H, t) { I.fondMenu(c, L, H, t); },
    dessine(c, VL, H, t) {
      const T = I.t, bx = (VL - 844) / 2, S = Sauvegarde.d, Tn = TENUES(), ip = portee(), nM = Sauvegarde.nMedailles();
      I.entete(c, VL, t, 'GARDE-ROBE', 'SOLAL KEROUANE  ·  VOLTIGEUR 12  ·  TROIS FAÇONS DE TRAVERSER LA NUIT');
      const lc = 262, pas = 269, py = 62, ph = 314, arme = Armes.liste.moineau ? 'moineau' : null;
      for (let i = 0; i < Tn.length; i++) {
        const q = Tn[i], x = bx + 22 + i * pas, ok = q.ouvert(), ici = i === selT, porte = i === ip, a = I.app(t, .08 + i * .1, .4), col = q.signal, cx = x + lc / 2, sy = py + 206;
        c.save(); c.globalAlpha = a; c.translate(0, (1 - a) * 14);
        I.panneau(c, x, py, lc, ph, { fond: ici ? 'rgba(22,30,62,.8)' : 'rgba(13,10,34,.7)', trait: ici ? U.alpha(col, .8) : I.B + '.13)', accent: ici ? col : false });
        // scène : faisceau, zinc mouillé
        c.save(); c.beginPath(); c.rect(x + 1, py + 1, lc - 2, 222); c.clip();
        c.globalCompositeOperation = 'lighter';
        let g = c.createLinearGradient(0, py, 0, sy); g.addColorStop(0, U.alpha(col, 0)); g.addColorStop(1, U.alpha(col, ici ? .2 : .07));
        c.fillStyle = g; c.beginPath(); c.moveTo(cx - 20, py); c.lineTo(cx + 20, py); c.lineTo(cx + 84, sy); c.lineTo(cx - 84, sy); c.closePath(); c.fill();
        g = c.createRadialGradient(cx, sy, 4, cx, sy, 110); g.addColorStop(0, U.alpha(col, ici ? .34 : .12)); g.addColorStop(1, U.alpha(col, 0)); c.save(); c.translate(cx, sy); c.scale(1, .15); c.translate(-cx, -sy); c.fillStyle = g; c.fillRect(cx - 110, sy - 110, 220, 220); c.restore();
        c.globalCompositeOperation = 'source-over';
        c.fillStyle = I.B + '.3)'; c.fillRect(x + 22, sy, lc - 44, 1);
        for (let k = -4; k <= 4; k++) { c.fillStyle = I.B + (.09 - Math.abs(k) * .014) + ')'; c.fillRect(cx + k * 26, sy + 1, 1, 15); }
        c.restore();
        // la tenue portée par le vrai squelette : la tenue choisie se met en garde, les autres attendent
        c.save(); c.beginPath(); c.rect(x + 1, py + 1, lc - 2, 222); c.clip(); c.globalAlpha = a * (ok ? 1 : .8);
        I.perso(c, q.id, cx - 6, sy, 2.42, { face: 1, vent: 0, arme, reflet: .22, epLisere: .8, alpha: a * (ok ? 1 : .8),
          prep(K) { const g2 = ici ? 1 : 0; K._g = K._g == null ? g2 : K._g + (g2 - K._g) * .12; K.arme = .42 * K._g; K.acc = .2 * K._g; K.visee = -.08; K.vvx = (ici ? 170 : 40) + 26 * Math.sin(T * 1.1 + i * 2); K.vvy = -10 + 8 * Math.sin(T * 1.7 + i); K.course = 0; } });
        c.restore();
        if (!ok) { c.fillStyle = 'rgba(8,6,22,.42)'; c.fillRect(x + 1, py + 1, lc - 2, 222); I.cadenas(c, cx, py + 52, 1.8, I.B + '.8)'); }
        // étiquette
        I.tx(c, 'TENUE 0' + (i + 1), x + 16, py + 18, { taille: 7, graisse: 700, esp: 2.4, align: 'left', couleur: col });
        if (porte) { c.fillStyle = I.C.cyan; c.fillRect(x + lc - 78, py + 11, 62, 14); I.tx(c, 'EN SERVICE', x + lc - 47, py + 18.5, { taille: 6.4, graisse: 700, esp: 1.4, couleur: '#0d0a24' }); }
        c.fillStyle = I.B + '.12)'; c.fillRect(x + 16, py + 224, lc - 32, 1);
        I.tx(c, q.nom, x + 16, py + 243, { taille: 20, graisse: 300, esp: 1.2, align: 'left', couleur: I.C.nacre });
        c.fillStyle = col; c.fillRect(x + lc - 34, py + 239, 18, 3);
        I.tx(c, q.ligne, x + 16, py + 260, { taille: 8.6, graisse: 500, esp: .1, align: 'left', couleur: I.B + '.72)' });
        // action
        const yb = py + ph - 44;
        if (!ok) I.bouton(c, x + 14, yb, lc - 28, 34, 'VERROUILLÉE', { inactif: true, taille: 9.5, sous: (q.cond + (q.id === 'solal-affiche' ? '  ·  ' + nM + ' / 5' : '')).toUpperCase() });
        else if (porte) I.bouton(c, x + 14, yb, lc - 28, 34, 'PORTÉE', { actif: true, taille: 10, sous: '« ' + q.mot.toUpperCase() + ' »' });
        else I.bouton(c, x + 14, yb, lc - 28, 34, 'PORTER', { primaire: ici, taille: 11.5, sous: ici ? null : q.cond.toUpperCase() }, () => { S.perso = 'solal'; S.tenues.solal = q.id; Sauvegarde.ecrit(); tChoix = 0; selT = i; I.vibre([10, 30, 14]); });
        if (porte && tChoix < 1.1) { c.globalAlpha = a * Math.min(1, (1.1 - tChoix) * 2); c.strokeStyle = col; c.lineWidth = 1.2; c.strokeRect(x - tChoix * 12, py - tChoix * 12, lc + tChoix * 24, ph + tChoix * 24); }
        c.restore();
        I.zone(x, py, lc, ph - 48, () => { selT = i; });
      }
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
    entre(o) { selO = o && o.sel != null ? U.borne(o.sel, 0, I.OBJETS.length - 1) : Math.max(0, I.OBJETS.findIndex(q => I.objetEu(q))); tSel = 0; },
    maj(dt) { tSel += dt; },
    fond(c, L, H, t) { I.fondMenu(c, L, H, t); },
    dessine(c, VL, H, t) {
      const T = I.t, bx = (VL - 844) / 2, S = Sauvegarde.d, O = I.OBJETS[selO], F = I.FAMILLES[O.f], eu = I.objetEu(O), pret = I.objetPret(O);
      const nE = I.nObjetsEus(), nP = I.nObjetsPrets(), nM = Sauvegarde.nMedailles();
      I.entete(c, VL, t, 'COLLECTION', nM + ' MÉDAILLE' + (nM > 1 ? 'S' : '') + '  ·  ' + nE + ' OBJET' + (nE > 1 ? 'S' : '') + ' SUR ' + nP + ' À TROUVER  ·  ' + (I.OBJETS.length - nP) + ' À VENIR');
      const gx = bx + 22, gy = 59, cw = 45.4, rh = 63.4;
      // ── médailles : une par mission construite (trois défis chacune) ──
      {
        const Ms = I.pretes().concat(Missions.liste.boucle ? [I.BOUCLE] : []), a = I.app(t, .05, .35), n = Ms.length, w = Math.min(150, (cw * 10 - 4 - (n - 1) * 6) / n);
        c.save(); c.globalAlpha = a; c.translate(-(1 - a) * 16, 0);
        c.fillStyle = I.C.ambre; c.fillRect(gx, gy + 3, 2, 8);
        I.tx(c, 'MÉDAILLES', gx + 8, gy + 7.5, { taille: 7.5, graisse: 700, esp: 2.4, align: 'left', couleur: I.C.nacre });
        I.tx(c, 'CE QU\'ON PROUVE  ·  TROIS DÉFIS PAR MISSION', gx + 84, gy + 7.5, { taille: 6.2, graisse: 600, esp: 1.6, align: 'left', couleur: I.B + '.4)' });
        I.tx(c, nM + ' / ' + n * 3, gx + cw * 10 - 4, gy + 7.5, { taille: 7.5, graisse: 600, esp: 1.2, align: 'right', couleur: nM ? I.C.ambre : I.B + '.4)' });
        for (let k = 0; k < n; k++) {
          const m = Ms[k], x = gx + k * (w + 6), y = gy + 16, nd = Sauvegarde.nDefis(m.id), fait = S.defis[m.id] || [];
          I.chemin(c, x, y, w, 42, 5); c.fillStyle = nd ? 'rgba(40,30,30,.7)' : 'rgba(9,7,24,.6)'; c.fill(); c.lineWidth = 1; c.strokeStyle = nd ? U.alpha(I.MEDAILLE[nd][0], .5) : I.B + '.1)'; c.stroke();
          if (w < 104) {      // plus de quatre missions : carte étroite — médaille, numéro de mission, trois coches (le titre se lit sur la carte, un toucher y mène)
            I.medaille(c, x + 15, y + 17, 9, nd);
            I.tx(c, m.boucle ? '∞' : m.n ? ('0' + m.n).slice(-2) : 'P', x + w - 7, y + 13.5, { taille: m.boucle ? 13 : 10.5, graisse: 600, esp: .6, align: 'right', couleur: nd ? I.C.nacre : I.B + '.5)' });
            for (let i = 0; i < 3; i++) I.coche(c, x + w / 2 - 12 + i * 12, y + 34.5, 3.4, !!fait[i]);
          } else {
          I.medaille(c, x + 19, y + 25, 10, nd);
          I.tx(c, m.titre.toUpperCase(), x + 37, y + 14, { taille: 7, graisse: 700, esp: 1.2, align: 'left', couleur: I.C.nacre });
          for (let i = 0; i < 3; i++) I.coche(c, x + 41 + i * 12, y + 29, 3.6, !!fait[i]);
          I.tx(c, nd + ' / 3', x + w - 8, y + 29.5, { taille: 7.5, graisse: 600, esp: .8, align: 'right', couleur: nd ? I.MEDAILLE[nd][0] : I.B + '.4)' });
          }
          I.zone(x, y, w, 44, () => I.va('carte', { sel: m.n, boucle: !!m.boucle }));
        }
        c.restore();
      }
      // ── grille : quatre familles de dix ──
      for (let f = 0; f < 4; f++) {
        const Fm = I.FAMILLES[f], y = gy + (f + 1) * rh, a = I.app(t, .12 + f * .07, .35);
        let n = 0, np = 0; for (const q of I.OBJETS) if (q.f === f && I.objetPret(q)) { np++; if (I.objetEu(q)) n++; }
        c.save(); c.globalAlpha = a; c.translate(-(1 - a) * 16, 0);
        c.fillStyle = Fm.col; c.fillRect(gx, y + 3, 2, 8);
        I.tx(c, Fm.nom, gx + 8, y + 7.5, { taille: 7.5, graisse: 700, esp: 2.4, align: 'left', couleur: I.C.nacre });
        I.tx(c, Fm.sous.toUpperCase(), gx + 8 + D.largeurTexte(c, Fm.nom, { taille: 7.5, graisse: 700, esp: 2.4 }) + 10, y + 7.5, { taille: 6.2, graisse: 600, esp: 1.6, align: 'left', couleur: I.B + '.4)' });
        I.tx(c, np ? n + ' / ' + np : 'À VENIR', gx + cw * 10 - 4, y + 7.5, { taille: 7.5, graisse: 600, esp: 1.2, align: 'right', couleur: n ? Fm.col : I.B + '.4)' });
        for (let k = 0; k < 10; k++) {
          const i = f * 10 + k, q = I.OBJETS[i], x = gx + k * cw, yc = y + 16, l = cw - 4, h = 42, ok = I.objetEu(q) && I.objetPret(q), pr = I.objetPret(q), ici = i === selO, ap = I.app(t, .2 + f * .07 + k * .025, .25);
          c.save(); c.globalAlpha = a * ap * (pr ? 1 : .55);
          I.chemin(c, x, yc, l, h, 5); c.fillStyle = ici ? 'rgba(30,52,84,.8)' : ok ? 'rgba(20,16,48,.78)' : 'rgba(9,7,24,.6)'; c.fill();
          c.lineWidth = 1; c.strokeStyle = ici ? I.C.cyan : ok ? U.alpha(Fm.col, .34) : pr ? U.alpha(Fm.col, .22) : I.B + '.07)'; c.stroke();
          if (ok) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x + l / 2, yc + 17, 1, x + l / 2, yc + 17, 22); g.addColorStop(0, U.alpha(Fm.col, .2)); g.addColorStop(1, U.alpha(Fm.col, 0)); c.fillStyle = g; c.fillRect(x, yc, l, h); c.restore(); }
          picto(c, f, x + l / 2, yc + 17 + (ici ? Math.sin(T * 3) * 1.2 : 0), .88, ok ? Fm.col : null, k);
          I.tx(c, pr ? ('0' + (k + 1)).slice(-2) : '· ·', x + l / 2, yc + h - 6.5, { taille: 6.2, graisse: 600, esp: 1.2, couleur: ok ? I.B + '.75)' : pr ? U.alpha(Fm.col, .7) : I.B + '.26)' });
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
      if (O.tenue && eu) { I.perso(c, O.tenue, vx + vl / 2 - 3, vy + vh + 62, 2.3, { face: 1, vent: 6 }); }
      else picto(c, O.f, vx + vl / 2, vy + vh / 2 + Math.sin(T * 1.5) * 2, 3 * pop, eu ? F.col : null, selO % 10);
      c.restore();
      c.strokeStyle = I.B + '.16)'; c.lineWidth = 1; c.strokeRect(vx + .5, vy + .5, vl - 1, vh - 1);
      I.tx(c, F.nom.slice(0, -1) + ' ' + ('0' + (selO % 10 + 1)).slice(-2), vx + 8, vy + 11, { taille: 6.8, graisse: 700, esp: 2.2, align: 'left', couleur: F.col });
      I.tx(c, eu ? (O.tenue ? 'GAGNÉE' : 'TROUVÉ') : pret ? 'À TROUVER' : 'À VENIR', vx + vl - 8, vy + 11, { taille: 6.8, graisse: 700, esp: 2.2, align: 'right', couleur: eu ? I.C.nacre : pret ? '#ffe9b0' : I.B + '.45)' });
      // nom : on ne cache que le contenu, jamais la piste
      let y = py + 132;
      y += 17 * I.para(c, eu || O.tenue ? O.nom : '? ? ?', X, y, pl - 40, { taille: 16, graisse: 400, esp: .4, align: 'left', couleur: eu ? I.C.nacre : I.B + '.5)' }, 17);
      c.fillStyle = I.B + '.12)'; c.fillRect(X, y - 3, pl - 40, 1);
      if (!pret) {
        I.tx(c, 'À VENIR', X, y + 12, { taille: 6.8, graisse: 600, esp: 2, align: 'left', couleur: I.B + '.5)' });
        I.para(c, 'Cet objet appartient à une mission qui n\'est pas encore écrite. Il ne compte pas dans le total.', X, y + 27, pl - 40, { taille: 10.5, graisse: 500, esp: .1, align: 'left', couleur: I.B + '.6)' }, 13);
      } else {
        I.tx(c, eu ? (O.tenue ? 'GAGNÉE AINSI' : 'TROUVÉ ICI') : (O.tenue ? 'COMMENT L\'OBTENIR' : 'OÙ CHERCHER'), X, y + 12, { taille: 6.8, graisse: 600, esp: 2, align: 'left', couleur: I.B + '.5)' });
        y += 27; y += 13 * I.para(c, O.ou, X, y, pl - 40, { taille: 10.5, graisse: 500, esp: .1, align: 'left', couleur: eu ? '#e8eeff' : '#ffe9b0' }, 13);
        const frag = O.f === 3 && eu && I.FRAGMENTS[O.id];
        if (frag) {      // un fragment gagné se LIT : c'est la récompense (la mémoire d'ARIA, tapée lettre à lettre)
          I.tx(c, 'CE QU\'ARIA CACHAIT', X, y + 12, { taille: 6.8, graisse: 600, esp: 2, align: 'left', couleur: I.C.cyan });
          c.fillStyle = U.alpha(I.C.cyan, .7); c.fillRect(X, y + 21, 1.5, 76);
          I.para(c, frag.texte, X + 9, y + 27, pl - 52, { taille: 9.6, graisse: 400, esp: .15, align: 'left', couleur: '#dffaff' }, 12.4, tSel * 70);
        } else
        I.tx(c, O.tenue ? 'LA TENUE' : eu ? 'A DÉBLOQUÉ' : 'DÉBLOQUERA', X, y + 12, { taille: 6.8, graisse: 600, esp: 2, align: 'left', couleur: I.B + '.5)' });
        y += 27; if (!frag) I.para(c, O.don, X, y, pl - 40, { taille: 10.5, graisse: 500, esp: .1, align: 'left', couleur: eu ? '#dffaff' : I.B + '.7)' }, 13);
      }
      // ARIA commente
      if (t > .7 && !(O.f === 3 && eu)) { const r = I.REPLIQUES.collection; I.bandeau(c, px + 10, py + ph - 62, pl - 20, r[nE % r.length], t - .7); }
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
      I.para(c, 'Enregistrée sur cet appareil, hors ligne. ' + I.nFinies() + ' mission(s) terminée(s), ' + Sauvegarde.nMedailles() + ' médaille(s), ' + I.nObjetsEus() + ' objet(s), ' + I.nb(S.ferraille) + ' de ferraille.', QX, py + 250, ql - 36, { taille: 8.8, graisse: 500, esp: .1, align: 'left', couleur: I.B + '.6)' }, 12);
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
