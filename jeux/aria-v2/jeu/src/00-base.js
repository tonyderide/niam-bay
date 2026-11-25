'use strict';
// ───────── U : outils communs (maths, hasard reproductible, paramètres d'URL) ─────────
// Unités du jeu : 1 unité = 1 point CSS sur un écran de 390 de haut. Temps en secondes. y vers le bas.
const U = {
  TAU: Math.PI * 2, PI: Math.PI,
  borne: (v, a, b) => v < a ? a : v > b ? b : v,
  mix: (a, b, t) => a + (b - a) * t,
  lisse: t => t * t * (3 - 2 * t),
  // approche exponentielle indépendante du pas de temps
  vers: (v, cible, rapidite, dt) => v + (cible - v) * (1 - Math.exp(-rapidite * dt)),
  // approche linéaire bornée (accélérations)
  pousse: (v, cible, pas) => v < cible ? Math.min(cible, v + pas) : Math.max(cible, v - pas),
  ecartAngle: (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; },
  // générateur reproductible (mulberry32)
  hasard(graine) {
    let s = graine | 0;
    return function () {
      s = s + 0x6D2B79F5 | 0;
      let t = Math.imul(s ^ s >>> 15, 1 | s);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  },
  choix: (r, liste) => liste[(r() * liste.length) | 0],
  // '#rrggbb' + alpha → 'rgba(…)'
  alpha(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')';
  },
  // mélange de deux '#rrggbb'
  teinte(h1, h2, t) {
    const a = parseInt(h1.slice(1), 16), b = parseInt(h2.slice(1), 16);
    const m = (d) => Math.round(((a >> d) & 255) + (((b >> d) & 255) - ((a >> d) & 255)) * t);
    return '#' + ((1 << 24) | (m(16) << 16) | (m(8) << 8) | m(0)).toString(16).slice(1);
  },
  params: {},
  // petite mémoire durable du moteur (indices déjà montrés…) ; muette pendant les essais et si le stockage est refusé
  memo(k, v) {
    try { if (v === undefined) return localStorage.getItem('aria2.' + k); if (!(this.params.essai || this.params.auto || this.params.t)) localStorage.setItem('aria2.' + k, '' + v); } catch (e) { }
    return null;
  },
  erreur(msg) {
    const e = document.getElementById('err'); if (!e) return;
    e.style.display = 'block'; e.textContent += msg + '\n';
  }
};
U.rv = Math.random;             // hasard purement visuel
(function () {
  const q = (typeof location !== 'undefined' ? location.search : '').slice(1).split('&');
  for (const kv of q) { if (!kv) continue; const i = kv.indexOf('='); U.params[i < 0 ? kv : kv.slice(0, i)] = i < 0 ? '1' : decodeURIComponent(kv.slice(i + 1)); }
})();
U.r = U.hasard(+U.params.graine || 20411125);       // hasard « de jeu » (reproductible d'une partie à l'autre) — après la lecture des paramètres : ?graine=7 n'avait aucun effet avant le tour 3
