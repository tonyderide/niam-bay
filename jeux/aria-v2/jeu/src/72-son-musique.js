'use strict';
// ───────── Musique adaptative : séquenceur pas à pas (doubles croches), couches qui entrent selon l'intensité. ─────────
// Thèmes : 'toits' (mission 1), 'boss', 'menu'. Motif d'ARIA (la-ré-fa-mi) commun aux trois et à sa voix.
// Un thème = { bpm, accords (un par mesure), couches: [{ seuil, plein, echo, joue(L, d, t, s, m, tour, A) }] }
//   s = pas dans la mesure (0…15), m = mesure (0…7), A = accord { b: basse midi, n: notes midi }.
// L'intensité (0…1) vient du jeu : ennemis vivants, tirs ennemis, vie basse, vie du boss.
const Musique = {
  THEMES: {}, voulue: null, L: null, intensite: 0, cible: 0, horloge: null, tSting: -9, tCoeur: 0, compte: null,

  // ── instruments ──
  caisse(B, d, t, v) { Sono.ton(B, d, 'sine', t, .2, 155, 44, v, .002); Sono.ton(B, d, 'triangle', t, .03, 900, 200, v * .35, .001); },
  claque(B, d, t, v) { Sono.souffle(B, d, t, .15, 'bandpass', 1900, 1500, .9, v, .001); Sono.ton(B, d, 'triangle', t, .09, 210, 150, v * .5, .001); },
  charley(B, d, t, v, ouvert) { Sono.souffle(B, d, t, ouvert ? .2 : .04, 'highpass', 7200, 0, .8, v, .001); },
  basse(B, d, t, m, dur, v, ouv) {
    const f = Sono.hz(m);
    Sono.tenue(B, d, t, dur, 'sawtooth', f, 7, 'lowpass', 380 + 1600 * ouv, 240, 3, v, .006, .05);
    Sono.ton(B, d, 'square', t, dur + .04, f * 2, 0, v * .22, .004);       // harmonique : la basse doit rester audible sur un téléphone
  },
  pince(B, d, t, m, v, ouv) { Sono.tenue(B, d, t, .05, 'square', Sono.hz(m), 6, 'lowpass', 1400 + 3600 * ouv, 500, 2.5, v, .003, .12); },
  nappe(B, d, t, notes, dur, v, ouv) {
    const f = Musique._f; f.length = 0; for (let i = 0; i < notes.length; i++) f.push(Sono.hz(notes[i]));
    Sono.tenue(B, d, t, dur - .5, 'sawtooth', f, 9, 'lowpass', 420 + 500 * ouv, 900 + 900 * ouv, .6, v, .9, 1.4);
  },
  cloche(B, d, t, m, v) { const f = Sono.hz(m); Sono.fm(B, d, t, 1.5, f, 2, .55, v, .004); Sono.ton(B, d, 'sine', t, .9, f * 2.76, 0, v * .12, .003); },
  solo(B, d, t, m, dur, v) {
    const f = Sono.hz(m);
    Sono.tenue(B, d, t, dur, 'sawtooth', f, 11, 'lowpass', 2600, 1300, 2, v, .015, .12);
    Sono.ton(B, d, 'square', t, dur + .08, f / 2, 0, v * .25, .01);
  },
  montee(B, d, t, dur, v) { Sono.souffle(B, d, t, dur, 'bandpass', 500, 6000, 2, v, dur * .92); },
  _f: [],

  // ── écriture ──
  accord(pc, q) {
    const I = { m: [0, 3, 7, 10], M: [0, 4, 7, 11], 7: [0, 4, 7, 10], s: [0, 5, 7, 10], 5: [0, 7, 12, 19] }[q];
    const b = 36 + ((pc + 12 - 0) % 12 > 7 ? pc - 12 : pc);          // basse entre sol1 et sol2
    return { b, n: I.map(i => 60 + pc + i - (pc > 7 ? 12 : 0)) };
  },
  def(nom, th) { th.nom = nom; th.A = th.accords.map(a => this.accord(a[0], a[1])); th.pas = 60 / th.bpm / 4; return this.THEMES[nom] = th; },

  // ── lecteur : un thème en cours sur un banc ──
  cree(B, nom, t0) {
    const th = this.THEMES[nom], c = B.c;
    // banc dérivé : la musique compte ses propres voix, pour ne pas faire taire les effets discrets quand elle est dense
    const BM = Object.create(B); BM.n = 0; BM.moins = function () { BM.n--; };
    const L = { th, B: BM, i: 0, t: t0, niv: [], cg: [], notes: [] };
    L.g = c.createGain(); L.sortie = c.createGain(); L.sortie.gain.value = .3; L.g.connect(L.sortie); L.sortie.connect(B.filtreMus);
    L.echo = c.createDelay(1); L.echo.delayTime.value = th.pas * 3;
    const re = c.createGain(), fe = c.createBiquadFilter(); re.gain.value = .36; fe.type = 'lowpass'; fe.frequency.value = 2600;
    L.echo.connect(fe); fe.connect(re); re.connect(L.echo); fe.connect(L.g);
    for (let k = 0; k < th.couches.length; k++) {
      const g = c.createGain(); g.gain.value = 0; g.connect(L.g); L.cg.push(g); L.niv.push(0); L.notes.push(0);
      if (th.couches[k].echo) { const e = c.createGain(); e.gain.value = th.couches[k].echo; g.connect(e); e.connect(L.echo); }
    }
    return L;
  },
  // niveau de chaque couche pour une intensité donnée
  niveaux(L, x, t, tau) {
    for (let k = 0; k < L.cg.length; k++) {
      const C = L.th.couches[k];
      let v = Math.max(0, Math.min(1, (x - C.seuil) / Math.max(.001, C.plein - C.seuil)));
      if (C.seuil <= 0) v = 1;
      if (C.cede) v *= 1 - C.cede * x;
      L.niv[k] = v;
      if (tau) L.cg[k].gain.setTargetAtTime(v * (C.v || 1), t, tau); else L.cg[k].gain.setValueAtTime(v * (C.v || 1), t);
    }
  },
  // programme tous les pas jusqu'à la date donnée
  planifie(L, jusqua) {
    const th = L.th, n = th.A.length * 16;
    while (L.t < jusqua) {
      const s = L.i % 16, m = Math.floor(L.i / 16) % th.A.length, tour = Math.floor(L.i / n);
      for (let k = 0; k < th.couches.length; k++) if (L.niv[k] > .02) { const av = L.B.n; th.couches[k].joue(L, L.cg[k], L.t, s, m, tour, th.A[m]); L.notes[k] += L.B.n > av ? 1 : 0; }
      L.i++; L.t += th.pas;
    }
  },

  // ── pilotage en direct ──
  demande(nom) { this.voulue = nom || null; },
  lance() { if (!this.horloge) this.horloge = setInterval(() => { try { this.tic(); } catch (e) { Sono.erreurs++; } }, 90); },
  // thème et intensité voulus par l'état du jeu (lecture seule ; tout est protégé : le son ne doit jamais casser le jeu)
  etat() {
    const E = this._e || (this._e = { theme: null, x: 0, sourd: false, pv: 100, vivant: true });
    E.theme = this.voulue ? (this.THEMES[this.voulue] ? this.voulue : 'toits') : null; E.x = 0; E.sourd = false; E.pv = 100; E.vivant = true;
    try {
      // écrans : menus → thème du menu ; pause ou mort (même avec les options par-dessus) → musique de mission étouffée ; rideau → on ne change rien
      const pile = Ecrans.pile; let id = '', enJeu = false;
      for (let i = 0; i < pile.length; i++) { id = String(pile[i].d.id); if (id === 'pause' || id === 'mort') enJeu = true; }
      if (id === 'rideau') { E.theme = this.L ? this.L.th.nom : E.theme; E.x = this.intensite; return E; }
      if (!enJeu && /^(titre|menu|carte|atelier|garderobe|collection|options|planque|arsenal|fin)/.test(id)) { E.theme = 'menu'; E.x = .5; return E; }
      if (id) E.sourd = true;
      let n = 0, boss = null;
      for (const e of Ennemis.actifs) if (!e.mort) { n++; if (e.boss) boss = e; }
      let te = 0; for (const q of Tirs.p) if (q.on && !q.ami) te++;
      E.pv = Joueur.pv; E.vivant = Joueur.vivant !== false;
      if (!E.vivant) E.sourd = true;
      if (!E.theme) return E;
      if (boss) { E.theme = 'boss'; E.x = .3 + .7 * (1 - Math.max(0, boss.pv) / (boss.pvMax || 1)); }
      else E.x = Math.min(1, n * .2 + te * .03 + (n && E.pv < 30 ? .15 : 0));
    } catch (e) { /* moteur absent (banc de mesure) : on garde la demande telle quelle */ }
    return E;
  },
  tic() {
    const B = Sono.B; if (!B || !Sono.pret || B.c.state !== 'running') return;
    const t = B.c.currentTime, E = this.etat(), dt = .09;
    Sono.synchro();
    // l'intensité monte vite, redescend lentement : un combat ne retombe pas entre deux ennemis
    this.cible = E.x;
    this.intensite += (E.x - this.intensite) * (E.x > this.intensite ? dt / .7 : dt / 4.5);
    const attente = t < this.tSting;                                  // une virgule (victoire, mort) joue seule
    const nom = attente ? null : E.theme;
    if ((this.L ? this.L.th.nom : null) !== nom) {
      if (this.L) { const g = this.L.g; g.gain.setTargetAtTime(0, t, .25); setTimeout(() => { try { g.disconnect(); } catch (e) { /* rien */ } }, 2500); this.L = null; }
      if (nom) { this.L = this.cree(B, nom, t + .12); this.L.g.gain.setValueAtTime(0, t); this.L.g.gain.setTargetAtTime(1, t, .4); if (nom === 'boss') this.intensite = Math.max(this.intensite, E.x); }
    }
    if (this.L) {
      if (this.L.t < t + .02) this.L.t = t + .06;                     // minuterie en retard (onglet ralenti) : on recale
      this.niveaux(this.L, this.intensite, t, .5);
      this.planifie(this.L, t + .4);
    }
    // filtre général de la musique : feutré en exploration, ouvert en combat, étouffé en pause ou à terre
    const x = this.intensite;
    B.filtreMus.frequency.setTargetAtTime(E.sourd ? 520 : 3200 + 14000 * x * x, t, E.sourd ? .12 : .5);
    // battement de cœur sous 25 PV
    if (E.vivant && E.pv < 25 && !E.sourd && nom && nom !== 'menu' && t > this.tCoeur) { this.tCoeur = t + .82; Sono.joue('coeur'); }
  },
  // appelée par les effets 'victoire' et 'mort' : la musique s'efface le temps de la virgule
  virgule(s) { if (Sono.B) this.tSting = Sono.B.c.currentTime + s; },

  // ── rendu hors ligne d'un thème à intensité fixe (mesures) ──
  rendu(B, nom, x, duree) {
    const L = this.cree(B, nom, .05);
    this.niveaux(L, x, 0, 0);
    B.filtreMus.frequency.value = 3200 + 14000 * x * x;
    this.planifie(L, duree);
    return L;
  }
};

