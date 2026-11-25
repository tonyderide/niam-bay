'use strict';
// ───────── Sono : moteur audio. Tout est synthétisé (WebAudio), aucun fichier. ─────────
// Chaîne : recettes → bus effets ┐
//          musique → filtre ─────┴→ général (volume) → compresseur → limiteur → marge → sortie
// Un « banc » B regroupe la chaîne d'un contexte : le même code sert en direct et en rendu hors ligne (mesures).
// Réglages (pour l'écran d'options) : Sono.volume('general'|'musique'|'effets', 0…1) ; Sono.muet(vrai) ; Sono.reglages.
const Sono = {
  ctx: null, B: null, pret: false,
  reglages: { general: .8, musique: .7, effets: .9, muet: false },
  recettes: {},            // nom → { f(B, dest, t, o), cible (dB de crête visés), ecart (s mini entre deux départs) }
  CRETES: {},              // crêtes mesurées à gain 1 (remplies par 71-son-effets.js d'après captures/son)
  VOIX_MAX: 30,            // sources simultanées au-delà desquelles on n'ajoute plus d'effet secondaire
  cache: false,            // page masquée ou sans focus
  erreurs: 0,
  CLE: 'aria.son',

  hz(m) { return 440 * Math.pow(2, (m - 69) / 12); },
  db(v) { return v > 1e-9 ? 20 * Math.log10(v) : -180; },
  lin(d) { return Math.pow(10, d / 20); },

  // ── banc : chaîne complète sur un contexte (direct ou hors ligne) ──
  banc(ctx, sortie) {
    const B = { c: ctx, n: 0, g: {}, dernier: {}, k: 0, _h: 20261125 };
    B.h = function () { B._h = (B._h * 1664525 + 1013904223) >>> 0; return B._h / 4294967296; };   // hasard propre au son
    B.moins = function () { B.n--; };
    // bruit blanc partagé (2 s), reproductible
    const L = Math.floor(ctx.sampleRate * 2), buf = ctx.createBuffer(1, L, ctx.sampleRate), d = buf.getChannelData(0);
    let s = 1234567;
    for (let i = 0; i < L; i++) { s = (s * 1664525 + 1013904223) >>> 0; d[i] = s / 2147483648 - 1; }
    B.bruit = buf;
    B.effets = ctx.createGain(); B.musique = ctx.createGain(); B.general = ctx.createGain();
    B.filtreMus = ctx.createBiquadFilter(); B.filtreMus.type = 'lowpass'; B.filtreMus.frequency.value = 18000; B.filtreMus.Q.value = .4;
    B.comp = ctx.createDynamicsCompressor();
    B.comp.threshold.value = -18; B.comp.knee.value = 12; B.comp.ratio.value = 3; B.comp.attack.value = .004; B.comp.release.value = .18;
    B.limite = ctx.createDynamicsCompressor();
    B.limite.threshold.value = -6; B.limite.knee.value = 0; B.limite.ratio.value = 20; B.limite.attack.value = .001; B.limite.release.value = .09;
    B.marge = ctx.createGain(); B.marge.gain.value = .86;     // le compresseur de Chrome ajoute un gain de rattrapage : on garde de la marge
    B.effets.connect(B.general); B.filtreMus.connect(B.musique); B.musique.connect(B.general);
    B.general.connect(B.comp); B.comp.connect(B.limite); B.limite.connect(B.marge); B.marge.connect(sortie || ctx.destination);
    return B;
  },
  // banc dérivé au compte de voix séparé (voix d'ARIA, programmée d'avance : elle ne doit pas faire taire les effets discrets)
  libre(B) {
    if (!B._libre) { const L = Object.create(B); L.n = 0; L.moins = function () { L.n--; }; B._libre = L; }
    return B._libre;
  },
  // gain d'une recette : amène sa crête mesurée sur sa cible, plus la réserve commune des effets
  RESERVE: 2,
  niveau(nom) { const r = this.recettes[nom], cr = this.CRETES[nom]; return this.RESERVE * this.lin(r.cible) / (cr > 0 ? cr : 2); },
  // gain persistant d'une recette (porte la normalisation ; un seul nœud par nom, pas de fuite)
  gainDe(B, nom) {
    let g = B.g[nom];
    if (!g) {
      g = B.c.createGain(); g.gain.value = this.niveau(nom); g.connect(B.effets); B.g[nom] = g;
    }
    return g;
  },

  // ── briques de synthèse (B = banc, d = nœud de destination, t = date de départ) ──
  // oscillateur qui glisse de f0 à f1, attaque brève puis chute exponentielle
  ton(B, d, type, t, dur, f0, f1, v, att) {
    const c = B.c, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(8, f1), t + dur);
    att = att || .003;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + att); g.gain.exponentialRampToValueAtTime(.0005, t + Math.max(dur, att + .01));
    o.connect(g); g.connect(d); o.start(t); o.stop(t + dur + .03); B.n++; o.onended = B.moins;
    return o;
  },
  // bruit filtré dont la fréquence glisse de f0 à f1
  souffle(B, d, t, dur, filtre, f0, f1, q, v, att) {
    const c = B.c, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = B.bruit; s.loop = true;
    f.type = filtre; f.frequency.setValueAtTime(f0, t); f.Q.value = q || .7;
    if (f1 && f1 !== f0) f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    att = att || .002;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + att); g.gain.exponentialRampToValueAtTime(.0005, t + Math.max(dur, att + .01));
    s.connect(f); f.connect(g); g.connect(d); s.start(t, B.h() * 1.7); s.stop(t + dur + .03); B.n++; s.onended = B.moins;
    return s;
  },
  // modulation de fréquence : timbres métalliques (cloche, tôle, verre)
  fm(B, d, t, dur, f, rapport, indice, v, att) {
    const c = B.c, m = c.createOscillator(), gm = c.createGain(), p = c.createOscillator(), g = c.createGain();
    m.frequency.value = f * rapport; p.frequency.value = f;
    gm.gain.setValueAtTime(f * rapport * indice, t); gm.gain.exponentialRampToValueAtTime(Math.max(.01, f * rapport * indice * .05), t + dur);
    att = att || .002;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + att); g.gain.exponentialRampToValueAtTime(.0005, t + Math.max(dur, att + .01));
    m.connect(gm); gm.connect(p.frequency); p.connect(g); g.connect(d);
    m.start(t); p.start(t); m.stop(t + dur + .03); p.stop(t + dur + .03); B.n++; p.onended = B.moins;
    return p;
  },
  // voix tenue : deux oscillateurs désaccordés (ou un accord) → filtre à enveloppe → gain (attaque, tenue, relâche)
  // notes = fréquence ou tableau de fréquences
  tenue(B, d, t, dur, type, notes, desac, typeF, fc0, fc1, q, v, att, rel) {
    const c = B.c, f = c.createBiquadFilter(), g = c.createGain(), fin = t + dur + rel;
    f.type = typeF || 'lowpass'; f.Q.value = q || .7; f.frequency.setValueAtTime(fc0, t);
    if (fc1 && fc1 !== fc0) f.frequency.exponentialRampToValueAtTime(fc1, t + Math.max(.02, dur));
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + att); g.gain.setValueAtTime(v, t + Math.max(att, dur));
    g.gain.linearRampToValueAtTime(0, fin);
    const un = typeof notes === 'number', n = un ? 1 : notes.length;
    for (let i = 0; i < n; i++) {
      const hz = un ? notes : notes[i];
      for (let k = 0; k < (desac ? 2 : 1); k++) {
        const o = c.createOscillator(); o.type = type; o.frequency.value = hz; o.detune.value = desac ? (k ? desac : -desac) : 0;
        o.connect(f); o.start(t); o.stop(fin + .02); B.n++; o.onended = B.moins;
      }
    }
    f.connect(g); g.connect(d);
    return g;
  },

  // ── recettes ──
  // def(nom, cible en dB de crête, écart mini en s, f(B, dest, t, o)) ; alias(nom, autreNom)
  def(nom, cible, ecart, f) { this.recettes[nom] = { f, cible, ecart }; },
  alias(nom, vers) { this.recettes[nom] = this.recettes[vers]; if (this.CRETES[vers] && !this.CRETES[nom]) this.CRETES[nom] = this.CRETES[vers]; },
  // nom reçu du jeu (+ objet facultatif {arme, geste} fourni par les armes) → nom de recette
  // 1. 'geste:<arme>:<geste>' s'il existe (ricochet, renvoi, coup large, purge…) ; 2. 'tir:<arme>' pour un tir ; 3. le nom générique.
  _res: (typeof WeakMap !== 'undefined') ? new WeakMap() : null,
  resout(nom, o) {
    if (o && o.arme && o.geste && this._res) {
      let c = this._res.get(o); if (!c) { c = {}; this._res.set(o, c); }       // objets constants côté armes : résolu une seule fois
      let n = c[nom];
      if (n === undefined) {
        n = null;
        if (nom !== 'recharge') {
          const g = 'geste:' + o.arme + ':' + o.geste;
          if (this.recettes[g]) n = g;
          else if (o.geste === 'tir' && this.recettes['tir:' + o.arme]) n = 'tir:' + o.arme;
        }
        c[nom] = n;
      }
      if (n) return n;
    } else if (nom === 'tir' || nom === 'tirLourd') {
      let id = null;
      try { const a = Joueur.arme(); id = a && a.id; } catch (e) { id = null; }
      if (id && this.recettes['tir:' + id] && !(nom === 'tirLourd' && id === 'moineau')) return 'tir:' + id;
    }
    if (this.recettes[nom]) return nom;
    if (typeof nom !== 'string') return null;
    if (nom.indexOf('tir') === 0) return 'tir';
    if (nom.indexOf('explosion') === 0) return 'explosion';
    return null;
  },
  joue(nom, o) {
    if (!this.pret || this.cache || this.reglages.muet) return;
    const B = this.B, n = this.resout(nom, o); if (!n) return;
    const r = this.recettes[n], t = B.c.currentTime;
    if (t - (B.dernier[n] || -9) < r.ecart) return;
    if (B.n > this.VOIX_MAX && r.cible < -9) return;           // saturé de voix : seuls les sons importants passent
    B.dernier[n] = t;
    try { r.f(B, this.gainDe(B, n), t + .004, o); } catch (e) { this.erreurs++; }
  },

  // ── volumes ──
  volume(quoi, v) {
    if (v == null) return this.reglages[quoi];
    this.reglages[quoi] = Math.max(0, Math.min(1, v)); this.applique(.05); this.garde();
    return this.reglages[quoi];
  },
  muet(v) { if (v == null) v = !this.reglages.muet; this.reglages.muet = !!v; this.applique(.04); this.garde(); return this.reglages.muet; },
  applique(tau) {
    const B = this.B; if (!B) return;
    const R = this.reglages, t = B.c.currentTime, carre = v => v * v;      // loi carrée : la course du curseur paraît régulière
    B.general.gain.setTargetAtTime(R.muet || this.cache ? 0 : carre(R.general), t, tau || .05);
    B.effets.gain.setTargetAtTime(carre(R.effets), t, tau || .05);
    B.musique.gain.setTargetAtTime(carre(R.musique) * .8, t, tau || .05);
  },
  // l'écran d'options range ses réglages dans Sauvegarde.d.options {volume, musique} : on les suit s'ils existent
  synchro() {
    let op = null; try { op = Sauvegarde.d.options; } catch (e) { op = null; }
    if (!op) return;
    const R = this.reglages;
    if (typeof op.volume === 'number' && typeof op.musique === 'number' && (op.volume !== R.general || op.musique !== R.musique)) { R.general = op.volume; R.musique = op.musique; this.applique(.05); }
  },
  garde() { try { localStorage.setItem(this.CLE, JSON.stringify(this.reglages)); } catch (e) { /* stockage indisponible */ } },
  relit() {
    try { const r = JSON.parse(localStorage.getItem(this.CLE) || 'null'); if (r) for (const k in this.reglages) if (typeof r[k] === typeof this.reglages[k]) this.reglages[k] = r[k]; } catch (e) { /* rien */ }
  },

  // ── démarrage au premier toucher, coupure quand la page perd le focus ──
  demarre() {
    if (!this.ctx) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return false;
      try { this.ctx = new C({ latencyHint: 'interactive' }); } catch (e) { try { this.ctx = new C(); } catch (e2) { return false; } }
      this.B = this.banc(this.ctx);
      this.B.general.gain.value = 0;
    }
    if (this.ctx.state !== 'running' && !this.cache) { try { this.ctx.resume(); } catch (e) { /* rien */ } }
    if (!this.pret) { this.pret = true; this.synchro(); this.applique(.03); if (typeof Musique !== 'undefined') Musique.lance(); }
    return true;
  },
  // v vrai : fondu à zéro puis suspension du contexte ; faux : reprise
  masque(v) {
    if (v === this.cache) return; this.cache = v;
    const B = this.B; if (!B) return;
    if (v) {
      const t = B.c.currentTime;
      B.general.gain.cancelScheduledValues(t); B.general.gain.setTargetAtTime(0, t, .012);
      clearTimeout(this._susp);
      this._susp = setTimeout(() => { if (this.cache && this.ctx.state === 'running') this.ctx.suspend(); }, 90);
    } else {
      clearTimeout(this._susp);
      const fin = () => this.applique(.08);
      if (this.pret && this.ctx.state !== 'running') { try { this.ctx.resume().then(fin, fin); } catch (e) { fin(); } } else fin();
    }
  },
  init() {
    this.relit();
    const geste = () => { this.demarre(); };
    for (const ev of ['pointerdown', 'pointerup', 'touchend', 'mousedown', 'keydown', 'click']) addEventListener(ev, geste, { capture: true, passive: true });
    const vu = () => this.masque(document.hidden || !document.hasFocus());
    document.addEventListener('visibilitychange', vu);
    addEventListener('blur', () => this.masque(true));
    addEventListener('focus', vu);
    addEventListener('pagehide', () => this.masque(true));
    addEventListener('pageshow', vu);
    Sons.branche({
      joue: (nom, o) => this.joue(nom, o),
      musique: nom => { if (typeof Musique !== 'undefined') Musique.demande(nom); },
      coupe: v => this.muet(v == null ? true : !!v)
    });
  }
};
