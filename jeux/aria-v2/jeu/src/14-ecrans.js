'use strict';
// ───────── Ecrans : pile d'écrans (menu, pause, fin…). Le contenu est défini ailleurs par Ecrans.def. ─────────
// Ecrans.def(id, { entre(o), sort(), maj(dt), dessine(c, L, H, t), touche(x, y) → vrai si consommé, pause: vrai (fige le jeu) })
const Ecrans = {
  liste: {}, pile: [],
  def(id, d) { d.id = id; if (d.pause == null) d.pause = true; return this.liste[id] = d; },
  ouvre(id, o) {
    const d = this.liste[id]; if (!d) return false;
    this.pile.push({ d, o: o || {}, t: 0 }); if (d.entre) d.entre(o || {}); Sons.joue('menu'); return true;
  },
  ferme() { const s = this.pile.pop(); if (s && s.d.sort) s.d.sort(); },
  fermeTout() { while (this.pile.length) this.ferme(); },
  sommet() { return this.pile.length ? this.pile[this.pile.length - 1] : null; },
  ouvert(id) { return this.pile.some(s => s.d.id === id); },
  // vrai si le jeu doit être figé
  pause() { const s = this.sommet(); return !!(s && s.d.pause); },
  maj(dt) { const s = this.sommet(); if (s) { s.t += dt; if (s.d.maj) s.d.maj(dt, s.o, s.t); } },
  dessine(c, L, H) { for (const s of this.pile) if (s.d.dessine) s.d.dessine(c, L, H, s.t, s.o); },
  // (x, y) logiques, ou (−1, −1) pour la touche Entrée
  touche(x, y) { const s = this.sommet(); if (!s) return false; if (s.t < (s.d.delaiTouche == null ? .25 : s.d.delaiTouche)) return true; return s.d.touche ? s.d.touche(x, y, s.o) !== false : true; }
};
