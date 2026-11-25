'use strict';
// ───────── Ennemis de la mission 6 (Bibliothèque de Tolbiac) : la Luciole, le Vantail, la Cisaille, et le Conservateur (boss) ─────────
// Tous obéissent à la règle « Signal » : aplats anguleux, pas de contour, un seul accent lumineux.
// La Régie est NACRE (coques claires, lampe #bff8ff) ; elle passe à l'ORANGE dès qu'elle arme un tir : c'est l'annonce.
//   luciole       petit drone-lanterne de la Régie. options : { mode: 'rang' | 'pluie' | 'ronde' | 'pique', ax: 0…1 (place dans le champ), h: hauteur au-dessus du sol,
//                 cad: secondes entre deux tirs, att: délai avant le premier, sort: vrai (elle sort d'un volet : grandit depuis la façade) }
//   vantail       tourelle derrière un volet de bois de la façade : elle DESCEND avec la façade (Tolbiac.Z), s'ouvre (annonce), tire en éventail, disparaît sous la nacelle.
//                 options : { ax: 0…1 } — n'est une cible que volet ouvert.
//   cisaille      se pose sur un câble de la nacelle et le scie : anneau qui se remplit ; à la fin elle appelle Tolbiac.surCoupe(cable). options : { cable: 0 | 1, duree }
//   conservateur  boss : un grand livre de laque blanche. Fermé il est blindé ; ouvert il « lit » (il tire) et il est fragile.
//                 Pages (éventails vers le bas) · Signets (zones rouges au sol) · Ligne (salve rasante à sauter) · Rappel (lucioles en piqué).
const Tolbiens = {
  NACRE: '#bff8ff',
  C: { coque: '#e6eef0', coqueO: '#9fb4bc', coqueN: '#6d848e', nuit: '#111c22', acier: '#1e2c34', lampe: '#bff8ff', bois: '#4f372c', boisC: '#8a6648', boisO: '#33241f' },
  R_LUC: { vitesse: 165, degats: 7, couleur: '#ff8a2a', rayon: 3.6, portee: 430, eclat: .9 },
  R_VAN: { vitesse: 185, degats: 8, couleur: '#ff8a2a', rayon: 4, portee: 520 },
  R_PAGE: { vitesse: 150, degats: 8, couleur: '#ff8a2a', rayon: 4, portee: 460, eclat: .8 },
  R_LIGNE: { vitesse: 250, degats: 10, couleur: '#ff8a2a', rayon: 4.4, portee: 620 },
  // ── Luciole (origine : centre, x = nez) ──
  L_COQUE: [-9, -3, -3, -7.4, 6, -6, 11.5, -1, 6, 3, -4, 3.6], L_CLAIR: [-3, -7.4, 6, -6, 11.5, -1, 3, -2.6, -6, -3.2],
  L_LAMPE: [-9.4, -.6, -4, 3.6, 4, 3.6, 6, 7.4, -3, 9.6, -9.6, 5.4], L_VISIERE: [4.6, -3.6, 10, -1.2, 5.4, -.4],
  luciole(c, e) {
    const D = Dessin, E = EN, C = this.C, m = e.m, s = e.echelle * (m.nait > 0 ? 1 - m.nait * .8 : 1) * 1.15;
    D.eclair = e.eclair > 0;
    const arme = e.etat === 'vise' || e.etat === 'fonce', cl = arme ? ((e.tEtat * 14) | 0) % 2 : 0;
    c.save(); c.translate(e.x, e.y - e.boite.h / 2 + (m.choc || 0) * 2); c.scale(s * e.face, s); c.rotate(U.borne(e.vx * e.face * .0018, -.4, .4) + (e.etat === 'fonce' ? .5 : 0));
    E.rotor(c, -2, -9.4, 9.5, e.t + (m.ph || 0));
    E.seg(c, -2, -6, -2, -9, 1.3, 1, C.nuit);
    E.f(c, this.L_LAMPE, arme ? (cl ? '#fff4e0' : '#ff8a2a') : C.lampe);
    E.f(c, this.L_COQUE, C.coqueO); E.f(c, this.L_CLAIR, C.coque); E.f(c, this.L_VISIERE, C.nuit);
    c.restore(); D.eclair = false;
  },
  // ── Vantail (origine : bas de la nacelle de tir ; le volet fait 112 de haut autour) ──
  V_POD: [-13, -24, -5, -31, 8, -30, 15, -22, 13, -10, -1, -6, -13, -11], V_POD_C: [-5, -31, 8, -30, 15, -22, 6, -23, -6, -24], V_SOCLE: [-16, -8, 16, -8, 12, -2, -12, -2],
  vantail(c, e) {
    const D = Dessin, E = EN, C = this.C, m = e.m, ouv = m.ouv || 0, x = e.x, y = e.y;
    D.eclair = e.eclair > 0;
    // la niche : noire, lueur chaude au fond ; le volet pivote sur son axe (il se réduit à sa tranche)
    c.fillStyle = '#070d10'; c.fillRect(x - 19, y - 68, 38, 112);
    if (ouv > 0) { c.globalAlpha = ouv * .8; c.fillStyle = '#3a2414'; c.fillRect(x - 16, y - 64, 32, 104); c.globalAlpha = 1; }
    if (ouv > .3) {
      c.save(); c.translate(x, y + (m.choc || 0) * 1.5); c.scale(e.face, 1);
      E.f(c, this.V_SOCLE, C.nuit);
      const a = m.loc == null ? .5 : m.loc;        // angle local du canon
      c.save(); c.translate(2, -18); c.rotate(a); E.rect(c, 4, -2.2, 17, 4.4, C.nuit); E.rect(c, 17, -3.2, 5, 6.4, EN.C.acierC); c.restore();
      E.f(c, this.V_POD, EN.C.acierM); E.f(c, this.V_POD_C, EN.C.plaque); E.rect(c, -11, -14, 6, 2.4, EN.C.ocre);
      if (!D.eclair) { const vise = e.etat === 'vise'; c.fillStyle = C.nuit; c.beginPath(); c.arc(5, -19, 4.4, 0, U.TAU); c.fill(); c.fillStyle = vise && ((e.tEtat * 16) | 0) % 2 ? '#fff4e0' : EN.C.signal; c.beginPath(); c.arc(5, -19, 2.9, 0, U.TAU); c.fill(); }
      c.restore();
    }
    const w = 38 * Math.cos(ouv * 1.42);
    c.fillStyle = D.T(ouv > .5 ? C.boisO : C.bois); c.fillRect(x - 19, y - 68, Math.max(3.4, w), 112);
    c.fillStyle = D.T(C.boisC); c.fillRect(x - 19 + Math.max(3.4, w) - 1.4, y - 68, 1.4, 112);
    if (ouv < .5) { c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x - 19, y - 13, w, 1.6); if (e.etat === 'ouvre' || m.clac > 0) { c.fillStyle = '#ffb060'; c.fillRect(x - 19 + w, y - 68, 2, 112); } }
    D.eclair = false;
  },
  // ── Cisaille (origine : centre) ──
  S_CORPS: [-11, -6, -4, -11, 7, -10, 12, -3, 9, 6, -6, 8, -12, 2], S_CORPS_C: [-4, -11, 7, -10, 12, -3, 4, -4, -7, -5.4],
  S_MACH_H: [6, -6, 19, -9, 21, -5, 9, -1], S_MACH_B: [6, 3, 19, 7, 21, 3, 9, -.4],
  cisaille(c, e) {
    const D = Dessin, E = EN, m = e.m, s = e.echelle * 1.15, mord = e.etat === 'mord', u = mord ? U.borne(m.t / m.duree, 0, 1) : 0;
    D.eclair = e.eclair > 0;
    const tr = mord ? (U.rv() - .5) * 1.4 : 0;
    c.save(); c.translate(e.x + tr, e.y - e.boite.h / 2 + (m.choc || 0) * 2); c.scale(s * e.face, s); c.rotate(mord ? 0 : U.borne(e.vx * e.face * .0015, -.3, .3));
    E.rotor(c, -3, -13.4, 10.5, e.t); E.seg(c, -3, -10, -3, -13, 1.4, 1, E.C.nuit);
    const j = mord ? .12 + .1 * Math.sin(e.t * 40) : .5;
    c.save(); c.rotate(-j); E.f(c, this.S_MACH_H, E.C.acierC); c.restore(); c.save(); c.rotate(j); E.f(c, this.S_MACH_B, E.C.acier); c.restore();
    E.f(c, this.S_CORPS, E.C.acierM); E.f(c, this.S_CORPS_C, E.C.plaque); E.rect(c, -10, -1, 5, 2.4, E.C.ocre);
    if (!D.eclair) { c.fillStyle = E.C.nuit; c.beginPath(); c.arc(2, -2.4, 4, 0, U.TAU); c.fill(); c.fillStyle = mord && u > .6 && ((e.t * 14) | 0) % 2 ? '#fff4e0' : E.C.signal; c.beginPath(); c.arc(2, -2.4, 2.6, 0, U.TAU); c.fill(); }
    c.restore(); D.eclair = false;
    if (mord) {       // le compte à rebours : un anneau qui se ferme autour de la morsure
      c.save(); c.lineCap = 'butt'; c.strokeStyle = 'rgba(8,12,16,.6)'; c.lineWidth = 4.4; c.beginPath(); c.arc(e.x, e.y - e.boite.h / 2, 23, 0, U.TAU); c.stroke();
      c.strokeStyle = u > .66 ? (((e.t * 12) | 0) % 2 ? '#ffffff' : '#ff2a3c') : '#ff8a2a'; c.lineWidth = 2.8; c.beginPath(); c.arc(e.x, e.y - e.boite.h / 2, 23, -U.PI / 2, -U.PI / 2 + U.TAU * u); c.stroke(); c.restore();
    }
  },
  // ── Le Conservateur (origine : bas de la boîte ; le dos du livre est au centre) ──
  K_DOS: [-17, -10, -9, -19, 9, -19, 17, -10, 11, 8, 0, 15, -11, 8], K_DOS_C: [-9, -19, 9, -19, 17, -10, 6, -11, -8, -12], K_DOS_O: [-11, 8, 0, 15, 11, 8, 6, 3, -7, 3],
  K_AILE: [0, -5, 50, -8.4, 58, -1, 50, 6, 0, 7], K_AILE_C: [0, -5, 50, -8.4, 58, -1, 40, -2.4, 4, -1.4], K_AILE_B: [6, 3.4, 48, 3, 50, 6, 0, 7],
  conservateur(c, e) {
    const D = Dessin, E = EN, C = this.C, m = e.m, s = e.echelle, ouv = m.ouv || 0, t = e.t;
    D.eclair = e.eclair > 0;
    c.save(); c.translate(e.x, e.y - 22 * s + Math.sin(t * 2.1) * 1.6 + (m.choc || 0) * 2); c.scale(s, s); c.rotate(U.borne(e.vx * .0009, -.16, .16) + (m.tangue || 0));
    // rotors au-dessus des charnières
    E.seg(c, -13, -17, -15, -24, 1.8, 1.3, C.nuit); E.seg(c, 13, -17, 15, -24, 1.8, 1.3, C.nuit); E.rotor(c, -15, -25, 15, t); E.rotor(c, 15, -25, 15, t + 1.1);
    // les deux plats du livre : fermés ils pendent et couvrent le dos (blindage) ; ouverts ils s'étalent, les pages dessous
    const a = U.mix(1.22, -.1, ouv);
    for (let k = -1; k <= 1; k += 2) {
      c.save(); c.translate(k * 13, -13); c.scale(k, 1); c.rotate(a);
      if (ouv > .15) {           // pages : lamelles claires qui battent
        for (let i = 0; i < 6; i++) { const px = 8 + i * 7.4, bat = Math.sin(t * 13 + i * 1.3 + k) * .2 * ouv + (m.feu > 0 ? .3 : 0); c.save(); c.translate(px, 5); c.rotate(.12 + bat); c.fillStyle = D.T(i % 2 ? '#f4f8f2' : '#cfdcd8'); c.fillRect(0, 0, 2, 13 * ouv); c.restore(); }
      }
      E.f(c, this.K_AILE, C.coqueO); E.f(c, this.K_AILE_C, C.coque); E.f(c, this.K_AILE_B, C.coqueN);
      E.rect(c, 30, -6.6, 12, 1.8, E.C.signal); E.rect(c, 3, -3.6, 3, 9, C.nuit);
      c.restore();
    }
    E.f(c, this.K_DOS, C.acier); E.f(c, this.K_DOS_C, E.C.acierC); E.f(c, this.K_DOS_O, C.nuit);
    // l'œil : une fente dans le dos. Nacre au repos, orange quand il arme, blanc qui bat quand il est fragile.
    if (!D.eclair) {
      const arme = m.arme > 0, fragile = ouv > .6;
      c.fillStyle = C.nuit; c.fillRect(-10, -6.4, 20, 6.4);
      c.fillStyle = arme ? (((t * 14) | 0) % 2 ? '#fff4e0' : '#ff8a2a') : fragile ? (((t * 7) | 0) % 2 ? '#ffffff' : '#ffd66a') : C.lampe;
      const w = 7 + 2 * Math.sin(t * 3); c.fillRect(-w, -4.6, w * 2, 2.8);
    }
    c.restore(); D.eclair = false;
  },
  // retire un ennemi sans bruit ni butin (volet passé sous la nacelle, cisaille qui a fini)
  retire(e) { e.mort = true; e.tMort = 9; e.intouchable = true; },
  sol() { return Monde.cam.sol; },
  // ── morts variées de la Luciole : après l'explosion du moteur, il reste une épave qui joue une des trois fins ──
  //    0 vrille : la coque part en tire-bouchon, fumante · 1 décapitée : le rotor file vers le ciel, la coque tombe comme une pierre, lampe qui clignote
  //    2 fendue : deux moitiés s'écartent, la lampe roule entre les deux
  epaves: [], _nE: 0,
  epave(e) {
    if (this.epaves.length > 14) this.epaves.shift();
    const g = (this._nE++) % 3, d = e.x < Joueur.x ? -1 : 1, cy = e.y - e.boite.h / 2;
    if (g === 0) this.epaves.push({ g, p: 0, x: e.x, y: cy, vx: d * (60 + U.rv() * 60), vy: -150, a: 0, va: d * 15, t: 0, f: e.face, ph: U.rv() * 6 });
    else if (g === 1) { this.epaves.push({ g, p: 0, x: e.x, y: cy, vx: d * 20, vy: -40, a: 0, va: d * 2.4, t: 0, f: e.face, ph: 0 }); this.epaves.push({ g, p: 1, x: e.x, y: cy - 9, vx: -d * 70, vy: -330, a: 0, va: 0, t: 0, f: e.face, ph: 0 }); }
    else { this.epaves.push({ g, p: 2, x: e.x, y: cy, vx: -110 - U.rv() * 40, vy: -190, a: 0, va: -7, t: 0, f: e.face, ph: 0 }); this.epaves.push({ g, p: 3, x: e.x, y: cy, vx: 110 + U.rv() * 40, vy: -150, a: 0, va: 8, t: 0, f: e.face, ph: 0 }); this.epaves.push({ g, p: 4, x: e.x, y: cy, vx: d * 30, vy: -260, a: 0, va: 0, t: 0, f: 1, ph: 0 }); }
  },
  majEpaves(dt) {
    const A = this.epaves, P = Particules, bas = Monde.cam.y + Ecran.H / Ecran.ZM + 30;
    for (let i = A.length - 1; i >= 0; i--) {
      const q = A[i]; q.t += dt;
      if (q.p === 1) { q.vy += 120 * dt; q.vx *= 1 - dt * .8; }                      // le rotor seul plane
      else q.vy += (q.g === 0 ? 620 : 1100) * dt;
      if (q.g === 0 && q.p === 0) { q.x += Math.cos(q.t * 11 + q.ph) * 70 * dt; if (((q.t * 30) | 0) !== (((q.t - dt) * 30) | 0)) P.emet(P.FUMEE, q.x, q.y, 0, -20, .5, 5, '#2a2140', -20); }
      if (q.g === 1 && q.p === 0 && ((q.t * 16) | 0) !== (((q.t - dt) * 16) | 0)) P.emet(P.ETINCELLE, q.x, q.y, U.rv() * 60 - 30, -60, .25, .8, '#ffc070', 300);
      q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.va * dt;
      const fini = q.t > 2.6 || q.y > bas || (q.p === 1 && q.y < Monde.cam.y - 30);
      if (fini) A.splice(i, 1);
    }
  },
  dessineEpaves(c) {
    const E = EN, C = this.C;
    for (const q of this.epaves) {
      const al = q.t > 2 ? Math.max(0, 1 - (q.t - 2) / .6) : 1; if (al <= 0) continue;
      c.save(); c.globalAlpha = al; c.translate(q.x, q.y); c.scale(1.15 * q.f, 1.15); c.rotate(q.a);
      if (q.p === 0) {
        E.f(c, this.L_LAMPE, q.g === 1 ? (((q.t * 12) | 0) % 2 ? C.lampe : C.nuit) : '#3c5058'); E.f(c, this.L_COQUE, C.coqueO); E.f(c, this.L_CLAIR, q.g === 0 ? C.coqueN : C.coque); E.f(c, this.L_VISIERE, C.nuit);
        if (q.g === 0) { E.seg(c, -2, -6, -2, -9, 1.3, 1, C.nuit); E.rotor(c, -2, -9.4, 9.5, q.t * .3); }
      } else if (q.p === 1) { c.rotate(Math.sin(q.t * 5) * .5); E.seg(c, 0, 0, 0, 4, 1.3, 1, C.nuit); E.rotor(c, 0, 0, 9.5, q.t * 3); }
      else if (q.p === 2) { c.beginPath(); c.rect(-14, -12, 15, 24); c.clip(); E.f(c, this.L_COQUE, C.coqueO); E.f(c, this.L_CLAIR, C.coque); }
      else if (q.p === 3) { c.beginPath(); c.rect(1, -12, 14, 24); c.clip(); E.f(c, this.L_COQUE, C.coqueO); E.f(c, this.L_CLAIR, C.coque); E.f(c, this.L_VISIERE, C.nuit); }
      else { c.translate(0, -4); E.f(c, this.L_LAMPE, ((q.t * 9) | 0) % 2 ? C.lampe : '#ff8a2a'); }
      c.restore();
    }
  }
};

