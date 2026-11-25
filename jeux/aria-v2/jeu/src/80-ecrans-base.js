'use strict';
// ───────── Sauvegarde locale + IU : boîte à outils commune des écrans (mise en page, boutons, transitions, fond de Paris) ─────────
// Sauvegarde.d = { ferraille, paliers{arme: 0…3}, equipe[2], perso, tenues{perso: id}, missions{id: {finie, etoiles, note, temps, serie}},
//                  objets{id: true}, stats{…}, options{volume, musique, tremblement, taille, ecart, hauteur, tirManuel, vibrations} }
const Sauvegarde = {
  CLE: 'aria-v2-sauvegarde', d: null,
  essai: false,                 // vrai : rien n'est écrit sur l'appareil (captures, démonstration)
  neuve() {
    return {
      v: 1, ferraille: 0, paliers: {}, equipe: ['moineau', 'parapluie'], perso: 'solal', tenues: {}, missions: {}, objets: {},
      defis: {},                               // défis accomplis : {mission: [vrai, faux, vrai]} — un défi accompli le reste ; trois par mission = médaille d'or
      boucle: { vague: 0, score: 0, parties: 0 },   // mode Boucle : meilleure vague atteinte, meilleur score
      stats: { secrets: 0, esquivesParfaites: 0, elimines: 0, parties: 0, morts: 0 },
      options: { volume: .8, musique: .6, tremblement: 1, taille: 1, ecart: 0, hauteur: 0, tirManuel: false, vibrations: true }
    };
  },
  charge() {
    let d = null; const n = this.neuve();
    try { d = JSON.parse(localStorage.getItem(this.CLE)); } catch (e) { d = null; }
    if (d && d.v === 1) { for (const k in n) if (d[k] == null) d[k] = n[k]; for (const k in n.options) if (d.options[k] == null) d.options[k] = n.options[k]; for (const k in n.stats) if (d.stats[k] == null) d.stats[k] = n.stats[k]; }
    else d = n;
    return this.d = d;
  },
  ecrit() { if (this.essai) return; try { localStorage.setItem(this.CLE, JSON.stringify(this.d)); } catch (e) { } },
  efface() { const o = this.d.options; this.d = this.neuve(); this.d.options = o; if (!this.essai) try { localStorage.removeItem(this.CLE); } catch (e) { } this.ecrit(); },
  mission(id) { return this.d.missions[id] || null; },
  finie(id) { const m = this.d.missions[id]; return !!(m && m.finie); },
  palier(id) { return this.d.paliers[id] || 0; },
  // un secret trouvé en mission : 'dossier-D1', 'cassette-C1' → objet de collection D1, C1 ; 'module-xxx' → module
  trouve(id) {
    const k = String(id).split('-').pop(), d = this.d;
    if (typeof IU !== 'undefined' && IU.OBJETS && IU.OBJETS.some(o => o.id === k)) { if (d.objets[k]) return; d.objets[k] = true; }
    else { if (!d.modules) d.modules = {}; if (d.modules[id]) return; d.modules[id] = true; }
    if (!(typeof Jeu !== 'undefined' && Jeu.auto && !Jeu.ecritEnAuto)) this.ecrit();
  },
  // médailles : une par défi accompli (toutes missions confondues, Boucle comprise)
  nDefis(id) { const t = this.d.defis[id]; let n = 0; if (t) for (let i = 0; i < 3; i++) if (t[i]) n++; return n; },
  nMedailles() { let n = 0; for (const k in this.d.defis) n += this.nDefis(k); return n; },
  nObjets() { let n = 0; for (const k in this.d.objets) if (this.d.objets[k]) n++; return n; },
  // état de démonstration (captures) : une partie avancée de quatre missions
  demonstration() {
    this.essai = true; const d = this.d = this.neuve();
    d.ferraille = 2640; d.paliers = { moineau: 2, parapluie: 1, cigale: 1 };
    d.missions = { m00: { finie: true, etoiles: 5, note: 'S', temps: 71, serie: 41 }, m01: { finie: true, etoiles: 4, note: 'A', temps: 204, serie: 27 },
      m02: { finie: true, etoiles: 3, note: 'B', temps: 231, serie: 22 }, m03: { finie: true, etoiles: 3, note: 'B', temps: 212, serie: 31 } };
    d.defis = { m00: [true, true, true], m01: [true, false, true], m02: [false, true, false], m03: [false, false, true], boucle: [true, false, false] };
    d.boucle = { vague: 7, score: 18400, parties: 4 };
    for (const k of ['D1', 'C1']) d.objets[k] = true;
    d.stats = { secrets: 2, esquivesParfaites: 58, elimines: 412, parties: 11, morts: 7 };
    // ?medailles=n : essai des paliers de déblocage (0 = partie neuve côté médailles)
    if (U.params.medailles != null) { const n = +U.params.medailles; d.defis = { m00: [n > 0, n > 1, n > 2], m01: [n > 3, n > 4, n > 5], boucle: [n > 6, n > 7, n > 8] }; }
  }
};
Sauvegarde.charge();

