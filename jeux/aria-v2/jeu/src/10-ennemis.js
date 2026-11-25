'use strict';
// ───────── Ennemis : registre + gestion générique (physique, dégâts, mort, dessin avec liseré) ; Butin : gains à ramasser ─────────
// Ennemis.def(id, {…}) — format complet dans ARCHITECTURE.md
const Ennemis = {
  liste: {},
  actifs: [],
  DEFAUT: { nom: '', famille: '', pv: 30, perso: null, arme: null, boite: { l: 20, h: 52 }, vol: false, vitesse: 90, masse: 1,
    score: 100, ferraille: 3, special: 2, lisere: '#ff5a36', explose: 0, contact: 0, rayonDessin: 48, entree: .6 },
  MARGE: 60, MARGE_D: 150,        // (unités monde : 87 et 217 points d'écran) en arène verrouillée, un marcheur entré dans le champ reste à cette distance du bord gauche / droit (rien ne se bat sous les boutons)
  CADAVRE: 1.2,                   // secondes pendant lesquelles un humanoïde abattu reste visible (il s'efface à partir de 0,5 s : les trois chutes (0,38 s) se voient en entier)
  def(id, d) { const e = Object.assign({}, this.DEFAUT, d); e.id = id; if (!e.nom) e.nom = id; return this.liste[id] = e; },
  vide() { this.actifs.length = 0; },
  // fait apparaître un ennemi. o : {face, pv, echelle, boss, vague, …champs libres recopiés dans e.m}
  cree(id, x, y, o) {
    const d = this.liste[id]; if (!d) { U.erreur('Ennemi inconnu : ' + id); return null; }
    o = o || {};
    const e = { def: d, x, y, vx: 0, vy: 0, face: o.face || -1, pv: o.pv || d.pv, auSol: false, pf: null, demiL: d.boite.l / 2, t: 0, tVu: 0,
      etat: '', tEtat: 0, eclair: 0, mort: false, tMort: 0, boss: !!o.boss, echelle: o.echelle || 1, vague: o.vague || null,
      visee: 0, tire: false, laser: 0, laserAng: 0, sonne: 0, m: {}, corps: null, intouchable: false, alerte: 0, chT: 0, chS: 0, chF: false, chX: 0, chY: 0 };
    e.pvMax = e.pv; e.boite = { l: d.boite.l * e.echelle, h: d.boite.h * e.echelle }; e.demiL = e.boite.l / 2;
    if (d.perso) { e.corps = new Squelette.Corps(d.perso); e.corps.armeDef = d.arme ? Armes.liste[d.arme] : null; e.corps.x = x; e.corps.y = y; e.corps.face = e.face; e.corps.poseRubans(); }
    e._dessin = c => { if (e.corps) e.corps.dessine(c); else d.dessine(c, e); };
    for (const k in o) if (!(k in e)) e.m[k] = o[k];
    if (d.init) d.init(e);
    this.actifs.push(e);
    return e;
  },
  // ── outils offerts aux fonctions ia(e, dt, o) ──
  outils: {
    J: null,
    // vecteur vers le joueur (centre du corps)
    dx(e) { return Joueur.x - e.x; },
    dy(e) { return (Joueur.y - 30) - (e.y - e.boite.h * .6); },
    dist(e) { return Math.hypot(this.dx(e), this.dy(e)); },
    // l'ennemi est à l'écran depuis assez longtemps pour avoir le droit d'attaquer
    peutAttaquer(e) { return e.tVu > e.def.entree && Joueur.vivant; },
    // se tourne vers le joueur
    regarde(e) { e.face = this.dx(e) >= 0 ? 1 : -1; },
    // marche dans une direction sans tomber du bord (renvoie faux s'il est bloqué par le vide ou un mur)
    marche(e, dir, v, dt) {
      const p = e.pf; if (!e.auSol || !p) return false;
      const nx = e.x + dir * 14;
      if (nx < p.x + 6 || nx > p.x + p.l - 6) {
        // bord : on continue s'il y a une plateforme voisine à la même hauteur (joint), sinon on s'arrête
        let voisin = false;
        for (const q of Monde.plateformes) if (q !== p && Math.abs(q.y - p.y) <= 5 && nx >= q.x - 8 && nx <= q.x + q.l + 8) { voisin = true; break; }
        if (!voisin) { e.vx = U.pousse(e.vx, 0, 900 * dt); return false; }
      }
      e.vx = U.pousse(e.vx, dir * v, 700 * dt); return true;
    },
    freine(e, dt) { e.vx = U.pousse(e.vx, 0, 900 * dt); },
    // origine des tirs : bouche de l'arme (humanoïde) ou point fourni
    bouche(e) { if (e.corps) return e.corps.bouche(); Ennemis._b[0] = e.x; Ennemis._b[1] = e.y - e.boite.h * .5; return Ennemis._b; },
    // angle monde de la bouche vers le joueur
    angle(e) { const b = this.bouche(e); return Math.atan2((Joueur.y - 28) - b[1], Joueur.x - b[0]); },
    // annonce : trait de visée orange pendant d secondes (à rappeler chaque image tant que dure l'annonce)
    annonce(e, ang, force) { e.laser = force == null ? 1 : force; e.laserAng = ang; },
    // tir ennemi. r : {vitesse, degats, couleur, rayon, portee, rouge, gravite}
    tire(e, ang, r) {
      const b = this.bouche(e);
      const q = Tirs.tire(b[0], b[1], ang, r.vitesse || 260, r.degats || 8, false, r);
      Particules.eclairBouche(b[0], b[1], ang, r.couleur || '#ff8a2a', 1.3);
      if (e.corps) e.corps.recul = 1;
      Sons.joue(r.son || 'tirEnnemi');
      return q;
    },
    // angle monde → angle de visée local du squelette (relatif au regard)
    viseeLocale(e, ang) { return e.face > 0 ? ang : U.ecartAngle(0, U.PI - ang); }
  },
  _b: [0, 0],

  // inflige des dégâts ; dir = sens du coup ; q = projectile (facultatif)
  blesse(e, degats, dir, poussee, q) {
    if (e.mort) return;
    const J = Joueur;
    if (e.def.pare && e.def.pare(e, degats, dir, q)) { Particules.impact(q ? q.x : e.x, q ? q.y : e.y - 30, dir > 0 ? U.PI : 0, '#cfd6ff', 5); Sons.joue('pare'); return; }
    e.pv -= degats; if (!e.boss || e.t - (e.tEcl == null ? -9 : e.tEcl) > .22) { e.eclair = e.boss ? .05 : .07; e.tEcl = e.t; if (e.corps) e.corps.eclair = e.eclair; }      // un boss sous un tir rapide ne reste plus blanc : un éclair par 0,22 s au plus
    if (!e.def.vol) e.vx += dir * (poussee || 0) / e.def.masse; else { e.vx += dir * (poussee || 0) * .6 / e.def.masse; }
    J.coupPorte(degats);
    if (e.boss) { const k = e.m.kAff || 1; this.chiffre(e, degats * k, q, k > 1); }        // e.m.kAff : facteur affiché, posé par le pare() du boss (point faible, blindage)
    Sons.joue('impact');
    if (e.pv <= 0) this.tue(e, dir);
    else { e.alerte = 1; if (e.def.surCoup) e.def.surCoup(e, degats, dir); }
  },
  // boss : chaque coup porté rapporte des points et s'affiche (chiffre de dégât, éclat, flash). fort = point faible
  // Les coups sont CUMULÉS sur 0,25 s : un seul nombre, gros, blanc (normal) ou or (point faible) — plus de pluie de petits « 6 ».
  chiffre(e, degats, q, fort) {
    const J = Joueur, pts = Math.max(5, Math.round(degats * (fort ? 2 : 1) / 5) * 5), x = q ? q.x : e.x, y = q ? q.y : e.y - e.boite.h * .5;
    J.score += pts;
    if (!(e.chT > 0)) { e.chT = .25; e.chS = 0; e.chF = false; }
    e.chS += degats; if (fort) e.chF = true; e.chX = x; e.chY = y;
    Particules.emet(Particules.ECLAT, x, y, 0, 0, .09, fort ? 16 : 10, fort ? '#ffd66a' : '#ffffff');
  },
  chiffreSort(e) {
    e.chT = 0; if (!(e.chS >= .5)) return;
    const P = Particules, o = e.chO;
    if (o && o.on && o.vie < .4 && o.txt === e.chTx && e.chF === e.chOF) {        // le nombre encore en vol grossit au lieu d'en empiler un second (« 24 » sur « 24 »)
      o.txt = e.chTx = '' + (+o.txt + Math.round(e.chS)); o.vie = Math.min(o.vie, .12); o.taille = Math.min(o.taille + 1, 26); e.chS = 0; return;
    }
    P.texte(e.chX + (U.rv() - .5) * 22, e.chY - 16, e.chTx = '' + Math.round(e.chS), e.chF ? '#ffd66a' : '#ffffff', e.chF ? 21 : 17, true); e.chS = 0;
    e.chO = P.textes[(P.it + P.NT - 1) % P.NT]; e.chOF = e.chF;
  },
  tue(e, dir) {
    const d = e.def, J = Joueur, cx = e.x, cy = e.y - e.boite.h * .5;
    e.mort = true; e.tMort = 0; e.pv = 0; e.laser = 0; e.tire = false; if (e.chT > 0) this.chiffreSort(e);
    const gros = e.boss ? (d.surMort ? 1.4 : 2.2) : (d.explose || 0) * e.echelle;      // un boss qui met en scène sa propre mort (surMort) ne reçoit qu'une explosion du moteur
    if (gros > 0) { Particules.explosion(cx, cy, gros); Monde.secousse(.25 + .2 * Math.min(2, gros)); Monde.gel(e.boss ? .14 : .05 + .02 * gros); Sons.joue(e.boss ? 'explosionGrosse' : gros < .8 ? 'explosionPetite' : 'explosion'); }
    else {
      // humanoïde : projeté en arrière par le coup, arrêt sur image, éclat et poussière
      Particules.impact(cx, cy, dir > 0 ? 0 : U.PI, '#ffd9a0', 14); Particules.emet(Particules.ECLAT, cx, cy, 0, 0, .1, 14, '#ffb060'); Particules.anneau(cx, cy, 30, '#ffd9a0', .22);
      Monde.secousse(.2); Monde.gel(.055); e.vx = dir * (250 + U.rv() * 90) / Math.sqrt(d.masse); e.vy = -230 - U.rv() * 60; e.auSol = false; e.pf = null; e.m.tombe = true; Sons.joue('chute');
    }
    J.elimine(e);
    const mu = J.multi(), pts = Math.round(d.score * (e.boss ? 5 : 1) * mu);
    Particules.texte(cx, cy - 26, '+' + pts, mu > 1 ? '#ffb24a' : '#ffffff', e.boss ? 22 : 15);
    Butin.gerbe(cx, cy, Math.round(d.ferraille * (e.boss ? 8 : 1)));
    if (U.r() < (e.boss ? 1 : .08) || (J.pv < 40 && U.r() < .25)) Butin.cree('soin', cx, cy, e.boss ? 50 : 15);
    if (d.surMort) d.surMort(e);
  },
  maj(dt) {
    const o = this.outils, A = this.actifs;
    for (let i = A.length - 1; i >= 0; i--) {
      const e = A[i], d = e.def;
      e.t += dt; if (e.eclair > 0) e.eclair -= dt; e.laser = 0; e.alerte = Math.max(0, e.alerte - dt * 3);
      if (e.chT > 0) { e.chT -= dt; if (e.chT <= 0) this.chiffreSort(e); }
      if (Monde.visible(e.x, -(e.boite.l * .5 + 12))) e.tVu += dt;          // « vu » = entièrement dans le champ
      if (e.mort) {
        e.tMort += dt;
        const fin = (d.explose || e.boss) ? 0 : this.CADAVRE;
        if (e.tMort >= fin) { A.splice(i, 1); continue; }
      } else if (e.sonne > 0 && !d.insensible) { e.sonne -= dt; o.freine(e, dt); e.tire = false; }       // insensible: vrai = jamais étourdi (boss)
      else if (d.ia) d.ia(e, dt, o);
      if (!d.vol || (e.mort && !d.explose)) {
        e.vy = Math.min(900, e.vy + 1900 * dt); Monde.deplace(e, dt);
        if (e.mort && e.auSol) { e.vx = U.pousse(e.vx, 0, 700 * dt); if (e.m.tombe) { e.m.tombe = false; Particules.gerbe(e.x, e.y, 7, 0, 1); Particules.vapeur(e.x, e.y - 2, 3); Monde.secousse(.08); } }
        if (!e.mort && Monde.arene()) this.garde(e, this.MARGE, this.MARGE_D, dt);
        if (e.y > Monde.cam.y + Monde.hauteurVue() + 200) { if (!e.mort) { e.mort = true; Joueur.elimine(e); } A.splice(i, 1); continue; }
      } else {
        e.x += e.vx * dt; e.y += e.vy * dt;
        if (!e.mort && Monde.arene()) this.garde(e, e.boite.l / 2 + (e.boss ? 60 : 40), e.boite.l / 2 + (e.boss ? 60 : 40), dt);      // arène verrouillée : un volant reste dans le champ
      }
      if (e.corps) {
        const K = e.corps; K.x = e.x; K.y = e.y; K.face = e.face;
        this._e.vx = e.vx; this._e.vy = e.vy; this._e.auSol = e.auSol || e.mort && e.tMort > .3; this._e.tire = e.tire; this._e.visee = e.visee; this._e.etat = e.mort ? 'mort' : (e.sonne > 0 ? 'blesse' : e.etat);
        K.maj(dt, this._e);
      }
      // dégâts de contact
      if (!e.mort && d.contact && Joueur.vivant) {
        const h = Joueur.boite();
        if (Math.abs(h.x - e.x) < h.l + e.boite.l * .4 && Math.abs(h.y - (e.y - e.boite.h / 2)) < h.h + e.boite.h * .4) Joueur.touche(d.contact, Math.sign(Joueur.x - e.x) || 1, false, null);
      }
    }
  },
  // arène verrouillée : ramène en douceur un ennemi vers l'intérieur du champ (il entre par le bord, puis n'en ressort plus)
  garde(e, marge, margeD, dt) {
    const g = Monde.minX + marge, d = Monde.maxX - margeD;
    if (e.x < g) { if (e.tVu > .5 || e.x > Monde.minX - 60) e.x = Math.min(g, e.x + 150 * dt); }
    else if (e.x > d) { if (e.tVu > .5 || e.x < Monde.maxX + 60) e.x = Math.max(d, e.x - 170 * dt); }
  },
  _e: { vx: 0, vy: 0, auSol: true, tire: false, visee: 0, etat: '' },
  // nombre d'ennemis vivants (d'une vague donnée si précisée)
  vivants(vague) { let n = 0; for (const e of this.actifs) if (!e.mort && (!vague || e.vague === vague)) n++; return n; },
  rendu(c) {
    const L = Lumiere;
    for (const e of this.actifs) {
      const d = e.def; if (!Monde.visible(e.x, 90)) continue;
      const R = d.rayonDessin * e.echelle, cy = e.y - (d.vol ? 0 : 26 * e.echelle);
      let op = 1; if (e.mort && !d.explose) op = e.tMort > .5 ? Math.max(0, 1 - (e.tMort - .5) / (this.CADAVRE - .5)) : 1;      // un corps abattu s'efface dès qu'il touche terre : jamais de tas sombre confondu avec un vivant
      const p = Monde.solSous(e.x, e.y - 4), sol = p && p.y - e.y < 60 ? Decors.reflet(p, 1 - (p.y - e.y) / 60) : null;
      const col = e.alerte > 0 || e.laser > 0 ? '#ffd0a0' : d.lisere;
      L.silhouette(c, e.x, cy, R, e.mort ? null : col, e.face, sol, e._dessin, op);
      if (e.laser > 0) {                           // annonce : trait de visée + éclat à la bouche
        const b = this.outils.bouche(e), a = e.laserAng, lon = 420;
        L.rayon(b[0], b[1], b[0] + Math.cos(a) * lon, b[1] + Math.sin(a) * lon, 1.1 + e.laser * .9, '#ff8a2a', .25 + .55 * e.laser, false);
        L.halo(b[0], b[1], 7 + 9 * e.laser, '#ff8a2a', .9);
      }
      if (d.lumiere) d.lumiere(e, L);
    }
  }
};