// ───────── la Luciole ─────────
Ennemis.def('luciole', {
  nom: 'Luciole', famille: 'R', pv: 16, vol: true, boite: { l: 22, h: 16 }, masse: .4, score: 50, ferraille: 1, special: 1, explose: .7, rayonDessin: 30, entree: .45, lisere: '#bff8ff',
  init(e) {
    const m = e.m, lv = Monde.largeurVue();
    m.mode = m.mode || 'rang'; if (m.ax == null) m.ax = U.borne((e.x - Monde.cam.x) / lv, .12, .72); if (m.h == null) m.h = 96 + U.r() * 44;
    m.cad = m.cad || 2.8; m.att = m.att == null ? .9 + U.r() * 1.4 : m.att; m.ph = U.r() * 6.28; m.ang = U.PI / 2; m.r = m.r || 46; m.w = m.w || 1.5; m.choc = 0;
    m.nait = m.sort ? 1 : 0; if (m.sort) e.intouchable = true;
    e.etat = 'vol';
  },
  ia(e, dt, o) {
    const m = e.m, J = Joueur, lv = Monde.largeurVue(), sol = Tolbiens.sol(), cy = e.y - e.boite.h / 2; e.tEtat += dt;
    if (m.nait > 0) { m.nait = Math.max(0, m.nait - dt * 2.2); if (m.nait <= 0) e.intouchable = false; }
    if (e.etat === 'vol') {
      let tx = Monde.cam.x + m.ax * lv + Math.sin(e.t * .9 + m.ph) * 14, ty = sol - m.h + Math.sin(e.t * 2.3 + m.ph) * 5;
      if (m.mode === 'ronde') { tx = Monde.cam.x + m.ax * lv + Math.cos(e.t * m.w + m.ph) * m.r; ty = sol - m.h + Math.sin(e.t * m.w + m.ph) * m.r * .42; }
      ty = Math.max(ty, Monde.cam.y + (104 + e.boite.h * .5 * Ecran.ZM) / Ecran.ZM);      // jamais dans l'ATH (score à droite, vie à gauche) : le haut du livre reste à 104 points d'écran au moins
      e.vx = U.vers(e.vx, U.borne((tx - e.x) * 3.2, -230, 230), 4.5, dt); e.vy = U.vers(e.vy, U.borne((ty + e.boite.h / 2 - e.y) * 3.2, -200, 200), 4.5, dt);
      if (Math.abs(o.dx(e)) > 4) o.regarde(e);
      m.att -= dt;
      if (m.att <= 0 && m.nait <= 0 && o.peutAttaquer(e)) { e.etat = 'vise'; e.tEtat = 0; m.ang = m.mode === 'pluie' ? U.PI / 2 : Math.atan2((J.y - 28) - cy, J.x - e.x); Sons.joue('alerte'); }
    } else if (e.etat === 'vise') {
      e.alerte = 1; e.vx = U.vers(e.vx, 0, 8, dt); e.vy = U.vers(e.vy, 0, 8, dt);
      const pique = m.mode === 'pique', d = pique ? .62 : .5;
      if (m.mode !== 'pluie' && e.tEtat < d - .2) m.ang = Math.atan2((J.y - 28) - cy, J.x - e.x);      // l'annonce se fige 0,2 s avant le coup
      if (e.tEtat >= d) {
        if (pique) { e.etat = 'fonce'; e.tEtat = 0; m.touche = false; Sons.joue('tirEnnemi'); }
        else { EN.tire(e.x + Math.cos(m.ang) * 9, cy + Math.sin(m.ang) * 9, m.ang, Tolbiens.R_LUC); e.etat = 'vol'; e.tEtat = 0; m.att = m.cad * (.8 + U.r() * .4); m.choc = .6; }
      }
    } else if (e.etat === 'fonce') {
      e.alerte = 1; e.vx = Math.cos(m.ang) * 430; e.vy = Math.sin(m.ang) * 430;
      if (!m.touche && J.vivant && Math.hypot(J.x - e.x, (J.y - 28) - cy) < 20) { m.touche = true; J.touche(12, Math.sign(e.vx) || 1, false, null); }
      if (e.tEtat > .55 || cy > sol - 12) { e.etat = 'vol'; e.tEtat = 0; m.att = m.cad * (.8 + U.r() * .4); if (cy > sol - 12) { e.y = sol - 12 + e.boite.h / 2; Particules.impact(e.x, sol - 2, -U.PI / 2, '#ffd9a0', 5); } }
    }
  },
  surCoup(e) { e.m.choc = 1; },
  surMort(e) { EN.epave(e.x, e.y - 8, 2, 2.2, '#9fb4bc'); Tolbiens.epave(e); },
  dessine(c, e) { Tolbiens.luciole(c, e); },
  lumiere(e, L) {
    const m = e.m, cy = e.y - e.boite.h / 2, arme = e.etat === 'vise' || e.etat === 'fonce';
    L.halo(e.x - e.face * 4, cy + 5, arme ? 13 : 10, arme ? '#ff8a2a' : '#bff8ff', arme ? .95 : .6 * (1 - m.nait));
    if (e.etat === 'vise') EN.annonce(L, e.x, cy, m.ang, U.borne(e.tEtat / .45, 0, 1), '#ff8a2a', m.mode === 'pique' ? 300 : 230);
    if (!arme) Decors.refletLumiere(e.x, cy, 12, '#bff8ff', .25);
  }
});

