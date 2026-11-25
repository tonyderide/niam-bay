'use strict';
// ───────── Armes : registre des armes + Tirs : réserve fixe de projectiles (joueur et ennemis) ─────────
// Armes.def(id, {…}) — format complet dans ARCHITECTURE.md
const Armes = {
  liste: {},
  DEFAUT: { nom: '', prise: 1, garde: 0, bouche: [12, -1.5], couleur: '#7ff2ff', degats: 10, cadence: 4, portee: 480, vitesse: 900,
    chargeur: 12, recharge: 1, cone: .6, plombs: 1, dispersion: 0, recul: 0, secousse: .05, poussee: 40, perce: 0, rayon: 4, gravite: 0, son: 'tir', douille: true },
  def(id, d) { const a = Object.assign({}, this.DEFAUT, d); a.id = id; if (!a.nom) a.nom = id; return this.liste[id] = a; },
  // tir standard : a = arme, K = corps du tireur, ang = angle monde, ami = vrai pour le joueur. Renvoie le dernier projectile.
  feu(a, K, ang, ami, o) {
    const b = K.bouche(), bx = b[0], by = b[1]; let p = null;
    for (let i = 0; i < a.plombs; i++) {
      const d = a.plombs > 1 ? (i / (a.plombs - 1) - .5) * a.dispersion + (U.rv() - .5) * a.dispersion * .25 : (U.rv() - .5) * a.dispersion;
      p = Tirs.tire(bx, by, ang + d, a.vitesse * (a.plombs > 1 ? .85 + U.rv() * .3 : 1), a.degats, ami, a);
      if (p && o) Object.assign(p, o);
    }
    K.recul = 1;
    Particules.eclairBouche(bx, by, ang, a.couleur, a.plombs > 1 ? 1.5 : 1);
    if (a.douille) Particules.douille(bx - Math.cos(ang) * 9, by - Math.sin(ang) * 9 - 1, Math.cos(ang) >= 0 ? 1 : -1);
    Sons.joue(a.son);
    return p;
  }
};

