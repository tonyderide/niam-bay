'use strict';
// ───────── Ennemis d'essai : le Tireur (vigile, humanoïde sur le squelette commun) et le Guetteur (drone, dessin libre) ─────────
Ennemis.def('tireur', {
  nom: 'Tireur', famille: 'A', pv: 35, perso: 'vigile', arme: 'carabine', boite: { l: 20, h: 54 }, vitesse: 95, score: 100, ferraille: 4,
  init(e) { e.etat = 'approche'; e.m.attente = .5 + U.r() * .8; },
  // approche → vise (annonce orange 0,6 s) → rafale de 3 → repos
  ia(e, dt, o) {
    const m = e.m, d = Math.abs(o.dx(e)); e.tEtat += dt;
    if (e.etat === 'approche') {
      o.regarde(e); e.tire = false; m.attente -= dt;
      if (d > 330 || !Monde.visible(e.x, -16)) o.marche(e, e.face, e.def.vitesse, dt); else if (d < 170) o.marche(e, -e.face, e.def.vitesse * .8, dt); else o.freine(e, dt);
      if (m.attente <= 0 && o.peutAttaquer(e) && d < 440 && Math.abs(o.dy(e)) < 170) { e.etat = 'vise'; e.tEtat = 0; Sons.joue('alerte'); }
    } else if (e.etat === 'vise') {
      o.freine(e, dt); e.tire = true;
      if (e.tEtat < .42) { o.regarde(e); m.ang = o.angle(e); }           // la visée se fige avant le tir : on peut la lire et l'esquiver
      e.visee = o.viseeLocale(e, m.ang); o.annonce(e, m.ang, e.tEtat / .6);
      if (e.tEtat >= .6) { e.etat = 'rafale'; e.tEtat = 0; m.n = 3; m.c = 0; }
    } else if (e.etat === 'rafale') {
      o.freine(e, dt); e.tire = true; m.c -= dt;
      if (m.c <= 0 && m.n > 0) { o.tire(e, m.ang + (U.r() - .5) * .05, { vitesse: 310, degats: 8, couleur: '#ff8a2a', rayon: 4.6, portee: 600 }); m.n--; m.c = .13; }
      if (m.n <= 0 && e.tEtat > .55) { e.etat = 'approche'; e.tEtat = 0; m.attente = 1.3 + U.r() * .7; }
    }
  },
  surCoup(e) { if (e.etat === 'approche') e.m.attente = Math.min(e.m.attente, .5); }
});

Ennemis.def('guetteur', {
  nom: 'Guetteur', famille: 'B', pv: 30, vol: true, boite: { l: 30, h: 20 }, masse: .7, score: 80, ferraille: 3, explose: 1, rayonDessin: 34,
  init(e) { e.m.cote = e.x > Joueur.x ? 1 : -1; e.m.attente = 1 + U.r(); e.m.oeil = 0; e.m.h = 84 + U.r() * 34; },
  // plane au-dessus du joueur, annonce par l'œil qui s'allume (0,6 s), puis tire une boule lente
  ia(e, dt, o) {
    const m = e.m, J = Joueur, gros = e.boss;
    if (gros && e.t % 6 < dt) m.cote = -m.cote;
    const cx = J.x + m.cote * (gros ? 170 : 150), cy = Monde.cam.sol - m.h * (gros ? .9 : 1) + Math.sin(e.t * 2.1) * 8;
    e.vx = U.vers(e.vx, U.borne((cx - e.x) * 2.2, -170, 170), 3, dt); e.vy = U.vers(e.vy, U.borne((cy - e.y) * 3, -140, 140), 4, dt);
    o.regarde(e); m.attente -= dt;
    if (m.vise > 0) {
      m.vise -= dt; m.oeil = 1 - m.vise / .6;
      if (m.vise <= 0) {
        const a = o.angle(e), r = { vitesse: gros ? 230 : 180, degats: 12, couleur: '#ff8a2a', rayon: gros ? 6 : 5.2, portee: 700 };
        if (gros) { for (let i = -1; i <= 1; i++) o.tire(e, a + i * .22, r); } else o.tire(e, a, r);
        m.attente = gros ? 1.5 : 2.1; m.oeil = 0;
      }
    } else if (m.attente <= 0 && o.peutAttaquer(e)) { m.vise = .6; Sons.joue('alerte'); }
  },
  dessine(c, e) {
    const D = Dessin, t = e.t, s = e.echelle; D.eclair = e.eclair > 0; D.cote = 1;
    c.save(); c.translate(e.x, e.y - e.boite.h / 2); c.scale(s * e.face, s); c.rotate(U.borne(e.vx * e.face * .0016, -.3, .3));
    // bras et rotors
    for (const k of [-1, 1]) {
      D.membre(c, [k * 7, -3, k * 16, -7], 2.6, '#2b2839', '#4d485e', 1.3);
      c.globalAlpha = .55; D.ovale(c, k * 16, -9, 9 + Math.sin(t * 60 + k) * 1.5, 1.5, 0); c.fillStyle = D.T('#cfd6ff'); c.fill(); c.globalAlpha = 1;
      D.rrect(c, k * 16 - 1.6, -9.5, 3.2, 4, 1); D.aplat(c, '#24212f', 1.1);
    }
    // corps
    D.forme(c, q => { q.beginPath(); q.moveTo(-11, -4); q.quadraticCurveTo(-10, -9, 0, -9); q.quadraticCurveTo(11, -9, 12.5, -3); q.quadraticCurveTo(13, 3, 6, 6); q.lineTo(-6, 6.5); q.quadraticCurveTo(-12, 3, -11, -4); q.closePath(); }, '#4d485e', '#2b2839', 1.5, 2, -2);
    if (!D.eclair) { c.fillStyle = '#ff6a3c'; c.fillRect(-9.5, -1, 5.5, 1.4); c.strokeStyle = '#24212f'; c.lineWidth = .9; c.beginPath(); c.moveTo(-3, -8.5); c.lineTo(-4.5, 6); c.stroke(); }
    // œil
    D.disque(c, 5.5, -.5, 4.6); D.aplat(c, '#17141f', 1.3);
    D.disque(c, 6, -.5, 2.6 + e.m.oeil * 1); c.fillStyle = D.T(e.m.oeil > 0 ? U.teinte('#ff6a3c', '#fff2c0', e.m.oeil) : '#ff6a3c'); c.fill();
    // antenne et canon ventral
    D.membre(c, [-6, -8, -9, -14], 1, '#24212f', null, .8);
    D.rrect(c, 1, 5, 7, 3.4, 1.2); D.aplat(c, '#24212f', 1.2);
    c.restore(); D.eclair = false;
  },
  // lumières propres : œil, et faisceau de recherche vers le sol
  lumiere(e, L) {
    if (e.mort) return;
    const s = e.echelle, ox = e.x + e.face * 6 * s, oy = e.y - e.boite.h / 2 - .5 * s, o = e.m.oeil || 0;
    L.halo(ox, oy, (9 + o * 16) * s, o > 0 ? '#ffb060' : '#ff5a36', .75 + o * .25);
    const sol = Monde.cam.sol, bx = e.x + e.face * 40 + Math.sin(e.t * 1.3) * 30;
    L.rayon(ox, oy + 4, bx, sol, 5 * s, '#ff7a4a', .09, false); Decors.refletLumiere(bx, sol - 2, 26 * s, '#ff7a4a', .5);
  }
});
