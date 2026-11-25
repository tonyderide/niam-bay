'use strict';
// ───────── Mission 5 « Hors réseau » — ce qui vit sous terre : l'infiltration (Sous), le Lampiste, la Sonde, le Limier (boss) ─────────
// INFILTRATION, avec les commandes de toujours :
//   · une SENTINELLE (Lampiste, Sonde) qui n'a rien vu est « intouchable » : ARIA ne marque pas ceux qui ne t'ont pas vu, le tir automatique les ignore ;
//   · elle porte une lumière. Rester dans son faisceau fait monter son soupçon (losange au-dessus d'elle) ; plein = ALERTE : toutes les sentinelles
//     voisines se réveillent, deviennent des ennemis ordinaires, et la mission envoie des renforts (Sous.surAlarme) ;
//   · on est invisible dans une zone d'ombre (Sous.ombres, posées par la mission) et pendant l'invulnérabilité d'une glissade ;
//   · toucher une sentinelle qui n'a rien vu la neutralise sans bruit (« SILENCE », points, jauge) : par le dos, depuis l'ombre, ou en sautant jusqu'à la Sonde.
//   Sous.aria (0…1) : les marqueurs d'ARIA (contour cyan des faisceaux). Quand elle se tait, il ne reste que la lumière elle-même.
//   Sous.noir (0…1) : obscurité du lieu (calque du décor 65, percé par toutes les lumières). Sous.perle : éclat de la perle (elle clignote dans l'ossuaire).
// Essais : ?mission=banc&e=lampiste,sonde · ?planche=ennemis
const Sous = {
  PORTEE: 200, DEMI: 40,                 // portée du faisceau d'un Lampiste ; demi-largeur de la tache d'une Sonde
  ombres: [], nOmbres: 0,                // zones d'ombre [x0, x1] (monde)
  aria: 1, noir: 0, perle: 1, fondu: 0,  // fondu : noir de transition entre deux lieux (0…1)
  alerte: 0, nAlertes: 0, nSilences: 0, vu: 0, cache: false, surAlarme: null,
  reset() { this.nOmbres = 0; this.aria = 1; this.noir = 0; this.perle = 1; this.fondu = 0; this.alerte = 0; this.nAlertes = 0; this.nSilences = 0; this.vu = 0; this.cache = false; },
  ombre(x0, x1) { let o = this.ombres[this.nOmbres]; if (!o) o = this.ombres[this.nOmbres] = { x0: 0, x1: 0 }; o.x0 = x0; o.x1 = x1; this.nOmbres++; },
  dansOmbre(x) { for (let i = 0; i < this.nOmbres; i++) { const o = this.ombres[i]; if (x >= o.x0 && x <= o.x1) return true; } return false; },
  // centre de la zone d'ombre la plus proche de x dans [a, b] (ou NaN)
  ombreVers(x, a, b) { let m = NaN, dm = 1e9; for (let i = 0; i < this.nOmbres; i++) { const o = this.ombres[i], cx = (o.x0 + o.x1) / 2; if (cx < a || cx > b) continue; const d = Math.abs(cx - x); if (d < dm) { dm = d; m = cx; } } return m; },
  invisible() { const J = Joueur; return !J.vivant || this.cache || (J.etat === 'esquive' && J.tEtat < J.R.esqInv1); },
  // à appeler par la mission à chaque pas, AVANT Ennemis.maj du pas suivant
  maj(dt) {
    const J = Joueur; this.cache = J.vivant && J.auSol && this.dansOmbre(J.x);
    if (this.alerte > 0) this.alerte -= dt;
    let v = 0; for (const e of Ennemis.actifs) if (!e.mort && e.def.sentinelle && e.intouchable && e.m.s > v) v = e.m.s; this.vu = v;
  },
  // nombre de sentinelles qui n'ont rien vu
  endormies() { let n = 0; for (const e of Ennemis.actifs) if (!e.mort && e.def.sentinelle && e.intouchable) n++; return n; },
  // veille d'une sentinelle : soupçon, alerte, neutralisation. dans = le héros est dans sa lumière ; u = 0 (tout près) … 1 (au bout du faisceau)
  // Renvoie vrai si la sentinelle a changé d'état (réveillée ou neutralisée).
  veille(e, dt, dans, u, cx, cy) {
    const J = Joueur, m = e.m;
    if (J.vivant && Math.abs(J.x - cx) < 28 && Math.abs((J.y - 30) - cy) < 46) { this.silence(e); return true; }
    if (dans && !this.invisible()) { m.s += dt / U.mix(.36, .85, U.borne(u, 0, 1)); if (m.s > .12 && !(m.bip > 0)) { m.bip = .5; Sons.joue('alerte'); } }
    else m.s = Math.max(0, m.s - dt * 1.3);
    if (m.bip > 0) m.bip -= dt;
    if (m.s >= 1) { this.alarme(e); return true; }
    return false;
  },
  silence(e) {
    const J = Joueur, P = Particules, cy = e.y - e.boite.h * .5, dir = Math.sign(e.x - J.x) || J.face;
    e.intouchable = false; e.m.s = 0; this.nSilences++;
    Ennemis.tue(e, dir);
    J.score += 250; J.jauge = Math.min(100, J.jauge + 6); J.combo += 3; J.comboT = J.R.comboDuree; if (J.combo > J.stats.comboMax) J.stats.comboMax = J.combo;
    P.texte(e.x, cy - 44, 'SILENCE  +250', '#bff8ff', 13); P.anneau(e.x, cy, 44, '#bff8ff', .32); Monde.ralenti(.4, .16); Sons.joue('esquiveParfaite');
  },
  eveille(e) {
    if (!e.intouchable || e.mort) return;
    e.intouchable = false; e.m.s = 1; e.m.eveil = 1; e.alerte = 1; e.tVu = Math.max(e.tVu, .2);
    if (e.def.eveil) e.def.eveil(e);
  },
  alarme(src) {
    const J = Joueur;
    for (const e of Ennemis.actifs) if (!e.mort && e.def.sentinelle && e.intouchable && Math.abs(e.x - src.x) < 560) this.eveille(e);
    this.eveille(src);
    this.alerte = 6; this.nAlertes++;
    Particules.texte(J.x, J.y - 92, 'REPÉRÉ', '#ff6a50', 15); Particules.anneau(src.x, src.y - 40, 90, '#ff6a50', .45); Monde.secousse(.22); Sons.joue('alerte'); Sons.joue('boss');
    if (this.surAlarme) this.surAlarme(src);
  },

  // ── dessin dans le repère monde, après les plateformes et AVANT les personnages : faisceaux, câbles des Sondes, losanges de soupçon ──
  _d: [4, 2.5], _d0: [],
  triangle(c, x0, y0, x1, y1, x2, y2, col, a) { c.globalAlpha = a; c.fillStyle = col; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.lineTo(x2, y2); c.closePath(); c.fill(); },
  // faisceau d'une source (lx, ly) vers le segment de sol [ga, gb] à la hauteur sol. s = soupçon 0…1
  faisceau(c, lx, ly, ga, gb, sol, s, force) {
    const bd = Decors.actuel ? Decors.actuel.ambiance.bande : 14, col = s > .02 ? U.teinte('#ffe9b0', '#ff6a3a', Math.min(1, s * 1.3)) : '#ffe9b0', k = force == null ? 1 : force;
    c.save(); c.globalCompositeOperation = 'lighter';
    this.triangle(c, lx, ly, ga, sol, gb, sol, col, .1 * k);
    this.triangle(c, lx, ly, U.mix(ga, gb, .22), sol, U.mix(ga, gb, .78), sol, col, .09 * k);
    c.globalAlpha = .2 * k; c.fillRect(Math.min(ga, gb), sol, Math.abs(gb - ga), bd * .9);
    c.globalAlpha = .55 * k; c.fillRect(Math.min(ga, gb), sol - 1, Math.abs(gb - ga), 1.6);
    c.restore();
    if (this.aria > .02) {              // marqueurs d'ARIA : contour cyan en pointillé, repères aux deux bouts
      c.save(); c.globalAlpha = .6 * this.aria; c.strokeStyle = '#5cecff'; c.lineWidth = .8; c.setLineDash(this._d);
      c.beginPath(); c.moveTo(ga, sol); c.lineTo(lx, ly); c.lineTo(gb, sol); c.stroke(); c.setLineDash(this._d0);
      c.fillStyle = '#5cecff'; c.fillRect(ga - .8, sol - 7, 1.6, 9); c.fillRect(gb - .8, sol - 7, 1.6, 9); c.fillRect(Math.min(ga, gb), sol + 1.6, Math.abs(gb - ga), .9);
      c.restore();
    }
  },
  losange(c, x, y, s, t) {
    const r = 5 + (s > .6 ? Math.sin(t * 30) * .8 : 0), col = U.teinte('#ffd66a', '#ff3a3a', s);
    c.save(); c.translate(x, y);
    c.fillStyle = 'rgba(10,8,26,.7)'; c.beginPath(); c.moveTo(0, -r - 1.5); c.lineTo(r + 1.5, 0); c.lineTo(0, r + 1.5); c.lineTo(-r - 1.5, 0); c.closePath(); c.fill();
    c.save(); c.beginPath(); c.rect(-r, r - 2 * r * s, 2 * r, 2 * r * s); c.clip();
    c.fillStyle = col; c.beginPath(); c.moveTo(0, -r); c.lineTo(r, 0); c.lineTo(0, r); c.lineTo(-r, 0); c.closePath(); c.fill(); c.restore();
    c.strokeStyle = col; c.lineWidth = 1; c.beginPath(); c.moveTo(0, -r); c.lineTo(r, 0); c.lineTo(0, r); c.lineTo(-r, 0); c.closePath(); c.stroke();
    c.restore(); Lumiere.halo(x, y, 9 + 9 * s, col, .5 + .4 * s);
  },
  dessine(c, t) {
    const C = Monde.cam, lv = Monde.largeurVue();
    for (const e of Ennemis.actifs) {
      const d = e.def, m = e.m; if (e.mort || e.x < C.x - 320 || e.x > C.x + lv + 320) continue;
      if (d.id === 'sonde') {            // câble jusqu'à la voûte (il casse quand elle se décroche)
        if (e.intouchable) { c.strokeStyle = '#15131f'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(m.ax, m.ay - 26); c.lineTo(m.ax, m.sol - 232); c.stroke(); c.fillStyle = '#262335'; c.fillRect(m.ax - 5, m.ay - 30, 10, 5); }
        else if (m.eveil > 0) { c.globalAlpha = m.eveil; c.strokeStyle = '#15131f'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(m.ax, m.sol - 232); c.lineTo(m.ax + Math.sin(t * 9) * 5 * m.eveil, m.ay - 60 + 40 * (1 - m.eveil)); c.stroke(); c.globalAlpha = 1; }
      }
      if (!d.sentinelle || !e.intouchable) continue;
      if (d.id === 'lampiste') this.faisceau(c, m.tx + e.face * 5, m.ty - 3, e.x + e.face * 24, e.x + e.face * this.PORTEE, e.y, m.s, m.clign);
      else if (d.id === 'sonde') this.faisceau(c, e.x, e.y - 4, m.sx - this.DEMI, m.sx + this.DEMI, m.sol, m.s, 1.15);
      if (m.s > .02) this.losange(c, d.id === 'sonde' ? e.x : m.tx, (d.id === 'sonde' ? e.y - 44 : m.ty - 19), Math.min(1, m.s), t);
    }
    // le Limier : son faisceau au sol
    for (const e of Ennemis.actifs) if (e.def.id === 'limier' && !e.mort && e.m.feu > .02) {
      const m = e.m, col = m.phase === 2 ? '#ff5a3a' : '#ffe9b0';
      c.save(); c.globalCompositeOperation = 'lighter';
      this.triangle(c, m.lx, m.ly, m.hx - 30, m.sol, m.hx + 30, m.sol, col, .2 * m.feu); this.triangle(c, m.lx, m.ly, m.hx - 12, m.sol, m.hx + 12, m.sol, '#ffffff', .22 * m.feu);
      c.restore();
    }
  }
};
Particules.MOTS['SILENCE'] = '#bff8ff'; Particules.MOTS['REPÉRÉ'] = '#ff6a50'; Particules.MOTS['FANTÔME'] = '#bff8ff'; Particules.MOTS['PHARE ROUGE'] = '#ff6a50'; Particules.MOTS['À COUVERT'] = '#bff8ff';