const Tirs = {
  N: 160, p: [], i: 0,
  init() { for (let i = 0; i < this.N; i++) this.p.push({ on: false, x: 0, y: 0, px: 0, py: 0, vx: 0, vy: 0, vie: 0, duree: 1, degats: 1, ami: true, r: 4, col: '#fff', perce: 0, g: 0, poussee: 0, def: null, rouge: false, t0: 0, renvoye: false }); },
  vide() { for (const q of this.p) q.on = false; },
  // d : définition portant les réglages (arme, ou objet {couleur, rayon, portee, perce, gravite, poussee, dessineTir, surImpact})
  tire(x, y, ang, vitesse, degats, ami, d) {
    let q = null;
    for (let k = 0; k < this.N; k++) { const c = this.p[(this.i + k) % this.N]; if (!c.on) { q = c; this.i = (this.i + k + 1) % this.N; break; } }
    if (!q) return null;
    q.on = true; q.x = q.px = x; q.y = q.py = y; q.vx = Math.cos(ang) * vitesse; q.vy = Math.sin(ang) * vitesse; q.vie = 0;
    q.duree = (d.portee || 500) / Math.max(60, vitesse); q.degats = degats; q.ami = ami; q.r = d.rayon || 4; q.col = d.couleur || (ami ? '#7ff2ff' : '#ff8a2a');
    q.perce = d.perce || 0; q.g = d.gravite || 0; q.poussee = d.poussee || 0; q.def = d; q.rouge = !!d.rouge; q.renvoye = false; q.dernier = null;
    return q;
  },
  fin(q, touche) {
    q.on = false;
    const a = Math.atan2(-q.vy, -q.vx);
    if (q.def && q.def.surImpact) q.def.surImpact(q, touche);
    else Particules.impact(q.x, q.y, a, q.col, touche ? 6 : 4);
  },
  maj(dtJ) {
    const J = Joueur, dtE = dtJ * J.tempsEnnemi();
    for (let i = 0; i < this.N; i++) {
      const q = this.p[i]; if (!q.on) continue;
      const dt = q.ami ? dtJ : dtE;
      q.vie += dt; if (q.vie > q.duree) { q.on = false; Particules.emet(Particules.ECLAT, q.x, q.y, 0, 0, .08, 4, q.col); continue; }
      q.px = q.x; q.py = q.y; q.vy += q.g * dt;
      // balayage : le trajet de l'image est parcouru par pas de 9 unités au plus (une aiguille à 1 250 u/s ne traverse plus une cible à 30 i/s)
      const fx = q.x + q.vx * dt, fy = q.y + q.vy * dt, n = Math.max(1, Math.ceil(Math.hypot(fx - q.x, fy - q.y) / 9));
      for (let k = 1; k <= n && q.on; k++) {
        const ax = q.x, ay = q.y; q.x = q.px + (fx - q.px) * k / n; q.y = q.py + (fy - q.py) * k / n;
        if (Monde.plein(q.x, q.y)) {
          const s = Monde.sol(q.x, ay - 4); if (s != null && ay <= s + 2) { q.y = s; Particules.gerbe(q.x, s, 3, 0, .6); }
          this.fin(q, false); break;
        }
        if (q.ami) {
          for (const e of Ennemis.actifs) {
            if (e.mort || e.intouchable) continue;
            const b = e.boite, cx = e.x, cy = e.y - b.h / 2;
            if (Math.abs(q.x - cx) < b.l / 2 + q.r && Math.abs(q.y - cy) < b.h / 2 + q.r && q.dernier !== e) {
              Ennemis.blesse(e, q.degats, Math.sign(q.vx) || 1, q.poussee, q);
              if (q.perce > 0) { q.perce--; q.dernier = e; Particules.impact(q.x, q.y, Math.atan2(-q.vy, -q.vx), q.col, 5); }
              else { this.fin(q, true); break; }
            }
          }
        } else if (J.vivant) {
          const h = J.boite();
          if (Math.abs(q.x - h.x) < h.l + q.r * .6 && Math.abs(q.y - h.y) < h.h + q.r * .6) {
            if (J.touche(q.degats, Math.sign(q.vx) || 1, q.rouge, q)) this.fin(q, true);
          }
        }
      }
    }
  },
  // tirs amis : sous les personnages ? non — tout au-dessus, les tirs ennemis en dernier (lisibilité)
  rendu(c, ami) {
    const D = Dessin, L = Lumiere;
    c.save(); c.lineCap = 'round';
    for (let i = 0; i < this.N; i++) {
      const q = this.p[i]; if (!q.on || q.ami !== ami) continue;
      if (q.def && q.def.dessineTir) { q.def.dessineTir(c, q); continue; }
      const v = Math.hypot(q.vx, q.vy) || 1, ux = q.vx / v, uy = q.vy / v;
      if (ami) {
        const lon = Math.min(26, v * .028) * Math.min(1, q.vie * 30 + .3);
        c.strokeStyle = D.ENCRE; c.lineWidth = q.r + 2.2; c.beginPath(); c.moveTo(q.x - ux * lon, q.y - uy * lon); c.lineTo(q.x, q.y); c.stroke();
        c.strokeStyle = q.col; c.lineWidth = q.r; c.stroke();
        c.strokeStyle = '#ffffff'; c.lineWidth = q.r * .45; c.beginPath(); c.moveTo(q.x - ux * lon * .55, q.y - uy * lon * .55); c.lineTo(q.x, q.y); c.stroke();
        L.halo(q.x - ux * lon * .3, q.y - uy * lon * .3, q.r * 4.2, q.col, .8);
      } else {
        // tir ennemi : boule à cœur clair, anneau sombre, traînée — bien plus gros que sa zone de collision
        const pu = 1 + .15 * Math.sin(q.vie * 30), r = q.r * pu;
        L.rayon(q.x - ux * r * 3.2, q.y - uy * r * 3.2, q.x, q.y, r * 1.1, q.col, .55, false);
        c.fillStyle = D.ENCRE; c.beginPath(); c.arc(q.x, q.y, r + 1.6, 0, 6.2832); c.fill();
        c.fillStyle = q.col; c.beginPath(); c.arc(q.x, q.y, r, 0, 6.2832); c.fill();
        c.fillStyle = '#fff6e0'; c.beginPath(); c.arc(q.x, q.y, r * .5, 0, 6.2832); c.fill();
        L.halo(q.x, q.y, r * 4.6, q.col, .95);
      }
    }
    c.restore();
  }
};