// Butin : ferraille et soins qui jaillissent puis viennent au joueur. Réserve fixe.
const Butin = {
  N: 48, p: [], i: 0,
  init() { for (let i = 0; i < this.N; i++) this.p.push({ on: false, type: 'ferraille', x: 0, y: 0, vx: 0, vy: 0, t: 0, valeur: 1, rot: 0 }); },
  vide() { for (const q of this.p) q.on = false; },
  cree(type, x, y, valeur, vx, vy) {
    const q = this.p[this.i]; this.i = (this.i + 1) % this.N;
    q.on = true; q.type = type; q.x = x; q.y = y; q.vx = vx == null ? (U.rv() - .5) * 220 : vx; q.vy = vy == null ? -160 - U.rv() * 160 : vy; q.t = 0; q.valeur = valeur; q.rot = U.rv() * 6;
    return q;
  },
  gerbe(x, y, total) { let n = Math.min(7, Math.max(1, Math.round(total / 2))); const v = Math.max(1, Math.round(total / n)); while (n-- > 0) this.cree('ferraille', x, y, v); },
  maj(dt) {
    const J = Joueur;
    for (const q of this.p) {
      if (!q.on) continue; q.t += dt; q.rot += dt * 7;
      const dx = J.x - q.x, dy = (J.y - 28) - q.y, d = Math.hypot(dx, dy) || 1;
      if (q.t > .45 && J.vivant && (d < 190 || q.t > 2.2)) { const v = 300 + q.t * 500; q.vx = U.vers(q.vx, dx / d * v, 9, dt); q.vy = U.vers(q.vy, dy / d * v, 9, dt); }
      else { q.vy += 900 * dt; const s = Monde.sol(q.x, q.y - 8); if (s != null && q.y > s - 4 && q.vy > 0) { q.y = s - 4; q.vy *= -.4; q.vx *= .7; } }
      q.x += q.vx * dt; q.y += q.vy * dt;
      if (d < 16 && q.t > .3 && J.vivant) { q.on = false; J.ramasse(q); }
      else if (q.t > 9 || q.y > Monde.cam.y + 900) q.on = false;
    }
  },
  rendu(c) {
    const D = Dessin;
    for (const q of this.p) {
      if (!q.on) continue;
      c.save(); c.translate(q.x, q.y);
      if (q.type === 'soin') {
        D.rrect(c, -4.5, -4.5, 9, 9, 2.4); D.aplat(c, '#eafff4', 1.4); c.fillStyle = '#19c37d'; c.fillRect(-1.1, -3, 2.2, 6); c.fillRect(-3, -1.1, 6, 2.2);
        Lumiere.halo(q.x, q.y, 15, '#3dffa8', .7);
      } else {
        c.rotate(q.rot); c.scale(1, .55 + .45 * Math.abs(Math.sin(q.rot * .7)));
        D.poly(c, [0, -3.6, 3.2, 0, 0, 3.6, -3.2, 0]); D.aplat(c, '#ffd66a', 1.2); c.fillStyle = '#fff6cf'; c.fillRect(-1, -1.6, 1.2, 1.6);
        Lumiere.halo(q.x, q.y, 9, '#ffc94a', .55);
      }
      c.restore();
    }
  }
};
