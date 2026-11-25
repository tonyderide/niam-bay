'use strict';
// ───────── Banc d'essai des ennemis : planche (?planche=ennemis[&vue=2]) et missions de banc (?mission=banc&e=tireur,bouclier · ?mission=banc-boss) ─────────
// Planche : vue 1 = les six ennemis, au repos (haut) et pendant leur annonce (bas) ; vue 2 = le Contrôleur, quatre moments.
EN.CASES = [
  ['tireur', 'TIREUR', 'A · 35 PV', e => { e.etat = 'approche'; }, e => { e.etat = 'vise'; e.tEtat = .5; e.m.vise = 1; e.m.ang = .06; e.m.angV = .06; }, 'VISÉE 0,6 s'],
  ['bouclier', 'PORTE-BOUCLIER', 'A · 70 PV', e => { e.etat = 'avance'; }, e => { e.etat = 'arme'; e.tEtat = .4; e.m.charge = .85; e.m.bas = .5; }, 'ARMÉ 0,5 s'],
  ['belier', 'BÉLIER', 'C · 160 PV', e => { e.etat = 'rode'; }, e => { e.etat = 'gratte'; e.tEtat = .6; }, 'GRATTE 0,9 s'],
  ['bourdon', 'BOURDON', 'B · 15 PV', e => { e.etat = 'approche'; }, e => { e.etat = 'arme'; e.tEtat = .5; e.m.ang = .62; }, 'VERROU 0,7 s'],
  ['guetteur', 'GUETTEUR', 'B · 30 PV', e => { e.m.oeil = 0; e.m.vise = 0; }, e => { e.m.oeil = .8; e.m.vise = .12; }, 'ŒIL 0,6 s'],
  ['tourelle', 'TOURELLE', 'E · 60 PV', e => { e.etat = 'veille'; e.m.a = .25; }, e => { e.etat = 'verrou'; e.tEtat = .45; e.m.a = .2; }, 'VERROU 0,6 s']
];
EN.CASES_BOSS = [
  ['controleur', 'PHASE 1 · SALVE DE TICKETS', '', e => { const m = e.m; EN.poseBoss(e, 1, 'tickets', .5); m.ang = U.PI - .62; m.gueule = 1; }],
  ['controleur', 'POINÇON · COINCÉ (POINT FAIBLE)', '', e => { const m = e.m; EN.poseBoss(e, 1, 'coince', .6); m.ext = 59; m.trappe = 1; }],
  ['controleur', 'PHASE 2 · PINCE (RENVOYABLE)', '', e => { const m = e.m; EN.poseBoss(e, 2, 'pince', .6); m.ang = U.PI - .8; m.pince = 1; m.ouv = 1; m.orbe = .85; }],
  ['controleur', 'PHASE 3 · AU SOL, CHARGE', '', e => { const m = e.m; EN.poseBoss(e, 3, 'cvise', .5); m.gueule = 1; m.incl = .04; }]
];
EN.poseBoss = function (e, phase, etat, t) { const m = e.m; m.phase = phase; e.etat = etat; e.tEtat = t; m.rail = e.y - 84 * e.echelle; m.sol = e.y + 66; m.ext = 0; m.trappe = 0; m.pince = 0; m.ouv = 0; m.orbe = 0; m.gueule = 0; m.incl = 0; m.ang = U.PI / 2; };
EN.prepPlanche = function () {
  this.enPlanche = true; this.pl = [];
  const boss = U.params.vue === '2', L = boss ? this.CASES_BOSS : this.CASES;
  this.plBoss = boss;
  for (const k of L) {
    if (!Ennemis.liste[k[0]]) continue;
    for (let r = 0; r < (boss ? 1 : 2); r++) {
      const e = Ennemis.cree(k[0], 0, 0, { face: -1 });
      this.pl.push({ e, nom: k[1], info: k[2], pose: k[3 + r], etat: r ? k[5] : 'REPOS', rang: r });
    }
  }
  Ennemis.actifs.length = 0;
};
EN.renduPlanche = function (dt) {
  const c = Ecran.c, RS = Ecran.RS, L = Ecran.L, H = Ecran.H, boss = this.plBoss, ech = boss ? 1.12 : 1.5, D = Dessin;
  c.setTransform(RS, 0, 0, RS, 0, 0);
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#14122b'); g.addColorStop(.55, '#33284e'); g.addColorStop(1, '#6a4458'); c.fillStyle = g; c.fillRect(0, 0, L, H);
  const e0 = RS * ech; Lumiere.vue.x = 0; Lumiere.vue.y = 0; Lumiere.vue.e = e0;
  const n = boss ? this.pl.length : this.pl.length / 2, cl = L / Math.max(1, n) / ech, ch = H / (boss ? 1 : 2) / ech;
  c.setTransform(e0, 0, 0, e0, 0, 0);
  this.pl.forEach((p, i) => {
    const e = p.e, d = e.def, col = boss ? i : (i >> 1), lig = boss ? 0 : p.rang;
    const sy = (lig + 1) * ch - (boss ? 62 : 24);
    e.t += dt; e.x = (col + .5) * cl + (d.vol ? 0 : 4); e.y = d.vol ? sy - (boss ? 66 : 36) : sy; e.face = -1; e.vx = 0;
    if (boss && i === 3) e.y = sy;
    p.pose(e);
    c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(col * cl + 6, sy + .5, cl - 12, .6);
    c.fillStyle = 'rgba(10,8,26,.34)'; c.beginPath(); c.ellipse(e.x, sy + 2.5, d.boite.l * .8, 2.6, 0, 0, U.TAU); c.fill();
    const R = d.rayonDessin * e.echelle, cy = e.y - (d.vol ? 0 : 26 * e.echelle);
    Lumiere.silhouette(c, e.x, cy, R, p.rang || boss ? '#ffd0a0' : d.lisere, e.face, null, e._dessin, 1);
    if (d.lumiere) d.lumiere(e, Lumiere);
    D.texte(c, p.nom, (col + .5) * cl, sy + 9.5, { taille: boss ? 6.4 : 5.4, graisse: 700, esp: 1.3, couleur: 'rgba(240,247,255,.95)' });
    if (!boss) D.texte(c, p.rang ? 'ANNONCE · ' + p.etat : p.info, (col + .5) * cl, sy + 16.5, { taille: 4.2, graisse: 500, esp: 1, couleur: p.rang ? '#ffb060' : 'rgba(200,205,235,.7)' });
  });
  c.setTransform(e0, 0, 0, e0, 0, 0); Lumiere.rendu(c);
};
// Le moteur ne connaît que la planche du héros : on la remplace avant son démarrage (ce fichier est chargé avant 99-jeu.js).
addEventListener('load', () => {
  if (U.params.planche !== 'ennemis') return;
  Jeu.prepPlanche = () => EN.prepPlanche();
  Jeu.renduPlanche = dt => EN.renduPlanche(dt);
});

