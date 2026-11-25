'use strict';
// ───────── Decors : registre des décors + rendu (ciel, 4 plans de parallaxe, plateformes peintes en tampon, avant-plan, voile) ─────────
// Decors.def(id, {…}) — format complet dans ARCHITECTURE.md
const Decors = {
  liste: {}, actuel: null,
  MARGE: 18,      // débord latéral du tampon d'une plateforme (corniches)
  HAUT: 130,      // hauteur peinte au-dessus de la ligne de marche (cheminées, antennes)
  PROF: 215,      // hauteur peinte sous la ligne de marche
  AMBIANCE: { pluie: 0, vent: -.28, reflets: 0, bande: 14, voileBas: '#0b0820', voileForce: .5, brume: '#6a5a8a', brumeForce: 0 },
  ciel: null, plans: [], avant: null, voile: null,
  _sol: { y: 0, x0: 0, x1: 0, h: 14, a: 0 },
  def(id, d) { d.id = id; d.ambiance = Object.assign({}, this.AMBIANCE, d.ambiance || {}); d.objets = d.objets || {}; return this.liste[id] = d; },
  charge(id) {
    const d = this.liste[id]; if (!d) { U.erreur('Décor inconnu : ' + id); return; }
    this.actuel = d; this.reconstruit();
  },
  // (re)peint les tampons fixes ; appelé au chargement et quand l'écran change de taille
  reconstruit() {
    const d = this.actuel; if (!d) return;
    const L = Ecran.L, H = Ecran.H;
    this.ciel = Ecran.tampon(L, H, 1); d.ciel(this.ciel.c, L, H, U.hasard(11));
    this.plans = [];
    (d.plans || []).forEach((pl, i) => {
      const t = Ecran.tampon(pl.largeur, H + 40, pl.finesse || 1);
      pl.peint(t.c, U.hasard(100 + i * 17), pl.largeur, H + 40);
      this.plans.push({ t, par: pl.parallaxe, l: pl.largeur });
    });
    this.avant = null;
    if (d.avant) { const t = Ecran.tampon(d.avant.largeur, H, .75); d.avant.peint(t.c, U.hasard(977), d.avant.largeur, H); this.avant = { t, par: d.avant.parallaxe || 1.35, l: d.avant.largeur }; }
    // voile : vignette + assombrissement du bas (les boutons y vivent)
    const v = Ecran.tampon(L, H, .5), g = v.c, am = d.ambiance;
    let gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, U.alpha(am.voileBas, .34)); gr.addColorStop(.2, U.alpha(am.voileBas, 0)); gr.addColorStop(.7, U.alpha(am.voileBas, 0)); gr.addColorStop(1, U.alpha(am.voileBas, am.voileForce));
    g.fillStyle = gr; g.fillRect(0, 0, L, H);
    gr = g.createRadialGradient(L / 2, H * .5, H * .45, L / 2, H * .5, L * .62);
    gr.addColorStop(0, U.alpha(am.voileBas, 0)); gr.addColorStop(1, U.alpha(am.voileBas, .5));
    g.fillStyle = gr; g.fillRect(0, 0, L, H);
    this.voile = v;
    for (const p of Monde.plateformes) p.tampon = null;
  },
  // fond en espace écran (contexte à l'échelle logique)
  fond(c, t) {
    const d = this.actuel, C = Monde.cam, L = Ecran.L, H = Ecran.H;
    c.drawImage(this.ciel.cv, 0, 0, L, H);
    const dy0 = -(C.sol - Monde.SOL) * Ecran.ZM;
    for (let i = 0; i < this.plans.length; i++) {
      const p = this.plans[i]; let x = -(((C.x * p.par * Ecran.ZM) % p.l) + p.l) % p.l; const y = dy0 * p.par * .6;
      for (; x < L; x += p.l) c.drawImage(p.t.cv, x, y, p.l, H + 40);
      if (d.entre && d.entre[i]) d.entre[i](c, t, C.x * p.par * Ecran.ZM, L, H);
    }
    if (d.anime) d.anime(c, t, C.x, L, H);
    Particules.pluie(c, t, d.ambiance.pluie, d.ambiance.vent, 0, C.x);
  },
  peintPlateforme(p) {
    const d = this.actuel, M = this.MARGE;
    const t = Ecran.tampon(p.l + 2 * M, this.HAUT + this.PROF, Ecran.ZM), c = t.c;
    c.translate(M, this.HAUT);
    const r = U.hasard(p.graine || (p.x * 7 + p.l));
    d.plateforme(c, p, r, this.PROF);
    if (p.deco) for (const o of p.deco) {
      const f = d.objets[o[0]]; if (!f) { U.erreur('Objet de décor inconnu : ' + o[0]); continue; }
      c.save(); c.translate(o[1], 0); f(c, r, o[2] || {}); c.restore();
    }
    p.tampon = t;
  },
  // plateformes, dans le repère monde
  plateformes(c) {
    const C = Monde.cam, lv = Monde.largeurVue(), M = this.MARGE;
    for (const p of Monde.plateformes) {
      if (p.x + p.l + M < C.x - 40 || p.x - M > C.x + lv + 40) { if (p.tampon && (p.x + p.l < C.x - 1200 || p.x > C.x + lv + 1600)) p.tampon = null; continue; }
      if (!p.tampon) this.peintPlateforme(p);
      c.drawImage(p.tampon.cv, p.x - M, p.y - this.HAUT, p.l + 2 * M, this.HAUT + this.PROF);
    }
    // vie du décor (linge, néons, fenêtres) puis dessin propre à la mission (câbles, objets à trouver), dans le repère monde
    const d = this.actuel, m = Missions.m, t = Jeu.tReel;
    if (d.vivant) d.vivant(c, t);
    if (m && m.dessineMonde) m.dessineMonde(c, t);
  },
  // décalage vertical (écran) d'un plan de parallaxe quand la caméra monte ou descend
  decalY(par) { return -(Monde.cam.sol - Monde.SOL) * Ecran.ZM * par * .6; },
  // paramètres de reflet pour une entité au-dessus de la plateforme p (a = force 0…1)
  reflet(p, a) {
    const am = this.actuel.ambiance; if (am.reflets <= 0 || p.fine) return null;
    const s = this._sol; s.y = p.y; s.x0 = p.x; s.x1 = p.x + p.l; s.h = am.bande; s.a = am.reflets * U.borne(a, 0, 1); return s;
  },
  // reflet d'une lumière sur le sol mouillé (halo écrasé sous la source)
  refletLumiere(x, y, r, col, a) {
    if (!this.actuel) return;
    const am = this.actuel.ambiance; if (am.reflets <= 0) return;
    const p = Monde.solSous(x, y - 2); if (!p || p.fine || p.y - y > 90) return;
    Lumiere.halo(x, p.y + am.bande * .45, r * 1.5, col, a * am.reflets * 1.6 * (1 - (p.y - y) / 90), am.bande * .5);
  },
  // par-dessus le monde, en espace écran
  dessus(c, t) {
    const d = this.actuel, C = Monde.cam, L = Ecran.L, H = Ecran.H;
    if (this.avant) { const p = this.avant; let x = -(((C.x * p.par * Ecran.ZM) % p.l) + p.l) % p.l; for (; x < L; x += p.l) c.drawImage(p.t.cv, x, 0, p.l, H); }
    Particules.pluie(c, t, d.ambiance.pluie, d.ambiance.vent, 1, C.x);
    c.drawImage(this.voile.cv, 0, 0, L, H);
  }
};
