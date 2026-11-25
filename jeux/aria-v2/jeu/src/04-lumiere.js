'use strict';
// ───────── Lumiere : couche additive (halos, rayons) et liseré lumineux des personnages ─────────
// Pendant le dessin du monde, on dépose des lumières (Lumiere.halo / Lumiere.rayon) ; elles sont peintes
// d'un coup, en mode additif, par Lumiere.rendu(c) après les personnages. Aucune allocation en jeu.
const Lumiere = {
  vue: { x: 0, y: 0, e: 1 },    // coin haut-gauche du monde à l'écran et échelle (pixels par unité) — tenu à jour par Monde
  sprites: {},
  N: 160, n: 0,
  hx: new Float32Array(160), hy: new Float32Array(160), hrx: new Float32Array(160), hry: new Float32Array(160), ha: new Float32Array(160), hs: new Array(160),
  NR: 40, nr: 0, rayons: [],
  A: null, B: null, cote: 0,
  init() { for (let i = 0; i < this.NR; i++) this.rayons.push({ x1: 0, y1: 0, x2: 0, y2: 0, ep: 1, col: '#fff', a: 1, coeur: true }); },
  // sprite de halo : cœur blanc, couronne colorée, bord transparent
  sprite(col) {
    let s = this.sprites[col]; if (s) return s;
    s = document.createElement('canvas'); s.width = s.height = 96;
    const g = s.getContext('2d'), gr = g.createRadialGradient(48, 48, 0, 48, 48, 48);
    gr.addColorStop(0, U.alpha(U.teinte(col, '#ffffff', .75), 1)); gr.addColorStop(.16, U.alpha(U.teinte(col, '#ffffff', .25), .8));
    gr.addColorStop(.42, U.alpha(col, .3)); gr.addColorStop(.72, U.alpha(col, .08)); gr.addColorStop(1, U.alpha(col, 0));
    g.fillStyle = gr; g.fillRect(0, 0, 96, 96);
    return this.sprites[col] = s;
  },
  // halo additif en coordonnées monde. ry facultatif (halo ovale : reflet au sol)
  halo(x, y, r, col, a, ry) {
    if (this.n >= this.N) return;
    const i = this.n++; this.hx[i] = x; this.hy[i] = y; this.hrx[i] = r; this.hry[i] = ry || r; this.ha[i] = a == null ? 1 : a; this.hs[i] = this.sprite(col);
  },
  // trait lumineux (laser, traînée) ; coeur = filet blanc au centre
  rayon(x1, y1, x2, y2, ep, col, a, coeur) {
    if (this.nr >= this.NR) return;
    const r = this.rayons[this.nr++]; r.x1 = x1; r.y1 = y1; r.x2 = x2; r.y2 = y2; r.ep = ep; r.col = col; r.a = a == null ? 1 : a; r.coeur = coeur !== false;
  },
  // à appeler dans le repère monde ; vide les files
  rendu(c) {
    c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    for (let i = 0; i < this.nr; i++) {
      const r = this.rayons[i];
      c.globalAlpha = r.a * .3; c.strokeStyle = r.col; c.lineWidth = r.ep * 2.4; c.beginPath(); c.moveTo(r.x1, r.y1); c.lineTo(r.x2, r.y2); c.stroke();
      c.globalAlpha = r.a; c.lineWidth = r.ep; c.stroke();
      if (r.coeur) { c.strokeStyle = '#ffffff'; c.lineWidth = r.ep * .4; c.stroke(); }
    }
    for (let i = 0; i < this.n; i++) {
      c.globalAlpha = Math.min(1, this.ha[i]);
      c.drawImage(this.hs[i], this.hx[i] - this.hrx[i], this.hy[i] - this.hry[i], this.hrx[i] * 2, this.hry[i] * 2);
    }
    c.restore(); this.n = 0; this.nr = 0;
  },
  vide() { this.n = 0; this.nr = 0; },

  // ── personnage avec liseré et reflet ──
  // Dessine dessine(ctx) (en coordonnées monde) dans un tampon, puis le pose à l'écran : reflet au sol (si sol),
  // liseré de couleur col décalé vers le haut et l'arrière (cote = sens du regard), puis le personnage lui-même.
  // sol : {y, x0, x1, h, a} — ligne de sol, étendue, épaisseur de la bande mouillée, opacité du reflet.
  // corps (facultatif) : hauteur du corps en unités monde, pieds à y + R/2 → liseré DIRECTIONNEL (tête, épaules et dos seulement :
  // rien sur les jambes, les bras tendus ni l'arme). Sans lui, le liseré borde le haut et l'arrière de chaque forme.
  silhouette(c, x, y, R, col, cote, sol, dessine, opacite, corps) {
    const v = this.vue, e = v.e, t = Math.ceil(2 * R * e) + 4;
    if (!this.A || this.cote < t) {
      this.cote = Math.max(t, 256);
      this.A = document.createElement('canvas'); this.B = document.createElement('canvas');
      this.A.width = this.A.height = this.B.width = this.B.height = this.cote;
      this.ac = this.A.getContext('2d'); this.bc = this.B.getContext('2d');
    }
    const a = this.ac, b = this.bc;
    const bx = Math.floor((x - R - v.x) * e), by = Math.floor((y - R - v.y) * e);
    a.setTransform(1, 0, 0, 1, 0, 0); a.clearRect(0, 0, t, t);
    a.setTransform(e, 0, 0, e, -v.x * e - bx, -v.y * e - by);
    dessine(a);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    if (opacite != null) c.globalAlpha = opacite;
    if (sol && sol.a > 0) {
      const gy = (sol.y - v.y) * e, k = .55, ga = c.globalAlpha;
      c.save(); c.beginPath(); c.rect((sol.x0 - v.x) * e, gy, (sol.x1 - sol.x0) * e, sol.h * e); c.clip();
      c.globalAlpha = ga * sol.a; c.setTransform(1, 0, 0, -k, 0, gy * (1 + k));
      c.drawImage(this.A, 0, 0, t, t, bx, by, t, t); c.restore();
    }
    if (col) {
      b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'copy'; b.drawImage(this.A, 0, 0);
      b.globalCompositeOperation = 'source-in'; b.fillStyle = col; b.fillRect(0, 0, t, t);
      if (corps) this.masque(b, t, cote, (x - v.x) * e - bx, (y + R * .5 - v.y) * e - by, corps * e);
      const o = Math.max(1, Math.round(.8 * e));
      c.drawImage(this.B, 0, 0, t, t, bx - cote * o, by - o, t, t);
    }
    c.drawImage(this.A, 0, 0, t, t, bx, by, t, t);
    c.restore();
  },
  // efface du tampon de liseré (contexte b, côté t pixels) ce qui n'est ni la tête, ni les épaules, ni le dos.
  // cx, yp : axe du corps et ligne des pieds dans le tampon (pixels) ; hb : hauteur du corps (pixels)
  masque(b, t, cote, cx, yp, hb) {
    b.globalCompositeOperation = 'destination-out'; b.fillStyle = '#000';
    const y0 = yp - hb * .5; b.fillRect(0, y0, t, t - y0);                                  // jambes
    const x0 = cx + cote * hb * .07, y1 = yp - hb * .82;                                    // devant du corps, sous la tête : bras, arme
    if (cote > 0) b.fillRect(x0, y1, t - x0, t - y1); else b.fillRect(0, y1, x0, t - y1);
    b.globalCompositeOperation = 'source-over';
  }
};
