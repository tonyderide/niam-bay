'use strict';
// ───────── Monde : terrain, collisions, caméra, temps (gel d'impact, ralenti), tremblement ─────────
// Repère monde : x vers la droite, y vers le bas ; le sol de référence est à y = 300.
// Une plateforme = {x, y, l, fine} : y est la ligne de marche. Pleine (bloc jusqu'en bas) ou fine (traversable par-dessous).
const Monde = {
  SOL: 300,
  plateformes: [],
  cam: { x: 0, y: 0, vx: 0, cx: 0, avance: 0, sol: 300 },
  minX: -1e9, maxX: 1e9,           // bornes de la caméra (verrou d'arène, début/fin de mission)
  t: 0,                            // temps de jeu (s)
  gelT: 0, ralentiF: 1, ralentiT: 0,
  trauma: 0, kx: 0, ky: 0,         // tremblement et coup de caméra (recul)
  sx: 0, sy: 0,
  reset() { this.plateformes.length = 0; this.t = 0; this.gelT = 0; this.ralentiT = 0; this.ralentiF = 1; this.trauma = 0; this.kx = this.ky = 0; this.minX = -1e9; this.maxX = 1e9; },
  largeurVue() { return Ecran.L / Ecran.ZM; },
  // vrai quand la caméra est verrouillée sur une arène (vague « verrou » ou boss)
  arene() { return this.maxX - this.minX < this.largeurVue() + 2; },
  hauteurVue() { return Ecran.H / Ecran.ZM; },
  // ── sensations ──
  gel(s) { this.gelT = Math.min(.16, Math.max(this.gelT, s)); },                // arrêt sur impact (plafonné)
  ralenti(f, s) { this.ralentiF = f; this.ralentiT = s; },
  secousse(v) { this.trauma = Math.min(1, this.trauma + v * (U.params.calme ? .4 : 1)); },
  coup(dx, dy) { this.kx += dx; this.ky += dy; },                               // pousse la caméra (à l'opposé d'un tir)
  // facteur de temps à appliquer à dt cette image (0 pendant un gel)
  facteurTemps(dt) {
    if (this.gelT > 0) { this.gelT -= dt; return 0; }
    if (this.ralentiT > 0) { this.ralentiT -= dt; return this.ralentiF; }
    return 1;
  },
  // ── terrain ──
  // plateforme la plus haute dont le dessus est sous (ou à) y, à l'aplomb de x
  solSous(x, y, marge) {
    let m = null; marge = marge || 0;
    for (const p of this.plateformes) if (x >= p.x - marge && x <= p.x + p.l + marge && p.y >= y - .01 && (!m || p.y < m.y)) m = p;
    return m;
  },
  sol(x, y) { const p = Monde.solSous(x, y); return p ? p.y : null; },
  // vrai si le point est dans un bloc plein
  plein(x, y) { for (const p of this.plateformes) if (!p.fine && x >= p.x && x <= p.x + p.l && y > p.y + 1) return true; return false; },
  // déplace une entité {x,y,vx,vy,demiL,auSol,pf,traverse} ; gère murs, atterrissage et bords
  deplace(e, dt) {
    const dl = e.demiL || 6; let nx = e.x + e.vx * dt; e.mur = 0;
    for (const p of this.plateformes) {
      if (p.fine || e.y <= p.y + 5) continue;                       // au-dessus (ou à hauteur de marche) : pas un mur
      if (nx + dl > p.x && nx - dl < p.x + p.l) {
        if (e.x <= p.x) { nx = p.x - dl; e.mur = 1; } else if (e.x >= p.x + p.l) { nx = p.x + p.l + dl; e.mur = -1; }
        else nx = e.x;
        // aide au rebord : un saut trop court de quelques unités ne bute pas contre l'arête, on pose l'entité dessus
        if (e.mur && e.rebord && !e.auSol && e.vy > -260 && e.y - p.y <= e.rebord && e.vx * e.mur > 0) { nx = e.mur > 0 ? p.x + 1 : p.x + p.l - 1; e.y = p.y; e.vy = 0; e.auSol = true; e.pf = p; e.atterri = 120; e.mur = 0; continue; }
        if (e.mur) e.vx = 0;
      }
    }
    e.x = nx;
    const ay = e.y; let ny = e.y + e.vy * dt;
    if (e.auSol && e.pf) {
      if (e.x < e.pf.x - 2 || e.x > e.pf.x + e.pf.l + 2 || e.vy < 0 || (e.pf.fine && e.traverse)) { e.auSol = false; e.pf = null; }
      else { ny = e.pf.y; e.vy = 0; }
    }
    if (!e.auSol && e.vy >= 0) {
      let m = null;
      for (const p of this.plateformes) {
        if (e.x < p.x - 2 || e.x > p.x + p.l + 2) continue;
        if (p.fine && e.traverse) continue;
        if (p.y >= ay - (p.fine ? .5 : 5) && p.y <= ny + .01 && (!m || p.y < m.y)) m = p;       // marche de 5 : on monte un petit rebord
      }
      if (m) { ny = m.y; e.auSol = true; e.pf = m; e.atterri = e.vy; e.vy = 0; }
    }
    e.y = ny;
  },
  // ── caméra : anticipe la direction du regard et de la vitesse ──
  cadre(dt, cx, cy, face, vx, solY, immediat) {
    const C = this.cam, lv = this.largeurVue(), hv = this.hauteurVue();
    // l'avance suit le dernier sens donné à la manette (pas le retournement automatique du tir) ; nulle en arène verrouillée
    // vers la gauche l'avance est plafonnée : le héros ne doit pas glisser sous les boutons de droite
    const visee = this.arene() ? 0 : Math.max(-lv * .07, face * lv * .15 + U.borne(vx * .22, -70, 70));
    C.avance = immediat ? visee : U.vers(C.avance, visee, 2.6, dt);
    let x = cx + C.avance - lv * .5;
    x = U.borne(x, this.minX, Math.max(this.minX, this.maxX - lv));
    C.x = immediat ? x : U.vers(C.x, x, 9, dt);
    C.x = U.borne(C.x, this.minX, Math.max(this.minX, this.maxX - lv));
    // vertical : suit le niveau du sol sous le joueur, avec une zone morte, et le joueur s'il monte très haut
    let sol = solY == null ? C.sol : solY; if (cy < sol - 150) sol = cy + 150;
    C.sol = immediat ? sol : U.vers(C.sol, sol, 3.2, dt);
    C.y = C.sol - Ecran.SOL / Ecran.ZM;
    // tremblement : amplitude = trauma², bruit lisse
    this.trauma = Math.max(0, this.trauma - dt * 1.35);
    const a = this.trauma * this.trauma * 9, T = performance.now() * .001;
    this.sx = a * (Math.sin(T * 61.3) + Math.sin(T * 37.7 + 1.3)) * .5 + this.kx;
    this.sy = a * (Math.sin(T * 53.1 + 2.1) + Math.sin(T * 41.9)) * .5 + this.ky;
    const am = Math.exp(-dt * 14); this.kx *= am; this.ky *= am;
  },
  // applique la transformation monde au contexte et renseigne Lumiere.vue
  entre(c) {
    const e = Ecran.RS * Ecran.ZM, vx = this.cam.x - this.sx, vy = this.cam.y - this.sy;
    const px = Math.round(vx * e) / e, py = Math.round(vy * e) / e;      // calé sur le pixel : contours nets
    Lumiere.vue.x = px; Lumiere.vue.y = py; Lumiere.vue.e = e;
    c.save(); c.setTransform(e, 0, 0, e, -px * e, -py * e);
  },
  sort(c) { c.restore(); },
  visible(x, marge) { return x > this.cam.x - (marge || 0) && x < this.cam.x + this.largeurVue() + (marge || 0); }
};
