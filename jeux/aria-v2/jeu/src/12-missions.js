'use strict';
// ───────── Missions : registre + déroulé (séquences : terrain, vagues, dialogues, événements, boss, reprise) ─────────
// Missions.def(id, {…}) — format complet dans ARCHITECTURE.md
const Missions = {
  liste: {},
  m: null, seqs: [], i: 0, finie: false, tFin: 0, t: 0, longueur: 0,
  def(id, d) { d.id = id; return this.liste[id] = d; },
  lance(id) {
    const m = this.liste[id]; if (!m) { U.erreur('Mission inconnue : ' + id); return false; }
    this.m = m; this.seqs = []; this.i = 0; this.finie = false; this.tFin = 0; this.t = 0;
    Monde.reset(); Ennemis.vide(); Tirs.vide(); Butin.vide(); Particules.vide();
    let x0 = 0, n = 0;
    for (const s of m.sequences) {
      const S = { def: s, x0, x1: x0 + s.longueur, t: 0, items: [], vagues: {}, bossVu: false, bossMort: !s.boss, boss: null };
      for (const p of (s.terrain || [])) Monde.plateformes.push({ x: x0 + p.x, y: p.y == null ? Monde.SOL : p.y, l: p.l, fine: !!p.fine, deco: p.deco || null, style: p.style || null, graine: 1000 + (n++) * 37, tampon: null });
      for (const v of (s.vagues || [])) S.items.push({ sorte: 'vague', d: v, fait: false });
      for (const v of (s.dialogues || [])) S.items.push({ sorte: 'dialogue', d: v, fait: false });
      for (const v of (s.evenements || [])) S.items.push({ sorte: 'evenement', d: v, fait: false });
      for (const v of (s.butin || [])) S.items.push({ sorte: 'butin', d: v, fait: false });
      if (s.boss) S.items.push({ sorte: 'boss', d: s.boss, fait: false });
      this.seqs.push(S); x0 += s.longueur;
    }
    this.longueur = x0; Monde.minX = 0; Monde.maxX = x0;
    Decors.charge(m.decor);
    const d = this.depart(0);
    Joueur.nouveau(m.perso || 'solal', m.armes || [], d.x, d.y);
    Interface.reset(); Sons.musique(m.musique || null);
    return true;
  },
  seq() { return this.seqs[this.i]; },
  // point de reprise de la séquence k
  depart(k) {
    const S = this.seqs[k], x = S.x0 + (S.def.depart == null ? 50 : S.def.depart), p = Monde.solSous(x, -9999);
    return { x, y: p ? p.y : Monde.SOL };
  },
  ok(q, S) {
    if (!q || q.debut) return true;
    if (q.x != null) return Joueur.x - S.x0 >= q.x;
    if (q.t != null) return S.t >= q.t;
    if (q.vague != null) { const v = S.vagues[q.vague]; return !!(v && v.finie); }
    if (q.boss) return S.bossVu && S.bossMort;
    return false;
  },
  // place un ennemi décrit par {type, x, y, cote, retard, options}
  place(S, en, tag, boss) {
    const d = Ennemis.liste[en.type]; if (!d) { U.erreur('Ennemi inconnu : ' + en.type); return null; }
    const C = Monde.cam, lv = Monde.largeurVue();
    let x = en.x != null ? S.x0 + en.x : (en.cote === 'gauche' ? C.x - 30 : C.x + lv + 30), y = en.y;
    if (y == null) {
      if (d.vol) y = Monde.cam.sol - 120;
      else {
        // marcheur : posé sur le toit hors champ ; si le toit s'arrête avant, il est largué depuis le haut de l'écran, dans le champ
        const p = Monde.solSous(x, -9999) || Monde.solSous(Joueur.x, -9999); y = p ? p.y : Monde.SOL;
        if (p) { const nx = U.borne(x, p.x + 14, p.x + p.l - 14); if (nx !== x && en.x == null) { x = U.borne(nx, C.x + 24, C.x + lv - 24); y = C.y - 30; } else x = nx; }
      }
    }
    const o = Object.assign({ vague: tag, boss: !!boss, face: x > Joueur.x ? -1 : 1 }, en.options || {});
    return Ennemis.cree(en.type, x, y, o);
  },
  maj(dt) {
    if (!this.m || this.finie) { if (this.finie) this.tFin += dt; return; }
    const S = this.seq(), J = Joueur; S.t += dt; this.t += dt;
    let verrou = false;
    for (const it of S.items) {
      const d = it.d;
      if (!it.fait && this.ok(d.quand, S)) {
        it.fait = true;
        if (it.sorte === 'dialogue') Interface.dit(d.qui || 'ARIA', d.texte, d.duree);
        else if (it.sorte === 'evenement') d.fait(this, S);
        else if (it.sorte === 'butin') Butin.cree(d.type || 'ferraille', S.x0 + d.x, d.y == null ? Monde.SOL - 40 : d.y, d.valeur || 5, 0, 0);
        else if (it.sorte === 'vague') { it.tag = S.def.id + ':' + d.id; it.t = 0; it.reste = (d.ennemis || []).slice(); S.vagues[d.id] = it; it.finie = false; if (d.verrou) { it.camX = Monde.cam.x; } Sons.joue('vague'); }
        else if (it.sorte === 'boss') { S.boss = this.place(S, d, S.def.id + ':boss', true); S.bossVu = true; it.camX = Monde.cam.x; Interface.boss(S.boss, d.nom || S.boss.def.nom); Sons.joue('boss'); }
      }
      if (it.fait && it.sorte === 'vague' && !it.finie) {
        it.t += dt;
        for (let k = it.reste.length - 1; k >= 0; k--) if ((it.reste[k].retard || 0) <= it.t) { this.place(S, it.reste[k], it.tag, false); it.reste.splice(k, 1); }
        if (!it.reste.length && Ennemis.vivants(it.tag) === 0) { it.finie = true; if (d.verrou) Interface.avance(); }
        else if (d.verrou) { verrou = true; Monde.minX = Math.max(0, it.camX); Monde.maxX = it.camX + Monde.largeurVue(); }
      }
      if (it.fait && it.sorte === 'boss' && !S.bossMort) {
        if (S.boss && S.boss.mort) { S.bossMort = true; Interface.avance(); Monde.ralenti(.3, .9); }
        else { verrou = true; Monde.minX = Math.max(0, it.camX); Monde.maxX = it.camX + Monde.largeurVue(); }
      }
    }
    if (!verrou) { Monde.minX = 0; Monde.maxX = this.longueur; }
    // passage à la séquence suivante
    let libre = S.bossMort;
    for (const it of S.items) if (it.sorte === 'vague' && it.d.verrou && !(it.fait && it.finie)) libre = false;
    if (libre && J.x >= S.x1 - (this.i === this.seqs.length - 1 ? 220 : 0) && J.vivant) {
      if (this.i < this.seqs.length - 1) { this.i++; Interface.sequence(this.i, this.seqs.length); Sons.joue('reprise'); }
      else { this.finie = true; Sons.joue('victoire'); Ecrans.ouvre('fin', this.bilan()); }
    }
  },
  // après une mort : on rejoue la séquence en cours
  reprend() {
    const S = this.seq(); S.t = 0; S.vagues = {}; S.bossVu = false; S.bossMort = !S.def.boss; S.boss = null;
    for (const it of S.items) if (it.sorte !== 'dialogue' && it.sorte !== 'butin') it.fait = false;
    Ennemis.vide(); Tirs.vide(); Butin.vide(); Monde.minX = 0; Monde.maxX = this.longueur;
    const d = this.depart(this.i); Joueur.ressuscite(d.x, d.y); Interface.boss(null);
  },
  bilan() {
    const J = Joueur;
    return { mission: this.m.id, nom: this.m.nom, temps: this.t, score: J.score, ferraille: J.ferraille, morts: J.stats.morts, pvPerdus: J.stats.pvPerdus, comboMax: J.stats.comboMax, esquivesParfaites: J.stats.esquivesParfaites, elimines: J.stats.elimines };
  }
};
