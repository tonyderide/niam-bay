'use strict';
// ───────── Mission 2 : « Voltigeur » — canal Saint-Martin, poursuite à moto. ─────────
// Quatre séquences d'environ 45 à 55 s, un point de reprise à chacune :
//   1. quai      : apprendre la machine — accélérer / freiner, SAUT par-dessus les barrières, ESQUIVE (dérapage couché) sous les portiques,
//                  première rampe, premiers poursuivants.
//   2. ecluses   : le quai est coupé par les passes des écluses des Récollets (à sauter), les Veilleurs marquent le sol avant de frapper.
//   3. meute     : tout ensemble, plus serré ; des motards viennent au contact (bras levé = coup), passerelle de fer en hauteur.
//   4. pont      : le pont tournant s'ouvre ; ligne droite, grand saut au ralenti au-dessus du canal, puis le relais.
// Le moteur n'a pas de véhicule (voir demandes/tour2-mission2-canal.md) : la moto est un MODE de cette mission.
//   · le héros reste l'entité Joueur (vie, bouclier, esquive, tir automatique, reprises : tout est au moteur) ;
//   · chaque(M, S, dt) impose la vitesse horizontale (la manette ne fait que l'accélérer ou la freiner) ;
//   · Joueur._dessin et corps.bouche sont remplacés par ceux de la moto (46) — ils sont refaits par Joueur.nouveau à la mission suivante ;
//   · quatre réglages de Joueur.R (durée du dérapage) sont changés pendant la mission et rendus dès qu'une autre mission est lancée.
// Chaque caractère d'un motif = une demi-seconde de route (215 unités à la vitesse de croisière) :
//   .  rien          b  obstacle bas (SAUT)      h  portique (ESQUIVE)     f  ferraille      s  soin
//   R  rampe + bassin de 200 (la rampe lance seule)   E  passe d'écluse de 120 (SAUT)   P  rampe vers une passerelle   G  le pont tournant
// Essai : ?mission=m02&seq=3 démarre à la quatrième séquence.
(function () {
  const NACRE = '#bff8ff', AMBRE = '#ffc24a', ORANGE = '#ff8a2a';
  const DEMI = 215, V0 = 430, VMAX = 560, VMIN = 310, SOL = 300, DELAI = 1.05;
  const duree = t => 1.5 + t.length * .042;
  function H(quand, qui, texte) { return { quand, qui, texte, duree: duree(texte) }; }
  function O(quand, qui, texte) { return { quand, qui, texte, duree: duree(texte), libre: true }; }

  // ── état de la partie ──
  const RT = { v: V0, dy: 0, sol0: true, mort: false, s: Moto.etat(), obs: [], rampes: [], trous: [], pieces: [], sauve: null, xAv: 0,
    troncons: [], fr: [], vGrand: 540, nBas: 0, nHaut: 0, nRampe: 0, tGrand: -1, grand: null, tVent: 0, tDit: 0, relais: 0, tRelais: 0, tRase: 0,
    mines: [], gaz: 0, tGaz: 0, ferAv: 0, ferR: 0, tSans: 0, nRenfort: 0, rmx: 0, boss: null, bossPh: 1, bossX: 0, bossFin: 0, bossVu: false, tBoss: 0,
    arrive: 0, choix: null, hesite: 0, tFin: 0, tAuto: 0, roulis: 0, sansCible: 0, tJeu: 0 };
  for (let i = 0; i < 6; i++) RT.fr.push({ on: false, x: 0, y: 0, t: 0, e: null, ex: 0, ey: 0 });
  for (let i = 0; i < 8; i++) RT.mines.push({ on: false, x: 0, y: 0, vx: 0, vy: 0, t: 0, sol: false });
  RT.epaves = []; for (let i = 0; i < 5; i++) RT.epaves.push({ on: false, x: 0, y: 0, vx: 0, vy: 0, rot: 0, vr: 0, t: 0, genre: 0, n: 0 });
  RT.nMort = 0; RT.tLent = 0;
  const PIECE = { type: 'ferraille', valeur: 2 };

  // ── construction d'une séquence à partir de son motif ──
  function arcY(t, vy) { const tm = vy / 1950; return t < tm ? vy * t - 975 * t * t : vy * tm / 2 - 1267 * (t - tm) * (t - tm); }
  function construit(motif, o) {
    const c = motif.replace(/[\s|]/g, ''), n = c.length, lon = n * DEMI;
    const trous = [], obs = [], rampes = [], pieces = [], fines = [];
    for (let i = 0; i < n; i++) {
      const ch = c[i], x = i * DEMI, cx = x + DEMI / 2;
      if (ch === 'b') obs.push({ x: cx, type: 'bas', v: i % 3 });
      else if (ch === 'h') obs.push({ x: cx, type: 'haut', v: 0 });
      else if (ch === 'f') for (let k = 0; k < 4; k++) pieces.push({ x: cx - 48 + k * 32, y: SOL - 24 });
      else if (ch === 's') pieces.push({ x: cx, y: SOL - 28, soin: 25 });
      else if (ch === 'R') {
        trous.push({ x, l: 190, genre: 'bassin' }); rampes.push({ x: x - 72, l: 72, h: 22, vy: 640 });
        for (let k = 0; k < 5; k++) { const dx = 36 + k * 50; pieces.push({ x: x + dx, y: SOL - 26 - Math.max(0, arcY(dx / 470, 640)) }); }
      } else if (ch === 'E') {
        trous.push({ x: x + 40, l: 120, genre: 'ecluse' });
        for (let k = 0; k < 3; k++) pieces.push({ x: x + 60 + k * 40, y: SOL - 62 - (k === 1 ? 14 : 0) });
      } else if (ch === 'P') {
        rampes.push({ x: x - 72, l: 72, h: 22, vy: 570 }); fines.push({ x: x + 104, l: 774 });
        for (let k = 0; k < 11; k++) pieces.push({ x: x + 190 + k * 62, y: 240 - 24 });
      } else if (ch === 'G') { trous.push({ x, l: 340, genre: 'pont' }); rampes.push({ x: x - 96, l: 96, h: 22, vy: 470, grand: true }); }
    }
    // le quai : dalles de 860 au plus (une image mise en tampon par dalle), coupées par les passes ; un lampadaire tous les 480
    const terrain = []; let a = 0, k = 0;
    const dalle = (x0, x1) => {
      let x = x0;
      while (x < x1 - .5) {
        let l = Math.min(860, x1 - x); if (x1 - x - l > 0 && x1 - x - l < 160) l = (x1 - x) / 2;
        const deco = []; if (!o.voute) for (let lx = Math.ceil((x + 34) / 480) * 480; lx < x + l - 34; lx += 480) deco.push(['lampadaire', lx - x]);
        if (o.panneau && k++ === 0) deco.push(['panneau', 330, { texte: o.panneau }]);
        terrain.push({ x, l, deco, style: o.voute ? 'voute' : o.id }); x += l;
      }
    };
    trous.sort((p, q) => p.x - q.x);
    for (const t of trous) { dalle(a, t.x); a = t.x + t.l; }
    dalle(a, lon);
    for (const f of fines) terrain.push({ x: f.x, l: f.l, y: 240, fine: true });
    return Object.assign({ longueur: lon, depart: 70, terrain, _obs: obs, _rampes: rampes, _trous: trous, _pieces: pieces }, o);
  }
  // ennemis d'une vague
  // der(retard, options) : motard qui remonte par l'arrière · dev : motard qui se rabat devant · bel : bélier (vient au contact, bras levé)
  // vei : Veilleur (marque le sol) · fre(n, retard) : n Frelons en essaim, au-dessus et devant (ils piquent l'un après l'autre)
  const der = (r, opt) => ({ type: 'motard', cote: 'gauche', y: SOL, retard: r || 0, options: Object.assign({ cran: -90 }, opt || {}) });
  const dev = (r, opt) => ({ type: 'motard', cote: 'droite', y: SOL, retard: r || 0, options: Object.assign({ cran: 150 }, opt || {}) });
  const bel = (r) => ({ type: 'motard', cote: 'gauche', y: SOL, retard: r || 0, options: { cran: -150, belier: true } });
  const vei = (r, k) => ({ type: 'veilleur', cote: 'droite', y: SOL - 118, retard: r || 0, options: { cran: k ? 228 : 178 } });      // devant et en hauteur, dans le cône de tir : pas besoin de lever la manette
  const fre = (n, r) => { const l = []; for (let i = 0; i < n; i++) l.push({ type: 'frelon', cote: 'droite', y: SOL - 150, retard: (r || 0) + i * .22, options: { rang: i, de: n } }); return l; };
  const R2 = { rafale: 2 };
  const V = (id, demi, ...l) => ({ id, quand: { x: demi * DEMI }, ennemis: [].concat(...l) });
  const VR = (id, demi, ...l) => Object.assign(V(id, demi, ...l), { reprise: true });      // vague terminée = point de reprise

  function solPlein(x) { for (const p of Monde.plateformes) if (!p.fine && x >= p.x - 2 && x <= p.x + p.l + 2) return p.y; return null; }

  // ───────── ennemis propres à la poursuite ─────────
  const TIR = { vitesse: 600, degats: 10, couleur: ORANGE, rayon: 4.6, portee: 900, son: 'tirEnnemi' };
  // tir dont la vitesse est donnée DANS LE REPÈRE DE LA COURSE : on y ajoute celle du joueur (sinon aucun tir ne rattrape une moto)
  function tirRelatif(x, y, ang, vRel) {
    const vx = RT.v + Math.cos(ang) * vRel, vy = Math.sin(ang) * vRel, v = Math.hypot(vx, vy), a = Math.atan2(vy, vx);
    TIR.vitesse = v; TIR.portee = v * 1.8;
    Tirs.tire(x, y, a, v, TIR.degats, false, TIR); Particules.eclairBouche(x, y, ang, ORANGE, 1.3); Sons.joue('tirEnnemi');
  }
  Ennemis.def('motard', {
    nom: 'Motard de la Brigade', famille: 'A', pv: 48, vol: true, boite: { l: 46, h: 58 }, rayonDessin: 72, masse: 1.6, explose: 1.05,
    score: 150, ferraille: 5, special: 3, entree: .5, lisere: '#ff5a36',
    init(e) { const m = e.m; m.s = Moto.etat(); m.s.t = U.rv() * 9; m.sol = true; m.vy = 0; m.tA = .5 + U.r() * .8; m.ph = U.r() * 6; m.ang = 0; m.n = 0; m.tB = 1.2; m.pB = 0; m.coup = 0; m.lent = false;
      // places : le héros est cadré à 30 % de l'écran, donc deux crans derrière lui et trois devant, tous DANS le champ et à gauche des boutons.
      // Côté plein : on prend l'autre ; tout plein : le plus ancien de ce côté décroche.
      let nd = 0, na = 0, vd = null, va = null;
      for (const q of Ennemis.actifs) if (q !== e && !q.mort && q.def === e.def && !q.m.fuite && !q.m.belier) { if (q.m.cran0 > 0) { na++; if (!va || q.t > va.t) va = q; } else { nd++; if (!vd || q.t > vd.t) vd = q; } }
      let av = (m.cran || -90) > 0;
      if (!m.belier) { if (av && na >= 3 && nd < 2) av = false; else if (!av && nd >= 2 && na < 3) av = true; if (av && na >= 3) va.m.fuite = true; else if (!av && nd >= 2) vd.m.fuite = true; }
      let c0 = m.belier ? -150 : av ? 118 : -84;
      if (!m.belier) for (let k = 0; k < 3; k++) { const cc = av ? 118 + 56 * k : -84 - 56 * Math.min(k, 1); let pris = false; for (const q of Ennemis.actifs) if (q !== e && !q.mort && q.def === e.def && !q.m.fuite && !q.m.belier && Math.abs(q.m.cran0 - cc) < 10) pris = true; c0 = cc; if (!pris) break; }
      m.cran0 = c0; m.cran = c0; e.x = av ? Monde.cam.x + Monde.largeurVue() + 40 : Monde.cam.x - 40;
      e.vx = RT.v + (av ? -190 : 190); e.face = 1; },
    dessine(c, e) {
      Dessin.eclair = e.eclair > 0; Moto.dessine(c, e.x, e.y, Moto.PAL.brigade, e.m.s); Dessin.eclair = false;
      if (e.m.belier && e.m.s.tire > .3) {                 // la matraque : un trait, levé puis abattu
        const s = e.m.s, a = s.visee, hx = e.x + 7 + Math.cos(a) * 13, hy = e.y - 45.6 + Math.sin(a) * 13;
        c.strokeStyle = '#ffd9a0'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx + Math.cos(a - .5) * 20, hy + Math.sin(a - .5) * 20); c.stroke();
      }
    },
    lumiere(e, L) {
      const m = e.m, s = m.s, f = Moto.fente(e.x, e.y, s); L.halo(f[0], f[1], 5.5, '#ff5a36', .8);
      const p = Moto.point(e.x, e.y, s, 31, -25.6); L.halo(p[0], p[1], 8, '#ffd9a0', .7);
      const q = Moto.point(e.x, e.y, s, -33, -26.4); L.halo(q[0], q[1], 5, '#ff5a36', .7);
      if (e.etat === 'vise') {                              // annonce : trait de visée depuis le canon, qui se fige avant le coup
        const b = Moto.bouche(e.x, e.y, s), u = Math.min(1, e.tEtat / .6), a = m.ang;
        L.rayon(b[0], b[1], b[0] + Math.cos(a) * 400, b[1] + Math.sin(a) * 400, 1.1 + u * .9, ORANGE, .25 + .55 * u, false); L.halo(b[0], b[1], 7 + 9 * u, ORANGE, .9);
      }
      if (m.belier && m.pB === 2) { const u = 1 - m.tB / .6; L.halo(e.x + 20, e.y - 40, 26 + 10 * u, '#ff3a2b', .4 + .5 * u); }
    },
    // touché : le pilote encaisse (buste rejeté en arrière), la machine guidonne
    surCoup(e) { e.m.coup = 1; },
    // abattu : une fois sur trois la boule de feu seule ; sinon la machine sort du feu — couchée, elle glisse en gerbe d'étincelles, ou elle part en soleil
    surMort(e) {
      if (e.y > SOL + 20) return; const k = RT.nMort++ % 3; if (k === 2) return;
      for (const q of RT.epaves) if (!q.on) { q.on = true; q.x = e.x; q.y = e.y; q.vx = e.vx * (k ? 1.04 : .96); q.vy = k ? -430 : 0; q.rot = e.m.s.tang; q.vr = k ? 8.5 : 0; q.t = 0; q.genre = k; q.n = 0; return; }
    },
    ia(e, dt, o) {
      const m = e.m, s = m.s, J = Joueur;
      e.intouchable = e.tVu < .3;                           // il entre dans le champ avant d'être une cible : on le voit arriver
      // vertical : il saute les passes comme nous (et ne passe pas le pont tournant)
      const sy = solPlein(e.x);
      if (m.sol) { if (sy == null) m.sol = false; else if (solPlein(e.x + 30) == null) { m.sol = false; m.vy = RT.grand && Math.abs(e.x - RT.grand.x) < 90 ? -210 : -630; } }      // au pont tournant, ils freinent trop tard
      if (!m.sol) {
        m.vy = Math.min(900, m.vy + 1950 * dt); e.y += m.vy * dt;
        if (sy != null && m.vy > 0 && e.y >= sy && e.y - sy < 16) { e.y = sy; m.sol = true; m.vy = 0; s.comp = 1; Particules.gerbe(e.x, sy, 5, 0, 1); }
        else if (e.y > SOL + 44) { plouf(e.x, 1.4); Ennemis.tue(e, -1); return; }
      }
      // horizontal : il tient son cran par rapport à nous (ou décroche s'il a fait son temps)
      if (e.t > 20) m.fuite = true;
      if (m.fuite) { e.etat = ''; s.pen = U.vers(s.pen, .2, 6, dt); s.tire = U.vers(s.tire, 0, 10, dt); e.vx = U.vers(e.vx, RT.v - 260, 3, dt); s.t += dt; s.roue += e.vx * dt / 10; if (e.x < Monde.cam.x - 110) e.mort = true; return; }
      if (m.belier) {
        m.tB -= dt;
        // FREINER quand il vient au contact : emporté par son élan, il passe DEVANT — trois secondes de cible offerte
        if ((m.pB === 1 || m.pB === 2) && !m.lent && Entrees.mx < -.25 && RT.v < V0 - 40 && J.vivant) { m.pB = 3; m.tB = 3; J.score += 75; Particules.texte(e.x, e.y - 70, 'DOUBLÉ +75', NACRE, 13); Particules.anneau(e.x, e.y - 30, 30, NACRE, .3); }
        if (m.pB === 0) { m.cran = m.cran0; if (m.tB <= 0 && o.peutAttaquer(e)) { m.pB = 1; m.lent = RT.v < V0 - 40; } }
        else if (m.pB === 1) { m.cran = -46; if (Math.abs(J.x - 46 - e.x) < 16) { m.pB = 2; m.tB = .6; e.alerte = 1; Sons.joue('alerte'); } }
        else if (m.pB === 3) { m.cran = 124; if (m.tB <= 0) { m.pB = 0; m.tB = 2.2; } }
        else { m.cran = -42; s.visee = U.mix(-1.5, .5, U.borne(1 - m.tB / .12, 0, 1)); e.alerte = 1;
          if (m.tB <= 0) { if (Math.abs(J.x - e.x) < 58 && J.y > e.y - 34 && J.vivant) { if (J.touche(13, 1, false, null)) { Particules.impact(J.x, J.y - 34, 0, '#ffd9a0', 10); RT.v = Math.min(VMAX + 60, RT.v + 60); } } m.pB = 0; m.tB = 2.3 + U.r(); } }
        s.tire = U.vers(s.tire, m.pB === 2 ? 1 : 0, 16, dt);
      }
      const cible = J.x + m.cran + Math.sin(e.t * .8 + m.ph) * (m.belier ? 14 : 9);
      e.vx = U.vers(e.vx, RT.v + U.borne((cible - e.x) * 2.4, -240, 290), 5, dt);
      // tir : annonce de 0,6 s, figée les 0,18 dernières
      if (!m.belier) {
        const ang = Math.atan2((J.y - 30) - (e.y - 45.6), J.x - (e.x + 7));
        if (e.etat === 'vise') {
          e.tEtat += dt; if (e.tEtat < .42) m.ang = ang; s.visee = m.ang;
          if (e.tEtat >= .6) { const b = Moto.bouche(e.x, e.y, s); tirRelatif(b[0], b[1], m.ang, 310); s.recul = 1; if (--m.n > 0) e.tEtat = .44; else { e.etat = ''; m.tA = 1.4 + U.r() * 1.2; } }
        } else { m.tA -= dt * (RT.tLent > 1.2 ? 2.2 : 1); if (m.tA <= 0 && m.sol && o.peutAttaquer(e) && Math.abs(J.x - e.x) < 430) { e.etat = 'vise'; e.tEtat = 0; m.n = m.rafale || 1; m.ang = ang; } }
        s.tire = U.vers(s.tire, e.etat === 'vise' ? 1 : 0, 14, dt);
      }
      s.t += dt; s.roue += e.vx * dt / 10; s.comp = U.vers(s.comp, 0, 9, dt); s.recul = U.vers(s.recul, 0, 12, dt);
      m.coup = U.vers(m.coup, 0, 6, dt);
      s.tang = U.vers(s.tang, (m.sol ? U.borne((RT.v - e.vx) * .0006, -.08, .08) : U.borne(m.vy / 1500, -.4, .3)) + Math.sin(e.t * 38) * .05 * m.coup, 10, dt);
      // le pilote : couché sur le réservoir quand il remonte, redressé quand il vise, rejeté en arrière quand il encaisse, ramassé avant le coup de matraque
      s.pen = U.vers(s.pen, U.borne((e.vx - RT.v) * .0011, -.1, .2) - m.coup * .26 + (e.etat === 'vise' ? -.07 : 0) + (m.belier && m.pB === 2 ? -.16 + .34 * U.borne(1 - m.tB / .12, 0, 1) : 0) + (m.sol ? 0 : -.08), 12, dt);
      if (m.sol && U.rv() < .6) Particules.emet(Particules.GOUTTE, e.x - 28, e.y - 1, -40 - U.rv() * 80, -30 - U.rv() * 70, .22, 1.1, '#cfe9ff', 640);
    }
  });
  Ennemis.def('veilleur', {
    nom: 'Veilleur', famille: 'B', pv: 46, vol: true, boite: { l: 34, h: 24 }, rayonDessin: 36, masse: .8, explose: .85,
    score: 120, ferraille: 4, special: 3, entree: .7, lisere: '#ff5a36',
    init(e) { const m = e.m; m.tA = .3 + U.r() * .5; m.ph = U.r() * 6; m.mx = 0; m.marque = 0; e.vx = RT.v; e.x = Joueur.x + m.cran + 40; e.y = Monde.cam.y - 24; },      // il descend du ciel, à l'aplomb de sa place
    dessine(c, e) {
      const D = Dessin, x = e.x, y = e.y - 12, inc = U.borne((e.vx - RT.v) * .0012, -.25, .25);
      D.eclair = e.eclair > 0; c.save(); c.translate(x, y); c.rotate(inc);
      // bras et rotors (disques écrasés), coque en coin, œil
      c.fillStyle = D.T('#211f2e'); D.poly(c, [-20, -5, -6, -3, -6, -1, -20, -3]); c.fill(); D.poly(c, [20, -6, 6, -3, 6, -1, 20, -4]); c.fill();
      c.fillStyle = 'rgba(190,200,255,.3)'; D.ovale(c, -19, -7, 10 + Math.sin(e.t * 50) * 1.4, 1.6, 0); c.fill(); D.ovale(c, 19, -8, 10 + Math.cos(e.t * 50) * 1.4, 1.6, 0); c.fill();
      c.fillStyle = D.T('#3e3b52'); c.fillRect(-20, -7.6, 2, 3.4); c.fillRect(18, -8.6, 2, 3.4);
      c.fillStyle = D.T('#2b2839'); D.poly(c, [-13, -3, -5, -9, 8, -9, 15, -2, 8, 6, -8, 6]); c.fill();
      c.fillStyle = D.T('#514e69'); D.poly(c, [-13, -3, -5, -9, 8, -9, 15, -2, 6, -4.4, -5, -4.6]); c.fill();
      c.fillStyle = D.T('#b8842b'); D.poly(c, [-8, 6, -4, 10, 4, 10, 8, 6]); c.fill();
      c.fillStyle = D.T('#ff5a36'); D.poly(c, [-9, -.6, -1, -2, -1.6, 2.4, -7, 3]); c.fill();
      c.restore(); D.eclair = false;
    },
    lumiere(e, L) { L.halo(e.x - 5, e.y - 11.6, 7, '#ff5a36', .9); L.halo(e.x, e.y - 3, 5, e.m.marque > 0 ? '#ff3a2b' : '#ffe2b0', .8); },
    ia(e, dt, o) {
      const m = e.m, J = Joueur;
      const tx = J.x + m.cran + Math.sin(e.t * .7 + m.ph) * 12, ty = SOL - 118 + Math.sin(e.t * 1.9 + m.ph) * 6;
      e.vx = U.vers(e.vx, RT.v + U.borne((tx - e.x) * 3, -300, 330), 5, dt); e.vy = U.vers(e.vy, U.borne((ty - e.y) * 4, -220, 220), 6, dt);
      if (m.marque > 0) m.marque -= dt;
      if (e.t > 20) { e.vy = U.vers(e.vy, -260, 3, dt); e.vx = U.vers(e.vx, RT.v + 120, 3, dt); if (e.y < Monde.cam.y - 60) e.mort = true; return; }       // il a fait son temps : il remonte
      m.tA -= dt;
      if (m.tA <= 0 && o.peutAttaquer(e)) {
        const x = J.x + RT.v * DELAI + (U.r() - .5) * 30, sy = solPlein(x);
        if (sy == null || RT.tGrand >= 0 || RT.arrive) m.tA = .5;
        else { for (const f of RT.fr) if (!f.on) { f.on = true; f.x = x; f.y = sy; f.t = 0; f.e = e; m.mx = x; m.marque = DELAI; break; } m.tA = 2.5 + U.r() * 1.3; Sons.joue('alerte'); }
      }
    }
  });

  // Frelon : petit drone d'essaim. Il tient sa place au-dessus et devant, puis pique : trait de visée 0,58 s (figé les 0,18 dernières), plongeon, il s'écrase.
  Ennemis.def('frelon', {
    nom: 'Frelon', famille: 'B', pv: 14, vol: true, boite: { l: 26, h: 18 }, rayonDessin: 24, masse: .5, explose: .55,
    score: 60, ferraille: 2, special: 1, entree: .35, lisere: '#ff5a36',
    init(e) { const m = e.m, k = m.rang || 0; m.pl = 0; m.tA = 1.25 + k * .7 + U.r() * .3; m.ph = U.r() * 6; m.ang = 0;
      m.cx = 138 + (k % 3) * 38 + (k > 2 ? 19 : 0); m.hy = (k > 2 ? 136 : k % 2 ? 118 : 102);
      e.x = Monde.cam.x + Monde.largeurVue() + 30 + k * 26; e.y = SOL - m.hy - 30; e.vx = RT.v - 120; },
    dessine(c, e) {
      const D = Dessin, m = e.m, a = m.pl === 2 ? m.ang : U.borne((e.vx - RT.v) * .0016, -.3, .3) + (m.pl === 1 ? .5 : 0), b = Math.sin(e.t * 46);
      D.eclair = e.eclair > 0; c.save(); c.translate(e.x, e.y - 9); c.rotate(a);
      c.fillStyle = 'rgba(190,200,255,.28)'; D.poly(c, [-3, -3, -15, -10 - b * 2, -9, -2]); c.fill(); D.poly(c, [-3, 3, -15, 10 + b * 2, -9, 2]); c.fill();
      c.fillStyle = D.T('#2b2839'); D.poly(c, [13, 0, 3, -5.4, -11, -4, -8, 0, -11, 4, 3, 5.4]); c.fill();
      c.fillStyle = D.T('#514e69'); D.poly(c, [13, 0, 3, -5.4, -11, -4, -8, -1.2, 3, -1.6]); c.fill();
      c.fillStyle = D.T('#b8842b'); D.poly(c, [-8, -1.2, -11, -4, -13, -3, -10, 0, -13, 3, -11, 4, -8, 1.2]); c.fill();
      c.fillStyle = D.T(m.pl ? '#ffd0a0' : '#ff5a36'); D.poly(c, [12, 0, 5, -2.6, 3, 0, 5, 2.6]); c.fill();
      c.restore(); D.eclair = false;
    },
    lumiere(e, L) { L.halo(e.x + Math.cos(e.m.pl === 2 ? e.m.ang : 0) * 7, e.y - 9, e.m.pl ? 9 : 5.5, '#ff5a36', .9); if (e.m.pl === 2) L.rayon(e.x, e.y - 9, e.x - Math.cos(e.m.ang) * 34, e.y - 9 - Math.sin(e.m.ang) * 34, 2.4, '#ff8a2a', .6, false); },
    ia(e, dt, o) {
      const m = e.m, J = Joueur;
      if (m.pl < 2) {
        const tx = J.x + m.cx + Math.sin(e.t * 1.3 + m.ph) * 8, ty = SOL - m.hy + Math.sin(e.t * 2.3 + m.ph) * 5;
        e.vx = U.vers(e.vx, RT.v + U.borne((tx - e.x) * 4, -340, 340), 6, dt); e.vy = U.vers(e.vy, U.borne((ty - e.y) * 5, -260, 260), 7, dt);
        if (e.t > 16 || RT.arrive) { m.cx += 260 * dt; if (e.x > Monde.cam.x + Monde.largeurVue() + 60) e.mort = true; }       // personne ne l'a abattu : il file devant
      }
      if (m.pl === 0) { m.tA -= dt; if (m.tA <= 0 && o.peutAttaquer(e) && RT.tGrand < 0 && !RT.arrive) { m.pl = 1; e.tEtat = 0; e.etat = 'vise'; e.alerte = 1; } }
      else if (m.pl === 1) {
        e.tEtat += dt; if (e.tEtat < .4) m.ang = Math.atan2((J.y - 26) - (e.y - 9), J.x - e.x);
        o.annonce(e, m.ang, Math.min(1, e.tEtat / .5));
        if (e.tEtat >= .58) { m.pl = 2; e.etat = ''; e.vx = RT.v + Math.cos(m.ang) * 540; e.vy = Math.sin(m.ang) * 540; Sons.joue('tirEnnemi'); }
      } else {
        if (J.vivant && Math.abs(e.x - J.x) < 20 && Math.abs((e.y - 9) - (J.y - 28)) < 26 && J.touche(8, e.vx > RT.v ? 1 : -1, false, null)) { Particules.explosion(e.x, e.y - 9, .5, '#ffb060'); Sons.joue('explosionPetite'); e.mort = true; return; }
        const sy = solPlein(e.x);
        if ((sy != null && e.y >= sy - 2) || e.y > SOL + 50) { if (sy != null) { Particules.explosion(e.x, sy - 5, .45, '#ffb060'); Particules.gerbe(e.x, sy, 6, 0, 1.2); Sons.joue('explosionPetite'); } else plouf(e.x, .7); e.mort = true; }
      }
    }
  });

  // Le Fourgon : blindé de la Brigade, boss roulant du pont tournant. Trois temps :
  //   1. DEVANT : rafales de tourelle (annoncées), la trappe de soute se lève et lâche des mines roulantes (SAUT) — soute ouverte = point faible ;
  //   2. DERRIÈRE : il se laisse dépasser et CHARGE (gyrophares rouges, bande rouge au sol, 0,9 s) : ESQUIVE, ou plein gaz pour le semer.
  //      Charge manquée : la calandre surchauffe = point faible ;
  //   3. DEVANT, en feu : soute coincée ouverte, tout plus vite, des Frelons l'escortent.
  const F_GEO = { av: 90, ar: -80 };
  function mine(x, y, vx) { for (const q of RT.mines) if (!q.on) { q.on = true; q.x = x; q.y = y; q.vx = vx; q.vy = -150; q.t = 0; q.sol = false; return; } }
  Ennemis.def('fourgon', {
    nom: 'Fourgon de la Brigade', famille: 'A', pv: 2600, vol: true, boite: { l: 150, h: 80 }, rayonDessin: 108, masse: 40, explose: 2, insensible: true,
    score: 1200, ferraille: 10, special: 10, entree: .5, lisere: '#ff5a36', phases: [.62, .3],
    init(e) { const m = e.m; m.s = Moto.etatFourgon(); m.ph = RT.bossPh; if (m.ph > 1) e.pv = e.pvMax * (m.ph === 2 ? .62 : .3);
      m.cran = 172; m.act = 'entre'; m.tAct = 0; m.k = 0; m.n = 0; m.ang = 0; m.faible = 0; m.coup = false; m.tFum = 0;
      e.x = Monde.cam.x - 130; e.y = SOL; e.vx = RT.v + 240; e.face = 1; e.intouchable = true; },
    dessine(c, e) { Dessin.eclair = e.eclair > 0; Moto.fourgon(c, e.x, e.y, e.m.s); Dessin.eclair = false; },
    lumiere(e, L) {
      const m = e.m, s = m.s, g = Math.sin(s.t * (s.gyro > .5 ? 26 : 9)) > 0;
      L.halo(e.x + 60, e.y - 54, 10, '#ff5a36', .8); L.halo(e.x + (g ? 39 : 49), e.y - 74, s.gyro > .5 ? 26 : 13, s.gyro > .5 ? '#ff3a2b' : '#ffb060', .85);
      L.halo(e.x + 84, e.y - 19, 12, '#ffd9a0', .7); Decors.refletLumiere(e.x + 120, SOL - 6, 40, '#ffd9a0', .4);
      if (s.trappe > .1) { L.halo(e.x - 63, e.y - 47, 30 * s.trappe, '#ffb060', .8 * s.trappe); L.halo(e.x - 63, e.y - 47, 12 * s.trappe, '#fff0c0', .9); }
      if (s.chauffe > .1) L.halo(e.x + 76, e.y - 32, 30 * s.chauffe, '#ff7a36', .85 * s.chauffe);
      if (m.act === 'vise') { const b = Moto.fBouche(e.x, e.y, s), u = Math.min(1, m.tAct / .6), a = m.ang; L.rayon(b[0], b[1], b[0] + Math.cos(a) * 420, b[1] + Math.sin(a) * 420, 1.3 + u, ORANGE, .25 + .55 * u, false); L.halo(b[0], b[1], 8 + 10 * u, ORANGE, .9); }
    },
    pare(e, degats, dir, q) { const k = e.m.faible > 0 ? 2 : 1; e.m.kAff = k; if (k > 1) e.pv -= degats; return false; },
    surMort(e) { RT.bossFin = .001; RT.bossX = e.x; RT.bossPh = 1; RT.boss = null; Interface.tais(); Interface.dit('ARIA', 'Fourgon hors service. Le pont, maintenant.', 2.4); },
    ia(e, dt, o) {
      const m = e.m, s = m.s, J = Joueur, P = Particules, r = e.pv / e.pvMax, ph = r > .62 ? 1 : r > .3 ? 2 : 3;
      s.t += dt; s.roue += e.vx * dt / 12; s.comp = U.vers(s.comp, 0, 8, dt); s.recul = U.vers(s.recul, 0, 10, dt);
      m.tAct += dt; m.faible = 0;
      // il défonce tout ce que la Brigade a laissé sur la route
      for (const ob of RT.obs) { if (ob.x > e.x + 120) break; if (ob.fait || ob.x < e.x + 40 || ob.x > e.x + F_GEO.av) continue; ob.fait = true; ob.casse = .001; s.comp = .6;
        for (let i = 0; i < 7; i++) P.emet(P.DEBRIS, ob.x, ob.y - 10 - U.rv() * 50, e.vx * (.7 + U.rv() * .6), -160 - U.rv() * 260, .7 + U.rv() * .4, 2 + U.rv() * 2.4, ob.type === 'haut' ? '#d8b45a' : '#8f8cb8', 900);
        P.impact(ob.x, ob.y - 24, 0, '#ffd9a0', 8); Sons.joue('impact'); }
      // changement de temps : il passe de l'autre côté du héros (intouchable pendant qu'il le croise)
      if (ph !== m.ph && m.act !== 'charge' && m.act !== 'lance') { m.ph = ph; RT.bossPh = ph; m.act = 'passe'; m.tAct = 0; m.cran = ph === 2 ? -176 : 172; Sons.joue('alerte'); s.gyro = 1;
        P.texte(e.x, e.y - 100, ph === 2 ? 'IL SE LAISSE DÉPASSER' : 'IL REPASSE DEVANT', ORANGE, 13); Interface.dit('ARIA', ph === 2 ? 'Il passe derrière. Quand ses feux virent au rouge : ESQUIVE, ou plein gaz.' : 'Il brûle. Sa soute est coincée ouverte : vide ton chargeur dedans.', 3.2); }
      const derriere = m.cran < 0;
      let cran = m.cran;
      if (m.act === 'entre' || m.act === 'passe') {
        e.intouchable = Math.abs(e.x - (J.x + m.cran)) > 40; s.trappe = U.vers(s.trappe, 0, 8, dt); s.chauffe = U.vers(s.chauffe, 0, 6, dt);
        if (!e.intouchable && m.tAct > .5) { m.act = 'repos'; m.tAct = 0; m.k = 0; s.gyro = 0; }
      } else if (m.act === 'repos') {
        s.gyro = 0; s.trappe = U.vers(s.trappe, ph === 3 ? .55 : 0, 8, dt); s.chauffe = U.vers(s.chauffe, 0, 4, dt); if (ph === 3) m.faible = 1;
        if (m.tAct > (ph === 3 ? .55 : ph === 2 ? .7 : .9) && o.peutAttaquer(e) && !RT.arrive) {
          m.k++; m.tAct = 0;
          if (derriere) { if (m.k % 2) { m.act = 'charge'; m.coup = false; Sons.joue('alerte'); } else { m.act = 'vise'; m.n = 3; } }
          else if (m.k % 2) { m.act = 'vise'; m.n = ph === 3 ? 4 : 3; }
          else { m.act = 'soute'; m.n = ph === 3 ? 3 : 2; if (ph === 3 && Ennemis.vivants() < 4) for (let i = 0; i < 2; i++) Ennemis.cree('frelon', 0, 0, { rang: i, de: 2, vague: 'escorte' }); }
        }
      } else if (m.act === 'vise') {                       // rafale de tourelle : 0,6 s d'annonce, figée les 0,18 dernières, puis un coup tous les 0,17 s
        const b = Moto.fBouche(e.x, e.y, s), ang = Math.atan2((J.y - 30) - b[1], J.x - b[0]); if (ph === 3) m.faible = 1;
        if (m.tAct < .42) m.ang = ang; s.tour = U.vers(s.tour, m.ang, 18, dt);
        if (m.tAct >= .6) { tirRelatif(b[0], b[1], m.ang, 330); s.recul = 1; if (--m.n > 0) { m.tAct = .43; } else { m.act = 'repos'; m.tAct = 0; } }
      } else if (m.act === 'soute') {                      // la trappe se lève (0,5 s), les mines tombent, la soute reste béante : point faible
        s.trappe = U.vers(s.trappe, 1, 9, dt); if (s.trappe > .6) m.faible = 1;
        if (m.n > 0 && m.tAct > .55) { m.n--; m.tAct = .2; mine(e.x - 82, e.y - 26, e.vx - 60); s.comp = .5; Sons.joue('chargeurVide'); }
        else if (m.n <= 0 && m.tAct > (ph === 3 ? 1.3 : 1.9)) { m.act = 'repos'; m.tAct = 0; }
      } else if (m.act === 'charge') {                     // annonce : gyrophares rouges, bande rouge au sol ; il prend son élan en reculant
        s.gyro = 1; cran = m.cran - 26 * Math.min(1, m.tAct / .5); e.alerte = 1;
        if (m.tAct >= .9) { m.act = 'lance'; m.tAct = 0; Sons.joue('tirLourd'); Monde.secousse(.25); }
      } else if (m.act === 'lance') {                      // la charge : elle porte d'autant moins loin qu'on roule vite
        cran = -58 - (RT.v - V0) * .58; s.gyro = 1;
        if (!m.coup && J.vivant && e.x + F_GEO.av > J.x - 20 && e.x < J.x && J.y > SOL - 46) { m.coup = true; if (J.touche(18, 1, false, null)) { RT.v = Math.min(VMAX + 80, RT.v + 110); P.impact(J.x - 20, J.y - 26, 0, '#ffd9a0', 14); Monde.secousse(.5); } }
        if (m.tAct > .42) { if (!m.coup && J.vivant) { m.coup = true; if (RT.v > 505) { J.score += 150; P.texte(J.x, J.y - 86, 'SEMÉ +150', NACRE, 14); } } m.act = 'chauffe'; m.tAct = 0; }
      } else if (m.act === 'chauffe') {                    // moteur en surchauffe : calandre béante, il décroche
        s.gyro = 0; s.chauffe = U.vers(s.chauffe, 1, 10, dt); m.faible = 1; cran = m.cran + 44;
        if (U.rv() < .5) P.vapeur(e.x + 80, e.y - 34, 1, '#ffd0a0');
        if (m.tAct > 1.9) { m.act = 'repos'; m.tAct = 0; }
      }
      const raide = m.act === 'lance' ? 9 : m.act === 'entre' || m.act === 'passe' ? 2.6 : 3.4, vmax = m.act === 'lance' ? 620 : 330;
      e.vx = U.vers(e.vx, RT.v + U.borne((J.x + cran - e.x) * raide, -vmax, vmax), m.act === 'lance' ? 14 : 5, dt);
      s.tang = U.vers(s.tang, U.borne((RT.v - e.vx) * .00012, -.03, .03), 8, dt);
      if (m.act !== 'vise') s.tour = U.vers(s.tour, derriere ? -.25 : U.PI + .25, 4, dt);
      // avaries : fumée, flammes, étincelles
      s.feu = U.vers(s.feu, ph === 3 ? 1 : ph === 2 ? .45 : 0, 2, dt); m.tFum -= dt;
      if (s.feu > .1 && m.tFum <= 0) { m.tFum = .09 / s.feu; P.emet(P.FUMEE, e.x - 30 + U.rv() * 50, e.y - 74, RT.v * .55, -40 - U.rv() * 40, .7, 7 + U.rv() * 6, '#2a2636', -30); if (ph === 3 && U.rv() < .6) P.emet(P.FEU, e.x - 24 + U.rv() * 40, e.y - 72, RT.v * .8, -60, .3, 7, '#ff8a2a', -80); }
      if (U.rv() < .7) P.emet(P.GOUTTE, e.x - 60 + U.rv() * 8, e.y - 1, -60 - U.rv() * 120, -40 - U.rv() * 90, .26, 1.3, '#cfe9ff', 640);
    }
  });

  function plouf(x, k) {
    const P = Particules;
    for (let i = 0; i < 22 * k; i++) { const a = -U.PI / 2 + (U.rv() - .5) * 1.1, v = (160 + U.rv() * 320) * k; P.emet(P.GOUTTE, x + (U.rv() - .5) * 30, SOL + 34, Math.cos(a) * v, Math.sin(a) * v, .5 + U.rv() * .5, 1.4 + U.rv() * 1.6, '#cfe9ff', 760); }
    P.vapeur(x, SOL + 30, 6, '#9fb8e8'); const q = P.emet(P.ONDE, x, SOL + 40, 0, 0, .7, 40 * k, '#bfe2ff'); q.a = .6; Sons.joue('chute'); Monde.secousse(.2);
  }

  // ───────── préparation : listes en coordonnées monde, greffe du dessin, réglages du dérapage ─────────
  function prepare(M) {
    const J = Joueur, R = J.R, K = J.corps, EAU = Decors.liste.canal.eau, T = EAU.trous;
    EAU.zones.length = 0; for (const S of M.seqs) EAU.zones.push({ x0: S.x0, x1: S.x1, genre: S.def.id });
    RT.obs.length = RT.rampes.length = RT.trous.length = RT.pieces.length = T.length = 0;
    for (const S of M.seqs) {
      const d = S.def;
      for (const o of d._obs) RT.obs.push({ x: S.x0 + o.x, y: SOL, type: o.type, v: o.v, demi: o.type === 'bas' ? 15 : 13, fait: false, casse: 0, vu: false, seq: S });
      for (const o of d._rampes) RT.rampes.push({ x0: S.x0 + o.x, x1: S.x0 + o.x + o.l, l: o.l, h: o.h, vy: o.vy, grand: !!o.grand });
      for (const o of d._trous) { const t = { x: S.x0 + o.x, l: o.l, genre: o.genre, rampe: o.genre !== 'ecluse' }; RT.trous.push(t); T.push(t); if (o.genre === 'pont') RT.grand = t; }
      for (const o of d._pieces) RT.pieces.push({ x: S.x0 + o.x, y: o.y, soin: o.soin || 0, pris: false });
    }
    // tronçons : le quai continu entre deux passes. Le héros s'appuie dessus plutôt que sur une dalle (le robot d'essai saute à chaque bord d'appui,
    // et le dernier appui sûr du moteur se cale sur l'appui courant : les joints entre dalles ne doivent exister pour personne).
    RT.troncons.length = 0; { let a = 0; const T2 = RT.trous.slice().sort((p, q) => p.x - q.x); for (const t of T2) { RT.troncons.push({ x: a, y: SOL, l: t.x - a, fine: false }); a = t.x + t.l; } RT.troncons.push({ x: a, y: SOL, l: M.longueur - a, fine: false }); }
    RT.obs.sort((a, b) => a.x - b.x); RT.pieces.sort((a, b) => a.x - b.x);
    RT.relais = M.longueur - 420;
    RT.v = V0 * .7; RT.dy = 0; RT.mort = false; RT.nBas = RT.nHaut = RT.nRampe = 0; RT.tGrand = -1; RT.plein = false; RT.xAv = J.x; RT.tDit = 0;
    for (const f of RT.fr) f.on = false; for (const q of RT.mines) q.on = false; for (const q of RT.epaves) q.on = false; RT.tLent = 0;
    RT.gaz = 0; RT.tGaz = 0; RT.ferAv = 0; RT.ferR = 0; RT.tSans = 0; RT.nRenfort = 0; RT.rmx = 0; RT.boss = null; RT.bossPh = 1; RT.bossVu = false; RT.bossFin = 0; RT.tBoss = 0;
    RT.creux = {}; RT.arrive = 0; RT.choix = null; RT.hesite = 0; RT.tFin = 0; RT.tAuto = 0; RT.roulis = 0; RT.sens = 1.05; RT.sansCible = 0; RT.tJeu = 0; RT.ptsGaz = 0; RT.xBoss = M.seqs[3].x0 + X_BOSS * DEMI;
    const s = RT.s; s.tang = 0; s.glisse = 0; s.comp = 0; s.tire = 0;
    // le héros est dessiné sur sa moto ; ses tirs partent de la main qui tient l'arme
    J._dessin = c => Moto.dessine(c, J.x, J.y + RT.dy, Moto.PAL.solal, RT.s);
    K.bouche = () => Moto.bouche(J.x, J.y + RT.dy, RT.s);
    if (!RT.crochet) { RT.crochet = true; Jeu.chaquePas.push(rend); }
    if (!RT.sauve) RT.sauve = { esqDuree: R.esqDuree, esqInv1: R.esqInv1, esqRecharge: R.esqRecharge, saut: R.saut, gravite: R.gravite };
    R.esqDuree = .46; R.esqInv1 = .42; R.esqRecharge = 1; R.saut = 600;
  }
  // une autre mission est lancée : on rend les réglages du héros à pied
  function rend() { if (RT.sauve && (!Missions.m || Missions.m.id !== 'm02')) { Object.assign(Joueur.R, RT.sauve); RT.sauve = null; } }

  function heurt(o) {
    const J = Joueur, P = Particules;
    o.fait = true; o.casse = .001;
    for (let i = 0; i < 9; i++) P.emet(P.DEBRIS, o.x + (U.rv() - .5) * 20, o.y - 10 - U.rv() * (o.type === 'haut' ? 60 : 16), RT.v * (.5 + U.rv() * .7), -120 - U.rv() * 260, .7 + U.rv() * .5, 2 + U.rv() * 2.4, o.type === 'haut' ? '#d8b45a' : '#8f8cb8', 900);
    P.impact(o.x, o.y - 20, U.PI, '#ffd9a0', 12); Sons.joue('impact');
    if (J.touche(o.type === 'haut' ? 16 : 14, -1, false, null)) { RT.v = Math.max(VMIN * .8, RT.v * .6); Monde.secousse(.3); }
    if (!J.vivant) J.tueurX = null;                       // pas de trait rouge « d'où venait le coup » : on a vu l'obstacle
  }

  // le robot d'essai ne connaît ni les obstacles ni les passes : on lui tient le guidon (sauf ?maladroit=1)
  function pilote(dt) {
    const J = Joueur, R = J.R, gauche = Robot.rate(); let saut = false, esq = false;      // ?maladroit=1 : il saute encore, mais n'esquive plus rien
    for (const o of RT.obs) {
      const dx = o.x - J.x; if (dx > 260) break; if (o.fait || dx < -8) continue;
      if (o.type === 'bas' && dx < RT.v * .21 + o.demi && J.auSol) saut = true;
      if (o.type === 'haut' && !gauche && dx < RT.v * .14 + 26 && J.etat !== 'esquive') esq = true;
    }
    for (const t of RT.trous) { const dx = t.x - J.x; if (!t.rampe && dx > 0 && dx < RT.v * .05 + 14 && J.auSol) saut = true; }
    if (!gauche) for (const f of RT.fr) if (f.on && DELAI - f.t < .3 && Math.abs(f.x - (J.x + RT.v * (DELAI - f.t))) < 46 && J.auSol) saut = true;
    for (const q of Tirs.p) {
      if (!q.on || q.ami || gauche) continue;
      const dx = J.x - q.x, dy = (J.y - 28) - q.y, rx = q.vx - RT.v, ry = q.vy, v2 = rx * rx + ry * ry || 1, t = (dx * rx + dy * ry) / v2;
      if (t < 0 || t > .16) continue;
      if (Math.abs(q.x + rx * t - J.x) < 16 && Math.abs(q.y + ry * t - (J.y - 28)) < 28) esq = true;
    }
    for (const q of RT.mines) { if (!q.on) continue; const dx = q.x - J.x; if (dx > -6 && dx < (RT.v - q.vx) * .2 + 18 && J.auSol) saut = true; }
    RT.rmx = 0;
    for (const e of Ennemis.actifs) {
      if (e.mort || gauche) continue; const m = e.m;
      if (e.def.id === 'frelon' && m.pl === 2) { const rx = e.vx - RT.v, ry = e.vy, dx = J.x - e.x, dy = (J.y - 28) - (e.y - 9), t = (dx * rx + dy * ry) / (rx * rx + ry * ry || 1); if (t > 0 && t < .15) esq = true; }
      else if (e.def.id === 'fourgon') { if (m.act === 'charge') RT.rmx = 1; if (m.act === 'charge' && m.tAct > .78 && RT.v < 500) esq = true; if (m.act === 'lance' && !m.coup && RT.v < 505 && J.etat !== 'esquive') esq = true; }
      else if (e.def.id === 'motard' && m.belier && (m.pB === 1 || m.pB === 2) && !RT.boss) RT.rmx = -1;
    }
    if (esq && J.etat !== 'esquive') { if (J.esquives > 0) J.tampEsq = R.tampon; else if (J.auSol) saut = true; }
    if (saut && J.auSol) { J.tampSaut = R.tampon; Robot.tenir = .34; }
  }

  // ───────── à chaque pas ─────────
  function chaque(M, S, dt) {
    const J = Joueur, E = Entrees, P = Particules, s = RT.s, K = J.corps;
    J.sautsAir = 0; K.pas = false; K.rot = 0; K.vrille = false;
    // cadrage : héros à 30 % de l'écran (il faut voir venir) ; quand le Fourgon est derrière, la vue recule pour le montrer entier
    RT.sens = U.vers(RT.sens, RT.boss && !RT.boss.mort && RT.boss.m.cran < 0 ? -.6 : 1.05, 2.2, dt); J.sens = RT.sens;
    if (Jeu.auto && RT.rmx && !U.params.pouce) E.mx = RT.rmx;
    if (Math.abs(J.x - RT.xAv) > 90) RT.xAv = J.x;                // reprise, départ à une autre séquence : pas de rampe franchie « par téléportation »
    if (RT.tDit > 0) RT.tDit -= dt; if (RT.tRase > 0) RT.tRase -= dt;
    // reprise après une mort : obstacles de la séquence remis debout
    if (!J.vivant) { if (!RT.mort) { RT.mort = true; for (const f of RT.fr) f.on = false; for (const q of RT.mines) q.on = false; RT.boss = null; RT.bossVu = false; RT.bossFin = 0; } RT.v = U.pousse(RT.v, 0, 520 * dt); J.x += RT.v * dt * .6; s.glisse = U.vers(s.glisse, 1, 10, dt); s.tang = U.vers(s.tang, .2, 6, dt); s.roue += RT.v * dt / 10; s.t += dt; if (J.auSol && RT.v > 60 && U.rv() < .7) P.emet(P.ETINCELLE, J.x + 4, J.y - 2, -RT.v * .4 - U.rv() * 120, -40 - U.rv() * 120, .25, 1.3, '#ffd9a0', 500); return; }
    if (RT.mort) { RT.mort = false; RT.v = V0 * .7; RT.tGrand = -1; for (const o of RT.obs) if (o.seq === S) { o.fait = false; o.casse = 0; } s.glisse = 0; s.tang = 0; }

    // vitesse : la manette accélère ou freine, la machine ne s'arrête jamais
    // le grand saut se fait en pesanteur allégée (arc long et bas : la machine reste dans le cadre) ; avant lui, ARIA tient les gaz
    J.R.gravite = RT.tGrand >= 0 ? 1000 : RT.sauve.gravite;
    const plein = RT.grand && J.x > RT.grand.x - 2400 && J.x < RT.grand.x;
    // arrivée au relais : la machine s'arrête (la seule fois), Solal pose la main sur le pylône
    if (!RT.arrive && J.x > RT.relais - 260 && J.auSol && RT.tGrand < 0) { RT.arrive = 1; for (const e of Ennemis.actifs) if (!e.mort) { if (e.def.id === 'motard') e.m.fuite = true; else e.m.tA = 99; } }
    const cible = RT.arrive ? 0 : plein ? VMAX + 30 : E.mx > .25 ? VMAX : E.mx < -.25 ? VMIN : V0;
    const av = RT.v; RT.v = U.pousse(RT.v, cible, (RT.arrive ? Math.max(260, RT.v * RT.v / (2 * Math.max(20, RT.relais - 34 - J.x))) : cible > RT.v ? 360 : 560) * dt);
    if (RT.arrive && J.x > RT.relais - 36) { RT.v = 0; J.x = RT.relais - 36; }
    if (RT.tGrand >= 0) RT.v = Math.max(RT.v, RT.vGrand);
    J.x += (RT.v - J.vx) * dt; J.vx = RT.v;
    if (J.x > M.longueur - 10) J.x = M.longueur - 10;

    if (J.auSol && J.pf && !J.pf.fine && J.pf.l < 900) for (const q of RT.troncons) if (J.x >= q.x - 2 && J.x <= q.x + q.l + 2) { J.pf = q; break; }
    // rampes : la machine monte, puis est lancée au bout
    RT.dy = 0; let pente = 0;
    for (const r of RT.rampes) {
      if (J.x < r.x0 - 20 || RT.xAv > r.x1 + 20) continue;
      if (J.auSol && J.x >= r.x0 && J.x < r.x1) { const u = (J.x - r.x0) / r.l; RT.dy = -r.h * u * u; pente = -Math.atan2(2 * r.h * u, r.l); }
      // SAUT pressé sur la rampe : ce n'est pas un petit saut raté, c'est l'envol (lancé d'où l'on est, plus fort)
      const tot = !J.auSol && RT.sol0 && J.vy < -300 && J.x >= r.x0 - 8 && J.x < r.x1;
      if (tot || (RT.xAv < r.x1 && J.x >= r.x1 && (J.auSol || J.coy > 0) && J.y >= SOL - 2)) {
        const envol = tot || J.tampSaut > -.12 || E.saut;
        RT.vGrand = tot ? 620 : 570; RT.v = Math.max(RT.v, r.grand ? RT.vGrand : 430); J.lance(-r.vy * (envol && !r.grand ? 1.1 : 1), RT.v); J.sautsAir = 0;
        s.tang = -.38; P.gerbe(J.x, SOL, 8, -1, 1.3); Sons.joue('saut');
        if (r.grand) grandSaut();
        else if (envol) { J.score += 50; P.texte(J.x, J.y - 80, 'ENVOL +50', NACRE, 14); P.anneau(J.x, J.y - 20, 30, NACRE, .3); }
      }
    }
    // tombé à l'eau : la gerbe, puis le moteur nous repose sur le quai (un peu en arrière, le temps de reprendre de l'élan)
    if (!J.auSol && J.y > SOL + 40 && J.vy > 0 && solPlein(J.x) == null) {
      plouf(J.x, 1.6); J.chute();
      if (J.vivant) { let x = J.sur.x; for (let d = 60; d <= 260; d += 40) if (solPlein(J.sur.x - d) != null && solPlein(J.sur.x - d + 30) != null) x = J.sur.x - d; else break; J.x = x; RT.v = VMIN; RT.tGrand = -1; }
    }
    // obstacles
    for (const o of RT.obs) {
      const dx = o.x - J.x; if (dx > 700) break;
      if (o.casse > 0) o.casse += dt;
      if (o.fait || dx < -60) continue;
      if (Math.abs(dx) < o.demi + 9) {
        if (o.type === 'bas') { if (J.y + RT.dy > o.y - 17) heurt(o); }
        else if (J.etat !== 'esquive') heurt(o);
        else if (RT.tRase <= 0) { RT.tRase = .5; J.score += 25; P.texte(J.x, J.y - 60, 'RASÉ +25', NACRE, 13); }
      } else if (dx < -(o.demi + 9)) o.fait = true;
    }
    // ferraille et soins posés sur la route
    for (const p of RT.pieces) {
      const dx = p.x - J.x; if (dx > 40) break; if (p.pris || dx < -40) continue;
      if (Math.abs(dx) < 26 && Math.abs((J.y - 28) - p.y) < 40) { p.pris = true; if (p.soin) { PIECE.type = 'soin'; PIECE.valeur = p.soin; } else { PIECE.type = 'ferraille'; PIECE.valeur = 2; } J.ramasse(PIECE); }
    }
    // frappes des Veilleurs
    for (const f of RT.fr) {
      if (!f.on) continue;
      const av2 = f.t; f.t += dt * J.tempsEnnemi(); if (f.e && !f.e.mort) { f.ex = f.e.x; f.ey = f.e.y - 4; }
      if (av2 < DELAI && f.t >= DELAI) {
        if (f.e && f.e.mort) { f.on = false; continue; }
        P.explosion(f.x, f.y - 6, .55, '#ffb060'); P.gerbe(f.x, f.y, 8, 0, 1.4); Sons.joue('explosionPetite'); Monde.secousse(.16);
        if (J.vivant && Math.abs(J.x - f.x) < 30 && J.y > f.y - 36) { if (J.touche(14, -1, false, null)) RT.v = Math.max(VMIN, RT.v * .8); }
      }
      if (f.t > DELAI + .22) f.on = false;
    }
    // temps ralenti des ennemis (esquive parfaite, Surcharge) : dans le repère de la course, c'est leur mouvement PAR RAPPORT À NOUS qui doit ralentir,
    // pas leur route — sinon motards et tirs décrochent de plusieurs centaines d'unités (ou nous foncent dessus) le temps du ralenti
    { const f = J.tempsEnnemi(); if (f < 1) { const d = RT.v * (1 - f) * dt; for (const e of Ennemis.actifs) if (!e.mort) e.x += d; for (const q of Tirs.p) if (q.on && !q.ami) q.x += d; } }
    // épaves des motards abattus
    for (const q of RT.epaves) {
      if (!q.on) continue; q.t += dt; q.x += q.vx * dt;
      if (q.genre === 0) {                                  // couchée : elle glisse, râpe le quai, puis le réservoir lâche
        q.rot = U.vers(q.rot, 1.42, 9, dt); q.vx = Math.max(0, q.vx - 300 * dt);
        for (let i = 0; i < 2; i++) P.emet(P.ETINCELLE, q.x - 14 + U.rv() * 30, SOL - 2, q.vx * .5 - U.rv() * 200, -40 - U.rv() * 170, .2 + U.rv() * .2, 1.4, U.rv() < .5 ? '#ffd9a0' : '#ff8a2a', 520);
        if (U.rv() < .3) P.emet(P.FUMEE, q.x, SOL - 14, q.vx * .5, -40, .5, 6, '#2a2636', -30);
        if (q.t > 1.05 || solPlein(q.x) == null) { q.on = false; if (solPlein(q.x) == null) plouf(q.x, 1.2); else { P.explosion(q.x, SOL - 12, .7, '#ffb060'); Sons.joue('explosionPetite'); } }
      } else {                                              // en soleil : deux rebonds, le second est le dernier
        q.vy += 1500 * dt; q.y += q.vy * dt; q.rot += q.vr * dt;
        if (U.rv() < .5) P.emet(P.FEU, q.x, q.y - 16, q.vx * .7, -30, .25, 6, '#ff8a2a', -60);
        if (q.y >= SOL && q.vy > 0) {
          if (solPlein(q.x) == null) { if (q.y > SOL + 40) { q.on = false; plouf(q.x, 1.2); } }
          else if (q.n++ === 0) { q.y = SOL; q.vy = -300; q.vr *= .6; q.vx *= .8; P.impact(q.x, SOL - 4, -1.57, '#ffd9a0', 10); P.gerbe(q.x, SOL, 6, 0, 1.1); Sons.joue('impact'); Monde.secousse(.12); }
          else { q.on = false; P.explosion(q.x, SOL - 12, .8, '#ffb060'); Sons.joue('explosionPetite'); }
        }
      }
      if (q.x < Monde.cam.x - 80) q.on = false;
    }
    // qui traîne se fait aligner : les motards tirent deux fois plus souvent sous 365 u/s (freiner est un geste, pas un abri)
    RT.tLent = RT.v < 365 && !RT.arrive && Ennemis.vivants() > 0 ? RT.tLent + dt : 0;
    if (RT.tLent > 2.5 && RT.tDit <= 0) { RT.tDit = 14; P.texte(J.x, J.y - 92, 'TU TRAÎNES', ORANGE, 13); Interface.dit('ARIA', 'Tu traînes. À cette allure, ils t\'alignent.', 2.2); }
    // mines roulantes du Fourgon : elles tombent, roulent et ralentissent — SAUT par-dessus
    for (const q of RT.mines) {
      if (!q.on) continue; q.t += dt;
      if (!q.sol) { q.vy += 1500 * dt; q.y += q.vy * dt; if (q.y >= SOL - 6) { q.y = SOL - 6; q.sol = true; P.gerbe(q.x, SOL, 4, 0, .8); } } else q.vx = Math.max(RT.v - 420, q.vx - 190 * dt);
      q.x += q.vx * dt;
      if (J.vivant && Math.abs(q.x - J.x) < 15 && J.y + RT.dy > SOL - 17) { q.on = false; P.explosion(q.x, q.y - 4, .6, '#ffb060'); Sons.joue('explosionPetite'); if (J.touche(12, -1, false, null)) RT.v = Math.max(VMIN, RT.v * .82); if (!J.vivant) J.tueurX = null; }
      else if (q.x < Monde.cam.x - 30 || q.t > 6) { q.on = false; if (q.x > Monde.cam.x - 30) P.explosion(q.x, q.y - 4, .4, '#ffb060'); }
    }
    // ── la vitesse a un sens : plein gaz, la série ne retombe pas et la ferraille vaut ×1,5 (et la charge du Fourgon tombe court) ──
    const gaz = RT.v > 525 && !RT.arrive && J.vivant;
    RT.gaz = U.vers(RT.gaz, gaz ? 1 : 0, 5, dt);
    if (gaz) {
            RT.tGaz += dt; if (J.combo > 0) J.comboT = Math.max(J.comboT, J.R.comboDuree * .6);
      const d = J.ferraille - RT.ferAv; if (d > 0) { RT.ferR += d * .5; const b = Math.floor(RT.ferR); if (b > 0) { RT.ferR -= b; J.ferraille += b; } }
      RT.ptsGaz += 30 * dt; if (RT.ptsGaz >= 5) { J.score += 5; RT.ptsGaz -= 5; }
    } else RT.tGaz = 0;
    RT.ferAv = J.ferraille;
    // ── le Fourgon ──
    if (M.i === 3 && !RT.bossVu && RT.bossFin <= 0 && J.x >= RT.xBoss && J.x < RT.grand.x - 3200 && !U.params.sansboss) {
      RT.bossVu = true; RT.boss = Ennemis.cree('fourgon', 0, SOL, { boss: true, vague: 'pont:boss' }); if (U.params.pvboss) RT.boss.pv = RT.boss.pvMax * (+U.params.pvboss) / 100;
      Interface.boss(RT.boss, 'FOURGON DE LA BRIGADE'); Sons.joue('boss'); Interface.tais(); Interface.dit('ARIA', 'Blindé de la Brigade. Tire dans sa soute quand elle s\'ouvre.', 3);
      for (const e of Ennemis.actifs) if (!e.mort && e.def.id === 'motard') e.m.fuite = true;
    }
    if (RT.boss) {
      RT.tBoss += dt;
      if (RT.boss.mort) RT.boss = null;
      else if (J.x > RT.grand.x - 2700) {                    // il n'a pas été détruit : il sait que le pont est ouvert, il décroche
        const e = RT.boss; P.explosion(e.x - 30, e.y - 50, 1, '#ffb060'); P.texte(e.x, e.y - 100, 'IL DÉCROCHE', ORANGE, 14); e.mort = true; RT.boss = null; RT.bossPh = 1; Interface.boss(null);
        Interface.dit('ARIA', 'Il freine. Il sait que le pont est ouvert. Pas toi.', 2.6);
      }
    }
    if (RT.bossFin > 0) {                                     // fin du Fourgon : chaîne d'explosions sur l'épave qui dérive, puis le canal
      const a0 = RT.bossFin; RT.bossFin += dt; RT.bossX += (RT.v - 60 - 240 * RT.bossFin) * dt;
      for (let k = 1; k <= 4; k++) if (a0 < k * .22 && RT.bossFin >= k * .22) { P.explosion(RT.bossX - 60 + ((k * 53) % 120), SOL - 20 - ((k * 37) % 50), .8 + .15 * k, '#ffb060'); Sons.joue('explosion'); Monde.secousse(.3); }
      if (RT.bossFin > 1.15) { RT.bossFin = 0; plouf(RT.bossX, 2.4); P.explosion(RT.bossX, SOL - 10, 1.5, '#ffd08a'); Sons.joue('explosionGrosse'); P.texte(J.x + 40, J.y - 96, 'FOURGON AU CANAL', AMBRE, 16); for (const q of RT.mines) q.on = false; }
    }
    // ── renforts : jamais plus de 1,1 s de route vide (hors rampes, grand saut, Fourgon, arrivée) ──
    { const nv = Ennemis.vivants(), vide = nv === 0;
      RT.tJeu += dt; if (vide) RT.sansCible += dt;
      if (Jeu.essai) { let vu = 0; for (const e of Ennemis.actifs) if (!e.mort && Monde.visible(e.x, 0)) vu++; if (!vu) { const k = RT.arrive ? 'arrivee' : RT.tGrand >= 0 || plein ? 'saut' : RT.boss || RT.bossFin > 0 ? 'boss' : S.t < 5 ? 'debut' + M.i : vide ? 'vide' + M.i : 'horschamp' + M.i; RT.creux[k] = +((RT.creux[k] || 0) + dt).toFixed(2); } }
      RT.tSans = nv < 3 && !RT.boss && !RT.arrive && !plein && RT.tGrand < 0 && RT.bossFin <= 0 && S.t > (M.i ? 1.2 : 6) && J.x < S.x1 - 300 && !(M.i === 3 && !RT.bossVu && J.x >= RT.xBoss - 700) ? RT.tSans + dt : 0;
      if (RT.tSans > (vide ? .25 : nv < 2 ? .7 : 1.6) && !U.params.sansrenfort) { RT.tSans = 0; const l = RENFORTS[M.i], g = l[RT.nRenfort++ % l.length]; for (const en of g) M.place(S, en, 'renfort', false); } }
    // ── ambiance : pluie couchée par la vitesse (nulle sous la voûte), dit au décor où l'on est ──
    { const A = Decors.liste.canal.ambiance, EAU = Decors.liste.canal.eau, k = U.borne((RT.v - VMIN) / (VMAX - VMIN), 0, 1.15), z = EAU.zones[2];
      const d = z ? U.borne(Math.min(J.x + 260 - z.x0, z.x1 + 120 - J.x) / 260, 0, 1) : 0;
      EAU.dedans = d; EAU.v = RT.v; EAU.gaz = RT.gaz; A.vent = -(.9 + 2.3 * k); A.pluie = (.42 + .2 * k) * (1 - d);
      RT.roulis = U.vers(RT.roulis, RT.arrive ? 0 : U.borne((RT.v - V0) / 130, -1, 1) * .011 + (J.auSol ? 0 : -.006), 4, dt); EAU.roulis = RT.roulis; }
    // ── au relais : le choix C1 (couper, ou faire le tour) ──
    if (RT.arrive === 1 && RT.v <= 0) { RT.arrive = 2; Interface.tais(); Interface.dit('ARIA', 'Le relais. Il alimente aussi le dispensaire de la rue Bichat. À toi.', 3); }
    if (RT.arrive === 2 && !RT.choix && !Ecrans.pile.length) {
      RT.tAuto += dt;
      if (Jeu.auto && (!U.params.ecranchoix || U.params.essai === 'campagne')) { if (RT.tAuto > 1.6) decide(U.params.choix === 'detour' ? 'detour' : 'couper', RT.tAuto); }
      else if (RT.tAuto > .9) Ecrans.ouvre('choix-m02');
    }
    if (RT.choix && !M.finie) { RT.tFin += dt; if (RT.tFin > 4.6) M.termine(); }
    // le grand saut
    if (RT.tGrand >= 0) { RT.tGrand += dt; if (J.auSol && RT.tGrand > .3) { RT.tGrand = -1; Monde.ralenti(1, 0); Monde.secousse(.5); P.gerbe(J.x, J.y, 14, 0, 2); P.anneau(J.x, J.y - 10, 60, NACRE, .5); J.score += 500; P.texte(J.x, J.y - 84, 'PONT TOURNANT +500', AMBRE, 16); Interface.dit('ARIA', '…Onze lits. Ils ont encore la lumière.', 3.2); Interface.dit('SOLAL', 'Ils n\'ont pas sauté.', 2); Interface.dit('ARIA', 'Non. Eux, ils ont lu le panneau.', 2.6); } }
    if (plein && !RT.plein) { RT.plein = true; Interface.tais(); } else if (!plein && J.x < (RT.grand ? RT.grand.x - 2400 : 0)) RT.plein = false;

    // animation de la machine
    const sol = J.auSol;
    if (sol && !RT.sol0) { s.comp = 1; }
    RT.sol0 = sol;
    s.t += dt; s.roue += RT.v * dt / 10; s.comp = U.vers(s.comp, 0, 9, dt); s.vent = RT.v / VMAX; s.gaz = RT.gaz;
    s.glisse = U.vers(s.glisse, J.etat === 'esquive' ? 1 : 0, J.etat === 'esquive' ? 22 : 12, dt);
    const acc = (RT.v - av) / Math.max(dt, 1e-4);
    const tang = sol ? pente + U.borne(-acc * .00022, -.09, .07) + (J.etat === 'blesse' ? .12 : 0) : U.borne(J.vy / 1500, -.42, .32) - E.mx * .1;
    s.tang = U.vers(s.tang, tang, sol ? 14 : 7, dt);
    // le pilote : couché sur le réservoir à plein gaz, redressé au freinage, écrasé à la réception, rejeté en arrière par un coup
    s.pen = U.vers(s.pen, J.etat === 'esquive' ? .1 : RT.gaz * .17 + (cible < RT.v - 20 ? -.1 : 0) + s.comp * .14 + (sol ? 0 : -.07) + (J.etat === 'blesse' ? -.2 : 0) + (J.tire && Math.cos(s.visee) < 0 ? -.06 : 0), 10, dt);
    s.tire = U.vers(s.tire, J.tire ? 1 : 0, 16, dt); s.visee = J.face > 0 ? J.visee : U.PI - J.visee; s.recul = K.recul || 0;
    // le halo du masque suit la tête du pilote (Persos.oreille lit le squelette à pied)
    { const f = Moto.fente(J.x, J.y + RT.dy, s), k = Squelette.KU * K.g.tete; K.sy = 1; K.J.teteA = 0; K.J.tete[0] = ((f[0] - J.x) / J.face - 6 * k) / Squelette.KU; K.J.tete[1] = ((f[1] - J.y) + .9 * k) / Squelette.KU; }
    // gerbe de la roue arrière, étincelles du dérapage, traits de vitesse
    if (sol) {
      if (RT.v > 40 && U.rv() < .5 + s.vent * .5) P.emet(P.GOUTTE, J.x - 26, J.y - 1, -30 - U.rv() * 110, -30 - U.rv() * 90 * s.vent, .2 + U.rv() * .14, 1 + U.rv(), '#cfe9ff', 640);
      if (J.etat === 'esquive') { for (let i = 0; i < 2; i++) P.emet(P.ETINCELLE, J.x + 2 + U.rv() * 10, J.y - 1.5, RT.v * .3 - U.rv() * 160, -30 - U.rv() * 130, .18 + U.rv() * .14, 1.3, U.rv() < .5 ? '#ffd9a0' : '#fff6e0', 500); if (U.rv() < .4) P.vapeur(J.x - 20, J.y - 3, 1, '#b8b4d8'); }
      if (cible < RT.v - 20 && U.rv() < .6) P.emet(P.ETINCELLE, J.x + 24, J.y - 2, RT.v * .4, -20 - U.rv() * 60, .12, 1, '#ffb060', 300);
    }
    // les tirs du héros héritent de sa vitesse (repère de la course), sinon ils manquent tout ce qui roule avec lui
    for (const q of Tirs.p) if (q.on && q.ami && q.vie <= dt * 1.01) q.vx += RT.v;
    // répliques d'apprentissage, une fois chacune
    for (const o of RT.obs) { const dx = o.x - J.x; if (dx > 520) break; if (dx < 380 || o.vu) continue; o.vu = true;
      if (o.type === 'bas' && RT.nBas++ === 0) Interface.dit('ARIA', 'Barrière. SAUT.', 1.8);
      else if (o.type === 'haut' && RT.nHaut++ === 0) Interface.dit('ARIA', 'Portique. ESQUIVE : couche la machine dessous.', 2.6); }
    if (Jeu.auto) pilote(dt);
    RT.xAv = J.x;
  }
  // C1 de scenario.md : couper le relais (le dispensaire passe sur batterie) ou faire le tour par l'écluse (90 secondes de plus au chrono).
  // Enregistré dans Sauvegarde.d.choix = { relais: 'coupe' | 'detour', hesitationRelais: secondes } — les missions suivantes le liront.
  function decide(c, hesite) {
    if (RT.choix) return; RT.choix = c; RT.hesite = hesite; RT.tFin = 0;
    const M = Missions, P = Particules, J = Joueur; Interface.tais(); Sons.joue('special'); P.anneau(RT.relais, SOL - 60, 90, c === 'couper' ? NACRE : AMBRE, .7);
    if (c === 'couper') { Interface.dit('ARIA', 'Coupé. Onze lits sur batterie, quatre minutes. Je compte avec eux.', 3); Interface.dit('SOLAL', 'Compte vite.', 1.6); }
    else { M.t += 90; J.score += 1000; P.texte(J.x, J.y - 90, 'DISPENSAIRE ÉPARGNÉ +1000', AMBRE, 15); Interface.dit('SOLAL', 'Par l\'écluse. On dérive le courant d\'abord.', 2.4); Interface.dit('ARIA', 'Quatre-vingt-dix secondes de plus. Je note que tu les as payées.', 3); }
    try { const d = Sauvegarde.d; d.choix = d.choix || {}; d.choix.relais = c === 'couper' ? 'coupe' : 'detour'; d.choix.hesitationRelais = +hesite.toFixed(1); if (!(Jeu.auto && !Jeu.ecritEnAuto)) Sauvegarde.ecrit(); } catch (err) { }
  }
  function grandSaut() {
    const J = Joueur;
    RT.tGrand = 0; Monde.ralenti(.3, 2.3); Monde.secousse(.35); Interface.tais(); Sons.joue('special');
    Particules.anneau(J.x, J.y - 20, 80, NACRE, .6);
  }

  // ───────── dessin de la mission, dans le repère monde (derrière les personnages) ─────────
  const O_AIDE = { taille: 8.5, graisse: 800, esp: 1.6, couleur: '#ffe2a0', ombre: 'rgba(8,6,26,.9)', epOmbre: 2.6 }, O_AIDE2 = { taille: 8.5, graisse: 800, esp: 1.6, couleur: NACRE, ombre: 'rgba(8,6,26,.9)', epOmbre: 2.6 };
  const O_GAZ = { taille: 8, graisse: 800, esp: 1.4, couleur: NACRE, ombre: 'rgba(8,6,26,.9)', epOmbre: 2.4 };
  const O_PONT = { taille: 6.4, graisse: 800, esp: 1.2, couleur: '#fff2d0' }, O_GAB = { taille: 5.6, graisse: 800, esp: 1, couleur: '#1b1830' };
  function chevron(c, x, y, r, haut, col, a) {
    const k = haut ? -1 : 1;
    c.globalAlpha = a; c.strokeStyle = 'rgba(8,6,26,.8)'; c.lineWidth = 3.6; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(x - r, y - k * r * .5); c.lineTo(x, y + k * r * .5); c.lineTo(x + r, y - k * r * .5); c.stroke();
    c.strokeStyle = col; c.lineWidth = 2; c.stroke(); c.globalAlpha = 1;
  }
  function dessineObstacle(c, o, t) {
    const D = Dessin, x = o.x, y = o.y;
    if (o.casse > 0) {              // heurté : il reste les montants (portique) ou rien (barrière emportée)
      if (o.type === 'haut') { c.fillStyle = '#211f3a'; c.fillRect(x - 13, y - 108, 3, 108); c.fillRect(x + 10, y - 108, 3, 108); c.fillRect(x - 17, y - 110, 34, 4); c.fillStyle = '#e6c860'; D.poly(c, [x - 13, y - 100, x - 4, y - 100, x - 9, y - 84, x - 13, y - 88]); c.fill(); }
      return;
    }
    if (o.type === 'bas') {
      if (o.v === 0) {            // barrière de la Brigade : cadre gris, bandeau rayé, feu qui bat
        c.fillStyle = '#23213a'; c.fillRect(x - 15, y - 20, 2, 20); c.fillRect(x + 13, y - 20, 2, 20); D.poly(c, [x - 19, y, x - 14, y - 4, x - 10, y]); c.fill(); D.poly(c, [x + 19, y, x + 14, y - 4, x + 10, y]); c.fill();
        c.fillStyle = '#d8d2c4'; c.fillRect(x - 15, y - 21, 30, 9); c.fillStyle = '#ff5a36'; for (let i = 0; i < 4; i++) D.poly(c, [x - 15 + i * 8, y - 12, x - 11 + i * 8, y - 21, x - 7 + i * 8, y - 21, x - 11 + i * 8, y - 12]), c.fill();
        c.fillStyle = '#8f8a99'; c.fillRect(x - 15, y - 9, 30, 1.6);
      } else if (o.v === 1) {     // bloc de béton
        c.fillStyle = '#5d5a82'; D.poly(c, [x - 17, y, x - 13, y - 9, x - 8, y - 20, x + 8, y - 20, x + 13, y - 9, x + 17, y]); c.fill();
        c.fillStyle = '#8d8ab4'; D.poly(c, [x - 8, y - 20, x + 8, y - 20, x + 9, y - 17.6, x - 9, y - 17.6]); c.fill(); c.fillStyle = '#3a385c'; D.poly(c, [x + 8, y - 20, x + 13, y - 9, x + 17, y, x + 11, y, x + 5, y - 17.6]); c.fill();
        c.fillStyle = AMBRE; D.poly(c, [x - 11, y - 8, x - 7, y - 14, x - 2, y - 14, x - 6, y - 8]); c.fill(); D.poly(c, [x - 1, y - 8, x + 3, y - 14, x + 8, y - 14, x + 4, y - 8]); c.fill();
      } else {                    // caisses de l'éclusier
        c.fillStyle = '#4a3a50'; c.fillRect(x - 16, y - 13, 18, 13); c.fillRect(x - 2, y - 21, 17, 21); c.fillStyle = '#6e566a'; c.fillRect(x - 16, y - 13, 18, 1.6); c.fillRect(x - 2, y - 21, 17, 1.6);
        c.fillStyle = '#2c2238'; c.fillRect(x - 8, y - 13, 1, 13); c.fillRect(x + 6, y - 21, 1, 21); c.fillRect(x - 2, y - 11, 17, 1);
      }
      const b = .5 + .5 * Math.sin(t * 9 + x); Lumiere.halo(x, y - 24, 6 + b * 4, AMBRE, .5 + b * .4); c.fillStyle = b > .5 ? '#fff0c0' : AMBRE; c.fillRect(x - 1.6, y - 25.4, 3.2, 3.2);
      chevron(c, x, y - 36 - Math.sin(t * 6) * 2, 6, true, AMBRE, .95);
      if (RT.nBas <= 2 && o.vu) D.texte(c, 'SAUT', x, y - 50, O_AIDE);
    } else {                      // portique de gabarit : rien ne passe debout
      c.fillStyle = '#211f3a'; c.fillRect(x - 13, y - 108, 3, 108); c.fillRect(x + 10, y - 108, 3, 108); c.fillStyle = '#6a66a0'; c.fillRect(x - 13, y - 108, 1, 108); c.fillRect(x + 10, y - 108, 1, 108);
      c.fillStyle = '#211f3a'; c.fillRect(x - 17, y - 110, 34, 4);
      c.fillStyle = '#e6c860'; c.fillRect(x - 16, y - 100, 32, 56); c.fillStyle = '#1b1830';
      for (let i = 0; i < 5; i++) D.poly(c, [x - 16, y - 100 + i * 12, x + 16, y - 108 + i * 12 + 14, x + 16, y - 108 + i * 12 + 20, x - 16, y - 94 + i * 12]), c.fill();
      c.fillStyle = '#e6c860'; c.fillRect(x - 13, y - 82, 26, 12); D.texte(c, '1,10 m', x, y - 75.6, O_GAB);
      c.fillStyle = '#211f3a'; c.fillRect(x - 17, y - 46, 34, 3.4); c.fillStyle = NACRE; c.fillRect(x - 15, y - 43.4, 30, 1.3);
      Lumiere.halo(x, y - 42, 20, NACRE, .5, 6);
      chevron(c, x, y - 30 + Math.sin(t * 6) * 2, 6, false, NACRE, .95); chevron(c, x, y - 22 + Math.sin(t * 6) * 2, 6, false, NACRE, .6);
      if (RT.nHaut <= 2 && o.vu) D.texte(c, 'ESQUIVE', x, y - 10, O_AIDE2);
    }
  }
  function dessineMonde(c, t) {
    const J = Joueur, D = Dessin, L = Lumiere, C = Monde.cam, lv = Monde.largeurVue(), x0 = C.x - 60, x1 = C.x + lv + 60, s = RT.s;
    // à partir de la meute, la Brigade balaie le ciel : faisceaux lointains derrière les toits
    if (Missions.i === 3) {
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 3; i++) { const bx = C.x + lv * (.16 + .34 * i) - ((C.x * .12) % 90), a = -1.57 + Math.sin(t * (.5 + i * .13) + i * 2.1) * .5; Decors.faisceau(c, bx, SOL - 70, a, 230, .07, '#c8d6ff', .16); }
      c.restore();
    }
    // rampes : coin de tôle, chevrons d'ambre qui courent vers le haut
    for (const r of RT.rampes) {
      if (r.x1 < x0 || r.x0 > x1) continue;
      c.save(); c.beginPath(); c.moveTo(r.x0, SOL); for (let k = 1; k <= 8; k++) { const u = k / 8; c.lineTo(r.x0 + r.l * u, SOL - r.h * u * u); } c.lineTo(r.x1, SOL); c.closePath();
      c.fillStyle = '#15142c'; c.fill(); c.clip();
      c.fillStyle = '#d2ae4c'; for (let x = r.x0 - 20; x < r.x1; x += 16) D.poly(c, [x, SOL, x + 14, SOL - 26, x + 19, SOL - 26, x + 5, SOL]), c.fill();
      c.fillStyle = 'rgba(12,10,36,.5)'; c.fillRect(r.x1 - 3, SOL - r.h, 3, r.h); c.restore();
      c.strokeStyle = '#d6d3f6'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(r.x0, SOL); for (let k = 1; k <= 8; k++) { const u = k / 8; c.lineTo(r.x0 + r.l * u, SOL - r.h * u * u); } c.stroke();
      for (let k = 0; k < 3; k++) { const u = ((t * 1.6 + k / 3) % 1), w = .25 + u * .7, px = r.x0 + r.l * w, py = SOL - r.h * w * w - 10; c.save(); c.translate(px, py); c.rotate(1.57 - Math.atan2(2 * r.h * w, r.l)); chevron(c, 0, 0, 4.4, true, AMBRE, .35 + .65 * Math.sin(u * U.PI)); c.restore(); }
      c.fillStyle = '#17162e'; c.fillRect(r.x1 - 2, SOL - r.h - 12, 2, 12); L.halo(r.x1 - 1, SOL - r.h - 13, 10, AMBRE, .5 + .3 * Math.sin(t * 8));
      if (RT.nRampe < 2 && !r.grand && r.x0 - J.x < 420 && r.x0 > J.x) D.texte(c, 'RAMPE', r.x0 + r.l * .6, SOL - 58, O_AIDE);
    }
    // le pont tournant : tablier parti de côté (il ne reste que son amorce), feux rouges, panneau
    const G = RT.grand;
    if (G && G.x + G.l + 200 > x0 && G.x - 300 < x1) {
      const b = Math.sin(t * 10) > 0;
      c.fillStyle = '#1f3a40'; c.fillRect(G.x + G.l - 46, SOL - 4, 46, 9); c.fillStyle = '#58a894'; c.fillRect(G.x + G.l - 46, SOL - 4, 46, 1.2);
      c.strokeStyle = '#2c6e62'; c.lineWidth = 1.6; c.beginPath(); for (let x = G.x + G.l - 44; x < G.x + G.l - 4; x += 14) { c.moveTo(x, SOL - 4); c.lineTo(x + 7, SOL - 22); c.lineTo(x + 14, SOL - 4); } c.moveTo(G.x + G.l - 44, SOL - 22); c.lineTo(G.x + G.l, SOL - 22); c.stroke();
      for (const px of [G.x - 140, G.x + G.l + 60]) {
        c.fillStyle = '#17162e'; c.fillRect(px - 1.4, SOL - 70, 2.8, 70); c.fillStyle = '#b5241c'; D.rrect(c, px - 26, SOL - 92, 52, 22, 2); c.fill(); c.fillStyle = '#fff2d0'; c.fillRect(px - 26, SOL - 92, 52, 1);
        D.texte(c, 'PONT TOURNANT', px, SOL - 84.6, O_PONT); D.texte(c, 'OUVERT', px, SOL - 76.4, O_PONT);
        c.fillStyle = b ? '#ff5040' : '#5a1c1c'; D.disque(c, px - 20, SOL - 98, 2.6); c.fill(); c.fillStyle = b ? '#5a1c1c' : '#ff5040'; D.disque(c, px + 20, SOL - 98, 2.6); c.fill();
        L.halo(px + (b ? -20 : 20), SOL - 98, 13, '#ff3a2b', .9);
      }
      // les projecteurs des drones dessinent des cercles sur l'eau noire
      const a = RT.tGrand >= 0 ? 1 : U.borne(1 - (G.x - J.x) / 1500, 0, .75);
      if (a > 0) {
        c.save(); c.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 4; i++) {
          const px = G.x + G.l * (.14 + .24 * i) + Math.cos(t * 1.5 + i * 1.9) * 34, py = SOL + 62 + Math.sin(t * 1.5 + i * 1.9) * 9, ox = px + (i - 1.5) * 90 + Math.sin(t * .7 + i) * 30, oy = C.y - 20;
          Decors.faisceau(c, ox, oy, Math.atan2(py - oy, px - ox), Math.hypot(px - ox, py - oy), .075, '#d6e4ff', .17 * a);
          L.halo(px, py, 46, '#d6e4ff', .8 * a, 10); L.halo(px, py, 20, '#ffffff', .5 * a, 4.4); c.strokeStyle = 'rgba(214,228,255,' + (.5 * a) + ')'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(px, py, 38, 8, 0, 0, U.TAU); c.stroke();
        }
        c.restore();
      }
    }
    // le relais : pylône de la Régie, anneaux de nacre qui montent
    if (RT.relais < x1 + 100) {
      const x = RT.relais;
      c.fillStyle = '#1b1a36'; D.poly(c, [x - 9, SOL, x - 3.4, SOL - 118, x + 3.4, SOL - 118, x + 9, SOL]); c.fill(); c.fillStyle = '#5c588c'; D.poly(c, [x - 9, SOL, x - 3.4, SOL - 118, x - 1.4, SOL - 118, x - 5, SOL]); c.fill();
      c.fillStyle = '#1b1a36'; c.fillRect(x - 13, SOL - 20, 26, 20); c.fillStyle = NACRE; c.fillRect(x - 9, SOL - 15, 18, 2.4);
      for (let k = 0; k < 3; k++) { const u = ((t * .6 + k / 3) % 1); c.strokeStyle = U.alpha(NACRE, .8 * (1 - u)); c.lineWidth = 1.4; c.beginPath(); c.ellipse(x, SOL - 30 - u * 86, 13 - u * 6, 3.4 - u * 1.4, 0, 0, U.TAU); c.stroke(); }
      L.halo(x, SOL - 120, 26 + 5 * Math.sin(t * 5), NACRE, .9); L.halo(x, SOL - 60, 44, '#5cecff', .35);
    }
    // obstacles ; ce qui arrive dans la seconde est ANNONCÉ par un pictogramme au-dessus de la route, aux deux tiers de l'écran
    // (jamais au bord droit ni près des boutons) : chevron d'ambre vers le haut = SAUT, chevrons de nacre vers le bas = ESQUIVE
    let an = null, anD = 1e9, anB = false;
    for (const o of RT.obs) {
      if (o.x > x1 + 460) break; if (o.x < x0) continue;
      if (o.x <= x1) dessineObstacle(c, o, t);
      if (!o.fait && o.x > J.x + 150 && o.x - J.x < anD) { an = o; anD = o.x - J.x; anB = o.type === 'bas'; }
    }
    for (const q of RT.trous) if (q.genre === 'ecluse' && q.x > J.x && q.x - J.x < 640) { chevron(c, q.x + q.l / 2, SOL - 44 - Math.sin(t * 6) * 2, 7, true, AMBRE, .95); if (q.x - J.x > 150 && q.x - J.x < anD) { an = q; anD = q.x - J.x; anB = true; } }
    if (an && anD < 640 && J.vivant && !RT.arrive) {
      const u = U.borne(1 - (anD - 150) / 490, 0, 1), ax = C.x + lv * .66, ay = SOL - 132, col = anB ? AMBRE : NACRE, cl = Math.sin(t * 20) > -.4 ? 1 : .55, r = 13 + 3 * u;
      c.globalAlpha = (.55 + .45 * u) * cl; c.fillStyle = 'rgba(8,6,26,.72)'; D.poly(c, [ax, ay - r - 3, ax + r + 3, ay, ax, ay + r + 3, ax - r - 3, ay]); c.fill();
      c.strokeStyle = col; c.lineWidth = 1.4; c.stroke(); c.globalAlpha = 1;
      if (anB) chevron(c, ax, ay - 1 - 2 * Math.sin(t * 9), 6.5, true, col, cl); else { chevron(c, ax, ay - 4 + 2 * Math.sin(t * 9), 6, false, col, cl); chevron(c, ax, ay + 3 + 2 * Math.sin(t * 9), 6, false, col, cl * .7); }
      D.texte(c, anB ? 'SAUT' : 'ESQUIVE', ax, ay + r + 12, anB ? O_AIDE : O_AIDE2);
      c.fillStyle = 'rgba(8,6,26,.6)'; c.fillRect(ax - 20, ay + r + 18, 40, 2.4); c.fillStyle = col; c.fillRect(ax - 20, ay + r + 18, 40 * u, 2.4);
    }
    for (const q of RT.epaves) { if (!q.on) continue; Moto.epave(c, q.x, q.y, q.rot, Moto.PAL.brigade, q.x / 10, q.genre === 1); L.halo(q.x, q.y - 16, 22, '#ff8a2a', q.genre ? .7 : .35); }
    // mines du Fourgon : tambour qui roule, feu d'ambre qui bat
    for (const q of RT.mines) {
      if (!q.on) continue; const b = Math.sin(t * 18 + q.x * .1) > 0, a = q.x * .12;
      c.fillStyle = '#211f2e'; c.beginPath(); c.arc(q.x, q.y, 6.4, 0, U.TAU); c.fill(); c.fillStyle = '#514e69'; c.beginPath(); c.arc(q.x, q.y, 6.4, a, a + 1.2); c.lineTo(q.x, q.y); c.fill(); c.beginPath(); c.arc(q.x, q.y, 6.4, a + 3.14, a + 4.34); c.lineTo(q.x, q.y); c.fill();
      c.fillStyle = b ? '#fff0c0' : AMBRE; c.fillRect(q.x - 1.8, q.y - 1.8, 3.6, 3.6); L.halo(q.x, q.y, b ? 15 : 9, AMBRE, .8);
      if (q.sol && q.x > J.x) chevron(c, q.x, q.y - 20 - Math.sin(t * 8) * 2, 5, true, AMBRE, .9);
    }
    // charge du Fourgon : bande rouge au sol, de son pare-buffle jusque devant le héros (rouge = on ne pare pas : ESQUIVE ou plein gaz)
    { const e = RT.boss; if (e && !e.mort && (e.m.act === 'charge' || e.m.act === 'lance')) {
      const u = e.m.act === 'lance' ? 1 : Math.min(1, e.m.tAct / .9), xa = e.x + 90, xb = J.x + 50, cl = Math.sin(t * 34) > 0;
      c.fillStyle = U.alpha('#ff3a2b', .16 + .3 * u); c.fillRect(xa, SOL - 1, xb - xa, 5); c.fillStyle = cl && u > .7 ? '#ffffff' : '#ff3a2b'; c.fillRect(xa, SOL - 2, (xb - xa) * u, 1.6);
      for (let k = 0; k < 4; k++) { const hx = xa + ((t * 160 + k * 46) % Math.max(20, xb - xa)); c.save(); c.translate(hx, SOL - 14); c.rotate(-1.57); chevron(c, 0, 0, 4.6, false, '#ff3a2b', .5 + .5 * u); c.restore(); }
      L.halo((xa + xb) / 2, SOL + 2, (xb - xa) * .5, '#ff3a2b', .3 + .4 * u, 8);
    } }
    // ferraille et soins
    for (const p of RT.pieces) {
      if (p.x > x1) break; if (p.pris || p.x < x0) continue;
      const y = p.y + Math.sin(t * 4 + p.x * .05) * 1.6;
      if (p.soin) { D.rrect(c, p.x - 5, y - 5, 10, 10, 2.4); c.fillStyle = '#eafff4'; c.fill(); c.fillStyle = '#19c37d'; c.fillRect(p.x - 1.2, y - 3.2, 2.4, 6.4); c.fillRect(p.x - 3.2, y - 1.2, 6.4, 2.4); L.halo(p.x, y, 16, '#3dffa8', .7); }
      else { const k = .35 + .65 * Math.abs(Math.sin(t * 3.4 + p.x * .02)); c.fillStyle = '#ffd66a'; c.beginPath(); c.moveTo(p.x, y - 4); c.lineTo(p.x + 3.4 * k, y); c.lineTo(p.x, y + 4); c.lineTo(p.x - 3.4 * k, y); c.closePath(); c.fill(); c.fillStyle = '#fff6cf'; c.fillRect(p.x - .7 * k, y - 2, 1.2 * k, 2); L.halo(p.x, y, 8, '#ffc94a', .45); }
    }
    // frappes des Veilleurs : la marque se referme, puis le trait tombe
    for (const f of RT.fr) {
      if (!f.on) continue; const u = Math.min(1, f.t / DELAI);
      if (f.t < DELAI) {
        const cl = u > .8 ? (Math.sin(t * 40) > 0 ? '#ffffff' : '#ff3a2b') : ORANGE;
        c.strokeStyle = cl; c.lineWidth = 1.6; c.beginPath(); c.ellipse(f.x, f.y + 4, 30, 6.4, 0, 0, U.TAU); c.stroke();
        c.fillStyle = U.alpha('#ff5a36', .18 + .3 * u); c.beginPath(); c.ellipse(f.x, f.y + 4, 30 * u, 6.4 * u, 0, 0, U.TAU); c.fill();
        c.strokeStyle = U.alpha('#ff8a2a', .25 + .5 * u); c.lineWidth = 1; c.setLineDash([4, 5]); c.beginPath(); c.moveTo(f.ex, f.ey); c.lineTo(f.x, f.y); c.stroke(); c.setLineDash([]);
        L.halo(f.x, f.y + 3, 34, '#ff5a36', .3 + .5 * u, 9);
      } else { const k = 1 - (f.t - DELAI) / .22; L.rayon(f.ex, f.ey, f.x, f.y, 5 * k + 1, '#ffb060', k, true); L.halo(f.x, f.y, 50 * k, '#ffd0a0', k); }
    }
    // la machine du héros : phare, feu arrière, traînée de nacre, gerbe d'eau, reflet dans l'eau, filets de vitesse
    if (J.vivant) {
      const y = J.y + RT.dy, p = Moto.point(J.x, y, s, 31, -25.6), px = p[0], py = p[1];
      c.save(); c.globalCompositeOperation = 'lighter'; Decors.faisceau(c, px, py, s.tang + .1, 170, .16, '#fff2d0', .2); c.restore();
      L.halo(px, py, 10, '#fff2d0', .9); Decors.refletLumiere(px + 70, SOL - 6, 44, '#fff2d0', .5);
      // feu arrière et traînée de NACRE (la lumière d'ARIA — jamais rouge : le rouge, c'est l'imparable), d'autant plus longue qu'on roule vite
      const q = Moto.point(J.x, y, s, -33, -26.4), k = RT.v / VMAX, g = RT.gaz;
      L.halo(q[0], q[1], 6, '#5cecff', .8); L.rayon(q[0], q[1], q[0] - 14 - 30 * k - 46 * g, q[1] + 1, 1.5 + g, NACRE, .16 + .2 * k + .2 * g, false);
      if (g > .3) L.rayon(q[0] - 4, q[1] + 6, q[0] - 30 - 50 * g, q[1] + 7, 1, '#5cecff', .3 * g, false);
      L.halo(J.x + 20, SOL + 52, 30, '#fff2d0', .22, 5);
      if (J.auSol && RT.v > 60) Moto.gerbe(c, J.x - 24, SOL, U.borne((RT.v - 200) / 360, 0, 1), t);
      // filets de vitesse : toujours un peu, nettement plus à plein gaz ; légèrement penchés avec la machine
      const a = U.borne((RT.v - 380) / 180, 0, 1) * .5 + g * .5 + (RT.tGrand >= 0 ? .5 : 0);
      if (a > .02) { c.strokeStyle = 'rgba(214,236,255,' + (.5 * Math.min(1, a)) + ')'; c.lineWidth = .9; c.beginPath(); const n = 10 + ((g * 9) | 0); for (let i = 0; i < n; i++) { const sx = C.x + lv + 60 - ((t * (1100 + i * 90) + i * 211) % (lv + 220)), sy = C.y + 82 + ((i * 53) % 170), l = (26 + i * 5) * (1 + g * 1.4); c.moveTo(sx, sy); c.lineTo(sx + l, sy - l * RT.roulis * 2); } c.stroke(); }
      if (g > .5 && RT.tGrand < 0) D.texte(c, 'PLEIN GAZ  ×1,5', J.x - 66, SOL - 76, O_GAZ);
    }
  }

  // ───────── les quatre séquences ─────────
  const LIEUX = ['Canal Saint-Martin · quai de Jemmapes · 19 h 58', 'Canal Saint-Martin · écluses des Récollets · 19 h 59', 'Canal Saint-Martin · voûte du Temple · 20 h 00', 'Canal Saint-Martin · pont tournant · 20 h 01'];
  const M1 = '........f...b.....f..b....h...f..h...b..h..f.R.....b..h..b...f.b.h...P..........b..h.b..R.....f..b.h..b...h..f..';
  const M2 = '....f..E...b..f.E..h....R.....b.h..E..f..P..........E..b.b..h..R.....f.E.E..h.b..f..R.....b.h..E...b..h..f.E....f...';
  const M3 = '....f.b..h..b...R.....h.h..b.b..f.h..b..R.....b.h.b..h..f..b..h.h..R.....b..h.b..f.h..b.b..h..R.....s.b..h..b.h..f..b..h...';
  // le pont : mise en jambes, puis la longue ligne droite du Fourgon (peu d'obstacles : il lâche les siens), puis ARIA tient les gaz jusqu'au tablier
  const X_BOSS = 15;
  const M4 = '....f..b..h.f...' + '........b........h.......f.......b.......h........b.......f......h.......b........h......f.......b.......h........b......f......h.......b.....s...' + '.....f...f...f...f..G...........';
  const ou = (m, ch, k) => { let i = -1; for (let n = 0; n <= (k || 0); n++) i = m.indexOf(ch, i + 1); return i; };
  // renforts de route vide, par séquence (tirés à tour de rôle)
  const RENFORTS = [
    [[der()], [dev()], fre(2), [dev(), der()]],
    [[vei()], [dev(), der()], fre(3), [vei(0, 1), dev()]],
    [[bel()], fre(3), [dev(), der()], [dev(0, R2), bel()]],
    [[dev(), der()], fre(3), [bel(), dev()]]
  ];
  Missions.def('m02', {
    nom: 'Voltigeur', lieu: LIEUX[0], decor: 'canal', perso: 'solal', musique: 'canal', degatsEnnemis: 1.1,
    armes: (U.params.armes ? String(U.params.armes).split(',') : ['moineau', 'parapluie']).filter(id => Armes.liste[id]),
    chaque, dessineMonde, debut(M) { prepare(M); Joueur.viseLibre = !U.params.sansvise; },      // (moteur, tour 3) en selle, la manette accélère et freine : le héros vise devant et derrière quel que soit le pouce
    etatEssai() { const e = RT.boss; return { v: Math.round(RT.v), gaz: +RT.gaz.toFixed(2), sansCible: RT.tJeu ? +(100 * RT.sansCible / RT.tJeu).toFixed(1) : 0, boss: e ? { pv: Math.round(e.pv), ph: e.m.ph, act: e.m.act, x: Math.round((e.x - Monde.cam.x) * Ecran.ZM) } : null, tBoss: +RT.tBoss.toFixed(1), arrive: RT.arrive, choix: RT.choix, creux: RT.creux, hx: Math.round((Joueur.x - Monde.cam.x) * Ecran.ZM) }; },
    sequences: [
      construit(M1, {
        id: 'quai', lieu: LIEUX[0], panneau: 'QUAI DE JEMMAPES',
        vagues: [V('eclaireur', 9, der()), V('paire', 26, der(), dev(1.2)), VR('essaim', 40, fre(3)), V('trois', 52, dev(), der(.8), dev(1.6)),
          V('nuee', 66, fre(3), der(1.5)), VR('tenaille', 80, dev(), der(.6), fre(2, 2)), V('serre', 94, der(0, R2), dev(1), dev(2))],
        dialogues: [
          { quand: { debut: true }, qui: 'ARIA', texte: 'Moto de service de la Brigade. Déverrouillée. De rien.', duree: 2.6 },
          { quand: { x: 5.5 * DEMI }, qui: 'ARIA', texte: 'Manette : accélérer, freiner. Plein gaz, ta série tient et la ferraille vaut plus.', duree: 3.2 },
          { quand: { x: 9.5 * DEMI }, qui: 'ARIA', texte: 'Derrière toi. Tu vises tout seul, devant comme derrière : pilote.', duree: 2.8 },
          { quand: { x: (ou(M1, 'R') - 3.5) * DEMI }, qui: 'ARIA', texte: 'Rampe. Elle te lance toute seule.', duree: 2 },
          O({ x: 41 * DEMI }, 'ARIA', 'Frelons. Ils piquent l\'un après l\'autre : abats-les avant, ou couche la machine.'),
          O({ x: 74 * DEMI }, 'ARIA', 'Tu conduis exactement comme dans ton dossier. C\'était marqué « à surveiller ».'),
          O({ x: (ou(M1, 'P') - 4) * DEMI }, 'ARIA', 'Passerelle de fer. Prends la rampe : en haut, personne ne t\'attend.')
        ],
        evenements: [{ quand: { x: (ou(M1, 'R') + 1) * DEMI }, fait() { RT.nRampe = 2; } }]
      }),
      construit(M2, {
        id: 'ecluses', lieu: LIEUX[1], panneau: 'ÉCLUSES DES RÉCOLLETS',
        vagues: [V('veille', 4, vei()), V('paire', 20, der(), vei(1.5, 1)), VR('nuee', 32, fre(4), dev(1.5)), V('tenaille', 46, der(), dev(.8), vei(2)),
          VR('ciel', 60, vei(), vei(1, 1), fre(3, 2)), V('serre', 74, der(0, R2), dev(1), fre(2, 2.5)), VR('meute', 88, dev(), dev(.7), der(1.4), vei(2.5)), V('queue', 102, fre(4), der(1, R2))],
        dialogues: [
          { quand: { debut: true }, qui: 'ARIA', texte: 'Écluses des Récollets. Le quai est coupé : saute les passes.', duree: 2.6 },
          { quand: { x: 6 * DEMI }, qui: 'ARIA', texte: 'Veilleur. Il marque le sol : n\'y sois pas quand il frappe.', duree: 3 },
          H({ x: 33 * DEMI }, 'ARIA', 'Le relais alimente aussi le dispensaire de la rue Bichat. Onze lits. Quatre minutes de batterie de secours.'),
          O({ x: 56 * DEMI }, 'SOLAL', 'Et si je fais le tour ?'),
          O({ x: 59 * DEMI }, 'ARIA', 'Tu perds 90 secondes. Tu choisiras devant le relais. Pas avant.')
        ]
      }),
      construit(M3, {
        id: 'voute', lieu: LIEUX[2], voute: true,
        vagues: [V('contact', 3, bel(), der(1.5)), V('tenaille', 17, dev(), der(.8), fre(3, 2)), VR('rafale', 30, der(0, R2), bel(1.5), dev(2.5)), V('essaim', 43, fre(5), vei(2)),
          VR('meute', 56, bel(), dev(.6, R2), der(1.6), dev(2.4)), V('haut', 70, vei(), vei(.8, 1), bel(2), fre(2, 3)), VR('queue', 84, der(0, R2), dev(.8, R2), bel(2.4)),
          V('nasse', 98, fre(4), dev(1), der(1.8)), V('fin', 112, dev(), der(.6), bel(1.6))],
        dialogues: [
          H({ debut: true }, 'ARIA', 'Voûte du Temple. Deux kilomètres sous la ville. Ils ont compris où tu vas.'),
          H({ x: 5 * DEMI }, 'ARIA', 'Celui-là vient au contact. Bras levé : saute — ou freine, il passera devant.'),
          O({ x: 58 * DEMI }, 'SOLAL', 'Combien ?'),
          O({ x: 60 * DEMI }, 'ARIA', 'Assez pour que je ne te le dise pas.'),
          O({ x: 106 * DEMI }, 'ARIA', 'Le dispensaire vient de passer sur batterie. Je te dirai le temps qu\'il reste quand tu auras besoin de le savoir.')
        ]
      }),
      construit(M4, {
        id: 'pont', lieu: LIEUX[3], panneau: 'GRANGE-AUX-BELLES',
        vagues: [Object.assign(V('garde', 3, der(), dev(.8), fre(2, 1.5)), { reprise: true }), V('chute', ou(M4, 'G') - 13, der(), der(.5), dev(1))],
        dialogues: [
          H({ debut: true }, 'ARIA', 'Pont tournant de la Grange-aux-Belles. La Brigade l\'ouvre. Deux minutes de batterie.'),
          { quand: { x: (ou(M4, 'G') - 11) * DEMI }, qui: 'ARIA', texte: 'C\'est maintenant. Je tiens les gaz. Ne touche à rien.', duree: 3, fait: null }
        ]
      })
    ]
  });

  // ── écran du choix C1 : deux gestes, et le temps d'hésitation qui s'affiche (ARIA le note), comme devant Valcourt ──
  const T1 = { taille: 17, graisse: 700, esp: 4, couleur: '#f4f0ff' }, T2 = { taille: 11, graisse: 500, esp: 1, couleur: '#8ff3ff' }, TB = { taille: 14, graisse: 700, esp: 3, couleur: '#0a0720' },
    TS = { taille: 11, graisse: 600, esp: .4, couleur: 'rgba(10,7,32,.86)' }, TH = { taille: 11, graisse: 600, esp: 1.6, couleur: 'rgba(200,205,235,.8)' };
  function boutons(L) { const l = Math.min(250, L * .31), e = 26; return [L / 2 - e / 2 - l, 128, l, 84, L / 2 + e / 2, 128, l, 84]; }
  Ecrans.def('choix-m02', {
    pause: true, delaiTouche: .6,
    dessine(c, L, H, t) {
      const D = Dessin, a = Math.min(1, t * 2.5), B = boutons(L);
      c.save(); c.globalAlpha = a;
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(8,6,22,.88)'); g.addColorStop(.7, 'rgba(8,6,22,.6)'); g.addColorStop(1, 'rgba(8,6,22,.3)'); c.fillStyle = g; c.fillRect(0, 0, L, H);
      D.texte(c, 'LE RELAIS DES RÉCOLLETS', L / 2, 62, T1);
      D.texte(c, 'ARIA — « Il alimente aussi le dispensaire de la rue Bichat. Onze lits. »', L / 2, 92, T2);
      for (let k = 0; k < 2; k++) {
        const x = B[k * 4], y = B[k * 4 + 1], l = B[k * 4 + 2], h = B[k * 4 + 3], col = k ? AMBRE : NACRE, p = .5 + .5 * Math.sin(t * 3 + k * 2);
        c.fillStyle = U.alpha(col, .16 + .08 * p); c.fillRect(x - 5, y - 5, l + 10, h + 10);
        D.poly(c, [x + 10, y, x + l, y, x + l, y + h - 10, x + l - 10, y + h, x, y + h, x, y + 10]); c.fillStyle = col; c.fill();
        D.poly(c, [x + 10, y, x + l, y, x + l, y + 6, x + 4, y + 6]); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill();
        D.texte(c, k ? 'FAIRE LE TOUR' : 'COUPER', x + l / 2, y + 30, TB);
        D.texte(c, k ? 'Dériver par l\'écluse d\'abord.' : 'Maintenant. Le dispensaire', x + l / 2, y + 52, TS);
        D.texte(c, k ? '90 secondes de plus au chrono.' : 'passe sur batterie : 4 minutes.', x + l / 2, y + 66, TS);
      }
      D.texte(c, 'HÉSITATION  ' + t.toFixed(1).replace('.', ',') + ' s', L / 2, 240, TH);
      c.restore();
    },
    touche(x, y, o) {
      const B = boutons(Ecran.L), sm = Ecrans.sommet(), t = sm ? sm.t : 0;
      for (let k = 0; k < 2; k++) if (x >= B[k * 4] && x <= B[k * 4] + B[k * 4 + 2] && y >= B[k * 4 + 1] && y <= B[k * 4 + 1] + B[k * 4 + 3]) { Ecrans.ferme(); decide(k ? 'detour' : 'couper', t); return true; }
      return true;
    }
  });
})();