// ───────── le Vantail ─────────
Ennemis.def('vantail', {
  nom: 'Vantail', famille: 'E', pv: 46, vol: true, boite: { l: 30, h: 30 }, masse: 30, score: 150, ferraille: 3, special: 3, explose: 1, rayonDessin: 72, entree: .2,
  init(e) {
    const m = e.m, lv = Monde.largeurVue();
    if (m.ax != null) e.x = Monde.cam.x + m.ax * lv;
    e.x = Math.round(e.x); m.y0 = Monde.cam.y + (m.dy || 24); m.Z0 = Tolbiac.Z; e.y = m.y0; m.ouv = 0; m.att = .3; m.ang = 1; m.loc = .6; m.clac = 0; m.choc = 0; m.n = 0;
    e.intouchable = true; e.etat = 'ferme'; e.face = Joueur.x >= e.x ? 1 : -1;
  },
  ia(e, dt, o) {
    const m = e.m, J = Joueur, sol = Tolbiens.sol(), bx = e.x + e.face * 6, by = e.y - 18; e.tEtat += dt; e.vx = 0; e.vy = 0;
    e.y = m.y0 + (Tolbiac.Z - m.Z0) * (m.fixe ? 0 : 1);          // il descend avec la façade
    if (m.clac > 0) m.clac -= dt;
    if (e.etat === 'ferme') { if (e.y - 18 > Monde.cam.y + 50) { e.etat = 'ouvre'; e.tEtat = 0; Sons.joue('alerte'); } }
    else if (e.etat === 'ouvre') { m.ouv = Math.min(1, e.tEtat / .5); e.alerte = 1; if (m.ouv >= 1) { e.intouchable = false; e.etat = 'veille'; m.att = .3; EN.etincelles(e.x - 19, e.y - 40, 0, 4, '#ffb060', .7); } }
    else {
      e.face = J.x >= e.x ? 1 : -1;
      const vise = Math.atan2((J.y - 28) - by, J.x - bx);
      if (e.etat === 'veille') { m.ang = vise; m.att -= dt; if (m.att <= 0 && o.peutAttaquer(e) && e.y < sol - 34) { e.etat = 'vise'; e.tEtat = 0; Sons.joue('alerte'); } }
      else if (e.etat === 'vise') {
        e.alerte = 1; if (e.tEtat < .42) m.ang = vise;
        if (e.tEtat >= .62) { for (let k = -1; k <= 1; k++) EN.tire(bx + Math.cos(m.ang) * 20, by + Math.sin(m.ang) * 20, m.ang + k * .25, Tolbiens.R_VAN); m.choc = 1; m.n++; e.etat = 'veille'; m.att = 1.25; }
      }
      m.loc = e.face > 0 ? m.ang : U.ecartAngle(0, U.PI - m.ang);
    }
    if (e.y - 30 > sol + 6) Tolbiens.retire(e);                     // passé sous le plancher : perdu de vue
  },
  surCoup(e) { e.m.choc = 1; },
  surMort(e) { EN.epave(e.x, e.y - 18, 4, 3, '#4f372c'); EN.fumee(e.x, e.y - 20, 2, 9); },
  dessine(c, e) { Tolbiens.vantail(c, e); },
  lumiere(e, L) {
    const m = e.m, bx = e.x + e.face * 6, by = e.y - 18;
    if (m.ouv > 0) L.halo(e.x, e.y - 14, 34 * m.ouv, '#ffb060', .3 * m.ouv);
    if (m.ouv >= 1) L.halo(e.x + e.face * 5, e.y - 19, 9, '#ff5a36', .8);
    if (e.etat === 'vise') { const f = U.borne(e.tEtat / .5, 0, 1); for (let k = -1; k <= 1; k++) EN.annonce(L, bx + Math.cos(m.ang) * 20, by + Math.sin(m.ang) * 20, m.ang + k * .25, k ? f * .6 : f, '#ff8a2a', 260); }
  }
});

