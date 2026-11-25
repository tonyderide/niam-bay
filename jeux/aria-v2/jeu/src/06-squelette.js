'use strict';
// ───────── Squelette : corps articulé commun à tous les personnages humanoïdes ─────────
// Le corps se calcule en « unités de corps » : 100 = taille du personnage debout (proportions adultes, 5,8 têtes),
// puis s'affiche à l'échelle KU (0,63 unité de jeu par unité de corps : le héros fait 63 unités de haut).
// Repère local : origine aux pieds, x vers l'avant (sens du regard), y vers le bas.
// Une pose = 16 nombres (angles en degrés) :
//   0 incl  inclinaison du bassin (+ = penché en avant)     1 vout  voûte du haut du dos       2 tete  inclinaison de la tête
//   3 ep    rotation des épaules (−1…1, + = épaule proche en avant)                             4 ha    rotation des hanches
//   5 c1, 6 g1, 7 p1   jambe proche : cuisse (0 = verticale, + vers l'avant), flexion du genou, pied (+ = pointe vers le bas)
//   8 c2, 9 g2, 10 p2  jambe lointaine
//   11 ax, 12 ay, 13 aa   arme au repos : position de la poignée par rapport au haut du buste, angle (+ = canon vers le bas)
//   14 bas  hauteur minimale du bassin (le pied le plus bas touche toujours le sol)             15 vol  suspension (phase de vol)
const Squelette = {
  KU: .63,
  N: 16,
  OS: { cuisse: 24.5, tibia: 24, cheville: 4.5, dos1: 16, dos2: 13, cou: 4.2, tete: 6.6, bras: 15.5, avant: 14.5 },
  GABARIT: { echelle: 1, carrure: 1, tete: 1, jambes: 1 },
  LONGUEUR_CYCLE: 112,                 // unités de jeu parcourues par cycle de course (deux foulées, phases de vol comprises)
  // cycle de course : 8 clés par jambe (cuisse, genou, pied) — contact, amorti, appui, poussée, envol, talon-fesse, genou levé, extension
  COURSE: [30, 16, -12, 9, 44, 0, -13, 27, 10, -31, 11, 58, -23, 74, 82, 8, 121, 62, 47, 104, 26, 54, 55, 2],
  P0: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 16, 28, 9.5, 0],
  CLES: { incl: 0, vout: 1, tete: 2, ep: 3, ha: 4, c1: 5, g1: 6, p1: 7, c2: 8, g2: 9, p2: 10, ax: 11, ay: 12, aa: 13, bas: 14, vol: 15 },
  // fabrique une pose à partir de ses champs nommés (hors de la boucle de jeu uniquement)
  pose(o) { const p = new Float32Array(this.P0); for (const k in o) p[this.CLES[k]] = o[k]; return p; },
  POSES: {},
  // interpolation cyclique lisse (Catmull-Rom) dans COURSE ; k = 0 cuisse, 1 genou, 2 pied
  cle(k, ph) {
    ph = ((ph % 1) + 1) % 1; const f = ph * 8, i = f | 0, t = f - i, T = this.COURSE;
    const p0 = T[((i + 7) & 7) * 3 + k], p1 = T[i * 3 + k], p2 = T[((i + 1) & 7) * 3 + k], p3 = T[((i + 2) & 7) * 3 + k];
    return .5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
  },
  // pose de course à la phase ph, écrite dans Q
  course(Q, ph) {
    const T = U.TAU, q = ((ph % .5) + .5) % .5, ep = -Math.cos(T * ph + .25);
    Q[0] = 15 + 2.5 * Math.cos(2 * T * ph - .5); Q[1] = 6; Q[2] = 3 + 1.5 * Math.cos(2 * T * ph); Q[3] = ep; Q[4] = -ep * .8;
    Q[5] = this.cle(0, ph); Q[6] = this.cle(1, ph); Q[7] = this.cle(2, ph);
    Q[8] = this.cle(0, ph + .5); Q[9] = this.cle(1, ph + .5); Q[10] = this.cle(2, ph + .5);
    Q[11] = 5.5 + 3.2 * ep; Q[12] = 15.5 + 1.6 * Math.cos(2 * T * ph + .9); Q[13] = 27 + 6 * Math.sin(T * ph + .4);
    Q[14] = 9.5; Q[15] = q > .36 ? 3.2 * Math.sin(U.PI * (q - .36) / .14) : 0;
  },
  melange(S, P, w) { if (w <= 0) return; for (let i = 0; i < 16; i++) S[i] += (P[i] - S[i]) * w; }
};
(function () {
  const S = Squelette, P = S.POSES, p = o => S.pose(o);
  P.repos = p({ incl: -4, vout: 5, tete: 6, ep: .6, ha: -.7, c1: 17, g1: 18, p1: 0, c2: -14, g2: 3, p2: 4, ax: 4.5, ay: 20, aa: 47 });
  P.monte = p({ incl: 9, vout: 6, tete: -4, ep: -.5, ha: .6, c1: 62, g1: 104, p1: 30, c2: -27, g2: 22, p2: 62, ax: 8, ay: 12.5, aa: 12 });
  P.descend = p({ incl: -3, vout: 4, tete: 12, ep: .3, ha: -.3, c1: 34, g1: 46, p1: 22, c2: 2, g2: 40, p2: 40, ax: 7, ay: 9.5, aa: -14 });
  P.recep = p({ incl: 34, vout: 14, tete: -6, ep: .2, c1: 78, g1: 124, p1: 0, c2: 22, g2: 118, p2: 62, ax: 9, ay: 13.5, aa: 14 });
  // appel du saut : jambes comprimées, buste engagé, arme tirée en arrière (image d'anticipation)
  P.appel = p({ incl: 26, vout: 12, tete: -10, ep: -.4, c1: 58, g1: 96, p1: 0, c2: 30, g2: 92, p2: 30, ax: 3, ay: 17, aa: 40 });
  P.vrille = p({ incl: 46, vout: 34, tete: 22, ep: 0, c1: 104, g1: 132, p1: 20, c2: 86, g2: 128, p2: 30, ax: 9, ay: 12, aa: 8 });
  P.accroupi = p({ incl: 24, vout: 13, tete: -8, ep: .3, c1: 80, g1: 126, p1: 0, c2: 24, g2: 120, p2: 62, ax: 9.5, ay: 12.5, aa: 6 });
  // glissade : presque couché, jambe proche tendue qui fend l'eau, jambe lointaine repliée dessous, buste lancé en arrière
  P.glisse = p({ incl: -80, vout: 13, tete: 42, ep: .5, ha: .3, c1: 84, g1: 5, p1: -42, c2: 44, g2: 118, p2: 34, ax: 13, ay: 5, aa: -6, bas: 5.6 });
  // plongeon : l'image d'anticipation de la glissade (le corps se ramasse vers l'avant avant de s'allonger)
  P.plonge = p({ incl: 42, vout: 16, tete: -14, ep: -.5, c1: 66, g1: 70, p1: 20, c2: -24, g2: 30, p2: 60, ax: 10, ay: 12, aa: 10, bas: 9.5 });
  P.blesse = p({ incl: -24, vout: -9, tete: -20, ep: -.6, ha: .3, c1: 30, g1: 34, p1: -6, c2: -22, g2: 28, p2: 24, ax: 1, ay: 15, aa: 74 });
  P.genoux = p({ incl: 10, vout: 16, tete: 22, ep: .2, c1: 86, g1: 96, p1: 0, c2: 4, g2: 94, p2: 72, ax: 5, ay: 18, aa: 62 });
  P.mort = p({ incl: -90, vout: -3, tete: -8, ep: 0, c1: 90, g1: 0, p1: -72, c2: 103, g2: 30, p2: -60, ax: 12, ay: 2, aa: 4, bas: 6.6 });
  P.tir = p({ incl: 7, vout: 5, tete: 2, ep: .35 });
  // ── tour 3 : poses d'enchaînement (départ, freinage, sommet du saut, attentes longues, touchés et chutes variés, relevé, victoire) ──
  // départ de course : le corps tombe vers l'avant, la jambe lointaine pousse loin derrière
  P.depart = p({ incl: 38, vout: 9, tete: -16, ep: -.8, ha: .7, c1: 64, g1: 88, p1: 8, c2: -34, g2: 12, p2: 52, ax: 2, ay: 17, aa: 36 });
  // freinage : talon proche planté loin devant, buste rejeté en arrière, bras qui retiennent
  P.frein = p({ incl: -19, vout: 9, tete: 12, ep: .7, ha: -.6, c1: 52, g1: 14, p1: -30, c2: 6, g2: 64, p2: 34, ax: 9, ay: 14, aa: 6 });
  // sommet du saut : genoux groupés, buste droit, arme tenue haut — l'instant suspendu
  P.sommet = p({ incl: 3, vout: 8, tete: 4, ep: .1, ha: .1, c1: 74, g1: 112, p1: 34, c2: 38, g2: 104, p2: 50, ax: 8.5, ay: 9, aa: -4 });
  // attentes longues : il vérifie son arme (tête baissée, arme remontée sous les yeux) ; il offre son masque à la pluie (dos cambré, arme le long de la cuisse)
  P.attArme = p({ incl: 3, vout: 11, tete: 20, ep: .2, ha: -.5, c1: 15, g1: 14, p1: 0, c2: -15, g2: 4, p2: 4, ax: 9.5, ay: 9.5, aa: -34 });
  P.attPluie = p({ incl: -7, vout: -5, tete: -24, ep: .85, ha: -.9, c1: 11, g1: 6, p1: 0, c2: -19, g2: 12, p2: 10, ax: 1, ay: 24, aa: 78 });
  // touchés : plié sur le ventre ; épaule arrachée vers l'arrière (le premier, « blesse », est la cambrure)
  P.blesse2 = p({ incl: 36, vout: 24, tete: 26, ep: .5, ha: -.2, c1: 44, g1: 62, p1: 0, c2: -12, g2: 40, p2: 34, ax: 3, ay: 15, aa: 66 });
  P.blesse3 = p({ incl: -12, vout: -4, tete: -30, ep: -1, ha: .8, c1: 8, g1: 22, p1: 0, c2: -34, g2: 12, p2: 30, ax: -3, ay: 14, aa: 96 });
  // chutes : face contre terre (bras sous le corps) ; affaissé assis, jambes de travers (la première, « mort », est sur le dos)
  P.mort2 = p({ incl: 92, vout: 4, tete: 22, ep: -.2, c1: -84, g1: 4, p1: 74, c2: -97, g2: 36, p2: 78, ax: 12, ay: 4, aa: 2, bas: 6.6 });
  P.mort3 = p({ incl: -62, vout: 26, tete: 34, ep: .3, ha: .4, c1: 96, g1: 58, p1: -30, c2: 82, g2: 8, p2: -54, ax: 9, ay: 11, aa: 30, bas: 6.2 });
  // images de passage vers le sol : il part en arrière (dos), il plie les genoux (face)
  P.tombeDos = p({ incl: -44, vout: -10, tete: -26, ep: -.7, ha: .3, c1: 50, g1: 52, p1: -22, c2: 16, g2: 60, p2: 10, ax: 0, ay: 9, aa: 80 });
  // relevé : un genou et une main à terre, l'autre jambe déjà sous le corps
  P.releve = p({ incl: 40, vout: 16, tete: -18, ep: -.4, c1: 96, g1: 122, p1: 0, c2: 2, g2: 100, p2: 70, ax: 12, ay: 20, aa: 24 });
  // victoire : poids sur la jambe lointaine, arme levée vers le ciel
  P.victoire = p({ incl: -7, vout: -4, tete: -16, ep: .5, ha: -.6, c1: 22, g1: 30, p1: 0, c2: -11, g2: 2, p2: 2, ax: 7, ay: -17, aa: -84 });
  // dégaine : l'arme part de la hanche, canon vers le sol (image de passage du changement d'arme)
  P.degaine = p({ incl: 9, vout: 10, tete: 12, ep: -.7, ha: .3, c1: 22, g1: 28, p1: 0, c2: -16, g2: 10, p2: 6, ax: -3, ay: 25, aa: 108 });
})();

