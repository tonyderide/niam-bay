'use strict';
// ───────── Joueur : déplacement (sensation de jeu), vie + bouclier, esquive, tir automatique assisté, arme spéciale ─────────
const Joueur = {
  // réglages de sensation — tout est ici, rien ailleurs dans le code
  R: {
    vitesse: 250, accelSol: 2500, freinSol: 2800, demiTour: 3800, accelAir: 1600,
    gravite: 1950, saut: 590, saut2: 520, coupe: 2.5,          // coupe : gravité multipliée si on relâche le saut en montant (hauteur variable)
    sommet: 80, graviteSommet: .5,                              // gravité allégée au sommet d'un saut tenu
    graviteChute: 1.3,                                          // la descente est plus sèche que la montée (saut moins flottant)
    traverseTenu: .25,                                          // bas tenu (manette centrée) avant de traverser une passerelle ; bas + SAUT : tout de suite
    margeArene: 44, margeAreneD: 160,                           // en arène verrouillée, le héros reste à cette distance (unités monde) du bord gauche / du bord droit : 64 et 232 points d'écran
    delaiMort: .62,                                             // secondes (de jeu) entre la mort et l'écran « signal perdu » : ≈ 1,2 s réelles avec l'arrêt sur image et le ralenti
    chuteMax: 900, coyote: .10, tampon: .13,
    esqDist: 140, esqDuree: .32, esqInv0: .04, esqInv1: .26, esqParfaite: .08, parfaitDuree: .45, parfaitFacteur: .4, esqCharges: 2, esqRecharge: 1.4, esqDelai: .15,
    pv: 100, bouclier: 30, bouclierDelai: 4.5, bouclierVitesse: 12, bouclierCasseInv: .35, invulCoup: .4,
    reculCoup: 110,                                             // recul d'une blessure (le héros reste sur son appui : pas de double peine au bord d'un toit)
    chuteDegats: 15, comboDuree: 2.5
  },
  ferG: 0, tFer: 0, chuteLibre: false, lance0: false,      // ferraille ramassée en attente d'affichage ; chute libre voulue (pas de retour au dernier appui) ; rebond lancé
  sens: 1, tBas: 0, tueur: null,       // dernier sens donné à la manette (esquive au repos, caméra) ; bas tenu ; dernier tir reçu
  viseLibre: false,                    // véhicules : la manette ne commande plus le regard, le héros vise devant ET derrière quel que soit le pouce (posé par la mission, remis à faux par Joueur.nouveau)
  tParfait: 0, tChange: 9,             // ralenti des ennemis après une esquive parfaite ; secondes depuis le dernier changement d'arme (icône au-dessus du héros)
  rebord: 12,                           // aide au rebord (Monde.deplace)
  x: 0, y: 0, vx: 0, vy: 0, face: 1, auSol: false, pf: null, demiL: 7, traverse: false, mur: 0, atterri: 0,
  kDegats: +U.params.degats || 1,          // ?degats=1.5 : essai de difficulté (multiplie tous les dégâts reçus)
  corps: null, perso: null, vivant: true, t: 0,
  pv: 100, pvMax: 100, bouclier: 50, bouclierMax: 50, tDegat: 9, invul: 0, tBouclier: 9,
  etat: '', tEtat: 0, dirEsq: 1, esquives: 2, tEsq: 0, tDernEsq: 9, esqAir: true, parfaite: false,
  coy: 0, tampSaut: 0, tampEsq: 0, sautsAir: 1, accroupi: false,
  armes: [], iArme: 0, mun: [], spe: [], tTir: 0, tirT: 0, tVise: 0, tSansCible: 0, tire: false, visee: 0, cible: null, charge: 0,
  score: 0, ferraille: 0, combo: 0, comboT: 0, jauge: 0, degatsCumules: 0, tMort: 0, tSurcharge: 0,
  sur: { x: 0, y: 0 }, stats: {},
  _b: { x: 0, y: 0, l: 7, h: 23 }, _e: { vx: 0, vy: 0, auSol: true, tire: false, visee: 0, etat: '', accroupi: false }, _o: { J: null, K: null, ang: 0, cible: null },

  nouveau(perso, armes, x, y) {
    const R = this.R;
    this.perso = Persos.liste[perso] || Persos.liste.solal; this.corps = new Squelette.Corps(this.perso);
    this.armes = armes.map(id => Armes.liste[id]).filter(Boolean);
    this.mun = this.armes.map(a => ({ reste: a.chargeur, recharge: 0, m: {} })); this.spe = this.armes.map(() => 0); this.iArme = 0;
    this.score = 0; this.ferraille = 0; this.combo = 0; this.jauge = 0; this.tSurcharge = 0;
    this.stats = { morts: 0, pvPerdus: 0, comboMax: 0, esquivesParfaites: 0, elimines: 0, chutes: 0, speciaux: 0, esquives: 0 };
    this._dessin = c => this.corps.dessine(c); this.viseLibre = false; this.tParfait = 0; this.tChange = 9;
    this.ressuscite(x, y);
  },
  ressuscite(x, y) {
    const R = this.R;
    Object.assign(this, { sens: 1, tBas: 0, x, y, vx: 0, vy: 0, face: 1, auSol: false, pf: null, vivant: true, pv: R.pv, pvMax: R.pv, bouclier: R.bouclier, bouclierMax: R.bouclier,
      tDegat: 9, invul: 1, etat: '', tEtat: 0, esquives: R.esqCharges, tEsq: 0, tDernEsq: 9, coy: 0, tampSaut: 0, tampEsq: 0, sautsAir: 1, tirT: 0, charge: 0, cible: null, tMort: 0, combo: 0 });
    for (let i = 0; i < this.mun.length; i++) { this.mun[i].reste = this.armes[i].chargeur; this.mun[i].recharge = 0; }
    this.sur.x = x; this.sur.y = y;
    const K = this.corps; K.x = x; K.y = y; K.face = 1; K.armeDef = this.arme(); K.mort = 0; K.tMort = 0; K.ble = 0; K.calc(); K.poseRubans();
    Monde.cadre(0, x, y - 30, 1, 0, y, true);
  },
  arme() { return this.armes[this.iArme] || null; },
  // demi-étendues de la zone de collision (petite et centrée)
  boite() { const b = this._b, bas = this.etat === 'esquive' || this.accroupi; b.x = this.x; b.y = this.y - (bas ? 14 : 29); b.l = 7; b.h = bas ? 13 : 23; return b; },
  multi() { return this.combo >= 50 ? 3 : this.combo >= 25 ? 2 : this.combo >= 10 ? 1.5 : 1; },

  maj(dt) {
    const E = Entrees, R = this.R, K = this.corps, P = Particules; this.t += dt;
    if (this.invul > 0) this.invul -= dt;
    this.tDegat += dt; this.tDernEsq += dt; this.tBouclier += dt; if (this.tirT > 0) this.tirT -= dt;
    if (this.combo > 0) { this.comboT -= dt; if (this.comboT <= 0) this.combo = 0; }
    if (this.tFer > 0) { this.tFer -= dt; if (this.tFer <= 0 && this.ferG > 0) { Particules.texte(this.x, this.y - 70, '+' + this.ferG + ' ◆', '#ffd66a', 13); this.ferG = 0; } }
    for (let i = 0; i < this.spe.length; i++) if (this.spe[i] > 0) this.spe[i] -= dt;
    if (this.esquives < R.esqCharges) { this.tEsq += dt; if (this.tEsq >= R.esqRecharge) { this.esquives++; this.tEsq = 0; } }
    if (!this.vivant) {
      this.tMort += dt; this.vy = Math.min(R.chuteMax, this.vy + R.gravite * dt); this.vx = U.pousse(this.vx, 0, 500 * dt); Monde.deplace(this, dt);
      this.posture(dt, 'mort'); return;
    }
    if (this.tSurcharge > 0) this.tSurcharge -= dt;
    if (this.tParfait > 0) this.tParfait -= dt; this.tChange += dt;
    if (E.surchargeP && this.jauge >= 100 && this.tSurcharge <= 0) this.surcharge();
    // tampons d'entrée
    this.tampSaut = E.sautP ? R.tampon : this.tampSaut - dt;
    this.tampEsq = E.esquiveP ? R.tampon : this.tampEsq - dt;
    // changement d'arme : toucher bref = suivante ; glisser depuis ARME vers une pastille = celle-là (Entrees.armeChoix)
    if (this.armes.length > 1 && (E.armeP || E.armeChoix >= 0)) {
      const i = E.armeChoix >= 0 ? E.armeChoix : (this.iArme + 1) % this.armes.length;
      if (i !== this.iArme && i < this.armes.length) { this.iArme = i; K.armeDef = this.arme(); this.charge = 0; this.tirT = Math.max(this.tirT, .12); this.tChange = 0; Sons.joue('armeSuivante'); Interface.armeChange(); }
    }
    E.armeChoix = -1;
    if (this.auSol) { this.coy = R.coyote; this.sautsAir = 1; this.esqAir = true; } else this.coy -= dt;
    if (Math.abs(E.mx) > .2) this.sens = E.mx > 0 ? 1 : -1;
    this.accroupi = this.auSol && E.my > .6 && Math.abs(E.mx) < .35 && this.etat === '';
    // passerelles : on ne les traverse jamais en courant. Bas tenu manette centrée, ou bas + SAUT (qui ne saute alors pas).
    this.tBas = E.my > .6 && Math.abs(E.mx) < .35 ? this.tBas + dt : 0;
    this.traverse = this.tBas >= R.traverseTenu;
    if (E.my > .6 && this.tampSaut > 0 && this.auSol && this.pf && this.pf.fine) { this.traverse = true; this.tampSaut = 0; this.tBas = R.traverseTenu; }
    if (!this.auSol && E.my > .6 && this.tBas > 0 && this.vy > 0 && this.tBas >= R.traverseTenu * .5) this.traverse = true;

    if (this.etat === 'esquive') {
      this.tEtat += dt; const u = this.tEtat / R.esqDuree;
      this.vx = this.dirEsq * R.esqDist / R.esqDuree * (u < .75 ? 1.12 : .64); if (!this.auSol) this.vy = 0;
      if (((this.tEtat * 60) | 0) % 4 === 0) { const q = P.emet(P.FANTOME, this.x - this.dirEsq * 10, this.y - 20, 0, 0, .16, 13, '#7ff2ff'); q.rot = this.auSol ? 1.1 * this.dirEsq : 0; q.vr = 0; q.a = .55; }      // rémanence discrète : le héros reste lisible
      if (this.auSol && U.rv() < .7) P.emet(P.GOUTTE, this.x - this.dirEsq * 6, this.y - 1, -this.dirEsq * (40 + U.rv() * 90), -60 - U.rv() * 90, .25, 1.2, '#cfe9ff', 640);
      if (this.tEtat >= R.esqDuree) { this.etat = ''; this.vx = this.dirEsq * R.vitesse * (Math.abs(E.mx) > .2 && Math.sign(E.mx) === this.dirEsq ? 1 : .35); }
    } else if (this.etat === 'blesse') {
      this.tEtat += dt; this.vx = U.pousse(this.vx, 0, 900 * dt); if (this.tEtat > .22) this.etat = '';
      // blessé, on ne recule pas dans le vide : le héros reste sur son appui
      if (this.auSol && this.pf) { const p = this.pf, nx = this.x + this.vx * dt; if (nx < p.x + 5 || nx > p.x + p.l - 5) this.vx = 0; }
    } else {
      const cible = this.accroupi ? 0 : E.mx * R.vitesse;
      const inverse = cible * this.vx < 0;
      const a = this.auSol ? (inverse ? R.demiTour : (Math.abs(cible) > .01 ? R.accelSol : R.freinSol)) : R.accelAir * (Math.abs(cible) > .01 ? 1 : .45);
      if (this.auSol && inverse && Math.abs(this.vx) > 150 && U.rv() < .5) P.emet(P.GOUTTE, this.x, this.y - 1, this.vx * .5, -70 - U.rv() * 60, .22, 1.1, '#cfe9ff', 640);
      this.vx = U.pousse(this.vx, cible, a * dt);
      if (Math.abs(E.mx) > .2 && !this.viseLibre) this.face = E.mx > 0 ? 1 : -1;
    }
    // saut : tampon + coyote + double saut ; le saut interrompt l'esquive une fois l'invulnérabilité passée
    if (this.tampSaut > 0 && this.etat !== 'blesse' && !(this.etat === 'esquive' && this.tEtat < R.esqInv1)) {
      if (this.coy > 0) {
        this.vy = -R.saut; this.auSol = false; this.pf = null; this.coy = 0; this.tampSaut = 0; this.etat = '';
        K.impulsion(3.4); P.gerbe(this.x, this.y, 5, -this.face * .4, .8); Sons.joue('saut');
      } else if (this.sautsAir > 0 && !this.auSol) {
        this.vy = -R.saut2; this.sautsAir--; this.tampSaut = 0; this.etat = ''; K.vrille = true; K.rot = 0.001; K.impulsion(2);
        P.anneau(this.x, this.y - 6, 20, '#bff8ff', .22); P.vapeur(this.x, this.y, 4, '#9fd8ef'); Sons.joue('doubleSaut');
      }
    }
    if (!this.auSol && this.etat !== 'esquive') {
      let g = R.gravite;
      if (this.vy >= 0) this.lance0 = false;
      if (this.vy < 0 && !E.saut && !this.lance0) g *= R.coupe; else if (Math.abs(this.vy) < R.sommet && E.saut) g *= R.graviteSommet; else if (this.vy > 0) g *= R.graviteChute;
      this.vy = Math.min(R.chuteMax, this.vy + g * dt);
    }
    // esquive : tampon, charges, une seule en l'air
    if (this.tampEsq > 0 && this.esquives > 0 && this.tDernEsq > R.esqDelai && this.etat !== 'esquive' && (this.auSol || this.esqAir)) {
      this.etat = 'esquive'; this.tEtat = 0; this.tampEsq = 0; this.esquives--; this.tDernEsq = 0; this.parfaite = false;
      this.dirEsq = Math.abs(E.mx) > .2 ? Math.sign(E.mx) : this.sens;           // manette au repos : dernier sens donné (jamais le retournement automatique du tir)
      this.stats.esquives++;
      if (!this.auSol) { this.esqAir = false; K.vrille = true; K.rot = 0.001; this.vy = 0; }
      if (Math.abs(E.mx) > .2 && !this.viseLibre) this.face = this.dirEsq;
      this.invul = Math.max(this.invul, R.esqInv1);
      // recharge active : esquiver remet le chargeur plein (l'arme ne se tait plus 0,9 s en pleine mêlée sans que le joueur y puisse rien)
      { const a = this.arme(), mu = this.mun[this.iArme]; if (a && a.chargeur > 0 && (mu.reste < a.chargeur || mu.recharge > 0)) { mu.reste = a.chargeur; mu.recharge = 0; this.tRecharge = 0; Sons.joue('recharge'); P.anneau(this.x, this.y - 34, 20, a.couleur, .22); } }
      if (this.auSol) P.gerbe(this.x, this.y, 7, -this.dirEsq, 1.1);
      Sons.joue('esquive');
    }
    const avx = this.x;
    Monde.deplace(this, dt);
    { const ar = Monde.arene(); this.x = U.borne(this.x, Monde.minX + (ar ? R.margeArene : 8), Monde.maxX - (ar ? R.margeAreneD : 8)); }
    if (this.atterri) {
      const f = U.borne(this.atterri / 700, .2, 1); K.impulsion(-5.2 * f); P.gerbe(this.x, this.y, 3 + Math.round(6 * f), 0, .6 + f * .6);
      if (f > .75) Monde.secousse(.1); Sons.joue('reception'); this.atterri = 0;
    }
    if (K.pas && this.auSol) { P.emet(P.GOUTTE, this.x - this.face * 5, this.y - 1, -this.face * (20 + U.rv() * 50), -50 - U.rv() * 50, .2, 1, '#cfe9ff', 640); Sons.joue('pas'); }
    if (this.auSol && this.pf && !this.pf.fine && this.etat === '') { this.sur.x = U.borne(this.x, this.pf.x + 22, this.pf.x + this.pf.l - 22); this.sur.y = this.pf.y; }
    if (!this.chuteLibre && this.y > Monde.cam.y + Monde.hauteurVue() + 70) this.chute();
    this.viseEtTire(dt);
    // bouclier : recharge après un délai sans dégât
    if (this.bouclier < this.bouclierMax && this.tDegat > R.bouclierDelai) {
      this.bouclier = Math.min(this.bouclierMax, this.bouclier + R.bouclierVitesse * dt);
      if (this.bouclier >= this.bouclierMax) { Sons.joue('bouclierPlein'); this.tBouclier = 0; }
    }
    this.posture(dt, this.etat);
  },
  posture(dt, etat) {
    const K = this.corps, e = this._e; K.x = this.x; K.y = this.y; K.face = this.face;
    e.vx = this.vx; e.vy = this.vy; e.auSol = this.auSol; e.tire = this.tire; e.visee = this.visee; e.etat = etat; e.accroupi = this.accroupi;
    K.charge = this.arme() && this.arme().special ? this.charge / this.arme().special.charge : 0;
    K.maj(dt, e);
  },
  // tir automatique : cible la plus proche dans le cône de l'arme ; manette au repos, on se retourne vers une cible dans le dos
  viseEtTire(dt) {
    const a = this.arme(), E = Entrees, K = this.corps; if (!a) { this.tire = false; return; }
    const mun = this.mun[this.iArme];
    if (mun.recharge > 0) { mun.recharge -= dt; if (mun.recharge <= 0) { mun.reste = a.chargeur; Sons.joue('recharge'); } }
    for (let i = 0; i < this.armes.length; i++) if (i !== this.iArme && this.mun[i].recharge > 0) { this.mun[i].recharge -= dt; if (this.mun[i].recharge <= 0) this.mun[i].reste = this.armes[i].chargeur; }
    const ox = this.x, oy = this.y - (this.accroupi ? 24 : 42), base = E.my < -.5 ? -.75 : 0;
    // la cible est la plus MENAÇANTE dans le cône : distance réduite pour qui vise (×0,55), pour une cible entamée (×0,85)
    // et pour la cible déjà tenue (×0,8 : la visée ne saute pas d'une cible à l'autre) ; une cible masquée par un mur est ignorée.
    let cible = null, dm = 1e9, dos = null, dmDos = 1e9, la = 0; const tenue = this.cible;
    for (const e of Ennemis.actifs) {
      if (e.mort || e.intouchable || !Monde.visible(e.x, -2)) continue;
      const ey = e.y - e.boite.h * .55, dx = e.x - ox, dy = ey - oy, d0 = Math.hypot(dx, dy); if (d0 > a.portee) continue;
      let d = d0; if (e === tenue) d *= .8; if (e.laser > 0 || e.etat === 'vise') d *= .55; if (e.pv < e.pvMax) d *= .85;
      const l1 = Math.atan2(dy, dx * this.face);
      if (Math.abs(U.ecartAngle(base, l1)) <= a.cone) { if (d < dm && this.voit(ox, oy, e.x, ey)) { dm = d; cible = e; la = l1; } }
      else { const l2 = Math.atan2(dy, -dx * this.face); if (Math.abs(U.ecartAngle(base, l2)) <= a.cone && d < dmDos && this.voit(ox, oy, e.x, ey)) { dmDos = d; dos = e; } }
    }
    // cible dans le dos : à pied, on ne se retourne que manette au repos ; en visée libre (véhicule), dès qu'elle est nettement plus menaçante que celle de devant
    if (dos && this.etat === '' && (cible ? this.viseLibre && dmDos < dm * .75 : (this.viseLibre || Math.abs(E.mx) < .2))) { this.face = -this.face; cible = dos; la = Math.atan2((dos.y - dos.boite.h * .55) - oy, (dos.x - ox) * this.face); }
    this.cible = cible;
    const o = this._o; o.J = this; o.K = K; o.cible = cible; o.dt = dt; o.m = mun.m; o.tient = this.tTir;
    if (a.maj) a.maj(o, dt);
    const actif = this.etat === '' || this.etat === 'esquive' && false;
    if (cible) {
      this.visee = U.borne(la, -1.45, 1.2); this.tire = this.etat !== 'blesse'; this.tVise = .4; this.tSansCible = 0;
      this.tTir += dt;
      if (this.tirT <= 0 && (mun.reste > 0 || a.chargeur <= 0) && mun.recharge <= 0 && actif && K.arme > .55 && (!a.peutTirer || a.peutTirer(o))) {
        const b = K.bouche(), ty = cible.y - cible.boite.h * .55, ang = Math.atan2(ty - b[1], cible.x - b[0]);
        o.ang = ang;
        if (a.tir) a.tir(o); else Armes.feu(a, K, ang, true);
        this.tirT = 1 / (typeof a.cadence === 'function' ? a.cadence(o) : a.cadence); if (a.chargeur > 0) mun.reste--;
        if (this.auSol) this.vx -= Math.cos(ang) * a.recul; Monde.coup(-Math.cos(ang) * (1.2 + a.secousse * 14), -Math.sin(ang) * (1 + a.secousse * 10)); Monde.secousse(a.secousse);
        if (a.chargeur > 0 && mun.reste <= 0) { mun.recharge = a.recharge; Sons.joue('chargeurVide'); }
      }
    } else {
      this.tVise -= dt; this.tire = this.tVise > 0; this.tSansCible += dt; this.tTir = 0;
      if (this.tVise <= 0) this.visee = base;
      if (this.tSansCible > 1 && a.chargeur > 0 && mun.reste < a.chargeur && mun.recharge <= 0) mun.recharge = a.recharge * .6;
    }
    // arme spéciale : tenir ARME charge, le coup part seul à pleine charge
    const s = a.special;
    if (s && E.special && this.spe[this.iArme] <= 0 && actif) {
      if (this.charge === 0) Sons.joue('charge');
      this.charge += dt; this.tire = true; this.tVise = .3;
      const b = K.bouche(); if (U.rv() < .6) { const an = U.rv() * 6.28, r = 16 + U.rv() * 10; Particules.emet(Particules.ETINCELLE, b[0] + Math.cos(an) * r, b[1] + Math.sin(an) * r, -Math.cos(an) * 90, -Math.sin(an) * 90, .16, 1.2, a.couleur, 0); }
      if (this.charge >= s.charge) {
        const b2 = K.bouche();
        o.ang = cible ? Math.atan2((cible.y - cible.boite.h * .55) - b2[1], cible.x - b2[0]) : (this.face > 0 ? this.visee : U.PI - this.visee);
        s.tir(o); this.spe[this.iArme] = s.recharge; this.charge = 0; this.tirT = .25; this.stats.speciaux++; Sons.joue('special');
      }
    } else this.charge = 0;
  },
  // projette le héros (rebond, tremplin, tyrolienne lâchée) : le saut court ne s'applique pas à cette montée
  lance(vy, vx) { this.vy = vy; if (vx != null) this.vx = vx; this.auSol = false; this.pf = null; this.lance0 = true; this.sautsAir = 1; this.esqAir = true; },
  // ligne de vue : aucun bloc plein entre deux points (5 sondes)
  voit(x0, y0, x1, y1) { for (let i = 1; i < 6; i++) { const u = i / 6; if (Monde.plein(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u)) return false; } return true; },
  // Surcharge (progression.md § 4.4) : jauge pleine dépensée, ARIA ralentit ennemis et tirs ennemis à 30 % pendant 4 s
  SURCHARGE: { duree: 4, facteur: .3 },
  surcharge() {
    this.jauge = 0; this.tSurcharge = this.SURCHARGE.duree; this.invul = Math.max(this.invul, .5);
    Monde.gel(.12); Monde.secousse(.3); Particules.anneau(this.x, this.y - 28, 150, '#bff8ff', .6); Particules.anneau(this.x, this.y - 28, 70, '#5cecff', .4);
    Particules.texte(this.x, this.y - 74, 'SURCHARGE', '#bff8ff', 15); Sons.joue('special'); Interface.surcharge = this.SURCHARGE.duree;
  },
  // facteur de temps subi par les ennemis et leurs tirs
  tempsEnnemi() {
    let f = this.tSurcharge > 0 ? (this.tSurcharge < .4 ? U.mix(1, this.SURCHARGE.facteur, this.tSurcharge / .4) : this.SURCHARGE.facteur) : 1;
    if (this.tParfait > 0) f = Math.min(f, this.tParfait < .12 ? U.mix(1, this.R.parfaitFacteur, this.tParfait / .12) : this.R.parfaitFacteur);      // esquive parfaite : eux ralentissent, le héros reste vif
    return f;
  },
  // dégât reçu. Renvoie vrai si le coup a porté (le projectile doit disparaître).
  touche(degats, dir, rouge, q) {
    const R = this.R; if (!this.vivant) return false;
    degats *= Missions.durete() * this.kDegats;              // réglage de difficulté de la mission
    if (this.invul > 0) {
      if (this.etat === 'esquive' && this.tEtat <= R.esqInv0 + R.esqParfaite && !this.parfaite) {      // esquive parfaite
        this.parfaite = true; this.stats.esquivesParfaites++; this.esquives = Math.min(R.esqCharges, this.esquives + 1); this.jauge = Math.min(100, this.jauge + 8);
        this.tParfait = R.parfaitDuree; Particules.texte(this.x, this.y - 88, 'PARFAIT', '#5cecff', 15); Particules.anneau(this.x, this.y - 28, 34, '#bff8ff', .28); Sons.joue('esquiveParfaite');
      }
      return false;
    }
    this.tDegat = 0; this.corps.eclair = .08;
    if (!rouge && this.bouclier > 0) {
      this.bouclier -= degats; this.tBouclier = 0;
      if (this.bouclier <= 0) {                // le bouclier cède : le surplus du coup passe dans la vie (sans pose de blessure), puis courte invulnérabilité
        const reste = -this.bouclier; this.pv -= reste; this.stats.pvPerdus += reste; if (reste > 0) Interface.degat();
        this.bouclier = 0; this.invul = R.bouclierCasseInv; Particules.anneau(this.x, this.y - 28, 52, '#7ff2ff', .4); Particules.impact(this.x, this.y - 28, dir > 0 ? 0 : U.PI, '#7ff2ff', 12);
        Monde.secousse(.32); Monde.gel(.05); Sons.joue('bouclierCasse'); Jeu.vibre(20);
      } else { Particules.impact(q ? q.x : this.x, q ? q.y : this.y - 28, dir > 0 ? U.PI : 0, '#7ff2ff', 5); Monde.secousse(.12); Sons.joue('degat'); }
      this.jauge = Math.min(100, this.jauge + degats * .5);
      if (this.pv <= 0) { this.tueur = q && q.tireur ? q.tireur : null; this.tueurX = q ? q.x - q.vx * .2 : this.x - dir * 200; this.tueurY = q ? q.y - q.vy * .2 : this.y - 30; this.meurt(dir); }
      return true;
    }
    this.pv -= degats; this.stats.pvPerdus += degats; this.combo = 0; this.jauge = Math.min(100, this.jauge + degats * .5);
    this.etat = 'blesse'; this.tEtat = 0; this.vx = dir * R.reculCoup; this.tueur = q && q.tireur ? q.tireur : null; this.tueurX = q ? q.x - q.vx * .2 : this.x - dir * 200; this.tueurY = q ? q.y - q.vy * .2 : this.y - 30;
    this.invul = R.invulCoup; this.corps.eclair = .12; this.charge = 0;
    Monde.secousse(.5); Monde.gel(.08); Interface.degat(); Jeu.vibre(35); Particules.impact(this.x, this.y - 30, dir > 0 ? 0 : U.PI, '#ff5a5a', 9); Sons.joue('degat');
    if (this.pv <= 0) this.meurt(dir);
    return true;
  },
  meurt(dir) {
    this.pv = 0; this.vivant = false; this.tMort = 0; this.etat = 'mort'; this.tire = false; this.stats.morts++; this.cible = null; this.charge = 0;
    // la mort se lit : arrêt sur image, ralenti, le corps est projeté en arrière, le signal s'éteint
    Monde.gel(.14); Monde.ralenti(.25, .5); Monde.secousse(.8); Sons.joue('mort'); this.tParfait = 0;
    if (this.auSol) { this.vy = -210; this.auSol = false; this.pf = null; } this.vx = (dir || -this.face) * 170;
    Particules.anneau(this.x, this.y - 30, 70, '#ff5a5a', .5); Particules.impact(this.x, this.y - 32, -U.PI / 2, this.perso.lueur, 16);
    Interface.tais();
  },
  // tombé dans le vide : petite pénalité, retour au dernier appui sûr
  chute() {
    this.stats.chutes++; this.tueurX = null;
    // poussé dans le vide par un coup (invulnérabilité encore active) : pas de seconde peine
    if (!(this.invul > 0 && this.tDegat < 1.2)) { this.pv -= this.R.chuteDegats; this.stats.pvPerdus += this.R.chuteDegats; Interface.degat(); Sons.joue('degat'); }
    if (this.pv <= 0) { this.y = this.sur.y; this.x = this.sur.x; this.vy = 0; this.auSol = false; this.meurt(); return; }
    this.x = this.sur.x; this.y = this.sur.y - 4; this.vx = this.vy = 0; this.auSol = false; this.pf = null; this.invul = 1.2; this.etat = ''; this.corps.poseRubans();
  },
  // ── retours du combat ──
  coupPorte(degats) {
    this.combo++; this.comboT = this.R.comboDuree; if (this.combo > this.stats.comboMax) this.stats.comboMax = this.combo;
    this.degatsCumules += degats; while (this.degatsCumules >= 40) { this.degatsCumules -= 40; this.jauge = Math.min(100, this.jauge + 1); }
  },
  elimine(e) { this.stats.elimines++; this.score += Math.round(e.def.score * (e.boss ? 5 : 1) * this.multi()); this.jauge = Math.min(100, this.jauge + (e.def.special || 2)); },
  ramasse(q) {
    if (q.type === 'soin') { this.pv = Math.min(this.pvMax, this.pv + q.valeur); Particules.texte(this.x, this.y - 66, '+' + q.valeur + ' PV', '#7dffb8', 13); Sons.joue('soin'); }
    else { const v = Math.round(q.valeur * this.multi()); this.ferraille += v; this.ferG += v; this.tFer = .22; Interface.gain(v); Sons.joue('ferraille'); }      // le gain s'affiche en or, cumulé (voir maj)
  },
  _oArme: { taille: 8, graisse: 700, esp: .8, couleur: '#ffffff' }, _noms: {},
  rendu(c) {
    const K = this.corps, L = Lumiere, a = this.arme();
    const p = Monde.solSous(this.x, this.y - 4), sol = p && p.y - this.y < 70 ? Decors.reflet(p, 1 - (p.y - this.y) / 70) : null;
    const cligne = this.invul > 0 && this.etat !== 'esquive' && this.vivant && ((this.t * 18) | 0) % 2;
    // liseré cyan directionnel (tête, épaules, dos) tant que le corps est debout ; aucun sur un corps à terre
    const ech = K.g.echelle, debout = this.etat === '' && !this.accroupi && !K.vrille;
    L.silhouette(c, this.x, this.y - 28 * ech, 56 * ech, this.vivant ? this.perso.lisere : null, this.face, sol, this._dessin, cligne ? .5 : 1, debout ? 63 * ech : 0);
    if (this.etat === 'esquive') { const u = this.tEtat / this.R.esqDuree; c.save(); c.globalAlpha = .35 * (1 - u); c.strokeStyle = '#bff8ff'; c.lineWidth = 1; c.beginPath(); c.ellipse(this.x, this.y - 16, 30 + u * 8, 20 + u * 5, 0, 0, U.TAU); c.stroke(); c.restore(); }      // esquive : un anneau fin, pas de halo plein
    // arme prise : son dessin et son nom 0,6 s au-dessus de la tête
    if (this.tChange < .6 && a && this.vivant) {
      const u = this.tChange / .6, k = 1 + Math.max(0, .1 - this.tChange) * 3; let yy = this.y - 86 * ech - u * 5;
      { const T = c.getTransform(), sy = (T.d * yy + T.f) / Ecran.RS; if (sy < 84) yy = this.y + 22; }      // héros haut dans le cadre : l'étiquette passe sous ses pieds, jamais sur l'ATH
      c.save(); c.globalAlpha = u < .7 ? 1 : (1 - u) / .3; c.translate(this.x, yy); c.scale(k, k);
      const ic = typeof IU !== 'undefined' && IU.dessineArme, nom = this._noms[a.id] || (this._noms[a.id] = a.nom.toUpperCase());
      Dessin.rrect(c, -40, -10, 80, 20, 4); c.fillStyle = 'rgba(10,8,26,.74)'; c.fill(); c.lineWidth = 1; c.strokeStyle = a.couleur || '#7ff2ff'; c.stroke();
      if (ic) IU.dessineArme(c, a, -23, 0, .78, 'vrai');
      Dessin.texteVite(c, nom, ic ? 12 : 0, .5, this._oArme, Ecran.RS * Ecran.ZM);
      c.restore();
    }
    const o = Persos.oreille(K); L.halo(o[0], o[1], 5 + Math.sin(this.t * 4) * .8, this.perso.lueur, this.vivant ? .75 : 0);
    if (this.tBouclier < .35) { const u = this.tBouclier / .35; c.save(); c.globalAlpha = (1 - u) * .8; c.strokeStyle = '#9ff6ff'; c.lineWidth = 1.4; c.beginPath(); c.ellipse(this.x, this.y - 30, 20 + u * 6, 34 + u * 6, 0, 0, U.TAU); c.stroke(); c.restore(); L.halo(this.x, this.y - 30, 38, '#5fdcff', (1 - u) * .22); }
    if (this.charge > 0 && a && a.special) {            // tir spécial en charge : halo à la bouche et anneau qui se ferme autour du héros
      const b = K.bouche(), u = Math.min(1, this.charge / a.special.charge); L.halo(b[0], b[1], 6 + 16 * u, a.couleur, .5 + .5 * u);
      c.save(); c.lineCap = 'round'; c.strokeStyle = 'rgba(10,8,26,.5)'; c.lineWidth = 3.4; c.beginPath(); c.arc(this.x, this.y - 30, 30, 0, U.TAU); c.stroke();
      c.strokeStyle = u >= 1 ? '#ffffff' : a.couleur; c.lineWidth = 2.2; c.beginPath(); c.arc(this.x, this.y - 30, 30, -U.PI / 2, -U.PI / 2 + U.TAU * u); c.stroke(); c.restore();
    }
    // mort : un trait rouge désigne d'où le coup est venu
    if (!this.vivant && this.tMort < .5 && this.tueurX != null) L.rayon(this.tueurX, this.tueurY, this.x, this.y - 28, 2.2, '#ff3a4a', (1 - this.tMort / .5) * .9, true);
  }
};
