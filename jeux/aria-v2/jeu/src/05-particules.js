'use strict';
// ───────── Particules : réserve fixe (aucune allocation en jeu), effets composés, textes de gain, pluie ─────────
const Particules = {
  N: 640, i: 0, p: [],
  NT: 44, it: 0, textes: [],
  // types
  ETINCELLE: 0, FUMEE: 1, FEU: 2, DEBRIS: 3, DOUILLE: 4, GOUTTE: 5, ANNEAU: 6, ONDE: 7, ECLAT: 8, FANTOME: 9,
  sol: null,       // fonction (x, y) → ordonnée du sol sous ce point, ou null ; fournie par Monde (rebond des douilles et débris)
  init() {
    for (let i = 0; i < this.N; i++) this.p.push({ on: false, t: 0, x: 0, y: 0, vx: 0, vy: 0, vie: 0, duree: 1, retard: 0, taille: 1, rot: 0, vr: 0, g: 0, col: '#fff', col2: '#fff', a: 1 });
    for (let i = 0; i < this.NT; i++) this.textes.push({ on: false, x: 0, y: 0, vy: 0, vie: 0, duree: 1, txt: '', col: '#fff', taille: 12, petit: false });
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
  // explosion en plusieurs temps : éclair bref et petit (80 ms), boule de feu en lobes décalés qui gonflent puis rétrécissent (350 ms),
  // fumée sombre qui monte (900 ms), éclats anguleux à gravité, lueur au sol. T = taille (1 = drone). Au-delà de 1,5 : réaction en chaîne.
  explosion(x, y, T, col) {
    T = T || 1; col = col || '#ff8a2a';
    const k = Math.min(T, 1.5), n = T > 1.5 ? Math.min(6, Math.round(T * 2)) : 1;
    for (let j = 0; j < n; j++) {
      const r0 = j * .13, ex = j ? x + (U.rv() - .5) * 60 * T : x, ey = j ? y + (U.rv() - .5) * 34 * T : y, kk = j ? k * (.6 + U.rv() * .4) : k;
      let q = this.emet(this.ECLAT, ex, ey, 0, 0, .08, 8 + 6 * kk, col); q.retard = r0;
      const nl = 3 + Math.round(2 * kk), a0 = U.rv() * 6.28;
      for (let i = 0; i < nl; i++) {
        const a = a0 + i * 6.28 / nl + (U.rv() - .5) * .6, d = (7 + U.rv() * 7) * kk, v = (24 + U.rv() * 30) * kk;
        q = this.emet(this.FEU, ex + Math.cos(a) * d, ey + Math.sin(a) * d * .8, Math.cos(a) * v, Math.sin(a) * v - 26, .34 + U.rv() * .12, (13 + U.rv() * 7) * kk, col);
        q.retard = r0 + i * .035;
      }
      q = this.emet(this.FEU, ex, ey, 0, -14, .3, 17 * kk, '#ffc46a'); q.retard = r0;
      const ns = 6 + Math.round(2 * kk);
      for (let i = 0; i < ns; i++) {
        const a = U.rv() * 6.28, v = 12 + U.rv() * 36 * kk;
        q = this.emet(this.FUMEE, ex + Math.cos(a) * 11 * kk, ey + Math.sin(a) * 8 * kk, Math.cos(a) * v, Math.sin(a) * v * .5 - 30, .75 + U.rv() * .35, (10 + U.rv() * 9) * kk, '#2a2140', -34);
        q.retard = r0 + .1 + U.rv() * .16; q.col2 = '#6a5a80'; q.a = .9;
      }
      for (let i = 0; i < 6 + 3 * kk; i++) { const a = U.rv() * 6.28, v = 150 + U.rv() * 260 * Math.sqrt(kk); q = this.emet(this.ETINCELLE, ex, ey, Math.cos(a) * v, Math.sin(a) * v - 70, .2 + U.rv() * .3, .7 + U.rv() * .6, '#ffd08a', 760); q.retard = r0; }
      for (let i = 0; i < 4 + 2 * kk; i++) { const a = -U.rv() * 3.14, v = 130 + U.rv() * 210; q = this.emet(this.DEBRIS, ex, ey, Math.cos(a) * v, Math.sin(a) * v - 90, .9 + U.rv() * .6, 2.4 + U.rv() * 3.2 * Math.min(1.3, kk), '#37344a', 880); q.retard = r0; }
    }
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
  // texte de gain qui saute à l'écran (coordonnées monde). petit = chiffre de dégât (bref, sans empilement).
  // Les textes proches et récents sont décalés vers le haut ; un même mot (« BLINDÉ ») n'est pas répété dans la seconde.
  // Tour 3 : la couleur d'un mot d'état est imposée (MOTS), le texte ne se pose jamais sur le héros (poussé au-dessus de sa tête),
  // deux textes récents à moins de 60 unités ne se recouvrent pas quel que soit le mot ; à l'affichage ils restent hors de l'ATH.
  MOTS: { 'PAVOIS': '#ffb24a', 'BLINDÉ': '#ffb24a', 'TUNNEL': '#bff8ff', 'RASÉ': '#ffd66a', 'POINT FAIBLE': '#ffd66a', 'PARFAIT': '#5cecff', 'ÉTOURDI': '#bfe4ff', 'GELÉ': '#bfeaff' },
  texte(x, y, txt, col, taille, petit) {
    const num = txt.charCodeAt(0) < 58;                 // '+120', '34' : toujours affichés
    for (const o of this.textes) {
      if (!o.on) continue;
      if (!num && o.txt === txt && o.vie < 1 && Math.abs(o.x - x) < 120) return;
    }
    if (!num) for (const k in this.MOTS) if (txt.startsWith(k)) { col = this.MOTS[k]; break; }
    if (!petit) {
      const J = typeof Joueur !== 'undefined' && Joueur.corps ? Joueur : null;
      if (J && Math.abs(x - J.x) < 40 && y > J.y - 84 && y < J.y + 14) y = J.y - 84;
      for (let k = 0; k < 5; k++) { let pris = false; for (const o of this.textes) if (o.on && !o.petit && o.vie < .8 && Math.abs(o.x - x) < 60 && y > o.y - 13 && y < o.y + 34) { pris = true; y = o.y - 15; break; } if (!pris) break; }      // jamais juste SOUS un texte récent non plus : le nouveau, plus rapide, le traverserait en montant
    }
    const t = this.textes[this.it]; this.it = (this.it + 1) % this.NT;
    t.on = true; t.x = x; t.y = y; t.vy = petit ? -80 : -75; t.vie = 0; t.duree = petit ? .62 : 1.05; t.txt = txt; t.col = col || '#fff'; t.taille = Math.max(petit ? 9 : 13, taille || 13); t.petit = !!petit;
    if (!petit && typeof Sons !== 'undefined' && txt.charCodeAt(0) === 43) Sons.joue('gain');
  },
  _oT: { taille: 13, graisse: 800, couleur: '#fff', ombre: 'rgba(10,6,26,.95)', epOmbre: 3.2, esp: .4 },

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
    for (const t of this.textes) { if (!t.on) continue; t.vie += dt; if (t.vie >= t.duree) { t.on = false; continue; } t.vy *= Math.exp(-3.2 * dt); t.y += t.vy * dt; }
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
      } else if (q.t === this.FEU) {
        // lobe de feu : aplat doux rouge, cœur orangé, pointe claire au début seulement — peint en couleur (pas en lumière : plus de tache blanche)
        const r = q.taille * (.45 + Math.sin(Math.min(1, u * 1.7) * 1.5708)) * (u > .55 ? 1 - (u - .55) * 1.3 : 1);
        c.globalAlpha = u < .7 ? 1 : (1 - u) / .3;
        c.drawImage(this.flou(u > .6 ? '#5a2030' : '#d8381c'), q.x - r * 1.2, q.y - r * 1.2, r * 2.4, r * 2.4);
        if (u < .8) c.drawImage(this.flou(u > .5 ? '#d8481c' : q.col), q.x - r * .85, q.y - r * .95, r * 1.7, r * 1.7);
        if (u < .32) c.drawImage(this.flou('#ffe9b0'), q.x - r * .5, q.y - r * .6, r, r);
      } else if (q.t === this.DEBRIS) {
        // éclat anguleux : un triangle sombre et son arête éclairée (pas de contour)
        c.globalAlpha = u > .75 ? (1 - u) * 4 : 1; const T = q.taille, co = Math.cos(q.rot), si = Math.sin(q.rot);
        c.fillStyle = q.col; c.beginPath(); c.moveTo(q.x - T * co, q.y - T * si); c.lineTo(q.x + T * 1.2 * co - T * .5 * si, q.y + T * 1.2 * si + T * .5 * co); c.lineTo(q.x + T * .3 * co + T * .9 * si, q.y + T * .3 * si - T * .9 * co); c.closePath(); c.fill();
        c.fillStyle = '#8f8aa8'; c.beginPath(); c.moveTo(q.x - T * co, q.y - T * si); c.lineTo(q.x + T * .3 * co + T * .9 * si, q.y + T * .3 * si - T * .9 * co); c.lineTo(q.x + T * .1 * co + T * .5 * si, q.y + T * .1 * si - T * .5 * co); c.closePath(); c.fill();
      } else if (q.t === this.DOUILLE) {
        c.globalAlpha = u > .8 ? (1 - u) * 5 : 1; c.save(); c.translate(q.x, q.y - 1); c.rotate(q.rot);
        c.fillStyle = Dessin.ENCRE; c.fillRect(-2.6, -1.5, 5.2, 3); c.fillStyle = q.col; c.fillRect(-1.9, -.8, 3.8, 1.6); c.restore();
      } else if (q.t === this.ONDE) {
        c.globalAlpha = q.a * (1 - u); c.strokeStyle = q.col; c.lineWidth = .9;
        c.beginPath(); c.ellipse(q.x, q.y, q.taille * (.2 + u), q.taille * (.2 + u) * .22, 0, 0, 6.2832); c.stroke();
      } else if (q.t === this.FANTOME) {
        // image rémanente : simple trait vertical flou (esquive)
        c.globalAlpha = (1 - u) * .3 * q.a; const w = q.taille * 1.1; c.save(); c.translate(q.x, q.y); c.rotate(q.rot); c.drawImage(this.flou(q.col), -w * .45, -w, w * .9, w * 2); c.restore();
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
        const r = q.taille * (.5 + 1.0 * Math.sin(Math.min(1, u * 1.5) * 1.5708));
        if (u < .6) { L.halo(q.x, q.y, r * 2, q.col, .3 * (1 - u / .6)); if (q.taille > 12) Decors.refletLumiere(q.x, q.y, r * 2.2, q.col, .5 * (1 - u)); }
      } else if (q.t === this.ECLAT) {
        L.halo(q.x, q.y, q.taille * (1 + u * 1.2), '#ffffff', (1 - u)); L.halo(q.x, q.y, q.taille * (2 + u * 1.6), q.col, (1 - u) * .8);
      } else if (q.t === this.ETINCELLE) {
        const k = .024; L.rayon(q.x, q.y, q.x - q.vx * k, q.y - q.vy * k, q.taille * (1 - u * .6), q.col, 1 - u * u, q.taille > 1);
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
      c.globalAlpha = (1 - u) * (1 - u) * .55; c.strokeStyle = q.col; c.lineWidth = 2.2 * (1 - u) + .3;
      c.beginPath(); c.arc(q.x, q.y, q.taille * (.15 + .85 * e), 0, 6.2832); c.stroke();
    }
    // textes : départ à 1,4× puis rebond en 120 ms, OPAQUES pendant 70 % de leur vie puis fondu, cernés de sombre.
    // Bornés à l'écran : jamais sur le bloc vie/arme (gauche), le score et la série (droite), la barre du boss (centre), ni sous la ligne de sol.
    const C = Monde.cam, Z = Ecran.ZM, o = this._oT, L = Ecran.L, yBas = C.y + (Ecran.SOL - 10) / Z;
    for (const t of this.textes) {
      if (!t.on) continue;
      const v = t.vie, u = v / t.duree, s = v < .05 ? 1.4 : v < .12 ? 1.4 - (v - .05) / .07 * .5 : v < .2 ? .9 + (v - .12) / .08 * .1 : 1;
      c.globalAlpha = u < .7 ? 1 : Math.max(0, 1 - (u - .7) / .3);
      const ke = 1.25 / Z, hw = t.txt.length * t.taille * .3 * ke, x = U.borne(t.x, C.x + 14 / Z + hw, Math.max(C.x + 14 / Z + hw, C.x + (L - 200) / Z - hw)), sx = (x - C.x) * Z, hp = hw * Z;
      const haut = sx - hp < 330 || sx + hp > L - 250 ? 108 : 92;
      o.taille = t.taille; o.couleur = t.col; o.epOmbre = t.petit ? 2.8 : 3.2;
      Dessin.texteVite(c, t.txt, x, Math.min(yBas, Math.max(t.y, C.y + haut / Z)), o, Ecran.RS * Z, s * ke);      // ke : les textes gardent leur taille d'écran d'avant le zoom de 1,45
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
