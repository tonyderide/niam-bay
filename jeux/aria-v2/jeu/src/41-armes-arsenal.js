'use strict';
// ───────── Arsenal : socle commun des six armes (paliers, calque d'effets, états posés sur les ennemis) ─────────
// Le moteur n'a ni paliers ni calque d'effets libres : tout est contourné ici, sans toucher au moteur.
//  · paliers : Arsenal.paliers[id] = 0…3 (ou ?palier=2 pour toutes les armes). Arsenal.regle(id) recopie les chiffres du palier dans la fiche.
//  · effets  : un projectile « porteur » immobile, hors du monde, dont le dessineTir peint tout le calque (croissants de lame,
//              éventails de bouche, cône de givre, mine, mur de glace…). Il est recréé s'il disparaît (reprise, Tirs.vide).
//  · sons    : Sons.joue(nomGénérique, {arme, geste}) — un moteur audio qui lit o.arme peut donner un timbre propre à chaque arme.
const Arsenal = {
  paliers: {},
  NOMS: ['moineau', 'parapluie', 'faucheuse', 'cigale', 'petanque', 'givre', 'aiguille', 'fil', 'ruche', 'singularite'],
  // ── crochets de dégâts (tour 3) : Ennemis.blesse est enveloppé plus bas. avantCoup : f(e, degats, q) → facteur ; apresCoup : f(e, perte, q, mort) ──
  avantCoup: [], apresCoup: [], enCrochet: false, tueT: -1, tueE: null,
  // un ennemi encore en jeu (les références gardées par les armes survivent aux reprises)
  vif(e) { return !!e && !e.mort && Ennemis.actifs.indexOf(e) >= 0; },
  // marque de palier sur le dessin d'une arme : un losange lumineux par palier acheté (x, y dans le repère de l'arme)
  marque(c, id, x, y, col) {
    const n = this.palier(id); if (!n || Dessin.eclair) return;
    for (let i = 0; i < n; i++) { const px = x + i * 3.1; c.fillStyle = i === 2 ? '#ffffff' : col; c.beginPath(); c.moveTo(px, y - 1.5); c.lineTo(px + 1.25, y); c.lineTo(px, y + 1.5); c.lineTo(px - 1.25, y); c.closePath(); c.fill(); }
  },
  palier(id) { const p = this.paliers[id]; return p != null ? p : U.borne(+(U.params.palier || 0) | 0, 0, 3); },
  // tables de palier : fiche.paliers = [{champ: valeur}, …] (chiffres seulement ; les comportements testent Arsenal.palier(id))
  regle(id) {
    const a = Armes.liste[id]; if (!a) return;
    if (!a._base) { a._base = {}; for (const p of (a.paliers || [])) for (const k in p) if (!(k in a._base)) a._base[k] = a[k]; }
    Object.assign(a, a._base);
    const n = this.palier(id); for (let i = 0; i < n && i < (a.paliers || []).length; i++) Object.assign(a, a.paliers[i]);
  },
  regleTout() { for (const id of this.NOMS) this.regle(id); },

  // ── calque d'effets ──
  CROIX: 0, EVENTAIL: 1, FLEUR: 2, ARC: 3, TRAIT: 4, VENT: 5, BEC: 6, ROND: 7,
  NF: 36, fx: [], iF: 0,
  porteur: null, tMaj: -1, surMaj: null,
  PORTEUR: { couleur: '#000000', rayon: .01, portee: 1e12, dessineTir(c) { Arsenal.dessine(c); } },
  // états propres aux armes (lus par leurs dessins)
  lame: { t0: -9, n: 0, f: 1 },                                              // Faucheuse : dernier coup
  fente: { t: 0, f: 1 },
  cig: { chaleur: 0, regime: 0, bloque: 0, rot: 0, tTir: -9 },               // Cigale
  giv: { jet: 0, x: 0, y: 0, ang: 0, portee: 160, reserve: 1, vide: 0, tTir: -9 },   // Givre
  mur: { on: false, x: 0, y: 0, pv: 0, t: 0, t0: 0, f: 1 },                  // Congère
  coch: { on: false, x: 0, y: 0, e: null, dx: 0, dy: 0, t: 0, vx: 0, vy: 0, vol: false },   // Cochonnet
  plaques: [{ x: 0, y: 0, t: 0 }, { x: 0, y: 0, t: 0 }, { x: 0, y: 0, t: 0 }, { x: 0, y: 0, t: 0 }], iP: 0,
  bec: { t: -9, n: 0 },
  init() { for (let i = 0; i < this.NF; i++) this.fx.push({ on: false, type: 0, x: 0, y: 0, a: 0, t0: 0, d: .1, r: 10, col: '#ffffff', f: 1, v: 0 }); },
  effet(type, x, y, a, d, r, col, f, v) {
    const q = this.fx[this.iF]; this.iF = (this.iF + 1) % this.NF;
    q.on = true; q.type = type; q.x = x; q.y = y; q.a = a; q.t0 = Monde.t; q.d = d; q.r = r; q.col = col || '#ffffff'; q.f = f || 1; q.v = v || 0;
    return q;
  },
  son(nom, o) { Sons.joue(nom, o); },
  cy(e) { return e.y - e.boite.h * .5; },
  // ennemi vivant le plus proche d'un point (sauf un), dans un rayon
  proche(x, y, rayon, sauf) {
    let m = null, dm = rayon;
    for (const e of Ennemis.actifs) { if (e.mort || e.intouchable || e === sauf) continue; const d = Math.hypot(e.x - x, this.cy(e) - y); if (d < dm) { dm = d; m = e; } }
    return m;
  },
  // ennemi dont la boîte contient le point
  dans(x, y, marge) {
    for (const e of Ennemis.actifs) { if (e.mort) continue; if (Math.abs(x - e.x) < e.boite.l / 2 + marge && Math.abs(y - this.cy(e)) < e.boite.h / 2 + marge) return e; }
    return null;
  },
  // dégâts de zone ; renvoie le nombre d'ennemis touchés
  zone(x, y, rayon, degats, poussee, sauf) {
    let n = 0;
    for (let i = Ennemis.actifs.length - 1; i >= 0; i--) {
      const e = Ennemis.actifs[i]; if (e.mort || e.intouchable || e === sauf) continue;
      const dx = e.x - x, dy = this.cy(e) - y; if (Math.hypot(dx, dy) > rayon + e.boite.l * .4) continue;
      Ennemis.blesse(e, degats, dx >= 0 ? 1 : -1, poussee || 0); if (!e.mort && !e.def.vol && poussee > 150) { e.vy = -poussee * .5; e.auSol = false; e.pf = null; }
      n++;
    }
    return n;
  },
  // feu (Cigale palier 3) et froid (Givre) posés sur un ennemi
  enflamme(e, s, d) { const m = e.m; if (!(m.aFeu > 0)) { m.aFeuT = 0; m.aFeuD = 0; } m.aFeu = Math.max(m.aFeu || 0, s); m.aFeuD = Math.max(m.aFeuD || 0, d || 2); },
  // ralentissement (module Glaçon, zone de la Singularité) : k = part de vitesse retirée, s = secondes
  ralentit(e, k, s) { const m = e.m; if (!(m.aLent > 0)) m.aLentK = 0; m.aLent = Math.max(m.aLent || 0, s); m.aLentK = Math.max(m.aLentK || 0, k); },
  refroidit(e, v) {
    const m = e.m; if (m.aGel > 0) return;
    m.aFroid = (m.aFroid || 0) + v; m.aFroidT = Monde.t;
    if (m.aFroid >= 1) {
      m.aFroid = 0; m.aGel = 2.5; e.sonne = Math.max(e.sonne, 2.5); e.vx = 0; if (e.def.vol) e.vy = 0;
      Particules.anneau(e.x, this.cy(e), 30, '#dff6ff', .3); Particules.texte(e.x, e.y - e.boite.h - 8, 'GELÉ', '#bfeaff', 12); Sons.joue('pare', this.SON_GEL);
      for (let i = 0; i < 6; i++) { const a = U.rv() * U.TAU; Particules.emet(Particules.ETINCELLE, e.x, this.cy(e), Math.cos(a) * 120, Math.sin(a) * 120, .25, 1.1, '#e8fbff', 0); }
    }
  },
  SON_GEL: { arme: 'givre', geste: 'gel' }, SON_BRISE: { arme: 'givre', geste: 'brise' }, SON_FEU: { arme: 'cigale', geste: 'brulure' },
  brise(e, perte) {
    const m = e.m, x = e.x, y = this.cy(e), P = Particules;
    m.aGel = 0; e.sonne = 0;
    for (let i = 0; i < 12; i++) { const a = U.rv() * U.TAU, v = 90 + U.rv() * 220; P.emet(P.DEBRIS, x + Math.cos(a) * 8, y + Math.sin(a) * 14, Math.cos(a) * v, Math.sin(a) * v - 90, .7 + U.rv() * .5, 1.6 + U.rv() * 2.4, '#cdefff', 760); }
    for (let i = 0; i < 8; i++) { const a = U.rv() * U.TAU, v = 160 + U.rv() * 200; P.emet(P.ETINCELLE, x, y, Math.cos(a) * v, Math.sin(a) * v, .3, 1.2, '#ffffff', 300); }
    P.emet(P.ECLAT, x, y, 0, 0, .12, 16, '#bfeaff'); P.anneau(x, y, 48, '#e8fbff', .32); P.texte(x, e.y - e.boite.h - 10, 'BRISÉ ×2', '#e8fbff', 13);
    Monde.secousse(.22); Monde.gel(.05); Sons.joue('explosion', this.SON_BRISE);
    if (!e.mort) Ennemis.blesse(e, perte, 0, 0);
    for (const v of Ennemis.actifs) { if (v === e || v.mort || Math.hypot(v.x - x, this.cy(v) - y) > 66) continue; Ennemis.blesse(v, 20, v.x > x ? 1 : -1, 60); if (!v.mort && this.palier('givre') >= 2) this.refroidit(v, .5); v.m.aPv = v.pv; }
  },

  // ── mise à jour commune : appelée par le maj de l'arme en main (une seule fois par image) ──
  maj(dt) {
    if (this.tMaj === Monde.t) return; this.tMaj = Monde.t;
    if (!this.porteur || !this.porteur.on || this.porteur.def !== this.PORTEUR) this.porteur = Tirs.tire(0, -1e6, 0, 0, 0, true, this.PORTEUR);
    const J = Joueur, P = Particules, a = J.arme(), giv = a && a.id === 'givre';
    for (const e of Ennemis.actifs) {
      const m = e.m; if (e.mort) continue;
      if (m.aPv == null) m.aPv = e.pv;
      // gelé : frappé par une autre arme, il se brise (dégâts doublés)
      if (m.aGel > 0) {
        m.aGel -= dt; e.sonne = Math.max(e.sonne, Math.min(m.aGel, .3));
        if (e.pv < m.aPv - .5 && !giv) this.brise(e, m.aPv - e.pv);
      } else if (m.aFroid > 0 && Monde.t - m.aFroidT > .25) m.aFroid = Math.max(0, m.aFroid - dt * .5);
      if (e.mort) continue;
      // en feu
      if (m.aFeu > 0) {
        m.aFeu -= dt; m.aFeuT = (m.aFeuT || 0) + dt;
        if (U.rv() < .5) { const q = P.emet(P.FEU, e.x + (U.rv() - .5) * e.boite.l * .7, e.y - U.rv() * e.boite.h, (U.rv() - .5) * 20, -50 - U.rv() * 40, .3, 5 + U.rv() * 4, '#ff8a2a'); q.retard = 0; }
        if (m.aFeuT >= .5) { m.aFeuT -= .5; this.enCrochet = true; Ennemis.blesse(e, m.aFeuD || 2, 0, 0); this.enCrochet = false; if (e.mort) { if (this.surFeuMort) this.surFeuMort(e); continue; } }
        if (m.aFeu <= 0) m.aFeuD = 0;
      }
      // ralenti : une part de son déplacement lui est retirée
      if (m.aLent > 0) { m.aLent -= dt; const k = m.aLentK || .2; e.x -= e.vx * dt * k; if (e.def.vol) e.y -= e.vy * dt * k; if (m.aLent <= 0) m.aLentK = 0; }
      if (m.aBalise > 0) m.aBalise -= dt;
      // repoussé par le Parapluie (palier 2) : s'écrase contre un mur ou un autre ennemi
      if (m.aPousse > 0) {
        m.aPousse -= dt; let choc = e.mur ? 1 : 0;
        if (!choc) for (const v of Ennemis.actifs) if (v !== e && !v.mort && Math.abs(v.x - e.x) < (v.boite.l + e.boite.l) * .45 && Math.abs(this.cy(v) - this.cy(e)) < 30 && Math.abs(e.vx) > 40) { choc = 1; Ennemis.blesse(v, 30, Math.sign(e.vx) || 1, 80); v.m.aPv = v.pv; break; }
        if (choc) { m.aPousse = 0; P.impact(e.x, this.cy(e), -U.PI / 2, '#ffc46a', 10); P.texte(e.x, e.y - e.boite.h - 8, 'ÉCRASÉ', '#ffc46a', 12); Monde.secousse(.18); Ennemis.blesse(e, 30, 0, 0); if (e.mort) continue; }
      }
      m.aPv = e.pv;
    }
    // mur de glace (Congère) : arrête les tirs et les marcheurs
    const W = this.mur;
    if (W.on) {
      W.t -= dt;
      for (const q of Tirs.p) if (q.on && !q.ami && Math.abs(q.x - W.x) < 11 + q.r && q.y > W.y - 62 && q.y < W.y + 2) {
        q.on = false; W.pv -= q.degats * 4; P.impact(q.x, q.y, Math.atan2(-q.vy, -q.vx), '#dff6ff', 7); P.emet(P.DEBRIS, q.x, q.y, -q.vx * .2, -90, .6, 2, '#cdefff', 760); Sons.joue('pare', this.SON_GEL);
      }
      for (const e of Ennemis.actifs) if (!e.mort && !e.def.vol && Math.abs(e.x - W.x) < 12 + e.boite.l / 2 && Math.abs(e.y - W.y) < 30) { e.x = W.x + (e.x >= W.x ? 1 : -1) * (12 + e.boite.l / 2); e.vx = 0; }
      if (W.t <= 0 || W.pv <= 0) {
        W.on = false; for (let i = 0; i < 12; i++) P.emet(P.DEBRIS, W.x + (U.rv() - .5) * 16, W.y - U.rv() * 56, (U.rv() - .5) * 180, -60 - U.rv() * 160, .8, 1.8 + U.rv() * 2.6, '#cdefff', 760);
        P.vapeur(W.x, W.y - 26, 8, '#dff6ff'); Sons.joue('explosion', this.SON_BRISE);
      }
    }
    // cochonnet : vole, se colle, attend la boule
    const C = this.coch;
    if (C.on) {
      C.t -= dt;
      if (C.vol) {
        C.vy += 900 * dt; C.x += C.vx * dt; C.y += C.vy * dt;
        const e = this.dans(C.x, C.y, 3), s = Monde.sol(C.x, C.y - 12);
        if (e) { C.vol = false; C.e = e; C.dx = C.x - e.x; C.dy = C.y - e.y; P.impact(C.x, C.y, 0, '#ffb24a', 4); Sons.joue('impact', Arsenal.SON_COCH); }
        else if (s != null && C.y >= s - 3 && C.vy > 0) { C.vol = false; C.y = s - 3; P.gerbe(C.x, s, 3, 0, .5); Sons.joue('impact', Arsenal.SON_COCH); }
      } else if (C.e) { if (C.e.mort) { C.e = null; C.vol = true; C.vx = 0; C.vy = 0; } else { C.x = C.e.x + C.dx; C.y = C.e.y + C.dy; } }
      if (C.t <= 0 || C.y > Monde.cam.y + 900) C.on = false;
    }
    for (const p of this.plaques) if (p.t > 0) {
      p.t -= dt;
      if (Math.abs(J.x - p.x) < 60 && J.auSol && Math.abs(J.y - p.y) < 4 && Math.abs(Entrees.mx) > .2) J.vx = U.borne(J.vx * 1.02 + Entrees.mx * 6, -J.R.vitesse * 1.4, J.R.vitesse * 1.4);
      for (const e of Ennemis.actifs) if (!e.mort && e.auSol && Math.abs(e.x - p.x) < 60 && Math.abs(e.y - p.y) < 4) e.vx *= 1 - Math.min(1, dt * 5);
    }
    if (this.surMaj) this.surMaj(dt);
  },
  SON_COCH: { arme: 'petanque', geste: 'cochonnet' },

  // ── dessin du calque (repère monde, pendant la passe des tirs du joueur) ──
  dessine(c) {
    const D = Dessin, L = Lumiere, T = Monde.t, P = Particules;
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    // plaques de sol gelé
    for (const p of this.plaques) if (p.t > 0) {
      const a = Math.min(1, p.t); c.globalAlpha = .5 * a; c.fillStyle = '#dff6ff'; c.beginPath(); c.ellipse(p.x, p.y + 3, 60, 4.5, 0, 0, U.TAU); c.fill();
      c.globalAlpha = .8 * a; c.strokeStyle = '#ffffff'; c.lineWidth = .8; c.beginPath(); for (let i = -2; i <= 2; i++) { c.moveTo(p.x + i * 20 - 6, p.y + 2.5); c.lineTo(p.x + i * 20 + 7, p.y + 3.5); } c.stroke(); c.globalAlpha = 1;
    }
    if (this.mur.on) this.dessineMur(c);
    if (this.coch.on) this.dessineCochonnet(c);
    // ennemis refroidis ou gelés
    for (const e of Ennemis.actifs) {
      const m = e.m; if (e.mort || !(m.aGel > 0 || m.aFroid > 0)) continue;
      const x = e.x, y = this.cy(e), l = e.boite.l * .5 + 5, h = e.boite.h * .5 + 5;
      if (m.aGel > 0) {
        const tr = m.aGel < .5 ? Math.sin(T * 60) * .8 : 0;
        c.save(); c.translate(x + tr, y);
        c.beginPath(); c.moveTo(-l, h); c.lineTo(-l - 2, -h * .2); c.lineTo(-l * .5, -h - 3); c.lineTo(l * .2, -h * .82); c.lineTo(l * .75, -h - 6); c.lineTo(l + 3, -h * .1); c.lineTo(l, h); c.closePath();
        c.globalAlpha = .5; c.fillStyle = '#bfe6ff'; c.fill(); c.globalAlpha = .9; c.lineWidth = 1.3; c.strokeStyle = '#ffffff'; c.stroke();
        c.globalAlpha = .75; c.lineWidth = 1; c.beginPath(); c.moveTo(-l * .5, -h - 3); c.lineTo(-l * .2, -h * .2); c.lineTo(-l * .7, h * .5); c.moveTo(l * .75, -h - 6); c.lineTo(l * .35, 0); c.lineTo(l * .6, h * .7); c.stroke();
        c.fillStyle = '#ffffff'; c.globalAlpha = .7; c.beginPath(); c.moveTo(-l * .75, -h * .1); c.lineTo(-l * .45, -h * .75); c.lineTo(-l * .3, -h * .7); c.lineTo(-l * .6, -h * .05); c.fill();
        c.restore(); L.halo(x, y, h * 1.5, '#8fd8ff', .5);
      } else {
        const f = m.aFroid, r = h * 1.25;
        c.globalAlpha = .55 * f; c.drawImage(P.flou('#cfeeff'), x - r, y - r, r * 2, r * 2); c.globalAlpha = 1;
        // jauge de froid : arc blanc au-dessus de la tête
        c.strokeStyle = 'rgba(21,12,46,.7)'; c.lineWidth = 3.4; c.beginPath(); c.arc(x, e.y - e.boite.h - 9, 6, 0, U.TAU); c.stroke();
        c.strokeStyle = '#dff6ff'; c.lineWidth = 2; c.beginPath(); c.arc(x, e.y - e.boite.h - 9, 6, -U.PI / 2, -U.PI / 2 + U.TAU * f); c.stroke();
      }
    }
    for (const e of Ennemis.actifs) {
      const m = e.m; if (e.mort) continue;
      if (m.aLent > 0) {                                   // ralenti : semis de givre aux pieds, filets bleus
        const a = Math.min(1, m.aLent * 2), y = e.def.vol ? e.y : e.y - 1, l = e.boite.l * .5 + 6;
        c.globalAlpha = .75 * a; c.strokeStyle = '#bfeaff'; c.lineWidth = 1; c.beginPath();
        for (let i = -2; i <= 2; i++) { const x = e.x + i * l * .45, h = 4 + ((i * 7 + 14) % 5); c.moveTo(x, y); c.lineTo(x + (i % 2 ? 2 : -2), y - h); }
        c.stroke(); c.globalAlpha = 1;
      }
      if (m.aBalise > 0) {                                 // balise de l'Aiguille : quatre crochets magenta qui tournent
        const a = Math.min(1, m.aBalise * 2), x = e.x, y = this.cy(e), r = Math.max(e.boite.l, e.boite.h) * .5 + 7 + Math.sin(T * 7) * 1.5, s = 5;
        c.save(); c.translate(x, y); c.rotate(T * 1.6); c.globalAlpha = a; c.strokeStyle = '#ff5ad0'; c.lineWidth = 1.6; c.beginPath();
        for (let i = 0; i < 4; i++) { const ca = Math.cos(i * 1.5708), sa = Math.sin(i * 1.5708); c.moveTo(ca * r - sa * s, sa * r + ca * s); c.lineTo(ca * r, sa * r); c.lineTo(ca * r + sa * s, sa * r - ca * s); c.moveTo(ca * (r + 4), sa * (r + 4)); c.lineTo(ca * (r + 8), sa * (r + 8)); }
        c.stroke(); c.restore(); L.halo(x, y, r * 1.3, '#ff5ad0', .28 * a);
      }
    }
    if (this.giv.jet > .02) this.dessineJet(c);
    // effets brefs
    for (let i = 0; i < this.NF; i++) {
      const q = this.fx[i]; if (!q.on) continue;
      const u = (T - q.t0) / q.d; if (u >= 1 || u < 0) { q.on = false; continue; }
      c.save(); c.translate(q.x, q.y);
      this.DESSINS[q.type](c, q, u, D, L);
      c.restore();
    }
    c.restore();
  },
  DESSINS: [
    // CROIX — éclair de bouche du Moineau : un trait de rail très long, une barre courte en travers
    function (c, q, u) {
      c.rotate(q.a); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 - u * u; const r = q.r;
      c.strokeStyle = q.col; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-r * .25, 0); c.lineTo(r * 2.6, 0); c.moveTo(1, -r * .75); c.lineTo(1, r * .75); c.stroke();
      c.strokeStyle = '#ffffff'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(0, 0); c.lineTo(r * 2, 0); c.moveTo(1, -r * .5); c.lineTo(1, r * .5); c.stroke();
      Lumiere.halo(q.x, q.y, r * 1.5, q.col, 1 - u);
    },
    // EVENTAIL — gueule du Parapluie : large éventail dentelé, cœur blanc
    function (c, q, u) {
      c.rotate(q.a); const r = q.r * (.55 + u * .6), k = 1 - u;
      c.globalAlpha = k; c.fillStyle = '#ff9a3c'; c.beginPath(); c.moveTo(-2, 0);
      for (let i = 0; i <= 8; i++) { const a = (i / 8 - .5) * 1.25, rr = r * (i % 2 ? .62 : 1) * (1 - Math.abs(a) * .35); c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
      c.closePath(); c.fill();
      c.fillStyle = '#ffe9a8'; c.beginPath(); c.moveTo(-1, 0);
      for (let i = 0; i <= 6; i++) { const a = (i / 6 - .5) * .85, rr = r * .7 * (i % 2 ? .6 : 1); c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
      c.closePath(); c.fill();
      c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(r * .14, 0, r * .26, r * .13, 0, 0, U.TAU); c.fill();
      Lumiere.halo(q.x + Math.cos(q.a) * r * .4, q.y + Math.sin(q.a) * r * .4, q.r * 1.3, '#ffb04a', k);
    },
    // FLEUR — bouche de la Cigale : trois langues de feu qui tournent d'un coup à l'autre
    function (c, q, u) {
      c.rotate(q.a); const r = q.r * (1 - u * .3), k = 1 - u;
      c.globalAlpha = k;
      for (let pass = 0; pass < 2; pass++) {
        c.fillStyle = pass ? '#fffbe0' : '#ffb21a'; const s = pass ? .55 : 1;
        for (let i = 0; i < 3; i++) {
          const a = (i - 1) * (.62 + q.v * .3) + (q.v - .5) * .25, lon = r * s * (i === 1 ? 1.5 : .8), w = r * s * .2;
          c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * lon * .4 - Math.sin(a) * w, Math.sin(a) * lon * .4 + Math.cos(a) * w); c.lineTo(Math.cos(a) * lon, Math.sin(a) * lon); c.lineTo(Math.cos(a) * lon * .4 + Math.sin(a) * w, Math.sin(a) * lon * .4 - Math.cos(a) * w); c.closePath(); c.fill();
        }
      }
      Lumiere.halo(q.x, q.y, q.r * 1.6, '#ffc23a', k * .9);
    },
    // ARC — croissant de la Faucheuse. q.a = angle de départ, q.v = balayage (rad), q.f = sens du regard
    function (c, q, u) {
      c.scale(q.f, 1); const r = q.r, av = Math.min(1, u * 2.6), ar = Math.max(0, u * 1.9 - .9), a0 = q.a + q.v * ar, a1 = q.a + q.v * av, n = 12;
      if (a1 === a0) return;
      const che = (ep, dr) => {
        c.beginPath();
        for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; if (i) c.lineTo(Math.cos(a) * (r + dr), Math.sin(a) * (r + dr)); else c.moveTo(Math.cos(a) * (r + dr), Math.sin(a) * (r + dr)); }
        for (let i = n; i >= 0; i--) { const a = a0 + (a1 - a0) * i / n, rr = r + dr - ep * Math.sin(U.PI * Math.pow(i / n, .7)); c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
        c.closePath();
      };
      const k = 1 - u * u;
      c.globalAlpha = k * .9; che(r * .46, 2); c.fillStyle = q.col; c.fill();
      c.globalAlpha = k; che(r * .2, 0); c.fillStyle = '#ffffff'; c.fill();
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = k * .5; che(r * .62, 5); c.fillStyle = q.col; c.fill();
      const am = (a0 + a1) / 2; Lumiere.halo(q.x + Math.cos(am) * r * .8 * q.f, q.y + Math.sin(am) * r * .8, r * .9, q.col, k * .8);
    },
    // TRAIT — sillage de la Fente (q.r = longueur, vers l'arrière)
    function (c, q, u) {
      c.scale(q.f, 1); const k = 1 - u, lon = q.r;
      c.globalAlpha = k * .85; c.fillStyle = q.col; c.beginPath(); c.moveTo(8, -3); c.lineTo(-lon, -20 + u * 6); c.lineTo(-lon * .7, -2); c.lineTo(-lon, 12 - u * 4); c.lineTo(8, 3); c.closePath(); c.fill();
      c.globalAlpha = k; c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(14, 0); c.lineTo(-lon * .8, -4 * k); c.lineTo(-lon * .8, 4 * k); c.closePath(); c.fill();
      Lumiere.halo(q.x - q.f * lon * .4, q.y, 40, q.col, k * .7);
    },
    // VENT — Coup de vent : trois arcs qui s'écartent, filets d'air
    function (c, q, u) {
      c.scale(q.f, 1); const k = 1 - u; c.strokeStyle = '#eaf6ff';
      for (let i = 0; i < 3; i++) {
        const r = q.r * (.25 + u * .85) + i * 15, o = .95 - i * .16; c.globalAlpha = k * (1 - i * .22); c.lineWidth = (4.2 - i) * k + .6;
        c.beginPath(); c.arc(-r * .35, 0, r, -o, o); c.stroke();
      }
      c.globalAlpha = k * .8; c.lineWidth = 1.2; c.beginPath();
      for (let i = 0; i < 6; i++) { const y = (i - 2.5) * 13, x0 = 10 + ((i * 37) % 30) + u * 70; c.moveTo(x0, y); c.lineTo(x0 + 34 * k + 8, y + (i - 2.5) * 2 * u); }
      c.stroke();
      Lumiere.halo(q.x + q.f * q.r * .5, q.y, q.r * .8, '#cfe6ff', k * .35);
    },
    // BEC — Coup de bec : lance blanche traversante (q.r = longueur)
    function (c, q, u) {
      c.rotate(q.a); const k = 1 - u; c.globalCompositeOperation = 'lighter';
      c.globalAlpha = k * .55; c.strokeStyle = q.col; c.lineWidth = 16 * k + 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(q.r, 0); c.stroke();
      c.globalAlpha = k; c.lineWidth = 6 * k + 1; c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 3 * k + .6; c.stroke();
      c.lineWidth = 1.6; c.strokeStyle = q.col; for (let i = 0; i < 3; i++) { const x = 18 + i * 34 + u * 40, r = (15 - i * 3) * (.6 + u); c.globalAlpha = k * (1 - i * .25); c.beginPath(); c.ellipse(x, 0, r * .3, r, 0, 0, U.TAU); c.stroke(); }
    },
    // ROND — onde plate (purge de vapeur, souffle d'explosion au sol)
    function (c, q, u) {
      const k = 1 - u, r = q.r * (.2 + .8 * (1 - (1 - u) * (1 - u)));
      c.globalAlpha = k * .8; c.strokeStyle = q.col; c.lineWidth = 5 * k + .5; c.beginPath(); c.ellipse(0, 0, r, r * (q.v || 1), 0, 0, U.TAU); c.stroke();
      c.globalAlpha = k * .18; c.fillStyle = q.col; c.fill();
    }
  ],
  // jet du Givre : cône de brume froide, cristaux portés par le flux
  dessineJet(c) {
    const G = this.giv, P = Particules, T = Monde.t, j = G.jet, lon = G.portee * j, tg = Math.tan(.35), fl = P.flou('#dff4ff'), fb = P.flou('#8fd0ff');
    c.save(); c.translate(G.x, G.y); c.rotate(G.ang);
    c.globalAlpha = .2 * j; c.fillStyle = '#9fd8ff'; c.beginPath(); c.moveTo(2, -2);
    for (let i = 0; i <= 6; i++) { const a = (i / 6 - .5) * .7, rr = lon * (1 + .05 * Math.sin(T * 23 + i * 2.1)); c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    c.lineTo(2, 2); c.closePath(); c.fill();
    for (let i = 0; i < 7; i++) {
      const u = ((T * 1.9 + i / 7) % 1), x = 6 + u * (lon - 6), r = 5 + x * tg * 1.05, y = Math.sin(i * 5.3 + T * 3) * x * tg * .25;
      c.globalAlpha = (.5 - u * .32) * j; c.drawImage(i % 2 ? fl : fb, x - r, y - r, r * 2, r * 2);
    }
    c.globalAlpha = .85 * j; c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.beginPath(); c.moveTo(1, 0); c.lineTo(lon * .3, 0); c.stroke();
    c.globalAlpha = .5 * j; c.lineWidth = 1.2; c.beginPath(); c.moveTo(4, -1.5); c.lineTo(lon * .62, -lon * tg * .42); c.moveTo(4, 1.5); c.lineTo(lon * .62, lon * tg * .42); c.stroke();
    // cristaux : petites étoiles à quatre branches
    c.strokeStyle = '#ffffff'; c.lineWidth = 1;
    for (let i = 0; i < 16; i++) {
      const u = ((T * (1.5 + (i % 5) * .22) + i * .173) % 1), x = 8 + u * lon * 1.02, y = Math.sin(i * 12.9898) * x * tg * .9, s = 1.3 + (i % 3) * .9 * (1 - u * .4);
      c.globalAlpha = (1 - u * .7) * j; c.beginPath(); c.moveTo(x - s, y); c.lineTo(x + s, y); c.moveTo(x, y - s); c.lineTo(x, y + s); c.stroke();
    }
    c.restore();
    const cx = Math.cos(G.ang), sy = Math.sin(G.ang);
    Lumiere.halo(G.x + cx * 8, G.y + sy * 8, 16, '#bfeaff', .8 * j); Lumiere.halo(G.x + cx * lon * .6, G.y + sy * lon * .6, lon * .42, '#8fd0ff', .32 * j);
    Decors.refletLumiere(G.x + cx * lon * .5, G.y + sy * lon * .5, lon * .4, '#bfeaff', .5 * j);
  },
  // Congère : mur de cristaux
  dessineMur(c) {
    const W = this.mur, D = Dessin, T = Monde.t, g = Math.min(1, (T - W.t0) / .22), fin = Math.min(1, W.t / .4), s = (1 - (1 - g) * (1 - g));
    c.save(); c.translate(W.x, W.y); c.scale(W.f, s); c.globalAlpha = .92 * fin;
    D.cote = 1;
    D.forme(c, q => D.poly(q, [-13, 0, -11, -30, -6, -24, -3, -58, 3, -40, 6, -50, 11, -22, 14, 0]), '#eafaff', '#8ec8ee', 1.4, 3, -2);
    c.strokeStyle = '#ffffff'; c.lineWidth = 1; c.beginPath(); c.moveTo(-3, -56); c.lineTo(-1, -8); c.moveTo(6, -48); c.lineTo(5, -14); c.moveTo(-10, -28); c.lineTo(-8, -6); c.stroke();
    const casse = 1 - W.pv / 200;
    if (casse > .2) { c.strokeStyle = D.ENCRE; c.lineWidth = .9; c.beginPath(); c.moveTo(-2, -44); c.lineTo(2, -30); c.lineTo(-4, -20); if (casse > .55) { c.lineTo(3, -8); c.moveTo(2, -30); c.lineTo(9, -24); } c.stroke(); }
    c.restore();
    Lumiere.halo(W.x, W.y - 28, 40, '#8fd8ff', .45 * fin); Decors.refletLumiere(W.x, W.y - 6, 26, '#bfeaff', .6 * fin);
  },
  dessineCochonnet(c) {
    const C = this.coch, D = Dessin, T = Monde.t, cl = (T * 3) % 1 < .35;
    D.disque(c, C.x, C.y, 3.6); D.aplat(c, '#ff8f2e', 1.3); c.fillStyle = '#ffd08a'; c.beginPath(); c.arc(C.x - 1, C.y - 1.2, 1.3, 0, U.TAU); c.fill();
    D.disque(c, C.x + .8, C.y + .6, 1.2); c.fillStyle = cl ? '#ffffff' : '#7a1d10'; c.fill();
    if (!C.vol) {
      c.save(); c.globalAlpha = .75; c.strokeStyle = '#ffb24a'; c.lineWidth = 1; c.setLineDash([3, 3]); c.lineDashOffset = -T * 14; c.beginPath(); c.arc(C.x, C.y, 12 + Math.sin(T * 6) * 1.5, 0, U.TAU); c.stroke(); c.setLineDash([]); c.restore();
      Lumiere.halo(C.x, C.y, cl ? 16 : 9, '#ff9a3c', cl ? .9 : .5);
    }
  },
  // traînée d'un projectile : encre, couleur, cœur blanc
  trainee(c, q, lon, ep, col, coeur) {
    const v = Math.hypot(q.vx, q.vy) || 1, ux = q.vx / v, uy = q.vy / v, l = lon * Math.min(1, q.vie * 22 + .25);
    c.strokeStyle = Dessin.ENCRE; c.lineWidth = ep + 2; c.beginPath(); c.moveTo(q.x - ux * l, q.y - uy * l); c.lineTo(q.x, q.y); c.stroke();
    c.strokeStyle = col; c.lineWidth = ep; c.stroke();
    if (coeur) { c.strokeStyle = '#ffffff'; c.lineWidth = ep * coeur; c.beginPath(); c.moveTo(q.x - ux * l * .6, q.y - uy * l * .6); c.lineTo(q.x, q.y); c.stroke(); }
  }
};
Arsenal.init();

// ── crochets (tour 3) : le moteur n'offre ni « avant le coup » ni « après le coup ». Ennemis.blesse est enveloppé ici (demandes/tour3-armurier.md). ──
(function () {
  const A = Arsenal, blesse0 = Ennemis.blesse;
  Ennemis.blesse = function (e, degats, dir, poussee, q) {
    if (e.mort) return;
    if (A.enCrochet) return blesse0.call(this, e, degats, dir, poussee, q);
    let k = 1; for (let i = 0; i < A.avantCoup.length; i++) k *= A.avantCoup[i](e, degats, q);
    const pv0 = e.pv;
    blesse0.call(this, e, degats * k, dir, poussee, q);
    const perte = pv0 - e.pv; if (!(perte > 0)) return;
    if (e.mort) { A.tueT = Monde.t; A.tueE = e; }
    A.enCrochet = true;
    for (let i = 0; i < A.apresCoup.length; i++) A.apresCoup[i](e, perte, q, e.mort);
    A.enCrochet = false;
  };
  // balise de l'Aiguille : +25 % sur la cible marquée, quelle que soit l'arme
  A.avantCoup.push(e => e.m.aBalise > 0 ? 1.25 : 1);
  // les états (gel, feu, mur, cochonnet, balise…) vivent à chaque pas, quelle que soit l'arme en main
  addEventListener('load', () => { if (typeof Jeu !== 'undefined' && Jeu.chaquePas) Jeu.chaquePas.push(dt => { if (Missions.m && Joueur.corps) A.maj(dt); }); });
})();
