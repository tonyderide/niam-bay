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
    troncons: [], fr: [], vGrand: 540, nBas: 0, nHaut: 0, nRampe: 0, tGrand: -1, grand: null, tVent: 0, tDit: 0, relais: 0, tRelais: 0, tRase: 0 };
  for (let i = 0; i < 6; i++) RT.fr.push({ on: false, x: 0, y: 0, t: 0, e: null, ex: 0, ey: 0 });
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
        const deco = []; for (let lx = Math.ceil((x + 34) / 480) * 480; lx < x + l - 34; lx += 480) deco.push(['lampadaire', lx - x]);
        if (o.panneau && k++ === 0) deco.push(['panneau', 330, { texte: o.panneau }]);
        terrain.push({ x, l, deco }); x += l;
      }
    };
    trous.sort((p, q) => p.x - q.x);
    for (const t of trous) { dalle(a, t.x); a = t.x + t.l; }
    dalle(a, lon);
    for (const f of fines) terrain.push({ x: f.x, l: f.l, y: 240, fine: true });
    return Object.assign({ longueur: lon, depart: 70, terrain, _obs: obs, _rampes: rampes, _trous: trous, _pieces: pieces }, o);
  }
  // ennemis d'une vague
  const derriere = (cran, r, opt) => ({ type: 'motard', cote: 'gauche', y: SOL, retard: r || 0, options: Object.assign({ cran: cran || -150 }, opt || {}) });
  const devant = (cran, r, opt) => ({ type: 'motard', cote: 'droite', y: SOL, retard: r || 0, options: Object.assign({ cran: 195 }, opt || {}) });
  const belier = (r) => ({ type: 'motard', cote: 'gauche', y: SOL, retard: r || 0, options: { cran: -170, belier: true } });
  const veilleur = (cran, r) => ({ type: 'veilleur', cote: 'droite', y: SOL - 128, retard: r || 0, options: { cran: (cran || 230) > 255 ? 66 : 112 } });      // juste devant, en hauteur : hors du cône de tir tant qu'on ne lève pas la manette
  const V = (id, demi, ennemis) => ({ id, quand: { x: demi * DEMI }, ennemis });

  function solPlein(x) { for (const p of Monde.plateformes) if (!p.fine && x >= p.x - 2 && x <= p.x + p.l + 2) return p.y; return null; }

  // ───────── ennemis propres à la poursuite ─────────
  const TIR = { vitesse: 600, degats: 9, couleur: ORANGE, rayon: 4.6, portee: 900, son: 'tirEnnemi' };
  // tir dont la vitesse est donnée DANS LE REPÈRE DE LA COURSE : on y ajoute celle du joueur (sinon aucun tir ne rattrape une moto)
  function tirRelatif(x, y, ang, vRel) {
    const vx = RT.v + Math.cos(ang) * vRel, vy = Math.sin(ang) * vRel, v = Math.hypot(vx, vy), a = Math.atan2(vy, vx);
    TIR.vitesse = v; TIR.portee = v * 1.8;
    Tirs.tire(x, y, a, v, TIR.degats, false, TIR); Particules.eclairBouche(x, y, ang, ORANGE, 1.3); Sons.joue('tirEnnemi');
  }
  Ennemis.def('motard', {
    nom: 'Motard de la Brigade', famille: 'A', pv: 60, vol: true, boite: { l: 46, h: 58 }, rayonDessin: 72, masse: 1.6, explose: 1.05,
    score: 150, ferraille: 5, special: 3, entree: .5, lisere: '#ff5a36',
    init(e) { const m = e.m; m.s = Moto.etat(); m.s.t = U.rv() * 9; m.sol = true; m.vy = 0; m.tA = .4 + U.r() * .7; m.ph = U.r() * 6; m.ang = 0; m.n = 0; m.tB = 1.2; m.pB = 0; m.cran0 = m.cran || -150;
      // chacun son cran : derrière on s'échelonne vers l'arrière, devant on reste à gauche des boutons ; au-delà de quatre, le plus ancien décroche
      { let n = 0, vieux = null; for (const q of Ennemis.actifs) if (q !== e && !q.mort && q.def === e.def && !q.m.fuite) { if ((q.m.cran0 > 0) === (m.cran0 > 0) && !q.m.belier === !m.belier) n++; if (!vieux || q.t > vieux.t) vieux = q; }
        m.cran0 = m.cran0 > 0 ? 195 - 58 * Math.min(n, 2) : Math.min(m.cran0, -120) - 62 * Math.min(n, 3) * (m.belier ? 0 : 1); m.cran = m.cran0; if (Ennemis.vivants() > 5 && vieux) vieux.m.fuite = true; }
      e.vx = RT.v + (e.x < Joueur.x ? 190 : -190); e.face = 1; },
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
      if (e.t > 24) m.fuite = true;
      if (m.fuite) { e.etat = ''; s.tire = U.vers(s.tire, 0, 10, dt); e.vx = U.vers(e.vx, RT.v - 260, 3, dt); s.t += dt; s.roue += e.vx * dt / 10; if (e.x < Monde.cam.x - 110) e.mort = true; return; }
      if (m.belier) {
        m.tB -= dt;
        if (m.pB === 0) { m.cran = m.cran0; if (m.tB <= 0 && o.peutAttaquer(e)) m.pB = 1; }
        else if (m.pB === 1) { m.cran = -46; if (Math.abs(J.x - 46 - e.x) < 16) { m.pB = 2; m.tB = .6; e.alerte = 1; Sons.joue('alerte'); } }
        else { m.cran = -42; s.visee = U.mix(-1.5, .5, U.borne(1 - m.tB / .12, 0, 1)); e.alerte = 1;
          if (m.tB <= 0) { if (Math.abs(J.x - e.x) < 58 && J.y > e.y - 34 && J.vivant) { if (J.touche(13, 1, false, null)) { Particules.impact(J.x, J.y - 34, 0, '#ffd9a0', 10); RT.v = Math.min(VMAX + 60, RT.v + 60); } } m.pB = 0; m.tB = 2.3 + U.r(); } }
        s.tire = U.vers(s.tire, m.pB === 2 ? 1 : 0, 16, dt);
      }
      const cible = J.x + m.cran + Math.sin(e.t * .8 + m.ph) * 24;
      e.vx = U.vers(e.vx, RT.v + U.borne((cible - e.x) * 2.4, -240, 290), 5, dt);
      // tir : annonce de 0,6 s, figée les 0,18 dernières
      if (!m.belier) {
        const ang = Math.atan2((J.y - 30) - (e.y - 45.6), J.x - (e.x + 7));
        if (e.etat === 'vise') {
          e.tEtat += dt; if (e.tEtat < .42) m.ang = ang; s.visee = m.ang;
          if (e.tEtat >= .6) { const b = Moto.bouche(e.x, e.y, s); tirRelatif(b[0], b[1], m.ang, 310); s.recul = 1; if (--m.n > 0) e.tEtat = .44; else { e.etat = ''; m.tA = 1.7 + U.r() * 1.3; } }
        } else { m.tA -= dt; if (m.tA <= 0 && m.sol && o.peutAttaquer(e) && Math.abs(J.x - e.x) < 430) { e.etat = 'vise'; e.tEtat = 0; m.n = m.rafale || 1; m.ang = ang; } }
        s.tire = U.vers(s.tire, e.etat === 'vise' ? 1 : 0, 14, dt);
      }
      s.t += dt; s.roue += e.vx * dt / 10; s.comp = U.vers(s.comp, 0, 9, dt); s.recul = U.vers(s.recul, 0, 12, dt);
      s.tang = U.vers(s.tang, m.sol ? U.borne((RT.v - e.vx) * .0006, -.08, .08) : U.borne(m.vy / 1500, -.4, .3), 10, dt);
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
      const tx = J.x + m.cran + Math.sin(e.t * .7 + m.ph) * 16, ty = SOL - 128 + Math.sin(e.t * 1.9 + m.ph) * 6;
      e.vx = U.vers(e.vx, RT.v + U.borne((tx - e.x) * 3, -300, 330), 5, dt); e.vy = U.vers(e.vy, U.borne((ty - e.y) * 4, -220, 220), 6, dt);
      if (m.marque > 0) m.marque -= dt;
      if (e.t > 20) { e.vy = U.vers(e.vy, -260, 3, dt); e.vx = U.vers(e.vx, RT.v + 120, 3, dt); if (e.y < Monde.cam.y - 60) e.mort = true; return; }       // il a fait son temps : il remonte
      m.tA -= dt;
      if (m.tA <= 0 && o.peutAttaquer(e)) {
        const x = J.x + RT.v * DELAI + (U.r() - .5) * 30, sy = solPlein(x);
        if (sy == null || RT.tGrand >= 0) m.tA = .5;
        else { for (const f of RT.fr) if (!f.on) { f.on = true; f.x = x; f.y = sy; f.t = 0; f.e = e; m.mx = x; m.marque = DELAI; break; } m.tA = 2.5 + U.r() * 1.3; Sons.joue('alerte'); }
      }
    }
  });

  function plouf(x, k) {
    const P = Particules;
    for (let i = 0; i < 22 * k; i++) { const a = -U.PI / 2 + (U.rv() - .5) * 1.1, v = (160 + U.rv() * 320) * k; P.emet(P.GOUTTE, x + (U.rv() - .5) * 30, SOL + 34, Math.cos(a) * v, Math.sin(a) * v, .5 + U.rv() * .5, 1.4 + U.rv() * 1.6, '#cfe9ff', 760); }
    P.vapeur(x, SOL + 30, 6, '#9fb8e8'); const q = P.emet(P.ONDE, x, SOL + 40, 0, 0, .7, 40 * k, '#bfe2ff'); q.a = .6; Sons.joue('chute'); Monde.secousse(.2);
  }

  // ───────── préparation : listes en coordonnées monde, greffe du dessin, réglages du dérapage ─────────
  function prepare(M) {
    const J = Joueur, R = J.R, K = J.corps, T = Decors.liste.canal.eau.trous;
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
    RT.relais = M.longueur - 330;
    RT.v = V0 * .7; RT.dy = 0; RT.mort = false; RT.nBas = RT.nHaut = RT.nRampe = 0; RT.tGrand = -1; RT.plein = false; RT.xAv = J.x; RT.tDit = 0;
    for (const f of RT.fr) f.on = false;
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
    if (esq && J.etat !== 'esquive') { if (J.esquives > 0) J.tampEsq = R.tampon; else if (J.auSol) saut = true; }
    if (saut && J.auSol) { J.tampSaut = R.tampon; Robot.tenir = .34; }
  }

  // ───────── à chaque pas ─────────
  function chaque(M, S, dt) {
    const J = Joueur, E = Entrees, P = Particules, s = RT.s, K = J.corps;
    J.sens = .5; J.sautsAir = 0; K.pas = false; K.rot = 0; K.vrille = false;
    if (Math.abs(J.x - RT.xAv) > 90) RT.xAv = J.x;                // reprise, départ à une autre séquence : pas de rampe franchie « par téléportation »
    if (RT.tDit > 0) RT.tDit -= dt; if (RT.tRase > 0) RT.tRase -= dt;
    // reprise après une mort : obstacles de la séquence remis debout
    if (!J.vivant) { if (!RT.mort) { RT.mort = true; for (const f of RT.fr) f.on = false; } RT.v = U.pousse(RT.v, 0, 520 * dt); J.x += RT.v * dt * .6; s.glisse = U.vers(s.glisse, 1, 10, dt); s.tang = U.vers(s.tang, .2, 6, dt); s.roue += RT.v * dt / 10; s.t += dt; if (J.auSol && RT.v > 60 && U.rv() < .7) P.emet(P.ETINCELLE, J.x + 4, J.y - 2, -RT.v * .4 - U.rv() * 120, -40 - U.rv() * 120, .25, 1.3, '#ffd9a0', 500); return; }
    if (RT.mort) { RT.mort = false; RT.v = V0 * .7; RT.tGrand = -1; for (const o of RT.obs) if (o.seq === S) { o.fait = false; o.casse = 0; } s.glisse = 0; s.tang = 0; }

    // vitesse : la manette accélère ou freine, la machine ne s'arrête jamais
    // le grand saut se fait en pesanteur allégée (arc long et bas : la machine reste dans le cadre) ; avant lui, ARIA tient les gaz
    J.R.gravite = RT.tGrand >= 0 ? 1000 : RT.sauve.gravite;
    const plein = RT.grand && J.x > RT.grand.x - 2400 && J.x < RT.grand.x;
    const cible = plein ? VMAX + 30 : E.mx > .25 ? VMAX : E.mx < -.25 ? VMIN : V0;
    const av = RT.v; RT.v = U.pousse(RT.v, cible, (cible > RT.v ? 360 : 560) * dt);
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
    // le grand saut
    if (RT.tGrand >= 0) { RT.tGrand += dt; if (J.auSol && RT.tGrand > .3) { RT.tGrand = -1; Monde.ralenti(1, 0); Monde.secousse(.5); P.gerbe(J.x, J.y, 14, 0, 2); P.anneau(J.x, J.y - 10, 60, NACRE, .5); J.score += 500; P.texte(J.x, J.y - 84, 'PONT TOURNANT +500', AMBRE, 16); Interface.dit('ARIA', '…Onze lits. Ils ont encore la lumière.', 3.2); Interface.dit('SOLAL', 'Ils n\'ont pas sauté.', 2); Interface.dit('ARIA', 'Non. Eux, ils ont lu le panneau.', 2.6); } }
    if (plein && !RT.plein) { RT.plein = true; Interface.tais(); } else if (!plein && J.x < (RT.grand ? RT.grand.x - 2400 : 0)) RT.plein = false;

    // animation de la machine
    const sol = J.auSol;
    if (sol && !RT.sol0) { s.comp = 1; }
    RT.sol0 = sol;
    s.t += dt; s.roue += RT.v * dt / 10; s.comp = U.vers(s.comp, 0, 9, dt); s.vent = RT.v / VMAX;
    s.glisse = U.vers(s.glisse, J.etat === 'esquive' ? 1 : 0, J.etat === 'esquive' ? 22 : 12, dt);
    const acc = (RT.v - av) / Math.max(dt, 1e-4);
    const tang = sol ? pente + U.borne(-acc * .00022, -.09, .07) + (J.etat === 'blesse' ? .12 : 0) : U.borne(J.vy / 1500, -.42, .32) - E.mx * .1;
    s.tang = U.vers(s.tang, tang, sol ? 14 : 7, dt);
    s.tire = U.vers(s.tire, J.tire ? 1 : 0, 16, dt); s.visee = J.face > 0 ? J.visee : U.PI - J.visee; s.recul = K.recul || 0;
    // le halo du masque suit la tête du pilote (Persos.oreille lit le squelette à pied)
    { const f = Moto.fente(J.x, J.y + RT.dy, s), k = Squelette.KU * K.g.tete; K.sy = 1; K.J.teteA = 0; K.J.tete[0] = ((f[0] - J.x) / J.face - 6 * k) / Squelette.KU; K.J.tete[1] = ((f[1] - J.y) + .9 * k) / Squelette.KU; }
    // gerbe de la roue arrière, étincelles du dérapage, traits de vitesse
    if (sol) {
      if (U.rv() < .5 + s.vent * .5) P.emet(P.GOUTTE, J.x - 26, J.y - 1, -30 - U.rv() * 110, -30 - U.rv() * 90 * s.vent, .2 + U.rv() * .14, 1 + U.rv(), '#cfe9ff', 640);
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
  function grandSaut() {
    const J = Joueur;
    RT.tGrand = 0; Monde.ralenti(.3, 2.3); Monde.secousse(.35); Interface.tais(); Sons.joue('special');
    Particules.anneau(J.x, J.y - 20, 80, NACRE, .6);
  }

  // ───────── dessin de la mission, dans le repère monde (derrière les personnages) ─────────
  const O_AIDE = { taille: 8.5, graisse: 800, esp: 1.6, couleur: '#ffe2a0', ombre: 'rgba(8,6,26,.9)', epOmbre: 2.6 }, O_AIDE2 = { taille: 8.5, graisse: 800, esp: 1.6, couleur: NACRE, ombre: 'rgba(8,6,26,.9)', epOmbre: 2.6 };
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
    if (Missions.i >= 2) {
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 3; i++) { const bx = C.x + lv * (.16 + .34 * i) - ((C.x * .12) % 90), a = -1.57 + Math.sin(t * (.5 + i * .13) + i * 2.1) * .5; Decors.faisceau(c, bx, SOL - 70, a, 230, .07, '#c8d6ff', Missions.i === 3 ? .16 : .1); }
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
    // obstacles et annonce au bord droit de l'écran (ce qui arrive dans la demi-seconde)
    for (const o of RT.obs) {
      if (o.x > x1 + 420) break; if (o.x < x0) continue;
      if (o.x <= x1) dessineObstacle(c, o, t);
      else if (!o.fait) { const u = 1 - (o.x - x1) / 420, cl = Math.sin(t * 22) > -.3 ? 1 : .35, bas = o.type === 'bas'; chevron(c, C.x + lv - 20, bas ? SOL - 26 : SOL - 40, 8, bas, bas ? AMBRE : NACRE, (.35 + .65 * u) * cl); }
    }
    for (const q of RT.trous) if (q.genre === 'ecluse' && q.x > J.x && q.x - J.x < 520) { chevron(c, q.x + q.l / 2, SOL - 44 - Math.sin(t * 6) * 2, 7, true, AMBRE, .95); if (q.x > x1 - 60) chevron(c, C.x + lv - 20, SOL - 26, 8, true, AMBRE, Math.sin(t * 22) > -.3 ? 1 : .35); }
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
    // la machine du héros : phare, feu arrière, traînée rouge, reflet dans l'eau, traits de vitesse
    if (J.vivant) {
      const y = J.y + RT.dy, p = Moto.point(J.x, y, s, 31, -25.6), px = p[0], py = p[1];
      c.save(); c.globalCompositeOperation = 'lighter'; Decors.faisceau(c, px, py, s.tang + .1, 170, .16, '#fff2d0', .2); c.restore();
      L.halo(px, py, 10, '#fff2d0', .9); Decors.refletLumiere(px + 70, SOL - 6, 44, '#fff2d0', .5);
      const q = Moto.point(J.x, y, s, -33, -26.4), k = RT.v / VMAX;
      L.halo(q[0], q[1], 6, '#ff3a2b', .8); L.rayon(q[0], q[1], q[0] - 26 - 50 * k, q[1] + 1, 1.6, '#ff3a2b', .2 + .3 * k, false);
      L.halo(J.x + 20, SOL + 52, 30, '#fff2d0', .22, 5);
      const a = U.borne((RT.v - 470) / 90, 0, 1) + (RT.tGrand >= 0 ? .6 : 0);
      if (a > 0) { c.strokeStyle = 'rgba(214,236,255,' + (.34 * Math.min(1, a)) + ')'; c.lineWidth = .8; c.beginPath(); for (let i = 0; i < 9; i++) { const sx = C.x + lv + 40 - ((t * (900 + i * 70) + i * 211) % (lv + 160)), sy = C.y + 96 + ((i * 53) % 150); c.moveTo(sx, sy); c.lineTo(sx + 30 + i * 6, sy); } c.stroke(); }
    }
  }

  // ───────── les quatre séquences ─────────
  const LIEUX = ['Canal Saint-Martin · quai de Jemmapes · 19 h 58', 'Canal Saint-Martin · écluses des Récollets · 19 h 59', 'Canal Saint-Martin · quai de Jemmapes · 20 h 00', 'Canal Saint-Martin · pont tournant · 20 h 01'];
  const M1 = '........f...b......f..b.....h....f..h....b...h...f.R......b..f..h..b.....b.h...f...P..........b...h.b...R....f...';
  const M2 = '.....f...E....b...f..E...h.....R.....b..h...E...f...P..........E...b.b...h...R.....f.E..E...h..b...f..R....b..h..E....f...';
  const M3 = '.....f.b..h...b....R.....h..h...b.b...f..E..b..h...P..........b..h..b..E...R.....h..b..h...b...f..E..h..b.b..h..R.....s..b..h..b..h....';
  const M4 = '.....f..b..h...b.b...h...R.....f..b..h..b..h...E....b.b..h..h...f....b..h..b........f...f...f..G.........';
  const ou = (m, ch, k) => { let i = -1; for (let n = 0; n <= (k || 0); n++) i = m.indexOf(ch, i + 1); return i; };
  Missions.def('m02', {
    nom: 'Voltigeur', lieu: LIEUX[0], decor: 'canal', perso: 'solal', musique: 'canal', degatsEnnemis: 1.45,
    armes: (U.params.armes ? String(U.params.armes).split(',') : ['moineau', 'parapluie']).filter(id => Armes.liste[id]),
    chaque, dessineMonde, debut(M) { prepare(M); },
    sequences: [
      construit(M1, {
        id: 'quai', lieu: LIEUX[0], panneau: 'QUAI DE JEMMAPES',
        vagues: [V('eclaireur', 33, [derriere(-150)]), V('deux', 56, [derriere(-170), devant(240, 1.5)]), V('trois', 72, [derriere(-140), derriere(-200, 2)]), V('quatre', 94, [devant(230), derriere(-150, 1.5)])],
        dialogues: [
          { quand: { debut: true }, qui: 'ARIA', texte: 'Moto de service de la Brigade. Déverrouillée. De rien.', duree: 2.6 },
          { quand: { x: 5.5 * DEMI }, qui: 'ARIA', texte: 'Manette : accélérer, freiner. Elle ne s\'arrête pas. Toi non plus.', duree: 2.8 },
          { quand: { x: 32.5 * DEMI }, qui: 'ARIA', texte: 'Derrière toi. Freine pour les avoir dans le viseur.', duree: 2.6 },
          { quand: { x: (ou(M1, 'R') - 3.5) * DEMI }, qui: 'ARIA', texte: 'Rampe. Elle te lance toute seule.', duree: 2 },
          O({ x: 68 * DEMI }, 'ARIA', 'Tu conduis exactement comme dans ton dossier. C\'était marqué « à surveiller ».'),
          O({ x: (ou(M1, 'P') - 4) * DEMI }, 'ARIA', 'Passerelle de fer. Prends la rampe : en haut, personne ne t\'attend.')
        ],
        evenements: [{ quand: { x: (ou(M1, 'R') + 1) * DEMI }, fait() { RT.nRampe = 2; } }]
      }),
      construit(M2, {
        id: 'ecluses', lieu: LIEUX[1], panneau: 'ÉCLUSES DES RÉCOLLETS',
        vagues: [V('veille', 12, [veilleur(230)]), V('paire', 28, [derriere(-150), veilleur(250, 2)]), V('nuee', 46, [veilleur(210), veilleur(290, 2.5)]), V('tenaille', 64, [derriere(-150), devant(230, 1)]),
          V('ciel', 80, [veilleur(220), derriere(-170, 1), veilleur(280, 3)]), V('serre', 98, [derriere(-150, 0, { rafale: 2 }), veilleur(260, 1.5)])],
        dialogues: [
          { quand: { debut: true }, qui: 'ARIA', texte: 'Écluses des Récollets. Le quai est coupé : saute les passes.', duree: 2.6 },
          { quand: { x: 12.5 * DEMI }, qui: 'ARIA', texte: 'Veilleur. Il marque le sol : n\'y sois pas quand il frappe. Manette en haut pour le viser.', duree: 4.2 },
          H({ x: 33 * DEMI }, 'ARIA', 'Le relais alimente aussi le dispensaire de la rue Bichat. Onze lits. Quatre minutes de batterie de secours.'),
          O({ x: 44 * DEMI }, 'ARIA', 'C\'est faisable. C\'est toi qui roules.'),
          O({ x: 56 * DEMI }, 'SOLAL', 'Et si je fais le tour ?'),
          O({ x: 59 * DEMI }, 'ARIA', 'Tu perds 90 secondes et je garde une bonne opinion de toi. Je note que tu as demandé.')
        ]
      }),
      construit(M3, {
        id: 'meute', lieu: LIEUX[2],
        vagues: [V('contact', 6, [belier(0), derriere(-200, 2)]), V('tenaille', 22, [devant(230), derriere(-150, 1), veilleur(260, 3)]), V('rafale', 38, [derriere(-160, 0, { rafale: 2 }), belier(2)]),
          V('essaim', 54, [veilleur(200), veilleur(280, 1.5), derriere(-150, 3)]), V('meute', 70, [belier(0), devant(240, 1, { rafale: 2 }), derriere(-190, 2.5)]), V('haut', 86, [veilleur(220), devant(250, 1), belier(2.5)]),
          V('queue', 102, [derriere(-150, 0, { rafale: 2 }), veilleur(240, 1), belier(3)]), V('fin', 118, [devant(230), derriere(-160, 1)])],
        dialogues: [
          H({ debut: true }, 'ARIA', 'Trois minutes. Ils ont compris où tu vas.'),
          H({ x: 7 * DEMI }, 'ARIA', 'Celui-là vient au contact. Quand il lève le bras : saute, ou sème-le.'),
          O({ x: 58 * DEMI }, 'SOLAL', 'Combien ?'),
          O({ x: 60 * DEMI }, 'ARIA', 'Assez pour que je ne te le dise pas.'),
          O({ x: 106 * DEMI }, 'ARIA', 'Le dispensaire vient de passer sur batterie. Je te dirai le temps qu\'il reste quand tu auras besoin de le savoir.')
        ]
      }),
      construit(M4, {
        id: 'pont', lieu: LIEUX[3], panneau: 'GRANGE-AUX-BELLES',
        vagues: [V('garde', 6, [derriere(-150, 0, { rafale: 2 }), devant(230, 1.5)]), V('ciel', 22, [veilleur(210), veilleur(280, 1), belier(2)]), V('avant', 38, [devant(240, 0, { rafale: 2 }), derriere(-150, 1), veilleur(250, 2.5)]),
          V('derniers', 56, [derriere(-140), belier(1.5), derriere(-200, 2.5, { rafale: 2 })]), V('chute', ou(M4, 'G') - 14, [derriere(-130), derriere(-190, .6), derriere(-240, 1.2)])],
        dialogues: [
          H({ debut: true }, 'ARIA', 'Pont tournant de la Grange-aux-Belles. La Brigade l\'ouvre. Deux minutes de batterie.'),
          O({ x: 14 * DEMI }, 'ARIA', 'Ne freine pas. Je te dirai quand ce sera une mauvaise idée.'),
          { quand: { x: (ou(M4, 'G') - 11) * DEMI }, qui: 'ARIA', texte: 'C\'est maintenant. Je tiens les gaz. Ne touche à rien.', duree: 3, fait: null },
          H({ x: (M4.length - 4.5) * DEMI }, 'ARIA', 'Le relais. Pose la main dessus, je fais le reste.')
        ]
      })
    ]
  });
})();