// ══════════ LE LAMPISTE — égoutier de la Brigade : ciré jaune, casque à lampe frontale, pistolet lance-fusées ══════════
// En ronde : il marche entre deux bornes, s'arrête 1,2 s au bout (sa lampe clignote avant le demi-tour), repart. Son faisceau porte à 200 unités devant lui.
// Réveillé : il garde ses distances, annonce (trait orange 0,6 s, figé à 0,42 s) puis tire deux fusées éclairantes, la seconde en cloche.
const Lampiste = {
  CASQUE: [-5.8, -1.6, -4.4, -6.4, 2.4, -7.2, 6, -3.6, 9, -2.6, 8.8, -1.2, -6.4, -.4],
  CASQUE_C: [-4.4, -6.4, 2.4, -7.2, 6, -3.6, .4, -4, -4.8, -3.6],
  MASQUE: [-.6, -.6, 5.8, -.9, 5.4, 2.8, 2.6, 5.8, -2.6, 5, -4.8, 1],
  BAVOLET: [-6.4, -.4, -5.8, -1.8, -9.2, 4.2, -4.6, 3],
  POIGNEE: [-2.6, -1, 2, -1, 1.2, 5.6, -2.8, 5.2],
  FUSEE: { vitesse: 310, degats: 13, couleur: '#ffb24a', rayon: 5.2, portee: 640, eclat: 1.6 },
  CLOCHE: { vitesse: 285, degats: 13, couleur: '#ffb24a', rayon: 5.2, portee: 640, gravite: 330, eclat: 1.6 },
  tete(c, e, V) {
    const E = EN, C = E.C, S = Lampiste.STYLE, veille = e.intouchable;
    E.f(c, Lampiste.BAVOLET, S.marque);
    E.f(c, Lampiste.MASQUE, C.nuit); if (!Dessin.eclair) { c.fillStyle = C.acierC; c.fillRect(2.6, 1.8, 3.6, 3); }
    E.f(c, Lampiste.CASQUE, S.marque); E.f(c, Lampiste.CASQUE_C, '#f4dc78');
    E.rect(c, 4.4, -7.4, 4.2, 3.6, C.nuit);
    if (!Dessin.eclair && (!e.mort || (e.tMort < .5 && ((e.tMort * 26) | 0) % 2))) { c.fillStyle = veille ? ((e.m.clign || 1) > .5 ? '#fff6d0' : '#8a7a50') : (e.etat === 'vise' ? C.chaud : C.signal); c.fillRect(6.6, -6.9, 2.4, 2.6); }
  },
  pistolet(c, e, V) {
    const E = EN, C = E.C;
    E.f(c, Lampiste.POIGNEE, C.nuit); E.rect(c, -3.2, -4.8, 15, 4.4, C.acierM); E.rect(c, -3.2, -4.8, 15, 1.4, C.acierC); E.rect(c, 10.6, -5.6, 3.4, 6, C.ocre);
    if (!Dessin.eclair) { c.fillStyle = C.signal; c.fillRect(13.2, -4, 1.6, 2.8); }
  }
};
Lampiste.STYLE = Object.assign({}, Vigiles.STYLE_T, { ech: 1.07, car: 1.14, repos: .62, garde: 0, bouche: [15, -2.6], pan: '#b08f24',
  haut: '#c9a52c', hautC: '#e6c84a', hautO: '#8a6f1c', bas: '#3c4640', basC: '#2c3430', botte: '#14161a', loin: '#5c4a16', marque: '#e2bd3a',
  tete: Lampiste.tete, arme: Lampiste.pistolet });

