'use strict';
// ───────── Particules : réserve fixe (aucune allocation en jeu), effets composés, textes de gain, pluie ─────────
const Particules = {
  N: 640, i: 0, p: [],
  NT: 28, it: 0, textes: [],
  // types
  ETINCELLE: 0, FUMEE: 1, FEU: 2, DEBRIS: 3, DOUILLE: 4, GOUTTE: 5, ANNEAU: 6, ONDE: 7, ECLAT: 8, FANTOME: 9,
  sol: null,       // fonction (x, y) → ordonnée du sol sous ce point, ou null ; fournie par Monde (rebond des douilles et débris)
  init() {
    for (let i = 0; i < this.N; i++) this.p.push({ on: false, t: 0, x: 0, y: 0, vx: 0, vy: 0, vie: 0, duree: 1, retard: 0, taille: 1, rot: 0, vr: 0, g: 0, col: '#fff', col2: '#fff', a: 1 });
    for (let i = 0; i < this.NT; i++) this.textes.push({ on: false, x: 0, y: 0, vy: 0, vie: 0, duree: 1, txt: '', col: '#fff', taille: 12 });
    this.gouttes = new Float32Array(170 * 3);
    const r = U.hasard(7);
    for (let i = 0; i < 170; i++) { this.gouttes[i * 3] = r(); this.gouttes[i * 3 + 1] = r(); this.gouttes[i * 3 + 2] = .6 + r() * .8; }
  },
  vide() { for (const q of this.p) q.on = false; for (const t of this.textes) t.on = false; },
  // sprite flou opaque au centre (fumée, vapeur), mis en cache par couleur
  flous: {},
  flou(col) {
    let s = this.flous[col]; if (s) return s;
    s = document.createElement('canvas'); s.width = s.height = 64;
    const g = s.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, U.alpha(col, .95)); gr.addColorStop(.45, U.alpha(col, .7)); gr.addColorStop(.8, U.alpha(col, .18)); gr.addColorStop(1, U.alpha(col, 0));
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return this.flous[col] = s;
  },
  // particule brute ; renvoie l'objet pour réglages fins
  emet(type, x, y, vx, vy, duree, taille, col, g) {
    const q = this.p[this.i]; this.i = (this.i + 1) % this.N;
    q.on = true; q.t = type; q.x = x; q.y = y; q.vx = vx; q.vy = vy; q.vie = 0; q.duree = duree; q.retard = 0;
    q.taille = taille; q.col = col || '#fff'; q.col2 = q.col; q.g = g || 0; q.rot = U.rv() * 6.28; q.vr = (U.rv() - .5) * 14; q.a = 1;
    return q;
  },
  // ── effets composés ──
  // étincelles d'impact : dir = angle moyen de rebond
  impact(x, y, dir, col, n) {
    n = n || 6;
    for (let i = 0; i < n; i++) { const a = dir + (U.rv() - .5) * 1.7, v = 90 + U.rv() * 260; this.emet(this.ETINCELLE, x, y, Math.cos(a) * v, Math.sin(a) * v, .14 + U.rv() * .2, .7 + U.rv() * .6, col, 500); }
    this.emet(this.ECLAT, x, y, 0, 0, .09, 9, '#ffffff');
  },
  // explosion : cœur blanc, boule de feu, fumée, étincelles, débris, onde
  explosion(x, y, T, col) {
    T = T || 1; col = col || '#ff8a2a';
    this.emet(this.ECLAT, x, y, 0, 0, .1, 15 * T, col);
    this.emet(this.ANNEAU, x, y, 0, 0, .34, 62 * T, '#ffe6b8');
    const nf = Math.round(7 + 5 * T);
    for (let i = 0; i < nf; i++) {
      const a = U.rv() * 6.28, d = U.rv() * 13 * T, v = 20 + U.rv() * 80 * T;
      const q = this.emet(this.FEU, x + Math.cos(a) * d, y + Math.sin(a) * d, Math.cos(a) * v, Math.sin(a) * v - 30, .32 + U.rv() * .3, (15 + U.rv() * 15) * T, col);
      q.retard = U.rv() * .06;
    }
    const ns = Math.round(5 + 4 * T);
    for (let i = 0; i < ns; i++) {
      const a = U.rv() * 6.28, v = 16 + U.rv() * 50 * T;
      const q = this.emet(this.FUMEE, x + Math.cos(a) * 10 * T, y + Math.sin(a) * 8 * T, Math.cos(a) * v, Math.sin(a) * v * .6 - 26, .8 + U.rv() * .8, (11 + U.rv() * 11) * T, '#241b36', -22);
      q.retard = .05 + U.rv() * .16; q.col2 = '#6a5676';
    }
    for (let i = 0; i < 12 + 6 * T; i++) { const a = U.rv() * 6.28, v = 160 + U.rv() * 330 * Math.sqrt(T); this.emet(this.ETINCELLE, x, y, Math.cos(a) * v, Math.sin(a) * v - 60, .25 + U.rv() * .4, .7 + U.rv() * .7, '#ffc070', 620); }
    for (let i = 0; i < 4 + 3 * T; i++) { const a = -U.rv() * 3.14, v = 120 + U.rv() * 200; this.emet(this.DEBRIS, x, y, Math.cos(a) * v, Math.sin(a) * v - 80, .8 + U.rv() * .6, 2.2 + U.rv() * 3, '#3a3350', 820); }
  },
  // gerbe d'eau au sol (réception, glissade, impact au sol)
  gerbe(x, y, n, dir, force) {
    force = force || 1;
    for (let i = 0; i < n; i++) { const a = -U.PI / 2 + (dir || 0) * .7 + (U.rv() - .5) * 1.5, v = (50 + U.rv() * 130) * force; this.emet(this.GOUTTE, x + (U.rv() - .5) * 8, y, Math.cos(a) * v, Math.sin(a) * v, .22 + U.rv() * .25, 1 + U.rv() * .8, '#cfe9ff', 640); }
    const q = this.emet(this.ONDE, x, y + 2, 0, 0, .45, 12 + 6 * force, '#bfe2ff'); q.a = .5;
  },
  vapeur(x, y, n, col) {
    for (let i = 0; i < n; i++) { const q = this.emet(this.FUMEE, x + (U.rv() - .5) * 8, y - U.rv() * 4, (U.rv() - .5) * 30, -10 - U.rv() * 20, .4 + U.rv() * .4, 4 + U.rv() * 4, col || '#8f86b5', -14); q.col2 = col || '#8f86b5'; q.a = .45; }
  },
  douille(x, y, dir) { const q = this.emet(this.DOUILLE, x, y, -dir * (50 + U.rv() * 50), -130 - U.rv() * 60, 1.1, 1.6, '#ffcf6a', 760); q.vr = (U.rv() - .5) * 40; },
  eclairBouche(x, y, ang, col, T) {
    T = T || 1; const q = this.emet(this.ECLAT, x + Math.cos(ang) * 4, y + Math.sin(ang) * 4, 0, 0, .06, 9 * T, '#ffffff');
    for (let i = 0; i < 3; i++) { const a = ang + (U.rv() - .5) * .8, v = 120 + U.rv() * 200; this.emet(this.ETINCELLE, x, y, Math.cos(a) * v, Math.sin(a) * v, .07 + U.rv() * .08, 1.2, col, 0); }
    return q;
  },
  anneau(x, y, r, col, duree) { return this.emet(this.ANNEAU, x, y, 0, 0, duree || .3, r, col); },
  // texte de gain qui saute à l'écran (coordonnées monde)
  texte(x, y, txt, col, taille) {
    const t = this.textes[this.it]; this.it = (this.it + 1) % this.NT;
    t.on = true; t.x = x; t.y = y; t.vy = -70; t.vie = 0; t.duree = .9; t.txt = txt; t.col = col || '#fff'; t.taille = taille || 13;
  },

  maj(dt) {
    const sol = this.sol;
    for (let i = 0; i < this.N; i++) {
      const q = this.p[i]; if (!q.on) continue;
      if (q.retard > 0) { q.retard -= dt; continue; }
      q.vie += dt; if (q.vie >= q.duree) { q.on = false; continue; }
      q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.rot += q.vr * dt;
      if (q.t === this.FUMEE || q.t === this.FEU) { const f = Math.exp(-3.2 * dt); q.vx *= f; q.vy *= f; }
      else if ((q.t === this.DOUILLE || q.t === this.DEBRIS) && sol && q.vy > 0) {
        const s = sol(q.x, q.y - 6);
        if (s != null && q.y > s) { q.y = s; q.vy *= -.38; q.vx *= .6; q.vr *= .5; if (Math.abs(q.vy) < 30) { q.vy = 0; q.g = 0; q.vx = 0; q.vr = 0; } }
      }
    }
    for (const t of this.textes) { if (!t.on) continue; t.vie += dt; if (t.vie >= t.duree) { t.on = false; continue; } t.vy *= Math.exp(-4 * dt); t.y += t.vy * dt; }
  },
  // passe normale (fumée, débris, douilles, ondes) — dans le repère monde
  rendu(c) {
    c.save(); c.lineCap = 'round';
    for (let i = 0; i < this.N; i++) {
      const q = this.p[i]; if (!q.on || q.retard > 0) continue;
      const u = q.vie / q.duree;
      if (q.t === this.FUMEE) {
        const r = q.taille * (.7 + u * 1.5);            // volute douce : deux sprites flous, le second plus clair en haut
        c.globalAlpha = q.a * (u < .15 ? u / .15 : 1 - (u - .15) / .85) * .85;
        c.drawImage(this.flou(q.col), q.x - r, q.y - r, r * 2, r * 2);
        c.globalAlpha *= .6; c.drawImage(this.flou(q.col2), q.x - r * .85, q.y - r * 1.0, r * 1.3, r * 1.3);
      } else if (q.t === this.DEBRIS) {
        c.globalAlpha = u > .75 ? (1 - u) * 4 : 1; c.save(); c.translate(q.x, q.y); c.rotate(q.rot);
        c.fillStyle = Dessin.ENCRE; c.fillRect(-q.taille - .8, -q.taille * .6 - .8, q.taille * 2 + 1.6, q.taille * 1.2 + 1.6);
        c.fillStyle = q.col; c.fillRect(-q.taille, -q.taille * .6, q.taille * 2, q.taille * 1.2); c.restore();
      } else if (q.t === this.DOUILLE) {
        c.globalAlpha = u > .8 ? (1 - u) * 5 : 1; c.save(); c.translate(q.x, q.y - 1); c.rotate(q.rot);
        c.fillStyle = Dessin.ENCRE; c.fillRect(-2.6, -1.5, 5.2, 3); c.fillStyle = q.col; c.fillRect(-1.9, -.8, 3.8, 1.6); c.restore();
      } else if (q.t === this.ONDE) {
        c.globalAlpha = q.a * (1 - u); c.strokeStyle = q.col; c.lineWidth = .9;
        c.beginPath(); c.ellipse(q.x, q.y, q.taille * (.2 + u), q.taille * (.2 + u) * .22, 0, 0, 6.2832); c.stroke();
      } else if (q.t === this.FANTOME) {
        // image rémanente : simple trait vertical flou (esquive)
        c.globalAlpha = (1 - u) * .3; const w = q.taille * 1.1; c.save(); c.translate(q.x, q.y); c.rotate(q.rot); c.drawImage(this.flou(q.col), -w * .45, -w, w * .9, w * 2); c.restore();
      }
    }
    c.restore();
  },
  // passe additive (feu, étincelles, éclats, gouttes, anneaux) — à appeler juste avant Lumiere.rendu
  rendupourLumiere() {
    const L = Lumiere;
    for (let i = 0; i < this.N; i++) {
      const q = this.p[i]; if (!q.on || q.retard > 0) continue;
      const u = q.vie / q.duree;
      if (q.t === this.FEU) {
        const r = q.taille * (.5 + 1.0 * Math.sin(Math.min(1, u * 1.5) * 1.5708)) * (u > .6 ? 1 - (u - .6) * .8 : 1);
        L.halo(q.x, q.y, r * 1.5, u < .22 ? '#ffd98a' : (u < .6 ? q.col : '#d8381c'), u < .5 ? .95 : (1 - u) * 1.9);
      } else if (q.t === this.ECLAT) {
        L.halo(q.x, q.y, q.taille * (1 + u * 1.4), '#ffffff', (1 - u)); L.halo(q.x, q.y, q.taille * (2.2 + u * 2), q.col, (1 - u) * .8);
      } else if (q.t === this.ETINCELLE) {
        const k = .035; L.rayon(q.x, q.y, q.x - q.vx * k, q.y - q.vy * k, q.taille * (1 - u * .6), q.col, 1 - u * u, q.taille > 1);
      } else if (q.t === this.GOUTTE) {
        const k = .02; L.rayon(q.x, q.y, q.x - q.vx * k, q.y - q.vy * k, q.taille * .7, q.col, (1 - u) * .7, false);
      }
    }
  },
  // anneaux d'onde de choc et textes : au-dessus de tout, repère monde
  renduDessus(c) {
    c.save();
    for (let i = 0; i < this.N; i++) {
      const q = this.p[i]; if (!q.on || q.retard > 0 || q.t !== this.ANNEAU) continue;
      const u = q.vie / q.duree, e = 1 - (1 - u) * (1 - u);
      c.globalAlpha = (1 - u) * .8; c.strokeStyle = q.col; c.lineWidth = 3.5 * (1 - u) + .4;
      c.beginPath(); c.arc(q.x, q.y, q.taille * (.15 + .85 * e), 0, 6.2832); c.stroke();
    }
    for (const t of this.textes) {
      if (!t.on) continue;
      const u = t.vie / t.duree, s = u < .12 ? .4 + u / .12 * .9 : (u < .22 ? 1.3 - (u - .12) * 3 : 1);
      c.globalAlpha = u > .7 ? (1 - u) / .3 : 1;
      Dessin.texte(c, t.txt, t.x, t.y, { taille: t.taille * s, graisse: 700, couleur: t.col, ombre: 'rgba(16,9,36,.9)', epOmbre: 2.6, esp: .5 });
    }
    c.restore();
  },
  // pluie en espace écran. couche 0 = lointaine (fine), 1 = proche (épaisse). vent = pente (−0,3 = tombe vers la gauche)
  pluie(c, t, intensite, vent, couche, defil) {
    if (intensite <= 0) return;
    const L = Ecran.L, H = Ecran.H, G = this.gouttes, n = Math.round((couche ? 46 : 120) * intensite), d0 = couche ? 120 : 0;
    const vit = couche ? 900 : 620, lon = couche ? 26 : 13;
    c.save(); c.lineCap = 'round'; c.lineWidth = couche ? 1.25 : .7; c.strokeStyle = couche ? 'rgba(214,232,255,.34)' : 'rgba(200,220,255,.26)';
    c.beginPath();
    for (let k = 0; k < n; k++) {
      const i = (d0 + k) * 3, v = G[i + 2];
      const y = ((G[i + 1] * (H + 60) + t * vit * v) % (H + 60)) - 30;
      let x = (G[i] * (L + 160) + y * vent - defil * (couche ? 1.2 : .5)) % (L + 160); if (x < 0) x += L + 160; x -= 80;
      c.moveTo(x, y); c.lineTo(x - vent * lon * v, y - lon * v);
    }
    c.stroke(); c.restore();
  }
};