// ── missions de banc : un grand toit, les ennemis demandés par ?e=…, ou le boss ──
(function () {
  const P = U.params, noms = (P.e || 'tireur,bouclier,guetteur').split(','), ennemis = [];
  noms.forEach((id, i) => { const vol = id === 'guetteur' || id === 'bourdon'; ennemis.push(vol ? { type: id, x: 480 + i * 70, y: 170 - (i % 2) * 26, retard: i * .25 } : { type: id, x: 470 + i * 85, retard: i * .2 }); });
  Missions.def('banc', {
    nom: 'Banc des ennemis', lieu: 'Banc d\'essai · ennemis', decor: 'belleville', perso: 'solal', armes: ['moineau', 'parapluie'],
    sequences: [{ id: 'banc', longueur: 1500, depart: 120,
      terrain: [{ x: 0, l: 1500, deco: [['cheminee', 60], ['antenne', 980], ['citerne', 1250]] }],
      vagues: [{ id: 'v', quand: { debut: true }, verrou: !!P.verrou, ennemis }] }]
  });
  Missions.def('banc-boss', {
    nom: 'Banc du Contrôleur', lieu: 'Belleville · belvédère · 20 h 10', decor: 'belleville', perso: 'solal', armes: ['moineau', 'parapluie'],
    sequences: [{ id: 'boss', longueur: 1300, depart: 120,
      terrain: [{ x: 0, l: 1300, deco: [['cheminee', 40], ['antenne', 1220]] }],
      butin: [{ type: 'soin', x: 260, y: 250, valeur: 50 }],
      boss: { type: 'controleur', quand: { x: 330 }, x: 760, y: 120, nom: 'Le Contrôleur', options: Object.assign(P.bosspv ? { pv: +P.bosspv } : {}, P.phase ? { phase0: +P.phase } : {}) } }]
  });
})();

// Essais sans fenêtre : pendant l'avance rapide ?t, le navigateur headless n'a pas encore sa taille finale et l'arène se verrouille trop large.
// ?L=844 fige la largeur logique (captures seulement ; voir demandes/ennemis.md).
// ?L=844 est désormais géré par le moteur (01-ecran.js)