Ennemis.def('lampiste', {
  nom: 'Lampiste', famille: 'A', pv: 48, boite: { l: 20, h: 56 }, vitesse: 92, score: 120, ferraille: 5, rayonDessin: 52, sentinelle: true,
  init(e) {
    const m = e.m, r = m.ronde;
    m.s = 0; m.bip = 0; m.eveil = 0; m.clign = 1; m.x0 = e.x + (r ? r[0] : -90); m.x1 = e.x + (r ? r[1] : 90); m.dirR = m.sens || e.face || 1; m.pause = 0;
    m.attente = .3 + U.r() * .4; m.ang = e.face > 0 ? 0 : U.PI; m.bx = e.x; m.by = e.y - 44; m.tx = e.x; m.ty = e.y - 60; m.n = 0; m.c = 0;
    if (m.eveille || EN.enPlanche) e.etat = 'approche'; else { e.etat = 'ronde'; e.intouchable = true; e.face = m.dirR; }
  },
  eveil(e) { e.etat = 'approche'; e.tEtat = 0; e.m.attente = .55; e.m.pause = 0; e.m.choc = 1; e.m.bas = 0; if (e.auSol) e.vy = -150; EN.etincelles(e.m.tx || e.x, (e.m.ty || e.y - 60) - 8, -U.PI / 2, 5, '#ffe9b0', .7); },      // sursaut
  ia(e, dt, o) {
    const m = e.m, J = Joueur, d = Math.abs(o.dx(e)); e.tEtat += dt;
    if (m.eveil > 0) m.eveil = Math.max(0, m.eveil - dt * 2);
    if (e.etat === 'ronde') {
      const dxf = (J.x - e.x) * e.face, dans = dxf > 10 && dxf < Sous.PORTEE && J.y > e.y - 82 && J.y < e.y + 50;
      m.clign = m.pause > 0 && m.pause < .45 ? (((e.t * 14) | 0) % 2 ? 1 : .3) : 1;
      if (Sous.veille(e, dt, dans, dxf / Sous.PORTEE, e.x, e.y - 30)) return;
      if (m.s > .15) o.freine(e, dt);                                   // il a un doute : il s'arrête et regarde
      else if (m.pause > 0) { m.pause -= dt; o.freine(e, dt); if (m.pause <= 0) { m.dirR = -m.dirR; e.face = m.dirR; } }
      else { e.face = m.dirR; const but = m.dirR > 0 ? m.x1 : m.x0; if ((but - e.x) * m.dirR <= 2 || !o.marche(e, m.dirR, 44, dt)) m.pause = 1.2; }
      // animations de ronde : au bout de sa ronde il lève la main en visière et se penche pour regarder ; un doute, il se ramasse et pointe ; en marche, la lampe balance
      let vz = 0, av = .5, bs = 0;
      if (m.s > .15) { vz = .55 + .25 * m.s; av = U.borne(Math.atan2((J.y - 30) - (e.y - 44), Math.abs(J.x - e.x)), -.6, .6) + Math.sin(e.t * 26) * .03 * m.s; bs = .3 + .25 * m.s; }
      else if (m.pause > 0) { const u = 1 - m.pause / 1.2; if (u < .62) { vz = Math.sin(u / .62 * U.PI) * .7; av = -1.05 + .25 * Math.sin(u * 9); bs = .22 * Math.sin(u / .62 * U.PI); } else { bs = -.12 * Math.sin((u - .62) / .38 * U.PI); } }
      else av = .5 + Math.sin(e.t * 2.6) * .08;
      m.angV = U.vers(m.angV == null ? .5 : m.angV, av, 9, dt); m.bas = U.vers(m.bas || 0, bs, 8, dt);
      Vigiles.anime(e, dt, false); m.vise = U.vers(m.viseR || 0, vz, 8, dt); m.viseR = m.vise; return;
    }
    if (e.etat === 'approche') {
      o.regarde(e); m.attente -= dt;
      if (d > 320 || !Monde.visible(e.x, -16)) o.marche(e, e.face, e.def.vitesse, dt); else if (d < 160) o.marche(e, -e.face, e.def.vitesse * .8, dt); else o.freine(e, dt);
      if (m.attente <= 0 && o.peutAttaquer(e) && d < 440 && Math.abs(o.dy(e)) < 170) { e.etat = 'vise'; e.tEtat = 0; Sons.joue('alerte'); }
    } else if (e.etat === 'vise') {
      o.freine(e, dt); e.alerte = 1; m.bas = U.vers(m.bas || 0, .32, 10, dt);
      if (e.tEtat < .42) { o.regarde(e); m.ang = Math.atan2((J.y - 28) - m.by, J.x - m.bx); }
      if (e.tEtat >= .6) { e.etat = 'rafale'; e.tEtat = 0; m.n = 2; m.c = 0; }
    } else if (e.etat === 'rafale') {
      o.freine(e, dt); m.c -= dt;
      if (m.c <= 0 && m.n > 0) {
        if (m.n === 2) EN.tire(m.bx, m.by, m.ang, Lampiste.FUSEE);
        else { const dx = J.x - m.bx, t = Math.min(1.5, Math.abs(dx) / 240), vy = ((J.y - 28) - m.by) / Math.max(.2, t) - .5 * 330 * t; EN.tire(m.bx, m.by, Math.atan2(vy, dx / Math.max(.2, t)), Lampiste.CLOCHE); }
        m.recul = 1; m.n--; m.c = .34;
      }
      if (m.n <= 0 && e.tEtat > .8) { e.etat = 'approche'; e.tEtat = 0; m.attente = 1 + U.r() * .7; }
    }
    if (e.etat !== 'vise') m.bas = U.vers(m.bas || 0, 0, 7, dt); if (m.choc > 0) m.choc = Math.max(0, m.choc - dt * 4);
    m.angV = o.viseeLocale(e, m.ang);
    Vigiles.anime(e, dt, e.etat !== 'approche');
  },
  surCoup(e) { e.m.choc = 1; if (e.etat === 'approche') e.m.attente = Math.min(e.m.attente, .5); },
  surMort(e) { Vigiles.tombe(e); const q = Particules.emet(Particules.DEBRIS, e.m.tx, e.m.ty - 4, -e.face * 50 + e.vx, -240, 1.5, 4.4, '#e2bd3a', 760); q.vr = 19; },
  dessine(c, e) { Vigiles.dessine(c, e, Lampiste.STYLE); },
  lumiere(e, L) {
    const m = e.m;
    if (e.mort) { if (e.tMort < .4) L.halo(m.tx, m.ty, 12, '#ffe9b0', 1 - e.tMort / .4); return; }
    if (e.intouchable) { L.halo(m.tx + e.face * 6, m.ty - 4, 13 * (m.clign || 1), '#ffe9b0', .85 * (m.clign || 1)); if (m.s > .1 && ((e.t * 16) | 0) % 2) L.rayon(m.tx + e.face * 6, m.ty - 4, Joueur.x, Joueur.y - 34, 1, '#ff8a2a', .3 + .5 * m.s, false); return; }
    L.halo(m.tx + e.face * 6, m.ty - 4, e.etat === 'vise' ? 11 : 7.5, '#ff5a36', .65);
    if (Sous.noir > .5 && !EN.enPlanche) { L.halo(e.x, e.y - 34, 46, '#ffc890', .3); L.rayon(m.tx + e.face * 6, m.ty - 4, m.tx + e.face * 62, e.y - 6, 7, '#ffe9b0', .16, false); }
    if (e.etat === 'vise') EN.annonce(L, m.bx, m.by, m.ang, e.tEtat / .6);
  }
});

