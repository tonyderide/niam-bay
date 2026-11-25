'use strict';
// ───────── Jeu : boucle principale, ordre de rendu, paramètres d'essai, planche de poses ─────────
// Paramètres d'URL : ?auto=1 (robot) · ?t=8 (avance rapide de 8 s avant d'afficher) · ?fige=1 (gèle après ?t) · ?mission=id
// ?planche=1 (planche de poses du héros ; ?perso=id pour un autre) · ?fps=1 · ?calme=1 (tremblement réduit) · ?muet=1
const Jeu = {
  auto: false, fige: false, planche: false, lent: 0, tReel: 0, dernier: 0, n: 0, tGoutte: 0, erreurs: 0,
  init() {
    const P = U.params;
    Ecran.init(); Entrees.init(); Lumiere.init(); Particules.init(); Tirs.init(); Butin.init();
    Particules.sol = Monde.sol;
    Ecran.surTaille(() => { Decors.reconstruit(); });
    Entrees.surTouche = (x, y) => Ecrans.pile.length ? Ecrans.touche(x, y) : false;
    this.auto = !!P.auto; this.fige = !!P.fige; this.planche = !!P.planche;
    if (this.auto || P.t != null) U.rv = U.hasard(4242);          // essais reproductibles
    window.__etat = () => this.etat();
    if (P.fps) {
      const zero = () => ({ n: 0, dt: 0, js: 0, jsMax: 0, lentes: 0, ratees: 0, pire: 0, plafond: Ecran.plafond });
      this.mes = zero();
      window.__mesure = () => { const m = this.mes; this.mes = zero(); return { images: m.n, msParImage: m.n ? +(m.dt / m.n * 1000).toFixed(2) : 0, msJs: m.n ? +(m.js / m.n).toFixed(2) : 0, msJsMax: +m.jsMax.toFixed(1), lentes: m.lentes, ratees: m.ratees, pireMs: +(m.pire * 1000).toFixed(0), plafond: m.plafond, t: +Missions.t.toFixed(0), seq: Missions.i, ennemis: Ennemis.actifs.length, fini: Missions.finie }; };
    }
    if (this.planche) { this.prepPlanche(P.perso || 'solal'); }
    else {
      if (P.mortel) { Joueur.R.pv = 1; Joueur.R.bouclier = 0; }           // essai : le premier coup tue (pour voir mort et reprise)
      if (!Missions.lance(P.mission || 'm00')) return;
      if (!this.auto && P.t == null) Ecrans.ouvre('titre');
      if (P.pv) { Joueur.pv = +P.pv; Joueur.bouclier = 0; Joueur.tDegat = -60; }      // essai : vie réduite, bouclier vide
      const t = parseFloat(P.t || 0);
      for (let i = 0; i < t * 60; i++) this.pas(1 / 60);
    }
    for (const f of this.apresInit) f();
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.arrierePlan(); });
    addEventListener('blur', () => this.arrierePlan());
    this.dernier = performance.now();
    requestAnimationFrame(t => this.boucle(t));
  },
  boucle(t) {
    const brut = (t - this.dernier) / 1000, js0 = this.mes ? performance.now() : 0;
    let dt = Math.min(.05, brut); this.dernier = t; if (!(dt > 0)) dt = 1 / 60;
    try {
      if (this.planche) this.renduPlanche(dt);
      else {
        if (!this.fige) { if (dt > 1 / 45) { this.pas(dt / 2); this.pas(dt / 2); } else this.pas(dt); }
        this.rendu(dt);
      }
    } catch (e) { if (this.erreurs++ < 3) U.erreur(e.message + '\n' + (e.stack || '').split('\n').slice(0, 3).join('\n')); }
    // qualité adaptative : si l'image dépasse durablement 21 ms, on baisse la définition (2 → 1,5 → 1)
    this.lent = dt > .021 ? this.lent + 1 : Math.max(0, this.lent - 2);
    if (this.lent > 100 && Ecran.plafond > 1 && (window.devicePixelRatio || 1) > 1) { Ecran.plafond = Math.max(1, Ecran.plafond - .5); this.lent = 0; Ecran.taille(); }
    if (this.mes) { const m = this.mes, js = performance.now() - js0; m.n++; m.dt += brut; m.js += js; if (js > m.jsMax) m.jsMax = js; if (brut > .0205) m.lentes++; if (brut > .034) m.ratees++; if (brut > m.pire) m.pire = brut; m.plafond = Ecran.plafond; }
    if ((this.n++ & 7) === 0) document.title = JSON.stringify(this.etat());
    requestAnimationFrame(t2 => this.boucle(t2));
  },
  vibre(ms) { if (!this.auto && typeof IU !== 'undefined' && IU.vibre) IU.vibre(ms); },
  // la page passe en arrière-plan (appel, autre appli) : pause
  arrierePlan() { if (!this.planche && !this.auto && Missions.m && !Ecrans.pile.length && !Missions.finie && Joueur.vivant) Ecrans.ouvre('pause'); },
  // un pas de simulation
  pas(dt) {
    Entrees.maj(dt);
    if (this.auto) Robot.maj(dt);
    if (Entrees.pauseP && !Ecrans.pile.length && !Missions.finie) Ecrans.ouvre('pause');
    Ecrans.maj(dt);
    if (!Ecrans.pause()) {
      const f = Monde.facteurTemps(dt), d = dt * f;
      if (d > 0) {
        Monde.t += d;
        Joueur.maj(d); Ennemis.maj(d * Joueur.tempsEnnemi()); Tirs.maj(d); Butin.maj(d); Missions.maj(d); Particules.maj(d);
        const J = Joueur, p = J.pf || Monde.solSous(J.x, J.y - 4);
        Monde.cadre(d, J.x, J.y - 30, J.face, J.vx, p && p.y - J.y < 130 ? p.y : null, false);
        this.ambiance(d);
        if (!J.vivant && J.tMort > 1.7) { if (!Ecrans.liste.mort) Missions.reprend(); else if (!Ecrans.ouvert('mort')) Ecrans.ouvre('mort'); }
      }
      Interface.maj(dt);
    }
    this.tReel += dt;
    Entrees.finImage();
  },
  // gouttes qui frappent les toits visibles
  ambiance(dt) {
    const am = Decors.actuel.ambiance; if (am.pluie <= 0) return;
    this.tGoutte += dt * 26 * am.pluie;
    while (this.tGoutte > 1) {
      this.tGoutte -= 1;
      const x = Monde.cam.x + U.rv() * Monde.largeurVue(), p = Monde.solSous(x, Monde.cam.y);
      if (p && !p.fine) { const q = Particules.emet(Particules.ONDE, x, p.y + 2 + U.rv() * (am.bande - 3), 0, 0, .4, 5 + U.rv() * 5, '#cfe2ff'); q.a = .4; if (U.rv() < .35) Particules.emet(Particules.GOUTTE, x, p.y, (U.rv() - .5) * 30, -40 - U.rv() * 40, .16, .8, '#cfe9ff', 500); }
    }
  },
  rendu(dt) {
    const c = Ecran.c, RS = Ecran.RS;
    c.setTransform(RS, 0, 0, RS, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    Decors.fond(c, this.tReel);
    Monde.entre(c);
    Decors.plateformes(c);
    Ennemis.rendu(c);
    Joueur.rendu(c);
    Butin.rendu(c);
    Particules.rendu(c);
    Tirs.rendu(c, true);
    Particules.rendupourLumiere();
    // les tirs se reflètent sur le zinc mouillé
    for (const q of Tirs.p) if (q.on) Decors.refletLumiere(q.x, q.y, q.r * 5, q.col, .5);
    Lumiere.rendu(c);
    Tirs.rendu(c, false);                 // tirs ennemis au-dessus de tout
    Lumiere.rendu(c);
    Particules.renduDessus(c);
    Monde.sort(c);
    c.setTransform(RS, 0, 0, RS, 0, 0);
    Decors.dessus(c, this.tReel);
    if (Joueur.tSurcharge > 0) {          // Surcharge : le monde se teinte de nacre, bords lumineux
      const u = Math.min(1, Joueur.tSurcharge / .4), L = Ecran.L, H = Ecran.H;
      c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(40,110,150,' + (.16 * u) + ')'; c.fillRect(0, 0, L, H);
      c.fillStyle = 'rgba(150,240,255,' + (.5 * u) + ')'; c.fillRect(0, 0, L, 1.5); c.fillRect(0, Ecran.SOL + 26, L, 1);
      c.globalCompositeOperation = 'source-over';
    }
    Interface.dessine(c, dt);
    const J = Joueur, a = J.arme();
    this._info.esquives = J.esquives; this._info.esquivesMax = J.R.esqCharges; this._info.rechargeEsquive = J.tEsq / J.R.esqRecharge;
    this._info.special = a && a.special ? J.charge / a.special.charge : 0; this._info.specialPret = a && a.special ? 1 - Math.max(0, J.spe[J.iArme]) / a.special.recharge : 1; this._info.couleurArme = a ? a.couleur : '#7ff2ff';
    if (!Ecrans.pile.length) Entrees.dessine(c, this._info);
    Ecrans.dessine(c, Ecran.L, Ecran.H);
    if (Ecran.portrait) { c.fillStyle = 'rgba(8,6,20,.86)'; c.fillRect(0, 0, Ecran.L, Ecran.H); Dessin.texte(c, 'TOURNEZ LE TÉLÉPHONE', Ecran.L / 2, Ecran.H / 2, { taille: 14, graisse: 600, esp: 3 }); }
  },
  _info: {},
  mes: null,                // ?fps=1 : mesure du temps par image, lue et remise à zéro par __mesure()
  apresInit: [],            // fonctions appelées une fois le jeu prêt (essais)
  etat() {
    const J = Joueur;
    if (this.planche) return { planche: true, poses: this.poses ? this.poses.length : 0 };
    const dbg = U.params.debug ? { cam: Math.round(Monde.cam.x), min: Math.round(Monde.minX), max: Math.round(Monde.maxX), jy: Math.round(J.y), etat: J.etat,
      en: Ennemis.actifs.map(e => [e.def.id, Math.round(e.x), Math.round(e.y), e.mort ? 'mort' : e.etat, +e.tVu.toFixed(1)]) } : undefined;
    return { debug: dbg, mission: Missions.m ? Missions.m.id : null, x: Math.round(J.x), y: Math.round(J.y), vie: Math.round(J.pv), bouclier: Math.round(J.bouclier), score: J.score, ferraille: J.ferraille,
      sequence: Missions.i, sequences: Missions.seqs.length, fini: Missions.finie, vivant: J.vivant, morts: J.stats.morts, chutes: J.stats.chutes, elimines: J.stats.elimines,
      ennemis: Ennemis.vivants(), tirs: Tirs.p.filter(q => q.on && !q.ami).length, arme: J.arme() ? J.arme().id : null, t: +Missions.t.toFixed(1), ecran: Ecrans.sommet() ? Ecrans.sommet().d.id : null };
  },

  // ── planche : 10 poses clés du personnage ──
  prepPlanche(id) {
    const def = [
      ['REPOS', K => { }],
      ['COURSE · CONTACT', K => { K.course = 1; K.ph = 0; }],
      ['COURSE · PASSAGE', K => { K.course = 1; K.ph = .27; }],
      ['COURSE · POUSSÉE', K => { K.course = 1; K.ph = .42; }],
      ['TIR EN COURSE', K => { K.course = 1; K.ph = .08; K.arme = 1; K.visee = -.06; K.recul = .5; }],
      ['SAUT', K => { K.air = 1; K.vyN = -1; K.sy = 1.07; K.dy = -18; }],
      ['TIR VISÉ HAUT', K => { K.arme = 1; K.visee = -.8; }],
      ['ESQUIVE · GLISSADE', K => { K.gli = 1; }],
      ['BLESSURE', K => { K.ble = 1; K.eclair = 0; }],
      ['À TERRE', K => { K.mort = 1; }]
    ];
    this.poses = def.map(([nom, f], i) => {
      const K = new Squelette.Corps(id); K.armeDef = Armes.liste[U.params.arme || 'moineau'] || null; f(K);
      return { nom, K, pret: false };
    });
  },
  renduPlanche(dt) {
    const c = Ecran.c, RS = Ecran.RS, L = Ecran.L, H = Ecran.H, ech = 1.9;
    c.setTransform(RS, 0, 0, RS, 0, 0);
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1d1a3d'); g.addColorStop(.6, '#4a3560'); g.addColorStop(1, '#8a5466'); c.fillStyle = g; c.fillRect(0, 0, L, H);
    const e = RS * ech; Lumiere.vue.x = 0; Lumiere.vue.y = 0; Lumiere.vue.e = e;
    const cl = L / 5 / ech, ch = H / 2 / ech;
    this.poses.forEach((p, i) => {
      const K = p.K, col = i % 5, lig = (i / 5) | 0;
      K.x = (col + .5) * cl - (i === 9 ? -6 : 4); K.y = (lig + 1) * ch - 17 + (K.dy || 0); K.face = 1; K.t += dt; K.calc();
      if (!p.pret) { p.pret = true; K.poseRubans(); for (let k = 0; k < 90; k++) { K.t += 1 / 60; K.simRubans(1 / 60, 0); } }
      K.simRubans(1 / 60, 0);
      c.setTransform(e, 0, 0, e, 0, 0);
      const sy = (lig + 1) * ch - 17;
      c.fillStyle = 'rgba(10,8,26,.3)'; c.beginPath(); c.ellipse((col + .5) * cl, sy + 1.5, 22, 3, 0, 0, U.TAU); c.fill();
      c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(col * cl + 6, sy + 1, cl - 12, .6);
      Lumiere.silhouette(c, K.x, K.y - 28, 62, K.perso.lisere, 1, null, q => K.dessine(q), 1);
      Dessin.texte(c, p.nom, (col + .5) * cl, sy + 10, { taille: 5.2, graisse: 600, esp: 1.4, couleur: 'rgba(240,247,255,.9)' });
    });
    c.setTransform(e, 0, 0, e, 0, 0); Lumiere.rendu(c);
  }
};
addEventListener('load', () => { try { Jeu.init(); } catch (e) { U.erreur(e.message + '\n' + (e.stack || '')); } });