(function () {
  const M = Musique;
  const P = (motif, s) => motif.charCodeAt(s) !== 46;                 // '.' = silence
  const joueLigne = (ligne, s, f) => { for (let i = 0; i < ligne.length; i += 3) if (ligne[i] === s) f(ligne[i + 1], ligne[i + 2]); };

  // ══ « toits » — mission 1, Belleville sous la pluie. Ré mineur, 108 à la noire. ══
  // Rém | Rém | Si♭ | Si♭ | Solm | Solm | La sus | La7
  // mélodie (pas, note midi, durée en pas), une ligne par mesure
  const CHANT = [
    [0, 74, 6, 6, 77, 2, 8, 81, 6, 14, 79, 2], [0, 77, 4, 4, 76, 4, 8, 74, 8],
    [0, 74, 6, 6, 77, 2, 8, 82, 6, 14, 81, 2], [0, 77, 8, 8, 74, 4, 12, 72, 4],
    [0, 70, 6, 6, 74, 2, 8, 79, 6, 14, 77, 2], [0, 74, 4, 4, 72, 4, 8, 70, 8],
    [0, 69, 4, 4, 74, 4, 8, 76, 4, 12, 81, 4], [0, 79, 4, 4, 76, 4, 8, 73, 8]
  ];
  const MONTE = [0, 1, 2, 3, 2, 1, 2, 3], DESCEND = [3, 2, 1, 0, 1, 2, 3, 2], BOSS_ARP = [0, 2, 1, 3, 2, 0, 3, 1], MENU_ARP = [0, 1, 2, 3, 2, 1, 0, 2];
  // motif d'ARIA aux cloches : la-ré-fa-mi, puis ses réponses
  const ARIA = [
    [0, 69, 0, 6, 74, 0, 12, 77, 0], [4, 76, 0], [0, 77, 0, 6, 74, 0, 12, 70, 0], [4, 72, 0],
    [0, 74, 0, 6, 79, 0, 12, 82, 0], [4, 81, 0], [0, 76, 0, 6, 74, 0, 12, 73, 0], [4, 69, 0]
  ];
  M.def('toits', {
    bpm: 108,
    accords: [[2, 'm'], [2, 'm'], [10, 'M'], [10, 'M'], [7, 'm'], [7, 'm'], [9, 's'], [9, 7]],
    couches: [
      // 0 — nappe, basse tenue, cloches d'ARIA : toujours là ; s'efface un peu quand le combat monte
      { seuil: 0, plein: 0, echo: .5, cede: .45, v: 1, joue(L, d, t, s, m, tour, A) {
        const B = L.B;
        if (s === 0 && m % 2 === 0) { M.nappe(B, d, t, A.n, L.th.pas * 32, .11, 0); Sono.ton(B, d, 'sine', t, L.th.pas * 30, Sono.hz(A.b), 0, .3, .4); Sono.ton(B, d, 'triangle', t, L.th.pas * 26, Sono.hz(A.b + 12), 0, .1, .5); }
        if (s === 0 && m === 6) M.nappe(B, d, t + L.th.pas * 16, L.th.A[7].n, L.th.pas * 16, .08, .3);
        joueLigne(ARIA[m], s, n => M.cloche(B, d, t, n + 12, .16));
      } },
      // 1 — le pouls : basse en croches, grosse caisse, charleston à contretemps
      { seuil: .08, plein: .3, v: 1, joue(L, d, t, s, m, tour, A) {
        const B = L.B;
        if (P('x.x.x.x.x.x.x.xx', s)) M.basse(B, d, t, A.b + (s === 6 || s === 14 ? 12 : s === 15 ? 7 : 0), L.th.pas * 1.3, .5, s % 4 === 0 ? .5 : .25);
        if (P('x.........x.....', s)) M.caisse(B, d, t, .95);
        if (P('..x...x...x...x.', s)) M.charley(B, d, t, .16, false);
      } },
      // 2 — le moteur : arpège en doubles croches, claque sur 2 et 4, caisse sur tous les temps
      { seuil: .38, plein: .62, echo: .32, v: 1, joue(L, d, t, s, m, tour, A) {
        const B = L.B, ordre = tour & 1 ? DESCEND : MONTE;
        if (P('xxx.xxxxxx.xxxx.', s)) M.pince(B, d, t, A.n[ordre[s & 7]] + (s > 7 ? 12 : 0), .2, (s % 4 === 0 ? .7 : .35));
        if (s === 4 || s === 12) { M.claque(B, d, t, .6); M.caisse(B, d, t, .7); }
        if (s & 1) M.charley(B, d, t, .08, false);
        if (m === 7 && s >= 12) M.claque(B, d, t, .25 + (s - 12) * .1);           // roulement de relance
        if (m === 7 && s === 0) M.montee(B, d, t, L.th.pas * 16, .12);
      } },
      // 3 — l'assaut : le chant, charleston ouvert, doublure grave
      { seuil: .68, plein: .9, echo: .28, v: 1, joue(L, d, t, s, m, tour, A) {
        const B = L.B;
        joueLigne(CHANT[m], s, (n, du) => M.solo(B, d, t, n, du * L.th.pas * .9, .2));
        if (s % 4 === 2) M.charley(B, d, t, .16, true);
        if (s === 0 || s === 11) M.basse(B, d, t, A.b + 12, L.th.pas * 2, .3, .9);
        if (s === 0 && m % 4 === 0) { M.charley(B, d, t, .25, true); M.caisse(B, d, t, 1); }
      } }
    ]
  });

  // ══ « boss » — 138 à la noire, ré phrygien : Rém | Rém | Mi♭ | Mi♭ | Dom | Dom | Si♭ | La7 ══
  const CHANT_BOSS = [
    [0, 74, 3, 3, 74, 3, 6, 77, 2, 8, 76, 8], [0, 74, 3, 3, 74, 3, 6, 77, 2, 8, 81, 8],
    [0, 75, 3, 3, 75, 3, 6, 79, 2, 8, 82, 8], [0, 79, 4, 4, 77, 4, 8, 75, 8],
    [0, 72, 3, 3, 72, 3, 6, 75, 2, 8, 79, 8], [0, 77, 4, 4, 75, 4, 8, 72, 8],
    [0, 74, 4, 4, 77, 4, 8, 82, 8], [0, 81, 2, 2, 79, 2, 4, 76, 2, 6, 73, 2, 8, 81, 2, 10, 79, 2, 12, 76, 2, 14, 73, 2]
  ];
  M.def('boss', {
    bpm: 138,
    accords: [[2, 'm'], [2, 'm'], [3, 'M'], [3, 'M'], [0, 'm'], [0, 'm'], [10, 'M'], [9, 7]],
    couches: [
      // 0 — socle : basse en doubles croches, caisse sur tous les temps, nappe sombre
      { seuil: 0, plein: 0, v: 1, joue(L, d, t, s, m, tour, A) {
        const B = L.B;
        if (P('xxx.xxx.xxx.xx.x', s)) M.basse(B, d, t, A.b + (s === 6 || s === 13 ? 12 : 0), L.th.pas * .9, .5, s % 4 === 0 ? .7 : .3);
        if (s % 4 === 0) M.caisse(B, d, t, 1);
        if (s === 0 && m % 2 === 0) M.nappe(B, d, t, A.n, L.th.pas * 32, .07, .2);
        if (s === 0 && m === 0) M.cloche(B, d, t, 62, .2);
      } },
      // 1 — claque, charleston, arpège
      { seuil: .2, plein: .4, echo: .25, v: 1, joue(L, d, t, s, m, tour, A) {
        const B = L.B;
        if (s === 4 || s === 12) M.claque(B, d, t, .7);
        M.charley(B, d, t, s & 1 ? .07 : .13, false);
        if (P('x.xx.xx.x.xx.xx.', s)) M.pince(B, d, t, A.n[BOSS_ARP[s & 7]] + 12, .17, .5);
      } },
      // 2 — le chant et ses coups de cuivre
      { seuil: .5, plein: .7, echo: .25, v: 1, joue(L, d, t, s, m, tour, A) {
        const B = L.B;
        joueLigne(CHANT_BOSS[m], s, (n, du) => M.solo(B, d, t, n, du * L.th.pas * .85, .2));
        if (P('x..x..x.........', s) && m % 2 === 0) { const f = M._f; f.length = 0; for (const n of A.n) f.push(Sono.hz(n - 12)); Sono.tenue(B, d, t, .08, 'sawtooth', f, 8, 'lowpass', 2400, 700, 1.5, .1, .005, .12); }
      } },
      // 3 — dernière phase : tout s'emballe
      { seuil: .8, plein: .95, echo: .2, v: 1, joue(L, d, t, s, m, tour, A) {
        const B = L.B;
        M.pince(B, d, t, A.n[s & 3] + 24, .1, .9);
        if (s % 4 === 2) M.charley(B, d, t, .16, true);
        if (m % 4 === 3 && s >= 8) M.claque(B, d, t, .2 + (s - 8) * .06);
        if (m % 4 === 3 && s === 0) M.montee(B, d, t, L.th.pas * 16, .14);
        if (s === 0) M.basse(B, d, t, A.b - 12 < 26 ? A.b : A.b - 12, L.th.pas * 3, .35, 1);
      } }
    ]
  });

  // ══ « menu » — 72 à la noire : nappe, motif d'ARIA, arpège lent. Pas de batterie. ══
  M.def('menu', {
    bpm: 72,
    accords: [[2, 'm'], [2, 'm'], [10, 'M'], [10, 'M'], [7, 'm'], [7, 'm'], [9, 's'], [9, 7]],
    couches: [
      { seuil: 0, plein: 0, echo: .55, v: 1, joue(L, d, t, s, m, tour, A) {
        const B = L.B;
        if (s === 0 && m % 2 === 0) { M.nappe(B, d, t, A.n, L.th.pas * 32, .13, .4); Sono.ton(B, d, 'sine', t, L.th.pas * 30, Sono.hz(A.b), 0, .3, .6); Sono.ton(B, d, 'triangle', t, L.th.pas * 28, Sono.hz(A.b + 12), 0, .12, .8); }
        if (s === 0 && m === 6) M.nappe(B, d, t + L.th.pas * 16, L.th.A[7].n, L.th.pas * 16, .09, .5);
        if (s % 2 === 0) joueLigne(ARIA[m], s, n => M.cloche(B, d, t, n + 12, .22));
      } },
      { seuil: .2, plein: .4, echo: .5, v: 1, joue(L, d, t, s, m, tour, A) {
        if (P('x.x.x.x...x.x...', s)) M.pince(L.B, d, t, A.n[MENU_ARP[s >> 1]], .13, .2);
        if (s === 0 && m % 4 === 0) Sono.ton(L.B, d, 'sine', t, .5, 80, 40, .3, .01);        // un pouls lointain
      } }
    ]
  });

  // virgules : la musique laisse la place
  const brancheVirgule = (nom, s) => { const r = Sono.recettes[nom]; if (!r) return; const f = r.f; r.f = (B, d, t, o) => { if (B === Sono.B) M.virgule(s); f(B, d, t, o); }; };
  brancheVirgule('victoire', 2.6); brancheVirgule('mort', 1.6); brancheVirgule('boss', 1.4);

  if (typeof document !== 'undefined' && typeof Sons !== 'undefined' && !window.SON_BANC) Sono.init();
})();