// ══════════ LA SONDE — œil pendu à la voûte par un câble : sa tache de lumière balaie le sol ══════════
// En veille : la tache va et vient ; y rester 0,35 s la réveille (une glissade la traverse sans être vu). On peut sauter jusqu'à elle et l'arracher.
// Réveillée : elle casse son câble et devient un drone qui se place au-dessus du héros et tire une décharge annoncée (trait 0,55 s).
const SondeM = {
  CORPS: [-13, -22, -5, -27, 6, -27, 13, -21, 14, -10, 6, -3, -7, -3, -14, -11],
  CORPS_C: [-5, -27, 6, -27, 13, -21, 4, -20, -8, -21],
  CORPS_O: [-14, -11, -7, -3, 6, -3, 14, -10, 6, -8, -7, -8],
  VOLET_G: [-15, -9, -10, -3, -13, 6, -18, 1], VOLET_D: [15, -9, 10, -3, 13, 6, 18, 1],
  LENTILLE: [-6, -4, 6, -4, 4, 3, -4, 3],
  TIR: { vitesse: 300, degats: 11, couleur: '#ff8a2a', rayon: 4.4, portee: 520 },
  dessine(c, e) {
    const D = Dessin, E = EN, C = E.C, m = e.m, s = e.echelle, veille = e.intouchable;
    D.eclair = e.eclair > 0;
    const incl = veille ? U.borne((m.sx - e.x) / 260, -.6, .6) : U.borne(e.vx * .0022, -.3, .3) + Math.sin(e.t * 3.1) * .04, o = m.oeil || 0;
    c.save(); c.translate(e.x, e.y); c.scale(s, s); c.rotate(-incl * (veille ? 1 : -1));
    if (!veille) { EN.rotor(c, -13, -28, 9, e.t); EN.rotor(c, 13, -28, 9, e.t + .3); E.rect(c, -13.6, -29, 1.2, 5, C.nuit); E.rect(c, 12.4, -29, 1.2, 5, C.nuit); }
    E.f(c, this.VOLET_G, C.acier); E.f(c, this.VOLET_D, C.acier);
    E.f(c, this.CORPS, C.acierM); E.f(c, this.CORPS_C, C.plaque); E.f(c, this.CORPS_O, C.acier);
    E.rect(c, -9, -17, 18, 3, C.ocre); if (!D.eclair) { c.fillStyle = C.nuit; c.fillRect(-6, -17, 2.2, 3); c.fillRect(-1.1, -17, 2.2, 3); c.fillRect(3.8, -17, 2.2, 3); }
    E.f(c, this.LENTILLE, veille ? (m.s > .05 ? U.teinte('#fff6d0', C.signal, Math.min(1, m.s)) : '#fff6d0') : (o > 0 ? U.teinte(C.signal, C.blanc, o) : C.signal));
    c.restore(); D.eclair = false;
  }
};
Ennemis.def('sonde', {
  nom: 'Sonde', famille: 'B', pv: 34, vol: true, boite: { l: 30, h: 26 }, masse: .8, score: 110, ferraille: 4, explose: 1, rayonDessin: 42, sentinelle: true,
  init(e) {
    const m = e.m, b = m.balai;
    m.s = 0; m.bip = 0; m.eveil = 0; m.a = b ? b[0] : -110; m.b = b ? b[1] : 110; m.per = m.periode || 4.4; m.tb = (m.phase || 0) * m.per; m.sol = EN.sol(e.x, e.y); m.ax = e.x; m.ay = e.y; m.sx = e.x;
    m.oeil = 0; m.vise = 0; m.attente = .8; m.cote = 1; m.ang = U.PI / 2;
    if (m.eveille || EN.enPlanche) e.etat = 'chasse'; else { e.etat = 'veille'; e.intouchable = true; }
  },
  eveil(e) { e.etat = 'chasse'; e.tEtat = 0; e.m.attente = .7; e.m.cote = e.x > Joueur.x ? 1 : -1; EN.etincelles(e.m.ax, e.m.ay - 28, -U.PI / 2, 8, '#ffd9a0', 1); },
  ia(e, dt, o) {
    const m = e.m, J = Joueur;
    if (m.eveil > 0) m.eveil = Math.max(0, m.eveil - dt * 1.6);
    if (e.etat === 'veille') {
      e.vx = 0; e.vy = 0; e.x = m.ax; e.y = m.ay + Math.sin(e.t * 1.7) * 1.5;
      if (m.s < .08) m.tb += dt;
      m.sx = m.ax + U.mix(m.a, m.b, .5 + .5 * Math.sin(m.tb * U.TAU / m.per));
      const dans = Math.abs(J.x - m.sx) < Sous.DEMI + 4 && J.y > e.y + 10 && J.y < m.sol + 40;
      Sous.veille(e, dt, dans, 0, e.x, e.y - 13);
      return;
    }
    const cx = J.x + m.cote * 120, cy = m.sol - 108 + Math.sin(e.t * 2.3) * 7;
    e.vx = U.vers(e.vx, U.borne((cx - e.x) * 2.2, -180, 180), 3, dt); e.vy = U.vers(e.vy, U.borne((cy - e.y) * 3, -150, 150), 4, dt);
    o.regarde(e); m.attente -= dt; if (e.t % 5 < dt) m.cote = -m.cote;
    if (m.vise > 0) {
      const av = m.vise; m.vise -= dt; m.oeil = 1 - m.vise / .55; e.alerte = 1;
      if (m.vise > .15) m.ang = Math.atan2((J.y - 28) - e.y, J.x - e.x);
      if (m.vise <= 0 && av > 0) { EN.tire(e.x, e.y - 2, m.ang, SondeM.TIR); m.attente = 1.7; m.oeil = 0; m.choc = .5; }
    } else if (m.attente <= 0 && o.peutAttaquer(e)) { m.vise = .55; Sons.joue('alerte'); }
  },
  surCoup(e) { e.m.choc = 1; },
  surMort(e) { const y = e.y - 12; EN.epave(e.x, y, 5, 3.2, '#37344a'); EN.epave(e.x, y, 2, 2.6, '#c08a2c'); if (e.m.ax != null && Math.abs(e.x - e.m.ax) < 2) EN.etincelles(e.x, y - 14, -U.PI / 2, 10, '#ffd9a0', 1.2); },
  dessine(c, e) { SondeM.dessine(c, e); },
  lumiere(e, L) {
    if (e.mort) return; const m = e.m;
    if (e.intouchable) { L.halo(e.x, e.y - 2, 13, m.s > .05 ? '#ff8a2a' : '#ffe9b0', .9); if (!EN.enPlanche) Decors.refletLumiere(m.sx, m.sol - 2, 44, '#ffe9b0', .7); return; }
    const o = m.oeil || 0; L.halo(e.x, e.y - 2, 9 + o * 14, '#ff5a36', .75 + .25 * o); if (Sous.noir > .5 && !EN.enPlanche) L.halo(e.x, e.y - 12, 34, '#ffb890', .3);
    if (m.vise > 0) EN.annonce(L, e.x, e.y - 2, m.ang, o, '#ff8a2a', 400);
  }
});