// ───────── la Cisaille ─────────
Ennemis.def('cisaille', {
  nom: 'Cisaille', famille: 'B', pv: 54, vol: true, boite: { l: 26, h: 22 }, masse: 3, score: 200, ferraille: 4, special: 4, explose: .95, rayonDessin: 40, entree: .3,
  init(e) { const m = e.m; m.cable = m.cable ? 1 : 0; m.t = 0; m.duree = m.duree || 6; m.tg = 0; m.choc = 0; m.dit = false; e.etat = 'approche'; },
  ia(e, dt, o) {
    const m = e.m, sol = Tolbiens.sol(); e.tEtat += dt;
    let n = null; for (const q of Tolbiac.nacelles) if (q.on) n = q;
    const tx = n ? (m.cable ? n.x1 - 30 : n.x0 + 30) + (m.cable ? -9 : 9) : e.x, ty = sol - 124 + e.boite.h / 2;
    if (e.etat === 'approche') {
      e.face = m.cable ? 1 : -1;
      e.vx = U.vers(e.vx, U.borne((tx - e.x) * 3, -250, 250), 5, dt); e.vy = U.vers(e.vy, U.borne((ty - e.y) * 3, -220, 220), 5, dt);
      if (n && Math.hypot(tx - e.x, ty - e.y) < 7 && Tolbiac.cable[m.cable] >= 1) { e.etat = 'mord'; e.tEtat = 0; e.x = tx; e.y = ty; e.vx = e.vy = 0; Sons.joue('alerte'); Particules.texte(e.x, e.y - 40, 'CÂBLE', '#ff8a2a', 13); }
    } else if (e.etat === 'mord') {
      e.vx = e.vy = 0; e.x = tx; e.y = ty; m.t += dt; m.tg -= dt; if (m.t > m.duree * .6) e.alerte = 1;
      if (m.tg <= 0) { m.tg = .07; EN.etincelles(e.x + e.face * 12, e.y - 11, e.face > 0 ? .4 : U.PI - .4, 3, '#ffc070', .9); if (U.rv() < .25) Sons.joue('impact'); }
      if (m.t >= m.duree) { if (Tolbiac.surCoupe) Tolbiac.surCoupe(m.cable, e); e.etat = 'fuit'; e.tEtat = 0; e.intouchable = true; }
    } else { e.vx = U.vers(e.vx, (m.cable ? 1 : -1) * 260, 4, dt); e.vy = U.vers(e.vy, -200, 4, dt); if (e.tEtat > 1.1) Tolbiens.retire(e); }
  },
  surCoup(e) { e.m.choc = 1; },
  surMort(e) { EN.epave(e.x, e.y - 10, 4, 2.8, '#514e69'); },
  dessine(c, e) { Tolbiens.cisaille(c, e); },
  lumiere(e, L) { const cy = e.y - e.boite.h / 2; L.halo(e.x + e.face * 2, cy - 2, 9, '#ff5a36', .8); if (e.etat === 'mord') L.halo(e.x + e.face * 12, cy, 14 + U.rv() * 8, '#ffc070', .9); }
});