const IU = {
  C: { nuit: '#0a0720', nacre: '#f4f8ff', cyan: '#5cecff', ambre: '#ffd66a', rouge: '#ff5a36', rose: '#ff7aa8', vert: '#8df0b8' },
  B: 'rgba(232,240,255,',          // blanc bleuté, à compléter par l'opacité
  t: 0, dt: 1 / 60, zones: [], defaut: null, tr: null,
  k: 1, oy: 0, VL: 844,           // mise en page : espace virtuel VL × 390 (réduit d'un facteur k sur écran étroit)
  corps: {}, lignes: new Map(),

  // ── outils ──
  e3: t => 1 - (1 - t) * (1 - t) * (1 - t),
  // apparition échelonnée : 0 → 1 à partir de `retard`, en `duree` secondes
  app(t, retard, duree) { return this.e3(U.borne((t - (retard || 0)) / (duree || .35), 0, 1)); },
  tx(c, s, x, y, o) { Dessin.texte(c, s, x, y, o); },
  temps(s) { s = Math.max(0, s || 0); return Math.floor(s / 60) + ':' + ('0' + Math.floor(s % 60)).slice(-2); },
  nb(v) { return ('' + Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); },
  vibre(p) { try { if (Sauvegarde.d.options.vibrations && navigator.vibrate && !(typeof Jeu !== 'undefined' && Jeu.auto)) navigator.vibrate(p); } catch (e) { } },

  // ── écran : enveloppe Ecrans.def (mise à l'échelle, zones tactiles, transition) ──
  ecran(id, d) {
    const I = this;
    return Ecrans.def(id, {
      pause: d.pause, opaque: !!d.opaque, source: d, delaiTouche: d.delaiTouche,
      entre(o) { if (d.entre) d.entre(o); },
      sort() { if (d.sort) d.sort(); },
      maj(dt, o, t) { I.t += dt; I.dt = dt; I.majTransition(dt); if (d.maj) d.maj(dt, o, t); },
      dessine(c, L, H, t, o) {
        if (Ecrans.sommet() && Ecrans.sommet().d.source !== d && Ecrans.sommet().d.opaque) return;      // caché par un écran opaque
        I.cadre(L, H);
        const dessus = Ecrans.sommet() && Ecrans.sommet().d.source === d;
        if (dessus) { I.zones.length = 0; I.defaut = null; }
        c.save(); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.lineCap = 'butt'; c.lineJoin = 'miter';
        if (d.fond) d.fond(c, L, H, t, o);
        c.scale(I.k, I.k); c.translate(0, I.oy);
        d.dessine(c, I.VL, 390, t, o);
        c.restore();
        if (dessus) I.dessineTransition(c, L, H);
      },
      touche(x, y, o) {
        if (I.tr) return true;
        if (x < 0) { if (I.defaut) I.defaut(); return true; }
        const vx = x / I.k, vy = y / I.k - I.oy;
        for (let i = I.zones.length - 1; i >= 0; i--) {
          const z = I.zones[i];
          if (vx >= z.x && vx <= z.x + z.l && vy >= z.y && vy <= z.y + z.h) { Sons.joue('menu'); I.vibre(8); z.fn(vx, vy); return true; }
        }
        if (d.ailleurs) d.ailleurs(vx, vy, o);
        return true;
      }
    });
  },
  cadre(L, H) { this.k = Math.min(1, L / 844); this.VL = L / this.k; this.oy = (H / this.k - 390) / 2; },
  zone(x, y, l, h, fn) { this.zones.push({ x, y, l, h, fn }); },

  // ── navigation avec transition (volet oblique) ──
  // va('carte') remplace tout ; va('options', o, vrai) empile ; retour() dépile.
  transition(action) { if (this.tr) return; this.tr = { t: 0, d: .46, fait: false, action }; },
  va(id, o, empile) { this.transition(() => { if (!empile) Ecrans.fermeTout(); Ecrans.ouvre(id, o); }); },
  retour() { this.transition(() => { Ecrans.ferme(); }); },
  majTransition(dt) {
    const T = this.tr; if (!T) return;
    T.t += Math.min(dt, .034);
    if (!T.fait && T.t >= T.d / 2) { T.fait = true; T.action(); }
    if (T.t >= T.d) this.tr = null;
  },
  dessineTransition(c, L, H) {
    const T = this.tr; if (!T) return;
    const p = T.t / T.d, pen = 90, e = u => u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u);
    let x0 = -pen - 8, x1 = L + pen + 8;
    if (p < .5) x1 = U.mix(-pen - 8, L + pen + 8, e(p * 2)); else x0 = U.mix(-pen - 8, L + pen + 8, e(p * 2 - 1));
    c.save(); c.beginPath(); c.moveTo(x0 + pen, 0); c.lineTo(x1 + pen, 0); c.lineTo(x1, H); c.lineTo(x0, H); c.closePath(); c.fillStyle = '#080618'; c.fill();
    c.lineWidth = 1.6; c.strokeStyle = this.C.cyan; const xb = p < .5 ? x1 : x0;
    c.beginPath(); c.moveTo(xb + pen, 0); c.lineTo(xb, H); c.stroke();
    c.lineWidth = .8; c.strokeStyle = this.B + '.4)'; const d = p < .5 ? -14 : 14;
    c.beginPath(); c.moveTo(xb + pen + d, 0); c.lineTo(xb + d, H); c.stroke();
    c.restore();
  },
  // lance une mission avec l'équipement de la sauvegarde
  lanceMission(id) {
    this.transition(() => {
      const m = Missions.liste[id]; if (!m) return;
      const S = Sauvegarde.d, o = { armes: m.armes, perso: m.perso };
      const eq = S.equipe.filter(a => Armes.liste[a]); if (eq.length) o.armes = eq;
      const tenue = S.tenues[S.perso]; if (Persos.liste[tenue]) o.perso = tenue; else if (Persos.liste[S.perso]) o.perso = S.perso;
      this.appliquePaliers();
      Ecrans.fermeTout(); Missions.lance(id, o);
      Ecrans.ouvre('rideau');
    });
  },
  // paliers 1 purement chiffrés : appliqués ici en attendant que le moteur gère les paliers (voir demandes/interface.md)
  PALIER1: { moineau: ['chargeur', 20], parapluie: ['recharge', .9], faucheuse: ['portee', 90], aiguille: ['recharge', 1], givre: ['portee', 200] },
  appliquePaliers() {
    // les paliers achetés à l'atelier sont ceux de l'Arsenal (chiffres et comportements des armes)
    if (typeof Arsenal !== 'undefined') { for (const id of Arsenal.NOMS) Arsenal.paliers[id] = Sauvegarde.palier(id); Arsenal.regleTout(); return; }
    for (const id in this.PALIER1) {
      const a = Armes.liste[id], r = this.PALIER1[id]; if (!a) continue;
      if (a._base == null) a._base = a[r[0]];
      a[r[0]] = Sauvegarde.palier(id) >= 1 ? r[1] : a._base;
    }
  },

  // ── éléments d'interface ──
  // panneau à coins coupés
  chemin(c, x, y, l, h, k) { k = k == null ? 8 : k; c.beginPath(); c.moveTo(x, y); c.lineTo(x + l - k, y); c.lineTo(x + l, y + k); c.lineTo(x + l, y + h); c.lineTo(x + k, y + h); c.lineTo(x, y + h - k); c.closePath(); },
  panneau(c, x, y, l, h, o) {
    o = o || {};
    this.chemin(c, x, y, l, h, o.coupe); c.fillStyle = o.fond || 'rgba(13,10,34,.74)'; c.fill();
    c.lineWidth = 1; c.strokeStyle = o.trait || this.B + '.14)'; c.stroke();
    if (o.accent !== false) { c.strokeStyle = o.accent || this.C.cyan; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x, y + 12); c.lineTo(x, y); c.lineTo(x + 12, y); c.stroke(); }
  },
  // bouton. o : {primaire, inactif, sous, taille, actif}
  bouton(c, x, y, l, h, texte, o, fn) {
    o = o || {};
    const a = o.inactif ? .38 : 1;
    c.save(); c.globalAlpha *= a;
    this.chemin(c, x, y, l, h, 7);
    if (o.primaire) {
      c.fillStyle = this.C.nacre; c.fill();
      const u = (this.t * .45) % 1, xs = x - 40 + (l + 80) * u;      // reflet qui passe
      c.save(); c.clip(); const g = c.createLinearGradient(xs - 30, 0, xs + 30, 0); g.addColorStop(0, 'rgba(92,236,255,0)'); g.addColorStop(.5, 'rgba(92,236,255,.55)'); g.addColorStop(1, 'rgba(92,236,255,0)'); c.fillStyle = g; c.fillRect(x, y, l, h); c.restore();
    } else {
      c.fillStyle = o.actif ? 'rgba(92,236,255,.16)' : 'rgba(13,10,34,.55)'; c.fill();
      c.lineWidth = 1; c.strokeStyle = o.actif ? this.C.cyan : this.B + '.36)'; c.stroke();
    }
    const col = o.primaire ? '#0d0a24' : (o.couleur || this.C.nacre);
    this.tx(c, texte, x + l / 2, y + h / 2 + (o.sous ? -5 : .5), { taille: o.taille || 11, graisse: o.primaire ? 700 : 600, esp: 2.6, couleur: col });
    if (o.sous) this.tx(c, o.sous, x + l / 2, y + h / 2 + 8, { taille: 7.5, graisse: 600, esp: 1.6, couleur: o.primaire ? 'rgba(13,10,36,.7)' : this.B + '.6)' });
    c.restore();
    if (fn && !o.inactif) { this.zone(x - 3, y - 4, l + 6, h + 8, fn); if (o.primaire) this.defaut = fn; }
  },
  // en-tête d'un écran de menu : retour, titre, ferraille
  entete(c, VL, t, titre, sous, retour) {
    const a = this.app(t, 0, .4);
    c.save(); c.globalAlpha = a; c.translate(0, -8 * (1 - a));
    c.strokeStyle = this.C.nacre; c.lineWidth = 1.6; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(34, 21); c.lineTo(26, 29); c.lineTo(34, 37); c.stroke();
    c.lineWidth = 1; c.strokeStyle = this.B + '.3)'; c.beginPath(); c.arc(30, 29, 15, 0, U.TAU); c.stroke();
    this.tx(c, titre, 60, 24, { taille: 16, graisse: 300, esp: 6, align: 'left', couleur: this.C.nacre });
    if (sous) this.tx(c, sous, 60.5, 40, { taille: 7.5, graisse: 600, esp: 2.6, align: 'left', couleur: this.C.cyan });
    this.ferraille(c, VL - 28, 29, Sauvegarde.d.ferraille);
    const g = c.createLinearGradient(0, 0, VL, 0); g.addColorStop(0, this.B + '.3)'); g.addColorStop(.7, this.B + '.08)'); g.addColorStop(1, this.B + '.3)');
    c.fillStyle = g; c.fillRect(24, 52.5, (VL - 48) * a, 1);
    c.restore();
    this.zone(6, 4, 52, 50, retour || (() => this.va('titre', { menu: true })));
  },
  ferraille(c, x, y, v, taille) {
    taille = taille || 15;
    Dessin.poly(c, [x - 5, y - 6.5, x, y, x - 5, y + 6.5, x - 10, y]); c.fillStyle = this.C.ambre; c.fill();
    Dessin.poly(c, [x - 5, y - 6.5, x, y, x - 5, y]); c.fillStyle = '#fff1c4'; c.fill();
    this.tx(c, this.nb(v), x - 17, y + .5, { taille, graisse: 400, esp: 1, align: 'right', couleur: '#ffe9b0' });
    this.tx(c, 'FERRAILLE', x - 17, y + 13, { taille: 6.5, graisse: 600, esp: 2, align: 'right', couleur: this.B + '.5)' });
  },
  etoile(c, x, y, r, plein, couleur) {
    c.beginPath();
    for (let i = 0; i < 10; i++) { const a = -U.PI / 2 + i * U.PI / 5, q = i & 1 ? r * .44 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    c.closePath();
    if (plein) { c.fillStyle = couleur || this.C.nacre; c.fill(); } else { c.lineWidth = 1; c.strokeStyle = this.B + '.3)'; c.stroke(); }
  },
  etoiles(c, x, y, n, r, pas) { for (let i = 0; i < 5; i++) this.etoile(c, x + i * (pas || r * 2.5), y, r, i < n, n >= 5 ? this.C.ambre : null); },
  // médaille : hexagone à deux tons sous son ruban. rang 0 (vide), 1 bronze, 2 argent, 3 or
  MEDAILLE: [null, ['#d98a5a', '#8a4a2c', '#ffc9a0'], ['#cfd8ea', '#7d88a6', '#ffffff'], ['#ffd66a', '#b8842a', '#fff4c8']],
  NOMS_MEDAILLE: ['—', 'BRONZE', 'ARGENT', 'OR'],
  medaille(c, x, y, r, rang) {
    const M = this.MEDAILLE[rang], D = Dessin;
    c.save(); c.translate(x, y);
    const hexa = q => { c.beginPath(); for (let i = 0; i < 6; i++) { const a = -U.PI / 2 + i * U.PI / 3; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); };
    if (!M) { hexa(r); c.lineWidth = 1; c.strokeStyle = this.B + '.26)'; c.stroke(); hexa(r * .55); c.strokeStyle = this.B + '.14)'; c.stroke(); c.restore(); return; }
    D.poly(c, [-r * .62, -r * 1.55, -r * .1, -r * 1.55, r * .2, -r * .6, -r * .32, -r * .6]); c.fillStyle = this.C.rouge; c.fill();
    D.poly(c, [r * .62, -r * 1.55, r * .1, -r * 1.55, -r * .2, -r * .6, r * .32, -r * .6]); c.fillStyle = '#b8352a'; c.fill();
    hexa(r); c.fillStyle = M[1]; c.fill();
    c.save(); c.clip(); D.poly(c, [-r, -r, r * .5, -r, -r * .35, r, -r, r]); c.fillStyle = M[0]; c.fill(); c.restore();
    hexa(r * .58); c.fillStyle = M[0]; c.fill(); c.save(); c.clip(); D.poly(c, [-r, -r, r * .1, -r, -r * .5, r, -r, r]); c.fillStyle = M[2]; c.fill(); c.restore();
    c.restore();
  },
  coche(c, x, y, s, ok, col) {
    c.save(); c.translate(x, y); c.lineWidth = 1; c.strokeStyle = ok ? (col || this.C.ambre) : this.B + '.3)';
    Dessin.poly(c, [0, -s, s, 0, 0, s, -s, 0]); if (ok) { c.fillStyle = col || this.C.ambre; c.fill(); } else c.stroke();
    c.restore();
  },
  cadenas(c, x, y, s, col) {
    c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = c.fillStyle = col || this.B + '.55)'; c.lineWidth = 1.4;
    c.beginPath(); c.arc(0, -2, 3.4, U.PI, 0); c.lineTo(3.4, 0); c.moveTo(-3.4, -2); c.lineTo(-3.4, 0); c.stroke(); c.fillRect(-5, 0, 10, 7.5); c.restore();
  },
  barre(c, x, y, l, h, v, col, fond) { c.fillStyle = fond || this.B + '.14)'; c.fillRect(x, y, l, h); c.fillStyle = col || this.C.cyan; c.fillRect(x, y, l * U.borne(v, 0, 1), h); },
  // curseur à crans : toucher la piste règle la valeur (min…max)
  curseur(c, x, y, l, v, min, max, fn, discret) {
    const u = U.borne((v - min) / (max - min), 0, 1), n = 20;
    for (let i = 0; i <= n; i++) { const on = i / n <= u + 1e-6; c.fillStyle = on ? this.C.cyan : this.B + '.2)'; c.fillRect(x + i * l / n - .75, y - (on ? 6 : 4), 1.5, on ? 12 : 8); }
    if (discret) { c.fillStyle = this.C.nacre; c.fillRect(x + u * l - 1.25, y - 8, 2.5, 16); } else { Dessin.poly(c, [x + u * l, y - 12, x + u * l + 4, y - 17, x + u * l - 4, y - 17]); c.fillStyle = this.C.nacre; c.fill(); }
    this.zone(x - 14, y - 20, l + 28, 38, vx => fn(min + (max - min) * Math.round(U.borne((vx - x) / l, 0, 1) * n) / n));
  },
  // choix entre plusieurs valeurs
  choix(c, x, y, l, noms, i, fn) {
    const w = l / noms.length;
    for (let k = 0; k < noms.length; k++) this.bouton(c, x + k * w + 2, y - 13, w - 4, 26, noms[k], { actif: k === i, taille: 8.5, couleur: k === i ? this.C.nacre : this.B + '.6)' }, () => fn(k));
  },
  // paragraphe : coupe le texte à la largeur (résultat gardé en mémoire), n'affiche que `max` caractères. Renvoie le nombre de lignes.
  para(c, s, x, y, larg, o, inter, max) {
    const cle = s + '|' + larg + '|' + o.taille; let L = this.lignes.get(cle);
    if (!L) {
      L = []; let l = '';
      for (const m of s.split(' ')) { const e = l ? l + ' ' + m : m; if (Dessin.largeurTexte(c, e, o) > larg && l) { L.push(l); l = m; } else l = e; }
      L.push(l); if (this.lignes.size > 300) this.lignes.clear(); this.lignes.set(cle, L);
    }
    let reste = max == null ? 1e9 : max;
    for (let i = 0; i < L.length && reste > 0; i++) { this.tx(c, reste >= L[i].length ? L[i] : L[i].slice(0, Math.max(0, reste | 0)), x, y + i * (inter || 14), o); reste -= L[i].length + 1; }
    return L.length;
  },

  // ── la perle d'ARIA (oreillette nacrée) : motif commun du titre, des bandeaux et de l'affichage en jeu ──
  // la perle d'ARIA : peinte une fois (quatre dégradés et un rognage), puis posée comme une image avec son halo additif
  perle(c, x, y, r, a) {
    a = a == null ? 1 : a;
    let P = this._perle;
    if (!P) {
      P = this._perle = { corps: document.createElement('canvas'), halo: document.createElement('canvas') };
      P.corps.width = P.corps.height = 128; this.perleBrute(P.corps.getContext('2d'), 64, 64, 56);
      P.halo.width = P.halo.height = 128; const h = P.halo.getContext('2d'), g = h.createRadialGradient(64, 64, 8, 64, 64, 64);
      g.addColorStop(0, 'rgba(92,236,255,.36)'); g.addColorStop(.3, 'rgba(92,200,255,.11)'); g.addColorStop(1, 'rgba(92,236,255,0)'); h.fillStyle = g; h.fillRect(0, 0, 128, 128);
    }
    const ga = c.globalAlpha, k = r * 64 / 56;
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = ga * Math.min(1, a); c.drawImage(P.halo, x - r * 4, y - r * 4, r * 8, r * 8);
    if (a > 1) { c.globalAlpha = ga * Math.min(1, a - 1); c.drawImage(P.halo, x - r * 4, y - r * 4, r * 8, r * 8); }
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = ga;
    c.drawImage(P.corps, x - k, y - k, k * 2, k * 2);
  },
  perleBrute(c, x, y, r) {
    c.save(); let g;
    g = c.createRadialGradient(x - r * .36, y - r * .42, r * .04, x, y, r); g.addColorStop(0, '#ffffff'); g.addColorStop(.28, '#e6fbff'); g.addColorStop(.6, '#a8d4ea'); g.addColorStop(.86, '#7b83c4'); g.addColorStop(1, '#473c84');
    c.beginPath(); c.arc(x, y, r, 0, U.TAU); c.fillStyle = g; c.fill();
    c.save(); c.clip();
    g = c.createRadialGradient(x + r * .5, y + r * .62, 0, x + r * .5, y + r * .62, r * .95); g.addColorStop(0, 'rgba(255,168,214,.5)'); g.addColorStop(1, 'rgba(255,168,214,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
    g = c.createRadialGradient(x - r * .7, y + r * .5, 0, x - r * .7, y + r * .5, r * .8); g.addColorStop(0, 'rgba(120,255,230,.28)'); g.addColorStop(1, 'rgba(120,255,230,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
    c.restore();
    if (r > 6) { c.beginPath(); c.ellipse(x - r * .36, y - r * .46, r * .2, r * .1, -.6, 0, U.TAU); c.fillStyle = 'rgba(255,255,255,.9)'; c.fill(); }
    c.lineWidth = Math.max(.5, r * .03); c.strokeStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(x, y, r, 0, U.TAU); c.stroke();
    c.restore();
  },
  // voix : couronne de traits qui pulsent autour de la perle
  couronne(c, x, y, r, t, n, force, col) {
    c.save(); c.strokeStyle = col || this.C.cyan; c.lineWidth = 1.2; c.lineCap = 'round'; c.beginPath();
    for (let i = 0; i < n; i++) {
      const a = i / n * U.TAU, v = (.5 + .5 * Math.sin(t * 5.3 + i * 1.9)) * (.5 + .5 * Math.sin(t * 2.1 + i * .7)) * force, l = 1.5 + v * r * .5;
      c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.lineTo(x + Math.cos(a) * (r + l), y + Math.sin(a) * (r + l));
    }
    c.stroke(); c.restore();
  },
  // bandeau d'ARIA : perle, nom, texte qui se tape
  bandeau(c, x, y, l, texte, t, qui) {
    const o = { taille: 11.5, graisse: 500, esp: .2, align: 'left', couleur: '#f6f9ff' }, parle = t * 48 < texte.length;
    const n = Math.max(1, this.para(c, texte, -9999, -9999, l - 62, o, 14, 0)), h = 22 + n * 14;
    this.panneau(c, x, y, l, h, { fond: 'rgba(9,7,24,.78)', coupe: 6 });
    this.perle(c, x + 18, y + 17, 6, .8); this.couronne(c, x + 18, y + 17, 9, t, 14, parle ? 1 : .15);
    this.tx(c, qui || 'ARIA', x + 36, y + 11, { taille: 7.5, graisse: 700, esp: 2.4, align: 'left', couleur: this.C.cyan });
    this.para(c, texte, x + 36, y + 25, l - 62, o, 14, t * 48);
    return h;
  },

  // ── personnage du registre Persos, posé dans l'espace virtuel (pieds en hx, hy ; échelle s) ──
  persoK(id, arme) {
    if (!Persos.liste[id]) id = 'solal';
    const cle = arme ? id + '|' + arme : id;
    let K = this.corps[cle];
    if (K === undefined) { try { K = new Squelette.Corps(id); K.armeDef = (arme && Armes.liste[arme]) || null; } catch (e) { K = null; } this.corps[cle] = K; }
    return K;
  },
  // o : {face, vent, ombre (couleur : silhouette pleine, personnage non débloqué), lisere, epLisere (facteur d'épaisseur),
  //      arme (identifiant Armes.def tenu en main), prep(K) (pose : appelé avant le calcul), reflet (0…1 : reflet au sol mouillé, sous les pieds)}
  perso(c, id, hx, hy, s, o) {
    o = o || {};
    const K = this.persoK(id, o.arme); if (!K) return false;
    const v = Lumiere.vue, vx = v.x, vy = v.y, ve = v.e, eEcran = Ecran.RS * this.k * s;
    try {
      // tampon plafonné à 1 024 points de côté : un grand personnage sur un écran dense est peint un peu moins fin puis agrandi (coût borné sur téléphone)
      const R = 66 * (K.g && K.g.echelle || 1), e = Math.min(eEcran, 1020 / (2 * R)), q = eEcran / e;
      v.x = 0; v.y = 0; v.e = e;
      K.face = o.face || 1; K.x = hx / s; K.y = (hy + this.oy) / s; K.t += this.dt; if (o.prep) o.prep(K); K.calc();
      // rubans (écharpe, cape) : posés puis détendus à la première image et après un déplacement
      if (K._px == null || Math.abs(K._px - K.x) + Math.abs(K._py - K.y) > 12) { if (K.poseRubans) K.poseRubans(); for (let i = 0; i < 80; i++) { K.t += 1 / 60; K.simRubans(1 / 60, o.vent || 0); } K.calc(); }
      K._px = K.x; K._py = K.y; K.simRubans(1 / 60, o.vent || 0);
      // le corps est peint dans le tampon de Lumiere, puis posé ici : liseré fin (plafonné quand le personnage est grand), puis corps ou ombre
      Lumiere.silhouette(c, K.x, K.y - 30, R, null, K.face, null, z => K.dessine(z), 0);
      if (Lumiere.A && Lumiere.bc) {
        const t = Math.ceil(2 * R * e) + 4, b = Lumiere.bc, bx = Math.floor((K.x - R) * e), by = Math.floor((K.y - 30 - R) * e);
        const teint = col => { b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'copy'; b.drawImage(Lumiere.A, 0, 0); b.globalCompositeOperation = 'source-in'; b.fillStyle = col; b.fillRect(0, 0, t, t); b.globalCompositeOperation = 'source-over'; };
        const lis = o.lisere || (o.ombre ? null : (K.perso.lisere || this.C.cyan)), d = Math.max(1, Math.round(Math.min(1.15 * eEcran, 1.9 * Ecran.RS * this.k) * (o.epLisere || 1) * .55)) / q;      // tour 3 : liseré deux fois plus fin
        c.save(); c.setTransform(q, 0, 0, q, 0, 0); c.globalAlpha = o.alpha == null ? 1 : o.alpha;
        if (lis) { teint(lis); if (!o.ombre && Lumiere.masque) Lumiere.masque(b, t, K.face, K.x * e - bx, K.y * e - by, 63 * (K.g && K.g.echelle || 1) * e); }      // liseré directionnel, comme en jeu : tête, épaules et dos seulement
        if (o.reflet) {      // reflet : le tampon retourné sous la ligne des pieds, écrasé, fondu
          const gy = K.y * e, kr = .5, ga = c.globalAlpha;
          c.save(); c.beginPath(); c.rect(bx, gy, t, t * kr); c.clip(); c.globalAlpha = ga * o.reflet; c.setTransform(q, 0, 0, -kr * q, 0, gy * (1 + kr) * q);
          if (lis) c.drawImage(Lumiere.B, 0, 0, t, t, bx - K.face * d, by - d, t, t);
          c.drawImage(Lumiere.A, 0, 0, t, t, bx, by, t, t); c.restore(); c.setTransform(q, 0, 0, q, 0, 0); c.globalAlpha = ga;
        }
        if (lis) c.drawImage(Lumiere.B, 0, 0, t, t, bx - K.face * d, by - d, t, t);
        if (o.ombre) { teint(o.ombre); c.drawImage(Lumiere.B, 0, 0, t, t, bx, by, t, t); } else c.drawImage(Lumiere.A, 0, 0, t, t, bx, by, t, t);
        c.restore();
      }
    } catch (err) { this.corps[o.arme ? id + '|' + o.arme : id] = null; }
    v.x = vx; v.y = vy; v.e = ve; Dessin.eclair = false;
    return true;
  },

  // ── fond : Paris la nuit, peint une fois dans un tampon ──
  paris: null,
  fondParis(c, L, H) {
    if (!this.paris || this.paris.L !== L || this.paris.RS !== Ecran.RS) { const T = Ecran.tampon(L, H, 1); this.peintParis(T.c, L, H); this.paris = { T, L, RS: Ecran.RS }; }
    c.drawImage(this.paris.T.cv, 0, 0, L, H);
  },
  // fond des menus : la ville assombrie, une trame de régulation, quelques lucioles
  fondMenu(c, L, H, t) {
    this.fondParis(c, L, H);
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(8,6,24,.9)'); g.addColorStop(.55, 'rgba(10,7,30,.82)'); g.addColorStop(1, 'rgba(8,6,22,.93)');
    c.fillStyle = g; c.fillRect(0, 0, L, H);
    c.fillStyle = this.B + '.028)'; for (let x = (L / 2) % 48; x < L; x += 48) c.fillRect(x, 0, 1, H); for (let y = 6; y < H; y += 48) c.fillRect(0, y, L, 1);
    this.lucioles(c, L, H, this.t, .5);
  },
  // voile sombre posé sur le jeu figé (pause, fin, mort)
  voile(c, L, H, a, teinte) {
    c.fillStyle = 'rgba(7,5,20,' + (.74 * a) + ')'; c.fillRect(0, 0, L, H);
    const g = c.createRadialGradient(L / 2, H / 2, H * .3, L / 2, H / 2, L * .62); g.addColorStop(0, 'rgba(5,4,16,0)'); g.addColorStop(1, (teinte || 'rgba(5,4,16,') + (.7 * a) + ')'); c.fillStyle = g; c.fillRect(0, 0, L, H);
    c.fillStyle = this.B + (.022 * a) + ')'; for (let y = 1; y < H; y += 3) c.fillRect(0, y, L, 1);
  },
  lucioles(c, L, H, t, a) {
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 14; i++) {
      const x = ((i * 137.5 + t * (4 + i % 5)) % (L + 40)) - 20, y = 30 + ((i * 71.3) % (H * .62)) + Math.sin(t * .6 + i) * 6, s = .5 + .5 * Math.sin(t * 1.7 + i * 2.4);
      c.fillStyle = 'rgba(190,248,255,' + (a * (.15 + .45 * s)) + ')'; c.fillRect(x - .8, y - .8, 1.6, 1.6);
      c.fillStyle = 'rgba(92,236,255,' + (a * .1 * s) + ')'; c.fillRect(x - 3, y - 3, 6, 6);
    }
    c.restore();
  },
  pluie(c, L, H, t, a) {
    c.save(); c.lineWidth = 1; c.lineCap = 'butt';
    for (let p = 0; p < 2; p++) {
      const n = p ? 34 : 46, v = p ? 560 : 380, lg = p ? 26 : 15;
      c.strokeStyle = 'rgba(205,225,255,' + (a * (p ? .3 : .16)) + ')'; c.beginPath();
      for (let i = 0; i < n; i++) {
        const y = ((i * 53.7 + t * v * (1 + (i % 7) * .05)) % (H + 60)) - 30, x = ((i * 211.3 + p * 77) % (L + 140)) - 20 - y * .28;
        c.moveTo(x, y); c.lineTo(x - lg * .28, y + lg);
      }
      c.stroke();
    }
    c.restore();
  },
  tourEiffel(c, x, yb, h, col) {
    const w = h * .3;
    c.fillStyle = col; c.beginPath();
    c.moveTo(x - w, yb); c.quadraticCurveTo(x - w * .52, yb - h * .2, x - w * .4, yb - h * .3);
    c.quadraticCurveTo(x - w * .2, yb - h * .52, x - h * .014, yb - h * .9); c.lineTo(x - h * .004, yb - h); c.lineTo(x + h * .004, yb - h); c.lineTo(x + h * .012, yb - h * .9);
    c.quadraticCurveTo(x + w * .2, yb - h * .52, x + w * .4, yb - h * .3); c.quadraticCurveTo(x + w * .52, yb - h * .2, x + w, yb);
    c.lineTo(x + w * .66, yb); c.quadraticCurveTo(x, yb - h * .34, x - w * .66, yb); c.closePath(); c.fill();
    c.fillRect(x - w * .62, yb - h * .2, w * 1.24, h * .024); c.fillRect(x - w * .46, yb - h * .31, w * .92, h * .022); c.fillRect(x - w * .22, yb - h * .53, w * .44, h * .018);
  },
  peintParis(c, L, H) {
    const r = U.hasard(2041), D = Dessin;
    let g = c.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, '#090720'); g.addColorStop(.3, '#171238'); g.addColorStop(.58, '#33224e'); g.addColorStop(.8, '#6a3a5a'); g.addColorStop(.93, '#a85a58'); g.addColorStop(1, '#c97a5c');
    c.fillStyle = g; c.fillRect(0, 0, L, H);
    // nuages en bandes
    for (let i = 0; i < 22; i++) {
      const y = 26 + r() * 200, l = 110 + r() * 320, x = r() * (L + 200) - 200, h = 4 + r() * 8;
      D.rrect(c, x, y, l, h, h / 2); c.fillStyle = r() < .6 ? 'rgba(14,10,40,' + (.2 + r() * .2) + ')' : 'rgba(210,130,150,' + (.04 + r() * .07) + ')'; c.fill();
      D.rrect(c, x + l * .2, y + h * .8, l * .6, h * .7, h / 2); c.fill();
    }
    // lointain : butte et basilique, tour, tours de bureaux — presque gris
    const loin = '#55405f';
    c.fillStyle = loin; c.beginPath(); c.ellipse(L * .2, 300, L * .2, 44, 0, 0, U.TAU); c.fill();
    const bx = L * .2, by = 258;
    c.beginPath(); c.ellipse(bx, by - 8, 6.5, 12, 0, 0, U.TAU); c.fill(); c.fillRect(bx - 9, by - 6, 18, 14); c.fillRect(bx - .8, by - 27, 1.6, 9);
    c.beginPath(); c.ellipse(bx - 11, by - 1, 3.2, 6, 0, 0, U.TAU); c.fill(); c.beginPath(); c.ellipse(bx + 11, by - 1, 3.2, 6, 0, 0, U.TAU); c.fill();
    c.fillRect(bx + 17, by - 20, 5, 30); c.beginPath(); c.ellipse(bx + 19.5, by - 20, 2.5, 5, 0, 0, U.TAU); c.fill();
    this.tourEiffel(c, L * .535, 292, 170, loin);
    for (let i = 0; i < 7; i++) { const x = L * .82 + i * 15 + r() * 6, h = 26 + r() * 48; c.fillRect(x, 292 - h, 9 + r() * 5, h); }
    c.fillRect(L * .385, 292 - 62, 11, 62);
    for (let x = -10; x < L; ) { const w = 18 + r() * 40, h = 8 + r() * 20; c.fillRect(x, 292 - h, w + 1, h + 10); x += w; }
    // brume de profondeur
    g = c.createLinearGradient(0, 190, 0, 300); g.addColorStop(0, 'rgba(205,120,110,0)'); g.addColorStop(1, 'rgba(214,132,110,.34)'); c.fillStyle = g; c.fillRect(0, 190, L, 110);
    // deux rangs d'immeubles haussmanniens
    const rang = (base, h0, h1, mur, toit, lum) => {
      for (let x = -30; x < L + 10; ) {
        const w = 46 + r() * 70, h = h0 + r() * (h1 - h0), y = base - h;
        c.fillStyle = mur; c.fillRect(x, y, w, h + 60);
        c.fillStyle = toit; D.poly(c, [x - 1, y, x + 5, y - 11, x + w - 5, y - 11, x + w + 1, y]); c.fill();
        for (let k = 0, n = 1 + (r() * 3 | 0); k < n; k++) { const cx = x + 8 + r() * (w - 22), ch = 7 + r() * 9; c.fillStyle = mur; c.fillRect(cx, y - 11 - ch, 9, ch); for (let p = 0; p < 3; p++) c.fillRect(cx + .6 + p * 3, y - 14 - ch, 1.8, 3); }
        for (let fx = x + 6; fx < x + w - 6; fx += 9) {
          if (r() < .5) { c.fillStyle = toit; c.fillRect(fx, y - 8, 4, 5); }
          for (let fy = y + 5; fy < base + 30; fy += 11) { const q = r(); c.fillStyle = q < lum ? 'rgba(255,208,134,' + (.5 + r() * .45) + ')' : q < lum * 1.6 ? 'rgba(150,220,255,.3)' : 'rgba(10,6,30,.3)'; c.fillRect(fx, fy, 3.4, 6); }
        }
        x += w + (r() < .2 ? 6 + r() * 14 : 0);
      }
    };
    rang(290, 26, 60, '#392c55', '#473763', .1);
    g = c.createLinearGradient(0, 230, 0, 300); g.addColorStop(0, 'rgba(160,96,112,0)'); g.addColorStop(1, 'rgba(160,96,112,.3)'); c.fillStyle = g; c.fillRect(0, 230, L, 70);
    rang(322, 22, 52, '#241b40', '#30264f', .14);
    g = c.createLinearGradient(0, 270, 0, 330); g.addColorStop(0, 'rgba(60,40,90,0)'); g.addColorStop(1, 'rgba(60,40,90,.5)'); c.fillStyle = g; c.fillRect(0, 270, L, 60);
    // premier plan : le toit de zinc où l'on se tient
    const yt = 326;
    g = c.createLinearGradient(0, yt, 0, H); g.addColorStop(0, '#1b1638'); g.addColorStop(.3, '#110d2a'); g.addColorStop(1, '#090619'); c.fillStyle = g; c.fillRect(0, yt, L, H - yt);
    c.fillStyle = 'rgba(170,205,255,.07)'; for (let x = 8; x < L; x += 27) c.fillRect(x, yt, 1, 22);
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 26; i++) { const x = r() * L, w = 5 + r() * 16, ch = r() < .3; g = c.createLinearGradient(0, yt, 0, yt + 26); g.addColorStop(0, ch ? 'rgba(255,190,120,.2)' : 'rgba(120,200,255,.13)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x, yt, w, 26); }
    c.restore();
    c.fillStyle = 'rgba(180,225,255,.5)'; c.fillRect(0, yt, L, 1.2);
    // souches de cheminées qui encadrent
    const souche = (x, w, h) => {
      c.fillStyle = '#120e2b'; c.fillRect(x, yt - h, w, h + 4); c.fillStyle = '#1e1840'; c.fillRect(x - 2, yt - h - 4, w + 4, 5);
      for (let p = x + 4; p < x + w - 6; p += 11) { c.fillStyle = '#17122f'; c.fillRect(p, yt - h - 17, 6.5, 14); c.fillStyle = '#251d49'; c.fillRect(p - 1, yt - h - 19, 8.5, 3); }
      c.fillStyle = 'rgba(160,220,255,.32)'; c.fillRect(x, yt - h - 4, 1.2, h + 4);
    };
    souche(-14, 62, 58); souche(L * .245, 30, 26); souche(L - 44, 70, 44);
    c.strokeStyle = '#120e2b'; c.lineWidth = 1.6; c.beginPath(); const ax = L * .245 + 15; c.moveTo(ax, yt - 26); c.lineTo(ax, yt - 78); for (let i = 0; i < 4; i++) { c.moveTo(ax - 9 + i, yt - 74 + i * 7); c.lineTo(ax + 9 - i, yt - 74 + i * 7); } c.stroke();
    // vignette
    g = c.createRadialGradient(L / 2, H * .45, H * .5, L / 2, H * .45, L * .7); g.addColorStop(0, 'rgba(6,4,18,0)'); g.addColorStop(1, 'rgba(6,4,18,.6)'); c.fillStyle = g; c.fillRect(0, 0, L, H);
  }
};

// ── volet de fin de transition vers le jeu : se referme tout seul ──
IU.ecran('rideau', { pause: true, maj() { if (!IU.tr) Ecrans.ferme(); }, dessine() { } });
