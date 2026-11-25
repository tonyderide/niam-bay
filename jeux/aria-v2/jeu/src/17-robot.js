'use strict';
// ───────── Robot : joueur automatique pour les essais (?auto=1). Il écrit dans Entrees comme le ferait un pouce. ─────────
const Robot = {
  tenir: 0, tArme: 0, tEsq: 0, recul: 0, tSans: 0, tBloque: 0, tForce: 0,
  // ?maladroit=1 : le robot n'esquive jamais. ?maladroit=0.5 : « joueur moyen » — il est distrait la moitié du temps, par tranches de 0,8 s
  // (tirage fixe par tranche : reproductible). Les robots de mission (76, 77) posent la même question : Robot.rate().
  rate() {
    const p = +U.params.maladroit; if (!p) return false; if (p >= 1) return true;
    const k = Math.floor(Monde.t / .8) + 17 * (+U.params.graine || 0), h = Math.sin(k * 12.9898) * 43758.5453;
    return h - Math.floor(h) < p;
  },
  suivante(p, dir) {         // plateforme suivante dans le sens de la marche
    let m = null;
    let md = 0; for (const q of Monde.plateformes) { if (q === p) continue; if (dir > 0 ? q.x >= p.x + p.l - 2 : q.x + q.l <= p.x + 2) { const d = dir > 0 ? q.x : -(q.x + q.l); if (!m || d < md) { m = q; md = d; } } }
    return m;
  },
  maj(dt) {
    const E = Entrees, J = Joueur, a = J.arme(); E.robot = true;
    E.mx = 1; E.my = 0; E.special = false; this.tenir -= dt; this.tArme -= dt; this.tEsq -= dt;
    if (!J.vivant || Ecrans.pause() || Missions.finie) { E.mx = 0; E.saut = false; return; }
    // ennemi vivant le plus proche à l'écran
    let en = null, dm = 1e9;
    for (const e of Ennemis.actifs) { if (e.mort || !Monde.visible(e.x, 20)) continue; const d = Math.abs(e.x - J.x); if (d < dm) { dm = d; en = e; } }
    // impasse : planté 2 s sans cible à côté d'un ennemi qu'il ne peut pas viser (tourelle en veille sous un rebord…), il l'ignore 1,5 s et reprend sa route
    this.tBloque = J.auSol && Math.abs(J.vx) < 8 && !J.cible && !Monde.arene() ? this.tBloque + dt : 0; this.tForce -= dt;
    if (this.tBloque > 2) { this.tBloque = 0; this.tForce = 1.5; }
    if (this.tForce > 0 && en && !en.boss) en = null;
    if (en && a) {
      const dx = en.x - J.x, vol = en.def.vol, ideal = Math.min(vol ? 130 : 210, a.portee * .7);      // distance de combat selon la portée de l'arme
      E.mx = dm > Math.min(a.portee * .8, ideal + 60) ? Math.sign(dx) : (dm < ideal - 70 ? -Math.sign(dx) : 0);
      // un ennemi à l'écran mais aucune cible (mur, conteneur entre les deux) : on va le chercher au lieu d'attendre
      this.tSans = J.cible || en.boss || en.intouchable || vol ? 0 : this.tSans + dt; if (this.tSans > .7) E.mx = Math.sign(dx) || 1;
      if (vol && en.y < J.y - 90 && dm < 200) E.my = -1;                     // vise haut
      if (J.armes.length > 1 && this.tArme <= 0) { const veut = dm < 150 && !vol ? 1 : 0; if (veut !== J.iArme) { E.armeP = true; this.tArme = 1.2; } }
      if (en.pv > 80 && J.spe[J.iArme] <= 0) E.special = true;
      if (J.jauge >= 100 && (en.boss || Ennemis.vivants() >= 3)) E.surchargeP = true;
    }
    // projectile ennemi sur le point de toucher : esquive (ou saut si plus de charge)
    for (const q of Tirs.p) {
      if (!q.on || q.ami || this.rate()) continue;        // ?maladroit=1 : le robot n'esquive plus (pour voir blessures et mort)
      const dx = J.x - q.x, dy = (J.y - 28) - q.y, v = Math.hypot(q.vx, q.vy) || 1, t = (dx * q.vx + dy * q.vy) / (v * v);
      if (t < 0 || t > .17) continue;
      const mx = q.x + q.vx * t - J.x, my = q.y + q.vy * t - (J.y - 28);
      if (Math.abs(mx) < 16 && Math.abs(my) < 30 && this.tEsq <= 0) {
        if (J.esquives > 0 && (J.auSol || J.esqAir)) { E.esquiveP = true; this.tEsq = .3; this.dirEsq = 0; }
        else if (J.auSol) { E.sautP = true; this.tenir = .25; this.tEsq = .3; }
      }
    }
    // zones rouges au sol (poinçon, charge) : un saut tenu au dernier moment passe au-dessus
    if (typeof EN !== 'undefined' && EN.zones && !this.rate()) for (const z of EN.zones) {
      if (!z.on || !(z.degats > 0)) continue;
      const reste = z.duree - z.t;
      if (reste < .3 && reste > 0 && Math.abs(J.x - z.x) < z.rx + 30) { if (J.auSol) E.sautP = true; else if (J.vy > 0 && J.sautsAir > 0 && J.y > z.y - 60) E.sautP = true; this.tenir = Math.max(this.tenir, reste + .12); }
    }
    // cercle rouge au sol (poinçon) : en sortir à pied, par le côté qui a de la place ; esquive si le temps manque
    if (typeof EN !== 'undefined' && EN.zones && !this.rate()) for (const z of EN.zones) {
      if (!z.on || z.bande || Math.abs(J.x - z.x) > z.rx + 24) continue;
      let dir = J.x >= z.x ? 1 : -1;
      if (Monde.arene()) { const g = Monde.minX + J.R.margeArene + 6, d = Monde.maxX - J.R.margeAreneD - 6; if ((dir < 0 && z.x - z.rx - 26 < g) || (dir > 0 && z.x + z.rx + 26 > d)) dir = -dir; }
      E.mx = dir; if (z.duree - z.t < .32 && J.esquives > 0 && J.etat === '' && this.tEsq <= 0) { E.esquiveP = true; this.tEsq = .3; }
    }
    // acculé au bord d'une arène par un ennemi au contact (porte-bouclier qui cogne) : passer par-dessus plutôt que mourir contre le mur invisible
    if (en && !en.def.vol && !en.boss && J.auSol && Monde.arene() && Math.abs(en.x - J.x) < 52 && !this.rate()) {
      if (J.x - Monde.minX < J.R.margeArene + 14 && en.x > J.x) { E.sautP = true; this.tenir = .55; E.mx = 1; }      // bord gauche seulement (à droite, la marge de 160 laisse la place de reculer)
    }
    // perché au-dessus d'un ennemi qu'il ne peut pas viser (étagère, passerelle) : il descend vers lui au lieu d'attendre au bord
    this.tPerche = J.auSol && J.pf && !J.cible && en && !en.def.vol && en.y - J.y > 40 && Math.abs(en.x - J.x) < 320 ? (this.tPerche || 0) + dt : 0;
    if (this.tPerche > 1.2) { this.tPerche = 0; this.tDesc = .9; this.dDesc = en.x < J.x ? -1 : 1; }
    if (this.tDesc > 0) {
      this.tDesc -= dt; E.mx = this.dDesc;
      if (J.auSol && J.pf && J.pf.fine) { E.my = 1; E.sautP = true; }          // passerelle fine : bas + SAUT la traverse
      return this.finit(E, J, dt);
    }
    // bords, vides et murs
    const p = J.pf;
    if (J.auSol && p) {
      const dir = E.mx || (E.esquiveP ? J.sens : 0);
      if (dir) {
        const bord = dir > 0 ? p.x + p.l - J.x : J.x - p.x, marche = E.mx > 0 && !en;
        if (E.esquiveP && bord < 150) { E.mx = -dir; }                         // n'esquive pas vers le vide
        else if (bord < 14) { if (dir > 0 && (!en || Math.abs(en.x - J.x) > 260) && this.suivante(p, 1)) { E.sautP = true; this.tenir = .7; E.mx = 1; } else if (!E.esquiveP) E.mx = 0; }
      }
      if (J.mur && E.mx === J.mur) { E.sautP = true; this.tenir = .6; }
    } else if (!J.auSol) {
      E.mx = E.mx || 1;
      const dessous = Monde.solSous(J.x + J.vx * .12, J.y - 2);
      if (J.vy > 80 && !dessous && J.sautsAir > 0) { E.sautP = true; this.tenir = .6; }
      if (J.mur && J.sautsAir > 0 && J.vy > -100) { E.sautP = true; this.tenir = .6; }
      if (!dessous && E.mx < 0) E.mx = 1;
    }
    this.finit(E, J, dt);
  },
  finit(E, J, dt) {
    E.saut = this.tenir > 0;
    const m = Missions.m; if (m && m.robot) m.robot(E, J, dt);          // dangers propres à la mission (obstacles, passes d'un boss…)
  }
};
