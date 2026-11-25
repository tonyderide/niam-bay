'use strict';
// ───────── Dessin : bibliothèque vectorielle « aplats, contour épais, deux tons » ─────────
// Toutes les fonctions prennent le contexte en premier. Les personnages se dessinent dans un repère local
// (origine aux pieds, x vers l'avant du personnage, y vers le bas).
const Dessin = {
  ENCRE: '#150c2e',       // couleur de contour (aubergine très sombre, jamais noir pur)
  cote: 1,                // +1 / −1 : côté éclairé des formes deux tons (suit le retournement)
  eclair: false,          // vrai : tout est peint en blanc (flash d'impact)
  POLICE: '"Roboto Condensed","Barlow Condensed","Avenir Next Condensed","sans-serif-condensed","Arial Narrow",system-ui,sans-serif',
  // couleur effective (blanche pendant un flash)
  T(col) { return this.eclair ? '#ffffff' : col; },

  // ── chemins (ils appellent beginPath ; à faire suivre de remplit/trait) ──
  rrect(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  },
  disque(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, U.TAU); },
  ovale(c, x, y, rx, ry, rot) { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, U.TAU); },
  // polygone fermé à partir d'une liste plate [x0,y0,x1,y1…]
  poly(c, pts) { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); },

  // ── peinture ──
  remplit(c, col) { c.fillStyle = this.T(col); c.fill(); },
  // contour d'encre sur le chemin courant
  trait(c, ep, col) { c.lineWidth = ep; c.strokeStyle = col || this.ENCRE; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); },
  // aplat + contour sur le chemin courant
  aplat(c, col, ep) { c.fillStyle = this.T(col); c.fill(); if (ep) this.trait(c, ep); },
  // forme pleine deux tons : chemin(c) trace le chemin (avec beginPath). Le ton clair est décalé de (dx·cote, dy) et rogné.
  forme(c, chemin, clair, ombre, ep, dx, dy) {
    chemin(c); c.fillStyle = this.T(ombre); c.fill();
    if (!this.eclair && (dx || dy)) { c.save(); c.clip(); c.translate((dx || 0) * this.cote, dy || 0); chemin(c); c.fillStyle = clair; c.fill(); c.restore(); }
    else if (!this.eclair) { c.fillStyle = clair; c.fill(); }
    if (ep) { chemin(c); this.trait(c, ep); }
  },
  // membre en ligne brisée : contour, ton de base, filet clair décalé vers la lumière. pts = [x0,y0,x1,y1…]
  membre(c, pts, ep, col, clair, contour) {
    c.lineCap = 'round'; c.lineJoin = 'round';
    const che = (dx, dy) => { c.beginPath(); c.moveTo(pts[0] + dx, pts[1] + dy); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i] + dx, pts[i + 1] + dy); };
    che(0, 0);
    if (contour) { c.strokeStyle = this.ENCRE; c.lineWidth = ep + contour * 2; c.stroke(); }
    c.strokeStyle = this.T(col); c.lineWidth = ep; c.stroke();
    if (clair && !this.eclair) { che(this.cote * ep * .17, -ep * .14); c.strokeStyle = clair; c.lineWidth = ep * .5; c.stroke(); }
  },
  // membre effilé (cuisse → cheville) : deux segments d'épaisseurs différentes
  fuseau(c, x0, y0, x1, y1, x2, y2, e0, e1, e2, col, clair, contour) {
    c.lineCap = 'round'; c.lineJoin = 'round';
    const seg = (ax, ay, bx, by, ea, eb, dx, dy, k) => {
      const a = Math.atan2(by - ay, bx - ax), s = Math.sin(a), q = Math.cos(a);
      c.beginPath(); c.moveTo(ax + dx - s * ea * k, ay + dy + q * ea * k); c.lineTo(bx + dx - s * eb * k, by + dy + q * eb * k);
      c.arc(bx + dx, by + dy, eb * k, a + U.PI / 2, a - U.PI / 2, true);
      c.lineTo(ax + dx + s * ea * k, ay + dy - q * ea * k); c.arc(ax + dx, ay + dy, ea * k, a - U.PI / 2, a + U.PI / 2, true); c.closePath();
    };
    if (contour) { c.fillStyle = this.ENCRE; seg(x0, y0, x1, y1, e0 / 2 + contour, e1 / 2 + contour, 0, 0, 1); c.fill(); seg(x1, y1, x2, y2, e1 / 2 + contour, e2 / 2 + contour, 0, 0, 1); c.fill(); }
    c.fillStyle = this.T(col); seg(x0, y0, x1, y1, e0 / 2, e1 / 2, 0, 0, 1); c.fill(); seg(x1, y1, x2, y2, e1 / 2, e2 / 2, 0, 0, 1); c.fill();
    if (clair && !this.eclair) {
      c.fillStyle = clair; const dx = this.cote * e1 * .16, dy = -e1 * .1;
      seg(x0, y0, x1, y1, e0 / 2, e1 / 2, dx, dy, .5); c.fill(); seg(x1, y1, x2, y2, e1 / 2, e2 / 2, dx, dy, .5); c.fill();
    }
  },
  // ruban souple (écharpe, sangle) le long d'une chaîne de points {x,y}
  ruban(c, ch, w0, w1, col, clair, contour) {
    const n = ch.length; if (n < 2) return;
    const G = this._G, D = this._D;
    for (let i = 0; i < n; i++) {
      const a = ch[Math.max(0, i - 1)], b = ch[Math.min(n - 1, i + 1)]; let dx = b.x - a.x, dy = b.y - a.y; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
      const w = U.mix(w0, w1, Math.sin(i / (n - 1) * U.PI * .8) * .9 + .1) / 2;
      G[i * 2] = ch[i].x - dy * w; G[i * 2 + 1] = ch[i].y + dx * w; D[i * 2] = ch[i].x + dy * w; D[i * 2 + 1] = ch[i].y - dx * w;
    }
    c.beginPath(); c.moveTo(G[0], G[1]); for (let i = 1; i < n; i++) c.lineTo(G[i * 2], G[i * 2 + 1]);
    for (let i = n - 1; i >= 0; i--) c.lineTo(D[i * 2], D[i * 2 + 1]); c.closePath();
    c.fillStyle = this.T(col); c.fill(); if (contour) this.trait(c, contour);
    if (clair && !this.eclair) {
      c.beginPath(); c.moveTo(U.mix(ch[1].x, D[2], .45), U.mix(ch[1].y, D[3], .45));
      for (let i = 2; i < n - 1; i++) c.lineTo(U.mix(ch[i].x, D[i * 2], .45), U.mix(ch[i].y, D[i * 2 + 1], .45));
      c.strokeStyle = clair; c.lineWidth = 1.3; c.lineCap = 'round'; c.stroke();
    }
  },
  _G: new Float32Array(64), _D: new Float32Array(64),

  // ── cinématique inverse à deux os : renvoie l'articulation (jx,jy) et l'extrémité atteinte (ex,ey). sens = ±1 (côté de pliure) ──
  ik(ax, ay, bx, by, l1, l2, sens, sortie) {
    let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy);
    const m = l1 + l2 - .02, o = sortie || {};
    if (d > m) { dx *= m / d; dy *= m / d; d = m; }
    if (d < .5) { d = .5; dx = 0; dy = .5; }
    const a = Math.atan2(dy, dx), w = Math.acos(U.borne((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
    const ja = a + sens * w;
    o.jx = ax + Math.cos(ja) * l1; o.jy = ay + Math.sin(ja) * l1; o.ex = ax + dx; o.ey = ay + dy;
    return o;
  },

  // ── texte : opts {taille, graisse, esp (interlettrage), couleur, align, ombre (couleur de liseré sombre)} ──
  texte(c, txt, x, y, o) {
    o = o || {};
    c.font = (o.graisse || 500) + ' ' + (o.taille || 11) + 'px ' + this.POLICE;
    c.textAlign = o.align || 'center'; c.textBaseline = o.base || 'middle';
    if ('letterSpacing' in c) c.letterSpacing = (o.esp || 0) + 'px';
    if (o.ombre) { c.lineWidth = o.epOmbre || 3; c.strokeStyle = o.ombre; c.lineJoin = 'round'; c.strokeText(txt, x, y); }
    c.fillStyle = o.couleur || '#fff'; c.fillText(txt, x, y);
    if ('letterSpacing' in c) c.letterSpacing = '0px';
  },
  largeurTexte(c, txt, o) {
    o = o || {}; c.font = (o.graisse || 500) + ' ' + (o.taille || 11) + 'px ' + this.POLICE;
    if ('letterSpacing' in c) c.letterSpacing = (o.esp || 0) + 'px';
    const w = c.measureText(txt).width; if ('letterSpacing' in c) c.letterSpacing = '0px'; return w;
  }
};
