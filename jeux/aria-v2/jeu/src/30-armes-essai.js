'use strict';
// ───────── Armes d'essai : Moineau (pistolet à rail) et Parapluie (fusil à dispersion) + la carabine des vigiles ─────────
Armes.def('moineau', {
  nom: 'Moineau', prise: 1, bouche: [14.5, -3.2], couleur: '#7ff2ff',
  degats: 12, cadence: 5, portee: 520, vitesse: 1050, chargeur: 15, recharge: .9, cone: .62,
  recul: 16, secousse: .045, poussee: 45, rayon: 3.4, son: 'tir',
  dessine(c, K) {
    const D = Dessin;
    c.beginPath(); c.moveTo(-2.3, -1.6); c.lineTo(2.7, -1.6); c.lineTo(1.5, 5.2); c.lineTo(-3.2, 4.5); c.closePath(); D.aplat(c, '#2b2742', 1.3);
    D.rrect(c, 9.5, -4.6, 5.6, 2.6, .8); D.aplat(c, '#2b2742', 1.2);
    D.forme(c, q => D.rrect(q, -3.8, -5.6, 15.5, 4.7, 1.3), '#eef1f8', '#a9afcb', 1.3, 0, -1.7);
    if (!D.eclair) { c.strokeStyle = '#7ff2ff'; c.lineWidth = 1.1; c.lineCap = 'round'; c.beginPath(); c.moveTo(-1.2, -3.3); c.lineTo(7.6, -3.3); c.stroke(); }
  },
  special: {
    nom: 'Coup de bec', charge: .6, recharge: 4,
    tir(o) {
      const K = o.K, b = K.bouche();
      Tirs.tire(b[0], b[1], o.ang, 1400, 90, true, { couleur: '#ffffff', rayon: 7, portee: 900, perce: 9, poussee: 220 });
      K.recul = 1.6; Particules.eclairBouche(b[0], b[1], o.ang, '#7ff2ff', 2.6); Particules.anneau(b[0], b[1], 26, '#bff8ff', .25);
      Monde.secousse(.34); Monde.coup(-Math.cos(o.ang) * 7, -Math.sin(o.ang) * 5); o.J.vx -= Math.cos(o.ang) * 150; Sons.joue('tirLourd');
    }
  }
});

Armes.def('parapluie', {
  nom: 'Parapluie', prise: 2, garde: 12, bouche: [24, -2.8], couleur: '#ffc46a',
  degats: 7, plombs: 10, dispersion: .52, cadence: 1.1, portee: 230, vitesse: 760, chargeur: 4, recharge: 1.2, cone: .75,
  recul: 110, secousse: .2, poussee: 60, rayon: 2.6, son: 'tirLourd',
  dessine(c, K) {
    const D = Dessin;
    c.beginPath(); c.moveTo(-3, -3.4); c.lineTo(-11.5, -1.8); c.lineTo(-11.8, 3); c.lineTo(-4, 1.4); c.closePath(); D.aplat(c, '#5a3d3a', 1.3);         // crosse
    c.beginPath(); c.moveTo(-1.8, -1); c.lineTo(2.4, -1); c.lineTo(1.2, 4.6); c.lineTo(-2.8, 4); c.closePath(); D.aplat(c, '#2b2742', 1.2);
    D.forme(c, q => D.rrect(q, -4.4, -5.6, 14, 5, 1.2), '#d9dcea', '#9a9fbd', 1.3, 0, -1.8);
    D.rrect(c, 9, -5, 15.5, 2.3, .9); D.aplat(c, '#35314d', 1.2); D.rrect(c, 9, -2.5, 12, 2.6, .9); D.aplat(c, '#5a3d3a', 1.2);
    if (!D.eclair) { c.fillStyle = '#ffc46a'; c.fillRect(-1, -4.3, 6.5, 1.2); }
  },
  special: {
    nom: 'Coup de vent', charge: .35, recharge: 6,
    // souffle court : repousse et étourdit devant soi, renvoie les tirs ennemis
    tir(o) {
      const J = o.J, f = J.face, x = J.x + f * 20, y = J.y - 30;
      for (const e of Ennemis.actifs) { if (e.mort) continue; const dx = (e.x - J.x) * f; if (dx > -10 && dx < 130 && Math.abs(e.y - e.boite.h / 2 - y) < 70) { Ennemis.blesse(e, 14, f, 380); e.sonne = .9; if (!e.def.vol) e.vy = -160, e.auSol = false, e.pf = null; } }
      for (const q of Tirs.p) if (q.on && !q.ami && (q.x - J.x) * f > -14 && (q.x - J.x) * f < 140 && Math.abs(q.y - y) < 70) { q.ami = true; q.vx = -q.vx * 1.4; q.vy = -q.vy * 1.4; q.col = '#bff8ff'; q.degats *= 3; q.vie = 0; q.dernier = null; J.jauge = Math.min(100, J.jauge + 3); }
      Particules.anneau(x + f * 30, y, 70, '#e8f6ff', .3); Particules.gerbe(x + f * 30, J.y, 12, f, 1.6); Particules.vapeur(x + f * 40, y, 8, '#cfe2ff');
      o.K.recul = 1.4; Monde.secousse(.3); Monde.coup(-f * 6, 0); Sons.joue('tirLourd');
    }
  }
});

// arme des vigiles (sert au dessin et à situer la bouche ; les dégâts sont dans la fiche de l'ennemi)
Armes.def('carabine', {
  nom: 'Carabine', prise: 2, garde: 11, bouche: [22, -2.6], couleur: '#ff8a2a',
  dessine(c, K) {
    const D = Dessin;
    c.beginPath(); c.moveTo(-3, -3.6); c.lineTo(-10.5, -2.6); c.lineTo(-10.8, 2.4); c.lineTo(-4, 1); c.closePath(); D.aplat(c, '#24212f', 1.3);
    c.beginPath(); c.moveTo(-1.8, -1); c.lineTo(2.2, -1); c.lineTo(1.2, 4.4); c.lineTo(-2.6, 3.8); c.closePath(); D.aplat(c, '#24212f', 1.2);
    D.forme(c, q => D.rrect(q, -4.4, -5.4, 18, 4.6, 1.1), '#4d485e', '#34303f', 1.3, 0, -1.6);
    D.rrect(c, 13, -4.5, 9.5, 2, .8); D.aplat(c, '#24212f', 1.2); D.rrect(c, 3, -1, 3, 5, 1); D.aplat(c, '#34303f', 1.1);
    if (!D.eclair) { c.fillStyle = '#ff6a3c'; c.fillRect(0, -4.2, 5, 1.1); }
  }
});
