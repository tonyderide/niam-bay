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
    Ecran.surTaille(() => { Decors.reconstruit(); Dessin._tc.clear(); Dessin._tcN = 0; });
    Entrees.surTouche = (x, y) => Ecrans.pile.length ? Ecrans.touche(x, y) : false;
    this.auto = !!P.auto; this.fige = !!P.fige; this.planche = !!P.planche;
    // ?sans=fond,plateformes,ennemis,heros,particules,lumieres,dessus,ath,boutons : coupe des postes du rendu (pour chercher ce qui coûte)
    if (P.sans) { const vide = function () { }, T = { fond: [Decors, 'fond'], plateformes: [Decors, 'plateformes'], ennemis: [Ennemis, 'rendu'], heros: [Joueur, 'rendu'], particules: [Particules, 'rendu'], lumieres: [Lumiere, 'rendu'], dessus: [Decors, 'dessus'], ath: [Interface, 'dessine'], boutons: [Entrees, 'dessine'], textes: [Particules, 'renduDessus'], pluie: [Particules, 'pluie'] };
      addEventListener('load', () => setTimeout(() => { for (const k of String(P.sans).split(',')) if (T[k]) { if (k === 'lumieres') Lumiere.rendu = function () { this.n = 0; this.nr = 0; }; else T[k][0][T[k][1]] = vide; } }, 0)); } this.essai = !!(P.auto || P.t != null || P.debug || P.essai || P.ecran || P.planche || P.etat);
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
    if (this.essai && (this.n++ & 7) === 0) document.title = JSON.stringify(this.etat());       // essais seulement : en vraie partie, rien n'est alloué pour ça
    requestAnimationFrame(this._boucle || (this._boucle = t2 => this.boucle(t2)));       // une seule fonction pour toute la partie (pas une fermeture par image)
  },
  vibre(ms) { if (!this.auto && typeof IU !== 'undefined' && IU.vibre) IU.vibre(ms); },
  // la page passe en arrière-plan (appel, autre appli) : pause
  arrierePlan() { if (!this.planche && !this.auto && Missions.m && !Ecrans.pile.length && !Missions.finie && Joueur.vivant) Ecrans.ouvre('pause'); },
  // un pas de simulation
  pas(dt) {
    Entrees.maj(dt);
    if (this.auto) { Robot.maj(dt); if (U.params.pouce) Entrees.mx = +U.params.pouce; }      // ?pouce=1 | -1 : le robot joue manette tenue à droite / à gauche (essai de la visée libre à moto)
    if (Entrees.pauseP && !Ecrans.pile.length && !Missions.finie) Ecrans.ouvre('pause');
    Ecrans.maj(dt);
    let lu = true;                       // faux : la simulation n'a pas tourné (arrêt sur impact), les appuis brefs sont gardés pour l'image suivante
    if (!Ecrans.pause()) {
      const f = Monde.facteurTemps(dt), d = dt * f;
      if (d <= 0) lu = false;
      if (d > 0) {
        Monde.t += d;
        Joueur.maj(d); Ennemis.maj(d * Joueur.tempsEnnemi()); Tirs.maj(d); Butin.maj(d); Missions.maj(d); Particules.maj(d);
        for (let i = 0; i < this.chaquePas.length; i++) this.chaquePas[i](d);
        const J = Joueur, p = J.pf || Monde.solSous(J.x, J.y - 4);
        // la caméra se cale sur le SOL DE BASE : monté sur une caisse, un conteneur ou une passerelle (70 unités au plus), le héros s'élève dans le cadre,
        // la rue reste sur la ligne de sol — ceux qui s'y battent ne descendent plus sous les boutons
        let ys = p && p.y - J.y < 130 ? p.y : null;
        if (ys != null) { const q = Monde.solSous(J.x, ys + 6); if (q && q !== p && !q.fine && q.y - ys <= 70) ys = q.y; }
        Monde.cadre(d, J.x, J.y - 30, J.sens, J.vx, ys, false);
        this.ambiance(d);
        if (!J.vivant && J.tMort > J.R.delaiMort) { if (!Ecrans.liste.mort) Missions.reprend(); else if (!Ecrans.ouvert('mort')) Ecrans.ouvre('mort'); }
      }
      Interface.maj(dt);
    }
    this.tReel += dt;
    Entrees.finImage(lu);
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
    Lumiere.rendu(c);                     // traits de visée et lueurs des ennemis d'abord : le héros est dessiné APRÈS, il ne disparaît plus dessous
    Joueur.rendu(c);
    Butin.rendu(c);
    Particules.rendu(c);
    Tirs.rendu(c, true);
    for (let i = 0; i < Joueur.armes.length; i++) if (Joueur.armes[i].calque) Joueur.armes[i].calque(c, Joueur._o);      // calque d'effets d'une arme (croissants, cône de givre…), dans le repère monde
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
      c.globalCompositeOperation = 'lighter'; c.fillStyle = u >= 1 ? 'rgba(40,110,150,.16)' : 'rgba(40,110,150,' + (.16 * u) + ')'; c.fillRect(0, 0, L, H);
      c.fillStyle = u >= 1 ? 'rgba(150,240,255,.5)' : 'rgba(150,240,255,' + (.5 * u) + ')'; c.fillRect(0, 0, L, 1.5);
      c.globalCompositeOperation = 'source-over';
    }
    const J = Joueur, a = J.arme();
    this.tMortReel = J.vivant ? 0 : (this.tMortReel || 0) + dt;      // en temps réel : le temps de jeu, lui, est ralenti à ce moment-là
    if (!J.vivant) this.voileMort(c, Math.min(1, this.tMortReel / .45));      // mort : l'image se referme (vignette sombre) pendant le ralenti, avant le bandeau
    Interface.dessine(c, dt);
    this._info.esquives = J.esquives; this._info.esquivesMax = J.R.esqCharges; this._info.rechargeEsquive = J.tEsq / J.R.esqRecharge;
    this._info.special = a && a.special ? J.charge / a.special.charge : 0; this._info.specialPret = a && a.special ? 1 - Math.max(0, J.spe[J.iArme]) / a.special.recharge : 1; this._info.couleurArme = a ? a.couleur : '#7ff2ff'; this._info.surcharge = J.jauge >= 100 && J.tSurcharge <= 0; this._info.indice = this.indiceMaintenir(dt, J, a); this._info.t = this.tReel;
    Entrees.armes = J.armes; Entrees.iArme = J.iArme;
    if (U.params.selecteur) { Entrees.choix.on = true; Entrees.choix.vise = (J.iArme + 1) % J.armes.length; J.tChange = .2; }      // essai : sélecteur d'arme ouvert et icône d'arme affichée (captures)
    Entrees.surchargePrete = this._info.surcharge; Entrees.armeDirecte = !(a && a.special && J.spe[J.iArme] <= 0);
    if (!Ecrans.pile.length) Entrees.dessine(c, this._info);
    Ecrans.dessine(c, Ecran.L, Ecran.H);
    if (Ecran.portrait) { c.fillStyle = 'rgba(8,6,20,.86)'; c.fillRect(0, 0, Ecran.L, Ecran.H); Dessin.texte(c, 'TOURNEZ LE TÉLÉPHONE', Ecran.L / 2, Ecran.H / 2, { taille: 14, graisse: 600, esp: 3 }); }
  },
  // « MAINTENIR » (tir spécial jamais lancé) : trois apparitions de 2 s au plus, comptées et mémorisées (U.memo), puis plus jamais ;
  // jamais tant qu'un personnage passe sous le mot. Renvoie vrai quand il faut l'afficher cette image.
  ind: { n: -1, t: 0, repos: U.params.indice ? 0 : 4 },        // ?indice=1 : première apparition sans attendre (captures)
  indiceMaintenir(dt, J, a) {
    const I = this.ind; if (I.n < 0) I.n = +U.memo('maintenir') || 0;
    if (I.n >= 3 || !a || !a.special || !J.vivant || Ecrans.pile.length) return false;
    if (J.stats.speciaux > 0) { I.n = 3; U.memo('maintenir', 3); return false; }       // il sait : plus jamais
    if (I.t > 0) { I.t -= dt; if (I.t <= 0) { I.n++; I.repos = 16; U.memo('maintenir', I.n); } }
    else if (J.spe[J.iArme] <= 0 && Ennemis.vivants() > 0 && (I.repos -= dt) <= 0) I.t = 2;
    if (!(I.t > 0)) return false;
    // un personnage sous le mot (au-dessus du bouton ARME) : on ne l'écrit pas
    const bs = Entrees.boutons(), C = Monde.cam, Z = Ecran.ZM; let b = null; for (let i = 0; i < bs.length; i++) if (bs[i].nom === 'arme') b = bs[i];
    if (!b) return false; const tx = b.x, ty = b.y - b.r - 13;
    if (Math.abs((J.x - C.x) * Z - tx) < 52 && (J.y - C.y) * Z > ty - 9 && (J.y - 66 - C.y) * Z < ty + 9) return false;
    for (const e of Ennemis.actifs) { if (e.mort) continue; const sx = (e.x - C.x) * Z; if (Math.abs(sx - tx) < 42 + e.boite.l * .5 * Z && (e.y - C.y) * Z > ty - 9 && (e.y - e.boite.h - C.y) * Z < ty + 9) return false; }
    return true;
  },
  // vignette de mort : un dégradé peint une fois, posé avec une opacité qui monte
  _vm: null,
  voileMort(c, u) {
    const L = Ecran.L, H = Ecran.H; let s = this._vm;
    if (!s || s.L !== L) { s = this._vm = document.createElement('canvas'); s.L = L; s.width = Math.ceil(L / 4); s.height = Math.ceil(H / 4); const g = s.getContext('2d'); g.scale(.25, .25); const gr = g.createRadialGradient(L / 2, H * .55, H * .18, L / 2, H * .55, L * .6); gr.addColorStop(0, 'rgba(20,4,12,0)'); gr.addColorStop(.55, 'rgba(20,4,12,.55)'); gr.addColorStop(1, 'rgba(12,2,8,.95)'); g.fillStyle = gr; g.fillRect(0, 0, L, H); }
    c.globalAlpha = u * .9; c.drawImage(s, 0, 0, L, H); c.globalAlpha = 1;
  },
  chaquePas: [],            // crochets : fonctions (dt) appelées à chaque pas de simulation (états posés sur les ennemis, minuteries d'armes…)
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
      ennemis: Ennemis.vivants(), tirs: Tirs.p.filter(q => q.on && !q.ami).length, arme: J.arme() ? J.arme().id : null, t: +Missions.t.toFixed(1), ecran: Ecrans.sommet() ? Ecrans.sommet().d.id : null,
      mission_etat: Missions.m && typeof Missions.m.etatEssai === 'function' ? Missions.m.etatEssai() : undefined };
  },

  // ── planche : 10 poses clés du personnage ──
  prepPlanche(id) {
    const def = [
      ['REPOS', K => { }],
      ['COURSE · CONTACT', K => { K.course = 1; K.ph = 0; K.vvx = 260; }],
      ['COURSE · PASSAGE', K => { K.course = 1; K.ph = .27; K.vvx = 260; }],
      ['COURSE · POUSSÉE', K => { K.course = 1; K.ph = .42; K.vvx = 260; }],
      ['TIR EN COURSE', K => { K.course = 1; K.ph = .08; K.arme = 1; K.visee = -.06; K.recul = .5; K.vvx = 260; }],
      ['SAUT', K => { K.air = 1; K.vyN = -1; K.sy = 1.07; K.dy = -18; K.vvx = 220; K.vvy = -250; K.sol = false; }],
      ['TIR VISÉ HAUT', K => { K.arme = 1; K.visee = -.8; }],
      ['ESQUIVE · GLISSADE', K => { K.gli = 1; K.vvx = 340; }],
      ['BLESSURE', K => { K.ble = 1; K.eclair = 0; }],
      ['À TERRE', K => { K.mort = 1; }]
    ];
    this.poses = def.map(([nom, f], i) => {
      const K = new Squelette.Corps(id); K.armeDef = Armes.liste[U.params.arme || 'moineau'] || null; f(K);
      return { nom, K, pret: false };
    });
  },
  renduPlanche(dt) {
    const c = Ecran.c, RS = Ecran.RS, L = Ecran.L, H = Ecran.H, ech = 1.72;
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
      const g = K.g.echelle; Lumiere.silhouette(c, K.x, K.y - 28 * g, 60 * g, i === 9 ? null : K.perso.lisere, 1, null, p.dessin || (p.dessin = q => K.dessine(q)), 1, i === 5 || i === 7 || i === 9 ? 0 : 63 * g);      // même liseré directionnel qu'en jeu
      Dessin.texte(c, p.nom, (col + .5) * cl, sy + 10, { taille: 5.2, graisse: 600, esp: 1.4, couleur: 'rgba(240,247,255,.9)' });
    });
    c.setTransform(e, 0, 0, e, 0, 0); Lumiere.rendu(c);
  }
};
addEventListener('load', () => { try { Jeu.init(); } catch (e) { U.erreur(e.message + '\n' + (e.stack || '')); } });
