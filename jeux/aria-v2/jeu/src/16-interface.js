'use strict';
// ───────── Interface : affichage en jeu, fin et sobre (vie, bouclier, arme, score, voix d'ARIA, boss, alertes) ─────────
const Interface = {
  file: [], voix: null, tVoix: 0, pvVu: 100, tDegat: 9, tGain: 9, gainCumul: 0, tArme: 9, tAvance: 9, tSeq: 9, iSeq: 0, nSeq: 1, bossE: null, bossNom: '', bossVu: 1, fps: 60,
  reset() { this.file.length = 0; this.voix = null; this.pvVu = Joueur.pv; this.tDegat = this.tGain = this.tArme = this.tAvance = 9; this.tSeq = 0; this.iSeq = 0; this.nSeq = Missions.seqs.length; this.bossE = null; this.gainCumul = 0; },
  // réplique sous-titrée. qui : 'ARIA', 'SOLAL'…
  dit(qui, texte, duree) { this.file.push({ qui, texte, duree: duree || (1.8 + texte.length * .05) }); },
  tais() { this.file.length = 0; this.voix = null; },          // coupe la parole et vide la file (mort, changement de scène)
  boss(e, nom) { this.bossE = e; this.bossNom = nom || ''; this.bossVu = 1; this.bossPhases = e && e.def.phases ? e.def.phases : null; },      // def.phases : [0.6, 0.3] = crans de la barre
  avance() { this.tAvance = 0; },
  sequence(i, n) { this.iSeq = i; this.nSeq = n; this.tSeq = 0; },
  degat() { this.tDegat = 0; },
  gain(v) { this.gainCumul = this.tGain < 1.2 ? this.gainCumul + v : v; this.tGain = 0; },
  armeChange() { this.tArme = 0; },
  maj(dt) {
    this.tDegat += dt; this.tGain += dt; this.tArme += dt; this.tAvance += dt; this.tSeq += dt;
    this.pvVu = Joueur.pv > this.pvVu ? Joueur.pv : U.vers(this.pvVu, Joueur.pv, 3, dt);
    if (this.voix) { this.tVoix += dt; if (this.tVoix > this.voix.duree) this.voix = null; }
    if (!this.voix && this.file.length) { this.voix = this.file.shift(); this.tVoix = 0; Sons.joue('dialogue', this.voix); }
    if (this.bossE) this.bossVu = U.vers(this.bossVu, Math.max(0, this.bossE.pv / this.bossE.pvMax), 6, dt);
  },
  dessine(c, dtReel) {
    const D = Dessin, J = Joueur, L = Ecran.L, H = Ecran.H, a = J.arme(), tx = (s, x, y, o) => D.texte(c, s, x, y, o);
    const BL = 'rgba(240,247,255,', X = 18, Y = 16;
    c.save();
    // alerte : bords rouges (dégât reçu, vie basse)
    const bas = J.vivant && J.pv <= 25 ? .22 + .12 * Math.sin(J.t * 7) : 0, fl = Math.max(0, 1 - this.tDegat / .35) * .55, r = Math.max(bas, fl);
    if (r > 0) {
      const g = c.createRadialGradient(L / 2, H / 2, H * .62, L / 2, H / 2, L * .62); g.addColorStop(0, 'rgba(255,40,60,0)'); g.addColorStop(1, 'rgba(255,40,60,' + r + ')');
      c.fillStyle = g; c.fillRect(0, 0, L, H);
    }
    // ── vie et bouclier ──
    tx((J.perso && J.perso.indicatif) || 'VOLTIGEUR 12', X, Y, { taille: 8.5, graisse: 600, esp: 2.2, align: 'left', couleur: BL + '.72)' });
    const lb = 128, yb = Y + 10;
    c.fillStyle = 'rgba(10,8,26,.5)'; c.fillRect(X - 1, yb - 1, lb + 2, 3 + 2); c.fillRect(X - 1, yb + 6, lb + 2, 8);
    c.fillStyle = BL + '.16)'; c.fillRect(X, yb, lb, 3);
    c.fillStyle = J.tBouclier < .3 ? '#ffffff' : '#62e6ff'; c.fillRect(X, yb, lb * J.bouclier / J.bouclierMax, 3);
    c.fillStyle = BL + '.14)'; c.fillRect(X, yb + 7, lb, 6);
    c.fillStyle = 'rgba(255,90,90,.9)'; c.fillRect(X, yb + 7, lb * Math.max(0, this.pvVu) / J.pvMax, 6);
    c.fillStyle = J.pv <= 25 ? '#ff5d6c' : '#f4f8ff'; c.fillRect(X, yb + 7, lb * Math.max(0, J.pv) / J.pvMax, 6);
    c.fillStyle = 'rgba(10,8,26,.7)'; for (let i = 1; i < 10; i++) c.fillRect(X + lb * i / 10 - .5, yb + 7, 1, 6);
    // charges d'esquive : losanges
    for (let i = 0; i < J.R.esqCharges; i++) {
      const x = X + lb + 12 + i * 11, plein = i < J.esquives;
      D.poly(c, [x, yb + 5, x + 4, yb + 10, x, yb + 15, x - 4, yb + 10]); c.fillStyle = plein ? '#62e6ff' : 'rgba(10,8,26,.5)'; c.fill(); c.lineWidth = 1; c.strokeStyle = BL + (plein ? '.9)' : '.4)'); c.stroke();
    }
    // ── arme : nom + chargeur en traits ──
    if (a) {
      const m = J.mun[J.iArme], ya = yb + 26, ec = this.tArme < .3 ? 1 : 0;
      tx(a.nom.toUpperCase(), X, ya, { taille: 9.5 + ec, graisse: 600, esp: 1.6, align: 'left', couleur: ec ? '#ffffff' : BL + '.9)' });
      const n = Math.min(a.chargeur, 30), pas = Math.min(4, 84 / n), x0 = X + 62;
      if (a.jauge) { const j = U.borne(a.jauge(J._o), 0, 1); c.fillStyle = BL + '.2)'; c.fillRect(x0, ya - 2, 84, 4); c.fillStyle = j > .8 ? '#ff7a5a' : a.couleur; c.fillRect(x0, ya - 2, 84 * j, 4); }
      else if (a.chargeur <= 0) { }
      else if (m.recharge > 0) { c.fillStyle = BL + '.2)'; c.fillRect(x0, ya - 1, n * pas, 2); c.fillStyle = a.couleur; c.fillRect(x0, ya - 1, n * pas * (1 - m.recharge / a.recharge), 2); }
      else for (let i = 0; i < n; i++) { c.fillStyle = i < m.reste * n / a.chargeur ? a.couleur : BL + '.2)'; c.fillRect(x0 + i * pas, ya - 4, Math.max(1, pas - 1.4), 8); }
    }
    // ── score, ferraille, série ──
    const xr = L - 46;
    tx(('000000' + J.score).slice(-6), xr, Y + 6, { taille: 20, graisse: 300, esp: 1.5, align: 'right', couleur: '#f4f8ff' });
    tx('SCORE', xr, Y + 21, { taille: 7.5, graisse: 600, esp: 2.2, align: 'right', couleur: BL + '.6)' });
    const eg = this.tGain < .25 ? 1 + (1 - this.tGain / .25) * .5 : 1;
    D.poly(c, [xr - 4, Y + 30, xr, Y + 35, xr - 4, Y + 40, xr - 8, Y + 35]); c.fillStyle = '#ffd66a'; c.fill();
    tx('' + J.ferraille, xr - 13, Y + 35.5, { taille: 11 * eg, graisse: 600, esp: .8, align: 'right', couleur: '#ffe7a8' });
    if (this.tGain < 1.2) { c.globalAlpha = Math.min(1, (1.2 - this.tGain) * 3); tx('+' + this.gainCumul, xr - 13 - D.largeurTexte(c, '' + J.ferraille, { taille: 11, graisse: 600, esp: .8 }) - 8, Y + 35.5 - Math.min(1, this.tGain * 6) * 2, { taille: 10, graisse: 700, align: 'right', couleur: '#ffd66a' }); c.globalAlpha = 1; }
    if (J.combo >= 3) {
      const m = J.multi(), u = J.comboT / J.R.comboDuree;
      tx('×' + J.combo, xr, Y + 55, { taille: 15, graisse: 700, align: 'right', couleur: m > 1 ? '#ffb24a' : '#f4f8ff' });
      tx(m > 1 ? 'SÉRIE  ×' + m : 'SÉRIE', xr - 30, Y + 56, { taille: 7.5, graisse: 600, esp: 2, align: 'right', couleur: BL + '.6)' });
      c.fillStyle = BL + '.2)'; c.fillRect(xr - 60, Y + 65, 60, 1.5); c.fillStyle = '#ffb24a'; c.fillRect(xr - 60 * u, Y + 65, 60 * u, 1.5);
    }
    // bouton pause
    c.fillStyle = BL + '.7)'; c.fillRect(L - 27, Y - 1, 2.5, 12); c.fillRect(L - 20.5, Y - 1, 2.5, 12);
    // ── progression des séquences ──
    const n = this.nSeq, pw = 26, x0 = L / 2 - (n * pw + (n - 1) * 5) / 2;
    for (let i = 0; i < n; i++) {
      const x = x0 + i * (pw + 5); c.fillStyle = BL + '.2)'; c.fillRect(x, Y - 1, pw, 2);
      let f = i < this.iSeq ? 1 : 0; if (i === this.iSeq && Missions.seq()) { const S = Missions.seq(); f = U.borne((J.x - S.x0) / (S.x1 - S.x0), 0, 1); }
      if (Missions.finie) f = 1;
      c.fillStyle = '#62e6ff'; c.fillRect(x, Y - 1, pw * f, 2);
    }
    if (Missions.m && this.tSeq < 3) { c.globalAlpha = Math.min(1, this.tSeq * 3, (3 - this.tSeq) * 2); tx((Missions.m.lieu || Missions.m.nom || '').toUpperCase(), L / 2, Y + 11, { taille: 8.5, graisse: 600, esp: 3, couleur: BL + '.85)' }); c.globalAlpha = 1; }
    // ── boss ──
    if (this.bossE && (!this.bossE.mort || this.bossVu > .01)) {
      const w = Math.min(300, L * .36), x = L / 2 - w / 2, y = Y + 24;
      tx(this.bossNom.toUpperCase(), L / 2, y, { taille: 9, graisse: 600, esp: 3, couleur: '#ffd9c8' });
      c.fillStyle = 'rgba(10,8,26,.55)'; c.fillRect(x - 1, y + 7, w + 2, 6); c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(x, y + 8, w * this.bossVu, 4);
      c.fillStyle = '#ff5a36'; c.fillRect(x, y + 8, w * Math.max(0, this.bossE.pv / this.bossE.pvMax), 4);
    }
    // ── « avance » après un verrou ──
    if (this.tAvance < 2.4) {
      const u = this.tAvance, al = Math.min(1, u * 5, (2.4 - u) * 2), dx = (u * 2 % 1) * 8;
      c.globalAlpha = al; tx('AVANCE', L - 96, 118, { taille: 10, graisse: 600, esp: 3.5, align: 'right', couleur: '#f4f8ff' });
      c.strokeStyle = '#62e6ff'; c.lineWidth = 2; c.lineCap = 'round'; c.lineJoin = 'round';
      for (let i = 0; i < 2; i++) { const x = L - 86 + i * 9 + dx; c.beginPath(); c.moveTo(x, 112); c.lineTo(x + 6, 118); c.lineTo(x, 124); c.stroke(); }
      c.globalAlpha = 1;
    }
    // ── voix : sous-titre en bas au centre, entre la manette et les boutons ──
    if (this.voix) {
      const v = this.voix, u = this.tVoix, al = Math.min(1, u * 6, (v.duree - u) * 4), aria = v.qui === 'ARIA', col = aria ? '#8ff3ff' : '#ffd9a0';
      const o = { taille: 12.5, graisse: 500, esp: .2, align: 'left', couleur: '#f6f9ff' }, larg = Math.min(L - 380, 470);
      const mots = v.texte.split(' '), lignes = []; let l = '';
      for (const m of mots) { const e = l ? l + ' ' + m : m; if (D.largeurTexte(c, e, o) > larg - 90 && l) { lignes.push(l); l = m; } else l = e; }
      lignes.push(l);
      const h = 16 + lignes.length * 15, x = L / 2 - larg / 2 + 12, y = H - 22 - h;
      c.globalAlpha = al; D.rrect(c, x, y, larg, h, 3); c.fillStyle = 'rgba(9,7,24,.72)'; c.fill(); c.fillStyle = col; c.fillRect(x, y + 3, 2, h - 6);
      for (let i = 0; i < 4; i++) { const hh = aria ? 3 + 7 * Math.abs(Math.sin(u * 9 + i * 1.7)) * (u < v.duree - .6 ? 1 : .2) : 4; c.fillRect(x + 11 + i * 3.6, y + 15 - hh / 2, 1.8, hh); }
      tx(v.qui, x + 28, y + 15.5, { taille: 8.5, graisse: 700, esp: 2, align: 'left', couleur: col });
      const dx = 36 + D.largeurTexte(c, v.qui, { taille: 8.5, graisse: 700, esp: 2 });
      let reste = Math.floor(u * 55);
      for (let i = 0; i < lignes.length; i++) { const s = lignes[i].slice(0, Math.max(0, reste)); reste -= lignes[i].length + 1; tx(s, x + dx, y + 15.5 + i * 15, o); }
      c.globalAlpha = 1;
    }
    if (U.params.fps) { this.fps = U.vers(this.fps, 1 / Math.max(1e-3, dtReel || .016), 2, .016); tx(this.fps.toFixed(0) + ' i/s', L / 2, H - 8, { taille: 9, couleur: '#9f9' }); }
    c.restore();
  }
};