// ───────── le Conservateur ─────────
Ennemis.def('conservateur', {
  nom: 'Le Conservateur', famille: 'BOSS', pv: 1500, vol: true, boite: { l: 96, h: 44 }, masse: 80, score: 2500, ferraille: 14, special: 10, explose: 2, rayonDessin: 96, entree: .8,
  insensible: true, phases: [.5], lisere: '#bff8ff',
  init(e) {
    const m = e.m; e.echelle *= 1.12; e.boite.l *= 1.12; e.boite.h *= 1.12; e.demiL = e.boite.l / 2;
    m.ouv = 0; m.veutOuv = 0; m.arme = 0; m.feu = 0; m.i = 0; m.n = 0; m.tg = 0; m.phase = 1; m.cote = -1; m.tangue = 0; m.choc = 0; m.blinde = 0; m.agonie = 0; m.decal = 0; m.zx = 0; m.ly = 0; m.dir = 1; m.rappel = false; m.dit = 0; m.haut = 1e9;
    if (!EN.enPlanche) { e.x = Monde.cam.x + Monde.largeurVue() * .46; e.y = Monde.cam.y - 30; }
    e.etat = 'entree'; e.intouchable = true;
    if (m.pv0) e.pv = Math.round(e.pvMax * m.pv0);          // essai : ?pvboss=0.2
  },
  // hauteur de croisière : le haut du livre reste sous l'ATH (66 points)
  croisiere(e) { return Monde.cam.y + 68 / Ecran.ZM + e.boite.h + 4; },
  vaA(e, x, y, v, dt) { e.vx = U.vers(e.vx, U.borne((x - e.x) * 3, -v, v), 5, dt); e.vy = U.vers(e.vy, U.borne((y - e.y) * 3, -v, v), 5, dt); },
  va(e, etat) { e.etat = etat; e.tEtat = 0; e.m.n = 0; e.m.tg = 0; },
  suivant(e) {
    const m = e.m, P2 = m.phase === 2, S = P2 ? ['pages', 'signets', 'ligne', 'pages', 'ligne', 'signets'] : ['pages', 'signets', 'pages', 'ligne'];
    this.va(e, S[m.i % S.length]); m.i++; m.cote = -m.cote;
  },
  ia(e, dt, o) {
    const K = this, m = e.m, J = Joueur, T = Tolbiens, sol = T.sol(), C = Monde.cam, lv = Monde.largeurVue(), P2 = m.phase === 2, cz = K.croisiere(e), s = e.echelle;
    const GX = C.x + 140, DX = C.x + 390, MX = C.x + 265, et = e.etat;
    e.tEtat += dt; m.tg -= dt; m.blinde -= dt; if (m.feu > 0) m.feu -= dt;
    let veut = 0, arme = 0;
    if (e.tVu > 1 && e.y - e.boite.h < m.haut) m.haut = e.y - e.boite.h;
    if (et === 'agonie') {
      m.agonie -= dt; veut = 1; m.tangue = Math.sin(e.t * 30) * .12; e.vx = U.pousse(e.vx, 0, 600 * dt); e.vy = U.vers(e.vy, 26, 2, dt);
      if (m.tg <= 0) { m.tg = .11; e.eclair = .05; Monde.secousse(.15); const bx = e.x + (U.rv() - .5) * 110 * s, by = e.y - 6 - U.rv() * 40 * s; EN.boum(bx, by, .7 + U.rv() * .6, 0); EN.fumee(bx, by, 2, 10); const q = Particules.emet(Particules.DEBRIS, bx, by, (U.rv() - .5) * 240, -120 - U.rv() * 160, 1.6, 4.4, '#f4f8f2', 300); q.vr = (U.rv() - .5) * 20; }
      if (m.agonie <= 0) { e.intouchable = false; Ennemis.tue(e, -1); return; }
    } else if (et === 'entree') {
      K.vaA(e, MX, cz, 170, dt); veut = e.tEtat > .9 && e.tEtat < 1.9 ? 1 : 0;
      if (e.tEtat > 2.3) { e.intouchable = false; K.suivant(e); }
    } else if (et === 'bascule') {         // passage en phase 2 : il se referme, tremble, rappelle l'essaim
      K.vaA(e, MX, cz, 200, dt); m.tangue = Math.sin(e.t * 26) * .1 * Math.max(0, 1 - e.tEtat / 1.6);
      if (m.tg <= 0) { m.tg = .1; EN.etincelles(e.x + (U.rv() - .5) * 80, e.y - 20, U.rv() * U.TAU, 3, '#ffd9a0', 1); }
      if (!m.rappel && e.tEtat > .7) { m.rappel = true; Sons.joue('alerte'); for (let k = 0; k < 4; k++) Ennemis.cree('luciole', C.x + lv * (.2 + k * .17), C.y + 10, { mode: 'pique', ax: .16 + k * .17, h: 118 + (k % 2) * 22, att: 1 + k * .55, cad: 2.6, duBoss: true, vague: e.vague }); }
      if (e.tEtat > 1.9) { m.tangue = 0; e.intouchable = false; K.suivant(e); }
    } else if (et === 'pages') {
      // il vient se placer, s'ouvre (annonce : l'éventail se dessine), puis lit : salves décalées, la brèche se déplace
      const px = U.borne(m.cote > 0 ? MX + 70 : MX - 70, GX, DX);
      K.vaA(e, px, cz, 190, dt);
      const t0 = .75, pas = P2 ? .46 : .58, nb = P2 ? 4 : 3;
      veut = e.tEtat > .25 ? 1 : 0; arme = e.tEtat > .3 && m.n < nb ? 1 : 0;
      if (e.tEtat >= t0 + m.n * pas && m.n < nb) {
        const dec = (m.n % 2) * .5 + m.decal, y0 = e.y - 8 * s;
        for (let k = 0; k < 7; k++) { const a = .42 + (k + dec) * (U.PI - .84) / 7; EN.tire(e.x + Math.cos(a) * 30 * s, y0 + Math.sin(a) * 8, a, T.R_PAGE); }
        m.n++; m.feu = .2; m.choc = .7; Monde.secousse(.08);
      }
      if (e.tEtat >= t0 + nb * pas + (P2 ? 1.1 : 1.5)) { m.decal = U.r() * .5; K.suivant(e); }
    } else if (et === 'signets') {
      // fermé, il suit le héros et laisse tomber ses signets : zones rouges au sol, l'une après l'autre
      K.vaA(e, U.borne(J.x, GX, DX), cz, 150, dt);
      const nb = P2 ? 5 : 3, pas = P2 ? .46 : .6; arme = m.n < nb ? 1 : 0;
      if (e.tEtat >= .5 + m.n * pas && m.n < nb) {
        const zx = U.borne(J.x + J.vx * .25 + (m.n % 2 ? 26 : -14), C.x + 96, C.x + 428);
        EN.zone(zx, sol, 40, .86, 16); m.zx = zx; m.n++; m.feu = .2; Sons.joue('alerte');
      }
      if (e.tEtat >= .5 + nb * pas + .9) K.suivant(e);
    } else if (et === 'ligne') {
      // il descend à un bout de la nacelle, à hauteur d'homme : une ligne de texte rasante — on la saute
      const bx = m.cote > 0 ? C.x + 420 : C.x + 112, by = sol - 6; m.dir = m.cote > 0 ? -1 : 1;
      K.vaA(e, bx, e.tEtat < 2.6 ? by : cz, 210, dt);
      const pret = Math.abs(e.x - bx) < 14 && Math.abs(e.y - by) < 8;
      if (!pret && e.tEtat < 1.2) { m.tLigne = 0; } else m.tLigne = (m.tLigne || 0) + dt;
      const tl = m.tLigne || 0, nb = 3, rafales = P2 ? 2 : 1, pas = .15;
      veut = tl > .1 && e.tEtat < 2.6 ? 1 : 0; arme = tl > 0 && m.n < nb * rafales ? 1 : 0; m.ly = e.y - 22 * s;
      if (m.n < nb * rafales) { const r = (m.n / nb) | 0, tt = .62 + r * .95 + (m.n % nb) * pas; if (tl >= tt) { EN.tire(e.x + m.dir * 34 * s, m.ly, m.dir > 0 ? 0 : U.PI, T.R_LIGNE); m.n++; m.feu = .15; m.choc = .5; } }
      if (e.tEtat >= (P2 ? 3.6 : 2.9) && Math.abs(e.y - cz) < 30) K.suivant(e);
    }
    m.arme = arme; m.veutOuv = veut;
    m.ouv = U.pousse(m.ouv, veut, dt * (veut ? 2.6 : 3.4));
    // seuil de phase
    if (m.phase === 1 && e.pv <= e.pvMax * .5 && et !== 'agonie') { m.phase = 2; m.i = 0; e.intouchable = true; K.va(e, 'bascule'); m.rappel = false; Particules.explosion(e.x, e.y - 20, 1.1); Monde.secousse(.35); Sons.joue('explosion'); }
  },
  // fermé : blindé (un quart des dégâts) ; ouvert : fragile (une fois et demie)
  pare(e, degats) {
    const m = e.m; if (e.etat === 'agonie') return true;
    if (m.ouv > .6) { e.pv -= degats * .5; m.kAff = 1.5; if (m.dit !== 2 && m.blinde <= 0) { m.dit = 2; m.blinde = 2.5; Particules.texte(e.x, e.y - e.boite.h - 8, 'POINT FAIBLE', '#ffd66a', 13); } }
    else { e.pv += degats * .75; m.kAff = .25; if (m.blinde <= 0) { m.blinde = 2.2; m.dit = 1; Particules.texte(e.x, e.y - e.boite.h - 8, 'BLINDÉ', '#ffb24a', 12); } }
    if (e.pv - degats <= 0 && e.etat !== 'agonie') {          // dernier coup : il ne meurt pas d'un bloc, il se défait
      e.pv = degats + 1; e.intouchable = true; e.etat = 'agonie'; e.tEtat = 0; m.agonie = 1.7; m.tg = 0; Monde.ralenti(.35, .5); Sons.joue('explosion'); Interface.tais();
      for (const q of Ennemis.actifs) if (!q.mort && q.m.duBoss) Ennemis.tue(q, 1);
      for (const z of EN.zones) z.on = false;
    }
    return false;
  },
  surCoup(e) { e.m.choc = Math.max(e.m.choc, .5); },
  surMort(e) {
    const s = e.echelle; Tirs.p.forEach(q => { if (q.on && !q.ami) q.on = false; });
    for (let k = 0; k < 7; k++) EN.boum(e.x + (U.rv() - .5) * 130 * s, e.y - 20 + (U.rv() - .5) * 60, 1 + U.rv() * .9, .08 + k * .12);
    EN.epave(e.x, e.y - 20, 12, 4.4, '#9fb4bc'); EN.epave(e.x, e.y - 20, 8, 3.6, '#1e2c34');
    for (let k = 0; k < 26; k++) { const q = Particules.emet(Particules.DEBRIS, e.x + (U.rv() - .5) * 90, e.y - 20 + (U.rv() - .5) * 30, (U.rv() - .5) * 420, -90 - U.rv() * 260, 2 + U.rv() * 1.4, 3 + U.rv() * 2.6, k % 3 ? '#f4f8f2' : '#cfdcd8', 190); q.vr = (U.rv() - .5) * 16; }      // les pages
    Particules.anneau(e.x, e.y - 20, 170, '#bff8ff', .7); Monde.secousse(.7);
  },
  dessine(c, e) { Tolbiens.conservateur(c, e); },
  lumiere(e, L) {
    const m = e.m, s = e.echelle, cy = e.y - 22 * s, col = m.arme > 0 ? '#ff8a2a' : m.ouv > .6 ? '#ffd66a' : '#bff8ff';
    L.halo(e.x, cy - 3, 20 + 6 * m.ouv, col, .85);
    if (m.ouv > .2) { L.halo(e.x - 40 * s, cy + 6, 34, '#fff0d0', .25 * m.ouv); L.halo(e.x + 40 * s, cy + 6, 34, '#fff0d0', .25 * m.ouv); }
    const et = e.etat;
    if (et === 'pages' && m.arme > 0 && e.tEtat > .3) {            // l'éventail annoncé : sept traits, ceux de la prochaine salve
      const f = U.borne((e.tEtat - .3) / .4, 0, 1), dec = (m.n % 2) * .5 + m.decal;
      for (let k = 0; k < 7; k++) { const a = .42 + (k + dec) * (U.PI - .84) / 7; L.rayon(e.x + Math.cos(a) * 30 * s, e.y - 8 * s, e.x + Math.cos(a) * 150, e.y - 8 * s + Math.sin(a) * 150, .9, '#ff8a2a', .16 + .3 * f, false); }
    }
    if (et === 'signets' && m.feu > 0) L.rayon(e.x, e.y - 6, m.zx, Tolbiens.sol(), 2.2, '#ff2a3c', m.feu * 4, true);
    if (et === 'ligne' && m.arme > 0 && (m.tLigne || 0) > 0) { const f = U.borne(m.tLigne / .55, 0, 1); EN.annonce(L, e.x + m.dir * 34 * s, m.ly, m.dir > 0 ? 0 : U.PI, f, '#ff8a2a', 520); }
    Decors.refletLumiere(e.x, e.y, 30, col, .3);
  }
});