// Un Corps porte l'état d'animation d'un personnage. Le jeu écrit x, y, face puis appelle maj(dt, e).
Squelette.Corps = class {
  constructor(perso) {
    this.perso = typeof perso === 'string' ? Persos.liste[perso] : perso;
    if (!this.perso) throw new Error('Perso inconnu : ' + perso);
    this.g = this.perso.gabarit;
    Object.assign(this, { x: 0, y: 0, face: 1, t: U.rv() * 10, ph: 0, course: 0, air: 0, vyN: 0, arme: 0, visee: 0, recul: 0,
      sy: 1, syv: 0, penche: 0, rot: 0, vrille: false, acc: 0, gli: 0, tGli: 0, ble: 0, gen: 0, mort: 0, tMort: 0, pvx: 0, pas: false, eclair: 0, opacite: 1,
      recep: 0, appel: 0, vvx: 0, vvy: 0, sol: true, armeDef: null, charge: 0,
      // tour 3 : attente, départ, freinage, changement d'arme, suivi du recul, relevé, victoire, variantes de touché et de chute, inertie des tissus
      repT: 0, dep: 0, frein: 0, chg: 0, _ad: null, rcx: 0, rcv: 0, _rec: 0, lev: 0, vict: 0, victoire: false, bleV: 0, mortV: 0, _etat: '', vvxV: 0, vvyV: 0, tAir: 0, pvx0: 1 });
    this.S = new Float32Array(16); this.Q = new Float32Array(16);
    const pt = () => [0, 0], ik = () => ({ jx: 0, jy: 0, ex: 0, ey: 0 });
    // J : articulations en unités de corps (ce que lit le dessin)
    this.J = { bassin: pt(), thorax: pt(), cou: pt(), tete: pt(), s0: pt(), h1: pt(), g1: pt(), c1: pt(), h2: pt(), g2: pt(), c2: pt(), f1: 0, f2: 0,
      e1: pt(), e2: pt(), b1: ik(), b2: ik(), arme: pt(), a1: 0, a2: 0, teteA: 0, armeA: 0, deux: false, mainLibre: 1 };
    // P : mêmes repères en unités de jeu, pour le reste du moteur (halos, bouche de l'arme…)
    this.P = { hanche: [0, 0], th: 0, cou: [0, 0], ep: [0, 0], epF: [0, 0], epB: [0, 0], tete: [0, 0], ht: 0, bF: ik(), bB: ik(), ga: 0, bouche: [0, 0] };
    this.tmp = [0, 0]; this._j = [0, 0, 0, 0, 0];
    this.rubans = [];
    this.calc();
  }
  // tissus sans état (cape, pans, écharpe) : rien à poser ni à simuler ; gardés pour les écrans qui les appellent
  poseRubans() { }
  simRubans(dt, vent) { if (vent) this.vvx = U.vers(this.vvx, vent * 6, 4, dt || 1 / 60); }
  // repère local (unités de jeu) → monde (tient compte de l'échelle, de l'étirement et de la vrille)
  monde(lx, ly) {
    const e = this.g.echelle, sx = this.face * (1 + (1 - this.sy) * .6); let dx = lx, dy = ly + 30;
    if (this.rot) { const c = Math.cos(this.rot), s = Math.sin(this.rot), rx = dx * c - dy * s, ry = dx * s + dy * c; dx = rx; dy = ry; }
    this.tmp[0] = this.x + sx * dx * e; this.tmp[1] = this.y + this.sy * (dy - 30) * e; return this.tmp;
  }
  bouche() { return this.monde(this.P.bouche[0], this.P.bouche[1]); }
  centre() { return this.monde(this.P.hanche[0], this.P.hanche[1] - 9); }
  // e : {vx, vy, auSol, tire (arme levée), visee (angle, <0 = vers le haut), etat ('', 'esquive', 'blesse', 'mort', 'genoux'), accroupi}
  maj(dt, e) {
    const B = U.borne, k = Math.min(1, dt * 14);
    this.t += dt; const v = Math.abs(e.vx), dir = (e.vx * this.face >= 0 ? 1 : -1);
    const cc = e.auSol ? B(v / 170, 0, 1) : 0; this.course += (cc - this.course) * Math.min(1, dt * 12);
    this.pas = false;
    if (e.auSol && e.etat !== 'esquive') {
      const av = this.ph; this.ph = ((this.ph + dir * v * dt / Squelette.LONGUEUR_CYCLE) % 1 + 1) % 1;
      if (this.course > .5 && Math.floor(av * 2 + .1) !== Math.floor(this.ph * 2 + .1)) this.pas = true;
    }
    this.air += ((e.auSol ? 0 : 1) - this.air) * Math.min(1, dt * 16);
    this.sol = !!e.auSol;
    this.vyN = B(e.vy / 420, -1, 1);
    this.syv += (-340 * (this.sy - 1) - 17 * this.syv) * dt; this.sy = B(this.sy + this.syv * dt, .8, 1.18);
    const ax = (e.vx - this.pvx) / Math.max(dt, 1e-4); this.pvx = e.vx;
    const pc = B(ax * this.face / 3000, -1, 1) * .16 + (e.auSol ? 0 : B(e.vy / 900, -1, 1) * .1);
    this.penche += (pc - this.penche) * Math.min(1, dt * 10);
    const m = e.etat === 'mort', b = e.etat === 'blesse', g = e.etat === 'esquive', et = e.etat || '';
    if (et !== this._etat) {
      if (b) this.bleV = (this.bleV + 1) % 3;                                       // trois touchés qui alternent
      if (m) { const pv = e.vx * this.face; this.mortV = pv < -20 ? 0 : pv > 20 ? 1 : (this.bleV % 2 ? 2 : 0); }      // poussé en arrière : sur le dos ; emporté vers l'avant : face contre terre ; sur place : affaissé
      if ((this._etat === 'mort' && this.tMort > .3) || this._etat === 'genoux') this.lev = 1;
      this._etat = et;
    }
    // attente : le compteur ne tourne que debout, immobile, arme basse
    if (e.auSol && v < 8 && !e.tire && et === '' && !e.accroupi) this.repT += dt; else this.repT = 0;
    // départ et freinage : lus dans l'accélération le long du déplacement
    const al = ax * (e.vx > 0 ? 1 : e.vx < 0 ? -1 : (this.pvx0 > 0 ? 1 : -1)), deb = e.auSol && et === '' && !e.accroupi;
    const cd = deb && al > 450 && v < 215 ? 1 : 0, cf = deb && al < -450 && v > 12 ? 1 : 0;
    this.dep += (cd - this.dep) * Math.min(1, dt * (cd ? 26 : 7)); this.frein += (cf - this.frein) * Math.min(1, dt * (cf ? 30 : 6.5));
    this.pvx0 = e.vx || this.pvx0;
    // changement d'arme : l'ancienne tombe, la nouvelle remonte de la hanche (0,3 s)
    if (this.armeDef !== this._ad) { if (this._ad && this.armeDef) this.chg = 1; this._ad = this.armeDef; }
    if (this.chg > 0) this.chg = Math.max(0, this.chg - dt / .3);
    // suivi du recul : le corps encaisse après l'arme (ressort amorti), plus lourd pour une arme longue
    this.rcv += (-260 * this.rcx - 21 * this.rcv) * dt; this.rcx = B(this.rcx + this.rcv * dt, -.5, .9);
    if (this.lev > 0) this.lev = Math.max(0, this.lev - dt / .55);
    const vi = this.victoire || (typeof Joueur !== 'undefined' && Joueur.corps === this && typeof Missions !== 'undefined' && Missions.finie && Joueur.vivant);
    this.vict += ((vi && e.auSol ? 1 : 0) - this.vict) * Math.min(1, dt * 7);
    this.tAir = e.auSol ? 0 : this.tAir + dt;
    this.arme += (((e.tire && !m && !b) ? 1 : 0) - this.arme) * Math.min(1, dt * 20);
    if (this.recul > this._rec + .12) this.rcv += Math.min(2.2, this.recul) * 10;
    this.recul *= Math.exp(-dt * 16); this._rec = this.recul;
    this.visee += U.ecartAngle(this.visee, e.visee || 0) * Math.min(1, dt * 24);
    this.acc += ((e.accroupi && e.auSol ? 1 : 0) - this.acc) * k;
    if (g && e.auSol) this.tGli += dt; else this.tGli = 0;
    this.gli += ((g && e.auSol ? 1 : 0) - this.gli) * Math.min(1, dt * (g ? 30 : 13));
    this.ble += ((b ? 1 : 0) - this.ble) * Math.min(1, dt * (b ? 30 : 9));
    this.gen += (((e.etat === 'genoux') ? 1 : 0) - this.gen) * Math.min(1, dt * 8);
    if (this.recep > 0) this.recep = Math.max(0, this.recep - dt * 5.5);
    if (this.appel > 0) this.appel = Math.max(0, this.appel - dt * 11);
    if (m) { this.tMort += dt; this.mort = U.lisse(B(this.tMort / .5, 0, 1)); } else { this.mort = 0; this.tMort = 0; }
    if (this.vrille) { this.rot += dt * U.TAU / .42; if (this.rot >= U.TAU || e.auSol) { this.rot = 0; this.vrille = false; } }
    if (this.eclair > 0) this.eclair -= dt;
    // vent relatif vu par les tissus : il suit la vitesse avec un peu de retard (la cape traîne puis rattrape)
    // tour 3 : ressort sous-amorti — à l'arrêt la cape dépasse vers l'avant puis revient, à la réception elle claque
    const dc = Math.min(dt, .034);
    this.vvxV += ((e.vx * this.face * 1.1 - this.vvx) * 120 - this.vvxV * 9.5) * dc; this.vvx += this.vvxV * dc;
    this.vvyV += ((e.vy * .8 - this.vvy) * 120 - this.vvyV * 9.5) * dc; this.vvy += this.vvyV * dc;
    this.calc();
  }
  // secousse d'étirement/écrasement (v<0 : écrase = réception, v>0 : étire = appel du saut)
  impulsion(v) { this.syv += v; if (v < -1) this.recep = Math.min(1, -v / 5); else if (v > 2.5) this.appel = 1; }
  // jambe : cuisse c, genou g, pied p (degrés), hanche décalée de hx → écrit genou, cheville, angle du pied, point le plus bas dans _j
  jambe(c, g, p, hx, h, G, C) {
    const O = Squelette.OS, R = U.PI / 180, kj = this.g.jambes, a = c * R, b = (c - g) * R, fa = p * R;
    h[0] = hx; h[1] = 0;
    G[0] = hx + O.cuisse * kj * Math.sin(a); G[1] = O.cuisse * kj * Math.cos(a);
    C[0] = G[0] + O.tibia * kj * Math.sin(b); C[1] = G[1] + O.tibia * kj * Math.cos(b);
    const s = Math.sin(fa), q = Math.cos(fa), ch = O.cheville;
    return Math.max(C[1] + (-3.8) * s + ch * q, C[1] + 11.2 * s + ch * q);
  }
  calc() {
    const Sq = Squelette, O = Sq.OS, PO = Sq.POSES, S = this.S, Q = this.Q, J = this.J, P = this.P, c = this.course, T = this.t, R = U.PI / 180, KU = Sq.KU;
    // repos (respiration)
    const resp = Math.sin(T * 1.9);
    const lent = Math.sin(T * .55 + 1), r2 = Math.sin(T * 1.9 - .9);
    S.set(PO.repos); S[12] += .9 * resp; S[1] += 2.2 * resp; S[0] -= .9 * r2; S[2] += 1.4 * Math.sin(T * .7) - 1.2 * resp; S[13] += 2.6 * r2;
    S[3] += .1 * r2; S[4] += .22 * lent; S[6] += 2.6 + 2.4 * resp + 3 * lent; S[9] += 2 + 2 * lent;       // le poids passe d'une jambe à l'autre, les genoux respirent
    if (this.repT > 3.2) {                     // attente longue : il vérifie son arme, puis offre son masque à la pluie (cycle de 9 s)
      const u = (this.repT - 3.2) % 9, wA = U.lisse(U.borne(u / .5, 0, 1)) * U.lisse(U.borne((3.1 - u) / .5, 0, 1)), wB = U.lisse(U.borne((u - 4.4) / .7, 0, 1)) * U.lisse(U.borne((8.2 - u) / .7, 0, 1));
      if (wA > 0) { Sq.melange(S, PO.attArme, wA); S[13] += wA * 9 * Math.sin(u * 5.2); S[2] += wA * 3 * Math.sin(u * 2.6); }
      if (wB > 0) { Sq.melange(S, PO.attPluie, wB); S[2] += wB * 3 * Math.sin(u * 1.7); S[1] += wB * 1.6 * resp; }
    }
    if (c > .001) { Sq.course(Q, this.ph); Sq.melange(S, Q, c); }
    if (this.air > .001) {
      if (this.vrille) Sq.melange(S, PO.vrille, 1);
      else {                                   // saut en quatre temps : montée (corps étiré), sommet (genoux groupés), chute (jambes qui cherchent le sol)
        const vn = this.vyN, A = PO.sommet, D = vn < 0 ? PO.monte : PO.descend, u = U.lisse(U.borne(Math.abs(vn) / .5, 0, 1));
        for (let i = 0; i < 16; i++) Q[i] = A[i] + (D[i] - A[i]) * u;
        Q[5] += 5 * Math.sin(T * 9); Q[8] -= 5 * Math.sin(T * 9);                    // les jambes ne se figent jamais en l'air
        Sq.melange(S, Q, this.air);
      }
    }
    if (c < .98) { Sq.melange(S, PO.depart, this.dep * .8 * (1 - this.air)); }
    Sq.melange(S, PO.frein, this.frein * .9 * (1 - this.air));
    Sq.melange(S, PO.appel, this.appel * .85);
    Sq.melange(S, PO.recep, this.recep * (1 - this.air));
    Sq.melange(S, PO.accroupi, this.acc);
    if (this.gli > .001) {                     // glissade en trois temps : plongeon (0,06 s), glisse, relevé
      const w = this.tGli > 0 ? U.borne(1 - this.tGli / .06, 0, 1) : 0;
      Sq.melange(S, PO.glisse, this.gli); Sq.melange(S, PO.plonge, w * this.gli);
    }
    Sq.melange(S, this.bleV === 1 ? PO.blesse2 : this.bleV === 2 ? PO.blesse3 : PO.blesse, this.ble);
    Sq.melange(S, PO.genoux, this.gen);
    if (this.lev > 0) { const l = this.lev; Sq.melange(S, PO.releve, U.lisse(U.borne(l * 1.6, 0, 1))); }
    if (this.mort > 0) {                       // trois chutes : sur le dos (on part en arrière), face contre terre (les genoux lâchent), affaissé
      const m = this.mort, mv = this.mortV, pas = Math.sin(m * U.PI);
      Sq.melange(S, mv === 0 ? PO.tombeDos : PO.genoux, pas * (mv === 0 ? .85 : .8));
      Sq.melange(S, mv === 1 ? PO.mort2 : mv === 2 ? PO.mort3 : PO.mort, m * m);
      if (this.tMort > .5 && this.tMort < 1.1) { const r = Math.sin((this.tMort - .5) * 26) * (1.1 - this.tMort) * 5; S[6] += r; S[2] += r; }       // dernier soubresaut
    }
    if (this.vict > .001) { const w = this.vict; Sq.melange(S, PO.victoire, w); S[12] += w * 1.6 * Math.sin(T * 7); S[13] += w * 5 * Math.sin(T * 3.5); S[6] += w * 4 * Math.abs(Math.sin(T * 3.5)); }
    if (this.chg > 0) { const k = this.chg, w = Math.sin(k * U.PI); Sq.melange(S, PO.degaine, k < .5 ? U.lisse(k * 2) : w); }
    // l'arme levée redresse le buste et fige les épaules
    const vivant = (1 - this.ble) * (1 - this.mort), am = this.arme * vivant * (1 - this.gli * .7) * (1 - this.vict) * (1 - this.chg * .8);
    if (am > .001) { S[0] += (7 + this.visee * 12 - S[0]) * am * .8; S[1] += (5 - S[1]) * am * .8; S[2] += (2 - S[2]) * am; S[3] += (.35 + S[3] * .25 - S[3]) * am; }
    // suivi du recul : buste chassé en arrière, tête qui encaisse, jambe lointaine qui cale
    if (this.rcx) { const r = this.rcx, lg = this.armeDef && this.armeDef.prise === 2 ? 1 : .78; S[0] -= r * 15 * lg; S[1] -= r * 5; S[2] += r * 9; S[3] -= r * .45; S[8] -= r * 13 * lg; S[9] += r * 6; S[6] += r * 12 * lg; }
    // ── jambes et bassin ──
    const b1 = this.jambe(S[5], S[6], S[7], 1.6 * S[4], J.h1, J.g1, J.c1), b2 = this.jambe(S[8], S[9], S[10], -1.6 * S[4], J.h2, J.g2, J.c2);
    const hh = Math.max(b1, b2, S[14]) + S[15];
    J.h1[1] -= hh; J.g1[1] -= hh; J.c1[1] -= hh; J.h2[1] -= hh; J.g2[1] -= hh; J.c2[1] -= hh; J.f1 = S[7] * R; J.f2 = S[10] * R;
    J.bassin[0] = 0; J.bassin[1] = -hh;
    // ── buste, tête ──
    const a1 = S[0] * R + this.penche * (1 - this.mort) - this.recul * .05 * am, a2 = a1 + S[1] * R;
    J.a1 = a1; J.a2 = a2;
    J.thorax[0] = O.dos1 * Math.sin(a1); J.thorax[1] = -hh - O.dos1 * Math.cos(a1);
    J.cou[0] = J.thorax[0] + O.dos2 * Math.sin(a2); J.cou[1] = J.thorax[1] - O.dos2 * Math.cos(a2);
    const tA = S[2] * R + this.visee * am * .35; J.teteA = tA;
    const lt = O.cou + O.tete, ta = tA + a2 * .35;
    J.tete[0] = J.cou[0] + lt * Math.sin(ta); J.tete[1] = J.cou[1] - lt * Math.cos(ta);
    const sx = J.thorax[0] + (J.cou[0] - J.thorax[0]) * .78, sy = J.thorax[1] + (J.cou[1] - J.thorax[1]) * .78;
    J.s0[0] = sx; J.s0[1] = sy;
    const ep = S[3], kc = this.g.carrure;
    J.e1[0] = sx + 4.6 * ep * kc; J.e1[1] = sy + .9 * ep; J.e2[0] = sx - 4.6 * ep * kc; J.e2[1] = sy - .9 * ep;
    // ── arme et bras : l'arme est posée d'abord (repos de la pose → mise en joue), les mains viennent s'y accrocher ──
    const ad = this.armeDef, deux = !!(ad && ad.prise === 2), vi = this.visee;
    let wx = sx + S[11], wy = sy + S[12], wa = S[13] * R;
    if (ad && !deux) { wx += 1.5; wy -= 3.5; wa -= .2; }                                  // arme de poing : tenue plus haut, canon moins plongeant
    if (ad) {
      const port = deux ? 12.5 : 21.5, px = sx + 3, py = sy + (deux ? 3.4 : 6.5), lx = port, ly = deux ? 2.4 : .6, cv = Math.cos(vi), sv = Math.sin(vi);
      const rc = this.recul * (deux ? 2.6 : 4.2);
      const tx = px + (lx - rc) * cv - ly * sv, ty = py + (lx - rc) * sv + ly * cv;
      wx += (tx - wx) * am; wy += (ty - wy) * am; wa += U.ecartAngle(wa, vi - this.recul * (deux ? .1 : .26)) * am;
      wa -= this.charge * .05 * am;
    }
    if (this.sol && wy > -3) wy = -3;
    J.arme[0] = wx; J.arme[1] = wy; J.armeA = wa; J.deux = deux;
    const cg = Math.cos(wa), sg = Math.sin(wa);
    let m1x, m1y, m2x, m2y;
    if (ad) {
      const gd = deux ? (ad.garde || 8) / KU : 1.6, gy = deux ? 1.6 : 3.6;
      m1x = wx - .3 * cg - 2.2 * sg; m1y = wy - .3 * sg + 2.2 * cg;
      m2x = wx + gd * cg - gy * sg; m2y = wy + gd * sg + gy * cg;
      // blessé ou à terre : la main d'appui lâche l'arme
      const l = 1 - vivant; if (l > 0) { m2x += (J.e2[0] - 4 - m2x) * l; m2y += (J.e2[1] + 24 - m2y) * l; }
      if (this.sol) { if (m1y > -2.5) m1y = -2.5; if (m2y > -2.5) m2y = -2.5; }
      J.mainLibre = l;
    } else {
      // mains libres : balancier en opposition des jambes
      const cw = c > .001 ? Math.cos(this.ph * U.TAU + .5) * c : 0;
      m1x = J.e1[0] + 3 - cw * 15; m1y = J.e1[1] + 27 - Math.abs(cw) * 9; m2x = J.e2[0] + 1 + cw * 15; m2y = J.e2[1] + 27 - Math.abs(cw) * 9;
      J.mainLibre = 1;
    }
    Dessin.ik(J.e1[0], J.e1[1], m1x, m1y, O.bras, O.avant, 1, J.b1);
    Dessin.ik(J.e2[0], J.e2[1], m2x, m2y, O.bras, O.avant, 1, J.b2);
    // ── repères en unités de jeu ──
    P.hanche[0] = 0; P.hanche[1] = -hh * KU; P.th = a1; P.ht = tA;
    P.cou[0] = J.cou[0] * KU; P.cou[1] = J.cou[1] * KU; P.tete[0] = J.tete[0] * KU; P.tete[1] = J.tete[1] * KU;
    P.ep[0] = sx * KU; P.ep[1] = sy * KU; P.epF[0] = J.e1[0] * KU; P.epF[1] = J.e1[1] * KU; P.epB[0] = J.e2[0] * KU; P.epB[1] = J.e2[1] * KU;
    P.bF.jx = J.b1.jx * KU; P.bF.jy = J.b1.jy * KU; P.bF.ex = wx * KU; P.bF.ey = wy * KU;
    P.bB.jx = J.b2.jx * KU; P.bB.jy = J.b2.jy * KU; P.bB.ex = J.b2.ex * KU; P.bB.ey = J.b2.ey * KU;
    P.ga = wa;
    const bx = ad ? ad.bouche[0] : 10, by = ad ? ad.bouche[1] : 0;
    P.bouche[0] = wx * KU + cg * bx - sg * by; P.bouche[1] = wy * KU + sg * bx + cg * by;
  }
  dessine(c) { Persos.dessine(c, this); }
};