// ══════════ LE LIMIER — boss de l'ossuaire : traqueur à quatre pattes de la Brigade, un phare à la place de la tête ══════════
// Il a suivi la perle qui se rallume. Dans le noir, c'est lui qui éclaire la scène.
//   BALAYAGE : il s'accroupit, un trait orange court sur le sol (0,7 s), puis son faisceau file d'un bout à l'autre de la galerie : sauter par-dessus,
//              ou se tenir dans l'ombre d'un pilier d'ossements (la lumière ne passe pas). Le phare surchauffe ensuite : POINT FAIBLE (dégâts ×2).
//   CHARGE   : bande rouge au sol (0,75 s), puis il traverse la galerie (imparable) et s'encastre dans le mur d'os : POINT FAIBLE.
//   ÉBOULIS  : il se cabre et retombe ; des cercles rouges marquent où tombent les blocs de la voûte.
//   À 50 % le phare vire au rouge : balayage aller-retour, cinq blocs, pauses raccourcies.
const Limier = {
  COQUE: [-34, -26, -38, -36, -26, -45, 4, -47, 22, -41, 28, -32, 18, -23, -8, -21, -26, -22],
  COQUE_C: [-26, -45, 4, -47, 22, -41, 9, -39.5, -24, -38.5],
  COQUE_O: [-34, -26, -26, -22, -8, -21, 18, -23, 28, -32, 20, -28.5, -6, -26.5, -30, -29.5],
  FLANC: [-13, -37.5, 6, -38.5, 7, -32, -12, -31],
  ECAILLE1: [-23, -44.6, -17, -55, -10, -45.6], ECAILLE2: [-8, -46, -1, -58, 5, -47], ECAILLE3: [7, -46, 12, -53, 17, -43],
  QUEUE: [-35, -35, -47, -43, -45, -34, -36, -28],
  BOITIER: [-9, -9, 5, -11.5, 14, -7, 15.5, 5, 8, 10.5, -7, 8.5, -11, 0],
  BOITIER_C: [-9, -9, 5, -11.5, 14, -7, 5, -6, -7, -5],
  LENTILLE: [9.5, -6.6, 15, -5, 16.4, 5, 10.6, 8],
  MACHOIRE: [-6, 8, 8, 10.5, 6, 16, -3, 13.5],
  GRIFFE: [-3, 0, -2, -4.6, 2.6, -5, 8, 0],
  _o: { jx: 0, jy: 0, ex: 0, ey: 0 },
  patte(c, hx, hy, fx, fy, haut, bas) {
    const E = EN, o = this._o;
    Dessin.ik(hx, hy, fx, fy - 3, 16, 15.5, 1, o);
    E.seg(c, hx, hy, o.jx, o.jy, 9, 5.4, haut); E.seg(c, o.jx, o.jy, o.ex, o.ey, 5, 3, bas);
    c.fillStyle = Dessin.T(E.C.nuit); c.fillRect(o.jx - 2.6, o.jy - 2.6, 5.2, 5.2);
    c.save(); c.translate(fx, fy); E.f(c, this.GRIFFE, E.C.nuit); c.restore();
  },
  ECH: 1.32,
  dessine(c, e) {
    const D = Dessin, E = EN, C = E.C, m = e.m, s = e.echelle * this.ECH, et = e.etat;
    const fl = e.eclair > 0; D.eclair = false;      // impact : seules les écailles du dos et la tête blanchissent — sous un tir nourri (et pendant l'arrêt sur image) la bête reste lisible
    const th = (m.ph || 0) * U.TAU, ch = et === 'charge', w = U.borne(Math.abs(e.vx) / 70, 0, 1), bas = m.bas || 0, cab = m.cabre || 0, choc = m.choc || 0, enc = et === 'encastre' ? 1 : 0;
    const ago = et === 'agonie' ? Math.sin(e.t * 36) * .05 : 0;
    const by = Math.cos(th * 2) * 1.4 * w + bas * 7 - cab * 3 + enc * 3, br = -cab * .34 + bas * .07 + (ch ? .05 * Math.sin(th) : 0) - choc * .05 + enc * .12 + ago;
    const A = ch ? 16 : 9, H = ch ? 9 : 5, cb = Math.cos(br), sb = Math.sin(br);
    const fax = 21 + A * Math.cos(th) * w + enc * 5, fay = -Math.max(0, -Math.sin(th)) * H * w - cab * 15;
    const fbx = 14 + A * Math.cos(th + U.PI) * w + enc * 7, fby = -Math.max(0, Math.sin(th)) * H * w - cab * 20;
    const rax = -26 + A * Math.cos(th + U.PI) * w, ray = -Math.max(0, Math.sin(th)) * H * w;
    const rbx = -19 + A * Math.cos(th) * w, rby = -Math.max(0, -Math.sin(th)) * H * w;
    const hfx = 16 * cb, hfy = by - 28 + 16 * sb, hrx = -22 * cb, hry = by - 28 - 22 * sb;
    // repère monde du phare (pour les lumières et l'IA)
    const px = 34 + 13 * Math.cos(m.la || 0), py = -43 + 13 * Math.sin(m.la || 0);
    m.lx = e.x + e.face * s * (px * cb - (py + 30) * sb); m.ly = e.y + s * (by + px * sb + (py + 30) * cb - 30);
    c.save(); c.translate(e.x, e.y); c.scale(s * e.face, s);
    this.patte(c, hfx - 3, hfy, fbx, fby, '#1b1926', '#1b1926'); this.patte(c, hrx + 3, hry, rbx, rby, '#1b1926', '#1b1926');
    c.save(); c.translate(0, by - 30); c.rotate(br); c.translate(0, 30);
    E.f(c, this.QUEUE, C.nuit); E.seg(c, -44, -40, -52, -58, 1.4, .6, C.acierC);
    D.eclair = fl; E.f(c, this.ECAILLE1, C.acierC); E.f(c, this.ECAILLE2, C.plaque); E.f(c, this.ECAILLE3, C.acierC); D.eclair = false;
    E.f(c, this.COQUE, C.acierM); E.f(c, this.COQUE_C, C.plaque); E.f(c, this.COQUE_O, C.acier); E.f(c, this.FLANC, C.ocre);
    if (!D.eclair) { c.fillStyle = C.nuit; c.fillRect(-9, -37.6, 2, 6); c.fillRect(-4.6, -37.9, 2, 6); c.fillRect(-.2, -38.1, 2, 6); c.fillStyle = m.phase === 2 ? C.rouge : C.signal; c.fillRect(-44.6, -40, 2, 4.4); }
    // encolure et phare
    E.seg(c, 20, -37, 33, -43, 9, 6.5, C.acier);
    c.save(); c.translate(34, -43); c.rotate((m.la || 0) + Math.sin(e.t * 2.1) * .03 - choc * .25);
    D.eclair = fl; E.f(c, this.MACHOIRE, C.os); E.f(c, this.BOITIER, C.acierC); E.f(c, this.BOITIER_C, C.arete); D.eclair = false;
    const faible = et === 'souffle' || et === 'encastre', feu = m.feu || 0;
    let col = m.phase === 2 ? C.rouge : '#fff0c0'; if (faible) col = ((e.t * 12) | 0) % 2 ? '#ffffff' : C.chaud; else if (et === 'agonie') col = ((e.t * 20) | 0) % 2 ? C.acier : C.chaud; else if (feu < .1 && et !== 'traque' && et !== 'entre') col = U.teinte(C.signal, col, .4);
    E.f(c, this.LENTILLE, col); if (!D.eclair) { c.fillStyle = C.nuit; c.fillRect(-4, -3, 6, 1.6); c.fillRect(-4, .4, 6, 1.6); }
    c.restore(); c.restore();
    this.patte(c, hrx, hry, rax, ray, C.acierM, C.acierC); this.patte(c, hfx, hfy, fax, fay, C.acierM, C.acierC);
    c.restore(); D.eclair = false;
  },
  va(e, etat) { e.etat = etat; e.tEtat = 0; },
  ORDRE: ['bvise', 'cvise', 'ovise'], ORDRE2: ['bvise', 'ovise', 'cvise', 'bvise'],
  PORTEE: 560
};
Ennemis.def('limier', {
  nom: 'Le Limier', famille: 'BOSS', pv: 1500, boite: { l: 82, h: 62 }, vitesse: 84, masse: 40, score: 2500, ferraille: 12, special: 10, explose: 2, rayonDessin: 104, entree: .8, phases: [.5], insensible: true,
  init(e) {
    const m = e.m;
    m.phase = 1; m.sol = EN.sol(e.x, e.y); m.attente = .5; m.i = 0; m.la = .15; m.feu = 0; m.hx = e.x; m.lx = e.x; m.ly = e.y - 60; m.bas = 0; m.cabre = 0; m.ph = 0; m.dir = -1; m.xFin = e.x; m.porte = false; m.kAff = 1;
    m.tx2 = 0; m.blinde = 0; m.agonie = 0; m.tg = 0; m.suite = false; m.x0b = e.x; m.retour = false; m.z = null; m.choc = 0;
    e.etat = 'entre'; e.face = e.x > Joueur.x ? -1 : 1;
    if (m.phase0 >= 2) { e.pv = Math.round(e.pvMax * .5); m.phase = 2; }
  },
  ia(e, dt, o) {
    const K = Limier, m = e.m, J = Joueur, P2 = m.phase === 2, et = e.etat, sol = m.sol;
    e.tEtat += dt; m.tx2 -= dt; m.blinde -= dt; m.tg -= dt;
    let bas = 0, cab = 0, feu = 0, la = .12 + Math.sin(e.t * 1.3) * .06;
    const G = Math.max(Monde.minX, Monde.cam.x) + 84, Dr = Math.min(Monde.maxX, Monde.cam.x + Monde.largeurVue()) - 270;      // il ne vient jamais coincer le héros sous les boutons de droite
    m.ph = (m.ph || 0) + e.vx * e.face * dt / 62;
    if (et === 'agonie') {
      m.agonie -= dt; o.freine(e, dt); cab = .5; la = -.5 + Math.sin(e.t * 30) * .2;
      if (m.tg <= 0) { m.tg = .13; e.eclair = .05; Monde.secousse(.16); const bx = e.x + (U.rv() - .5) * 90, by = e.y - 10 - U.rv() * 60; EN.boum(bx, by, .7 + U.rv() * .6, 0); EN.fumee(bx, by, 2, 11); EN.etincelles(bx, by, U.rv() * U.TAU, 7, '#ffd9a0', 1.3); }
      if (m.agonie <= 0) { e.intouchable = false; Ennemis.tue(e, -e.face); return; }
    } else if (et === 'entre') {
      o.regarde(e); cab = Math.sin(Math.min(1, e.tEtat / .9) * U.PI); feu = e.tEtat > .3 ? .6 : 0; la = -.4 * cab; m.hx = e.x + e.face * 220;
      if (e.tEtat > .32 && e.tEtat - dt <= .32) { Monde.secousse(.5); Sons.joue('explosion'); EN.epave(e.x, e.y - 40, 9, 4, '#d4cdc2'); EN.fumee(e.x, e.y - 30, 6, 14, '#3a3448'); }
      if (e.tEtat >= 1.3) { K.va(e, 'traque'); m.attente = .7; }
    } else if (et === 'rage') {                      // passage en phase 2 : le phare vire au rouge
      o.freine(e, dt); cab = Math.sin(Math.min(1, e.tEtat / .9) * U.PI) * .9; la = -.5 * cab; feu = .7; m.hx = e.x + e.face * 200;
      if (e.tEtat >= 1.1) { K.va(e, 'traque'); m.attente = .35; }
    } else if (et === 'traque') {
      o.regarde(e); const d = Math.abs(J.x - e.x);
      if (d > 230) e.vx = U.pousse(e.vx, e.face * e.def.vitesse * (P2 ? 1.35 : 1), 500 * dt); else if (d < 165) e.vx = U.pousse(e.vx, -e.face * 120, 600 * dt); else o.freine(e, dt);      // il tient sa distance : un chien d'arrêt, pas un bélier
      e.x = U.borne(e.x, G - 20, Dr + 20);
      m.attente -= dt; la = U.borne(Math.atan2((J.y - 30) - m.ly, Math.abs(J.x - m.lx)), -.4, .7);
      if (m.attente <= 0 && o.peutAttaquer(e)) { const L = P2 ? K.ORDRE2 : K.ORDRE; K.va(e, L[m.i++ % L.length]); m.dir = e.face; m.porte = false; m.retour = false; m.x0b = e.x; Sons.joue('alerte'); if (e.etat === 'cvise') { m.xFin = m.dir > 0 ? Dr : G; m.z = EN.bande(e.x, m.xFin + m.dir * 40, sol, P2 ? .6 : .75, m.dir); } }
    } else if (et === 'bvise') {                      // annonce du balayage : accroupi, le phare pique vers le sol
      o.freine(e, dt); bas = Math.min(1, e.tEtat * 5) * .6; e.alerte = 1; feu = .25 + .3 * e.tEtat; m.hx = e.x + m.dir * 52; la = .8;
      if (e.tEtat >= (P2 ? .56 : .7)) { K.va(e, 'balaye'); Sons.joue('tirLourd'); }
    } else if (et === 'balaye') {
      o.freine(e, dt); bas = .6; feu = 1;
      const dur = .82, u = Math.min(1, e.tEtat / dur), uu = m.retour ? 1 - u : u, av = m.hx;
      m.hx = m.x0b + m.dir * (52 + K.PORTEE * uu); la = U.borne(Math.atan2(sol - m.ly, Math.abs(m.hx - m.lx)), .05, 1.2);
      // le faisceau court au ras du sol : on le saute, ou on se tient dans l'ombre d'un pilier
      const a = Math.min(av, m.hx) - 20, b = Math.max(av, m.hx) + 20;
      if (!m.porte && J.vivant && J.x > a && J.x < b && J.y > sol - 20) {
        if (Sous.cache) { m.porte = true; Particules.texte(J.x, J.y - 90, 'À COUVERT', '#bff8ff', 12); }
        else if (J.touche(16, m.dir * (m.retour ? -1 : 1), false, null)) m.porte = true;
      }
      if (U.rv() < .6) Particules.emet(Particules.ETINCELLE, m.hx, sol - 2, (U.rv() - .5) * 120, -60 - U.rv() * 120, .25, 1, P2 ? '#ff8a6a' : '#ffe9b0', 500);
      if (u >= 1) { if (P2 && !m.retour) { m.retour = true; e.tEtat = 0; m.porte = false; } else { K.va(e, 'souffle'); EN.fumee(m.lx, m.ly, 4, 9, '#5a5468'); } }
    } else if (et === 'souffle') {                    // le phare a surchauffé : point faible
      o.freine(e, dt); bas = .3; la = .5 + Math.sin(e.t * 20) * .04; if (U.rv() < .3) EN.fumee(m.lx, m.ly - 4, 1, 7, '#5a5468');
      if (e.tEtat >= (P2 ? .85 : 1.1)) { K.va(e, 'traque'); m.attente = P2 ? .45 : .8; }
    } else if (et === 'cvise') {                      // annonce de la charge : il gratte, ramassé
      o.freine(e, dt); bas = Math.min(1, e.tEtat * 4); e.alerte = 1; la = .2; e.face = m.dir;
      if (U.rv() < .5) EN.etincelles(e.x - m.dir * 30, sol - 2, m.dir > 0 ? U.PI * .85 : U.PI * .15, 1, '#ffc070', .8);
      if (e.tEtat >= (P2 ? .6 : .75)) { K.va(e, 'charge'); Sons.joue('tirLourd'); }
    } else if (et === 'charge') {
      e.vx = m.dir * 560; bas = .5; la = .1; e.face = m.dir;
      if (!m.porte && J.vivant && Math.abs(J.x - (e.x + m.dir * 12)) < 46 && J.y > e.y - 58 && J.touche(22, m.dir, true, null)) { m.porte = true; Monde.secousse(.3); }
      if (U.rv() < .7) Particules.gerbe(e.x - m.dir * 30, sol, 2, -m.dir, 1);
      if ((e.x - m.xFin) * m.dir >= 0 || e.tEtat > 1.5) {
        e.x = U.borne(e.x, G - 20, Dr + 20); e.vx = 0; K.va(e, 'encastre'); Monde.secousse(.55); Monde.gel(.06); Sons.joue('explosion'); if (m.z) { m.z.on = false; m.z = null; }
        const wx = e.x + m.dir * 50; EN.epave(wx, sol - 50, 10, 3.6, '#d4cdc2'); EN.epave(wx, sol - 90, 5, 3, '#948c8c'); EN.fumee(wx, sol - 40, 5, 13, '#4a4458'); Particules.anneau(wx, sol - 40, 60, '#ffd0a0', .35);
      }
    } else if (et === 'encastre') {                   // sonné dans le mur d'os : point faible
      o.freine(e, dt); bas = .4; la = .7 + Math.sin(e.t * 9) * .1;
      if (e.tEtat >= (P2 ? 1.15 : 1.5)) { K.va(e, 'traque'); m.attente = P2 ? .4 : .7; }
    } else if (et === 'ovise') {                      // il se cabre…
      o.freine(e, dt); cab = Math.min(1, e.tEtat / .5); e.alerte = 1; la = -.5 * cab; feu = .4;
      if (e.tEtat >= .58) {
        K.va(e, 'eboulis'); Monde.secousse(.5); Sons.joue('explosion'); Particules.gerbe(e.x + e.face * 26, sol, 9, 0, 1.4);
        const n = P2 ? 5 : 3, a = Monde.minX + 70, b = Monde.maxX - 170;
        for (let i = 0; i < n; i++) {
          const k = (i + 1) >> 1, x = U.borne(J.x + (i === 0 ? 0 : (i % 2 ? 1 : -1) * k * 104) + J.vx * .25, a, b), t = .82 + i * .2;
          EN.zone(x, sol, 36, t, 17);
          for (let j = 0; j < 3; j++) { const q = Particules.emet(Particules.DEBRIS, x + (j - 1) * 13, sol - 236, 0, (236 - 300 * t * t) / t, t, 5.5 - j, j === 1 ? '#d4cdc2' : '#948c8c', 600); q.vr = 6 + j * 5; }
        }
      }
    } else if (et === 'eboulis') {
      o.freine(e, dt); bas = Math.max(0, .5 - e.tEtat);
      if (e.tEtat >= (P2 ? 1.5 : 1.3)) { K.va(e, 'traque'); m.attente = P2 ? .5 : .9; }
    }
    m.bas = U.vers(m.bas || 0, bas, 12, dt); m.cabre = U.vers(m.cabre || 0, cab, 12, dt); m.feu = U.vers(m.feu || 0, feu, 16, dt); m.la = U.vers(m.la || 0, la, 14, dt);
    if (m.choc > 0) m.choc = Math.max(0, m.choc - dt * 5);
  },
  pare(e, degats, dir, q) {
    const K = Limier, m = e.m, et = e.etat;
    if (et === 'agonie' || et === 'rage' || et === 'entre') return true;
    const faible = et === 'souffle' || et === 'encastre', k = faible ? 2 : .8; m.kAff = k;
    if (faible) { if (m.tx2 <= 0) { m.tx2 = .35; Particules.texte(e.x, e.y - 96, 'POINT FAIBLE', '#ffd66a', 13); } }
    else if (m.blinde <= 0) { m.blinde = 3; Particules.texte(e.x, e.y - 82, 'BLINDÉ', '#ffb24a', 13); }
    const seuil = m.phase === 1 ? .5 * e.pvMax : 0, apres = e.pv - degats * k;
    if (apres <= seuil) {
      if (m.phase === 1) { e.pv = seuil + degats; m.suite = true; return false; }
      e.pv = 1; e.intouchable = true; K.va(e, 'agonie'); m.agonie = 1.4; m.tg = 0; if (m.z) { m.z.on = false; m.z = null; }
      Monde.ralenti(.35, .6); Monde.secousse(.5); Sons.joue('explosionGrosse'); Particules.anneau(e.x, e.y - 30, 90, '#ffd0a0', .4);
      return true;
    }
    e.pv = apres + degats; return false;
  },
  surCoup(e) {
    const m = e.m; m.choc = Math.max(m.choc || 0, .5);
    if (m.suite) { m.suite = false; m.phase = 2; m.i = 0; if (m.z) { m.z.on = false; m.z = null; } e.vx = 0; Limier.va(e, 'rage'); Particules.texte(e.x, e.y - 100, 'PHARE ROUGE', '#ff6a50', 14); Particules.anneau(e.x, e.y - 36, 110, '#ff5a3a', .5); Monde.secousse(.5); Monde.ralenti(.4, .4); Sons.joue('boss'); }
  },
  surMort(e) {
    const y = e.y - 34, f = e.face;
    EN.epave(e.x, y, 14, 5.4, '#37344a'); EN.epave(e.x, y, 6, 4.4, '#74718e'); EN.epave(e.x, y, 4, 3.6, '#c08a2c'); EN.epave(e.x + f * 30, y, 6, 4, '#d4cdc2');
    EN.boum(e.x - f * 30, y - 6, 1.3, .12); EN.boum(e.x + f * 36, y - 12, 1.5, .28); EN.boum(e.x - f * 6, y - 24, 1.1, .46); EN.boum(e.x + f * 12, y + 4, 1.9, .68);
    EN.fumee(e.x, y, 8, 16); Monde.secousse(.6);
  },
  dessine(c, e) { Limier.dessine(c, e); },
  lumiere(e, L) {
    if (e.mort) return;
    const m = e.m, et = e.etat, rouge = m.phase === 2, col = rouge ? '#ff5a3a' : '#ffe9b0', faible = et === 'souffle' || et === 'encastre';
    if (et === 'agonie') { if (((e.t * 14) | 0) % 2) L.halo(m.lx, m.ly, 26, '#ffb060', .9); return; }
    L.halo(m.lx, m.ly, faible ? 20 + Math.sin(e.t * 30) * 6 : 24 + 22 * m.feu, faible ? '#ffffff' : col, .95);
    L.halo(e.x, e.y - 44, 70, rouge ? '#ff5a3a' : '#ffd9a0', .16);                    // il éclaire sa propre carcasse (et perce le noir)
    if (m.feu > .05 && !EN.enPlanche) {
      L.rayon(m.lx, m.ly, m.hx, m.sol - 2, 3 + 7 * m.feu, col, .25 + .55 * m.feu, m.feu > .8); L.halo(m.hx, m.sol - 4, 22 + 26 * m.feu, col, .5 + .4 * m.feu); Decors.refletLumiere(m.hx, m.sol - 2, 50, col, .8 * m.feu);
    }
    if (et === 'bvise') { const x1 = U.borne(m.x0b + m.dir * (52 + Limier.PORTEE), Monde.minX + 10, Monde.maxX - 10); L.rayon(e.x + m.dir * 52, m.sol - 1.5, x1, m.sol - 1.5, 1.6, '#ff8a2a', .3 + .6 * Math.min(1, e.tEtat / .7), false); }
    if (et === 'cvise' || et === 'charge') L.rayon(e.x - m.dir * 30, e.y - 34, e.x - m.dir * (et === 'charge' ? 150 : 60), e.y - 34, 10, '#ff5a36', .35, false);
  }
});

// ── personnages de la fin : Papi Fréquence (71 ans, casque d'écoute, gilet d'atelier) et, si elle a été sauvée, Tess ──
Persos.def('m05-papi', {
  nom: 'Barnabé Lequeux', lisere: '#ffcf8a', lueur: '#ffb347', gabarit: { echelle: .97, carrure: 1.12 },
  couleurs: { encre: '#3d4238', encre2: '#5a6152', os: '#7a6a50', os2: '#4a3f2e', sig: '#ffb347', sig2: '#8a5a1e', loin: '#23261f', loinOs: '#4a4032', loinOs2: '#352d22',
    botte: '#1c1a17', semelle: '#3a342c', ceinture: '#2a2c25', gant: '#d9a07a', gantLoin: '#8a6048', peau: '#d6a585', peauO: '#a47658', cheveux: '#e9e4da', garrot: '#ffb347' },
  tenue: { coiffe: 'nue', drape: null, garrot: false },
  apres(c, K) {                               // casque d'écoute : arceau et coquille
    const P = K.P, x = P.tete[0], y = P.tete[1];
    c.strokeStyle = '#1c1a17'; c.lineWidth = 1.5; c.beginPath(); c.arc(x - .5, y - .5, 6.4, U.PI * 1.08, U.PI * 1.92); c.stroke();
    c.fillStyle = '#1c1a17'; c.fillRect(x - 3.6, y - 2.4, 4.6, 6.2); c.fillStyle = '#ffb347'; c.fillRect(x - 2.4, y - .4, 2.2, 2.2);
  }
});
if (!Persos.liste.tess) Persos.def('m05-tess', {
  nom: 'Tess Okonkwo-Brunet', lisere: '#ffd66a', lueur: '#ffd66a', gabarit: { echelle: .96, carrure: .9 },
  couleurs: { encre: '#e2622a', encre2: '#ff8a4a', os: '#2e3340', os2: '#1c2029', sig: '#ffd66a', sig2: '#a8842a', loin: '#8a3a18', loinOs: '#20242e', loinOs2: '#161920',
    botte: '#15171c', peau: '#7a4a32', peauO: '#55301f', cheveux: '#120e12', drape: '#ffd66a', drapeO: '#d6a83a', drapeLoin: '#a8842a' },
  tenue: { coiffe: 'nue', drape: 'echarpe', garrot: false, bandes: true }
});
