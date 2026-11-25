'use strict';
// ───────── Entrees : clavier + tactile (schéma A : manette flottante à gauche, SAUT / ESQUIVE / ARME à droite) ─────────
// Le reste du jeu ne lit que : mx, my (−1…1), saut (tenu), sautP, esquiveP, armeP (toucher bref), special (tenu), pauseP.
// Les drapeaux « P » (pressé) sont remis à zéro par Entrees.finImage().
const Entrees = {
  mx: 0, my: 0, saut: false, sautP: false, esquiveP: false, armeP: false, special: false, pauseP: false, surchargeP: false,
  robot: false,                 // vrai : le robot écrit directement les champs ci-dessus
  tactile: false,               // vrai dès le premier doigt posé
  manette: null,                // {id, ox, oy, x, y}
  doigts: new Map(),            // doigts de droite : id → nom du bouton
  touches: {},
  appui: { saut: 0, esquive: 0, arme: 0, surcharge: 0, feu: 0 },   // lueur d'appui des boutons (0…1)
  tArme: -1,                    // durée de maintien du bouton ARME (−1 = relâché)
  surTouche: null,              // rappel (x, y) quand un écran de menu est ouvert
  SEUIL_TENU: 0.28,

  boutons() {
    const L = Ecran.L, H = Ecran.H, m = Math.max(0, (L - 844) * .25);
    return [
      { nom: 'saut', x: L - 60 - m, y: H - 60, r: 42 },
      { nom: 'esquive', x: L - 150 - m, y: H - 43, r: 31 },
      { nom: 'arme', x: L - 140 - m, y: H - 120, r: 30 },
      { nom: 'surcharge', x: L - 204 - m, y: H - 94, r: 26 }
    ];
  },
  boutonSous(x, y) {
    let meilleur = null, dm = 1e9;
    for (const b of this.boutons()) {
      if (b.nom === 'surcharge' && !this.surchargePrete) continue;      // le bouton Surcharge n'existe que jauge pleine
      const d = Math.hypot(x - b.x, y - b.y) - b.r;
      if (d < 20 && d < dm) { dm = d; meilleur = b.nom; }     // zone active plus large que le dessin
    }
    return meilleur;
  },
  presse(nom) {
    if (nom === 'saut') { this.sautP = true; this._sautTact = true; }
    else if (nom === 'esquive') this.esquiveP = true;
    else if (nom === 'surcharge') this.surchargeP = true;
    else if (nom === 'arme') { if (this.armeDirecte) { this.armeP = true; this.tArme = -2; } else this.tArme = 0; }      // spécial indisponible : l'arme change dès l'appui
    this.appui[nom] = 1;
  },
  relache(nom) {
    if (nom === 'saut') this._sautTact = false;
    else if (nom === 'arme') { if (this.tArme >= 0 && this.tArme < this.SEUIL_TENU) this.armeP = true; this.tArme = -1; }
    else if (nom === 'surcharge') { }
  },
  init() {
    const T = this.touches;
    addEventListener('keydown', e => {
      if (e.repeat) return;
      const k = e.code; T[k] = true;
      if (k === 'Space' || k === 'ArrowUp' || k === 'KeyZ' || k === 'KeyW') this.sautP = true;
      if (k === 'ShiftLeft' || k === 'ShiftRight') this.esquiveP = true;
      if (k === 'KeyX') this.armeP = true;
      if (k === 'KeyV') this.surchargeP = true;
      if (k === 'Escape' || k === 'KeyP') this.pauseP = true;
      if (k === 'Enter' && this.surTouche) this.surTouche(-1, -1);
      if (k.startsWith('Arrow') || k === 'Space') e.preventDefault();
    });
    addEventListener('keyup', e => { T[e.code] = false; });
    addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (e.pointerType !== 'mouse') this.tactile = true;
      const [x, y] = Ecran.logique(e);
      if (this.surTouche && this.surTouche(x, y)) { e.preventDefault(); return; }
      if (x > Ecran.L - 56 && y < 52) { this.pauseP = true; return; }
      if (x < 64 && y < 62) { this.surchargeP = true; return; }            // la perle d'ARIA reste un raccourci de la Surcharge
      if (x < Ecran.L * .5) { if (!this.manette) this.manette = { id: e.pointerId, ox: x, oy: y, x, y }; }
      else { const b = this.boutonSous(x, y); this.doigts.set(e.pointerId, b); if (b) this.presse(b); }
      e.preventDefault();
    }, { passive: false });
    addEventListener('pointermove', e => {
      const [x, y] = Ecran.logique(e), s = this.manette;
      if (s && s.id === e.pointerId) {
        s.x = x; s.y = y;
        const dx = x - s.ox, dy = y - s.oy, R = 48;
        if (Math.abs(dx) > R) s.ox = x - Math.sign(dx) * R;        // la base suit le pouce
        if (Math.abs(dy) > R) s.oy = y - Math.sign(dy) * R;
      }
      if (this.doigts.has(e.pointerId)) {                           // glisser d'un bouton à l'autre est accepté
        const av = this.doigts.get(e.pointerId), b = this.boutonSous(x, y);
        if (b && b !== av) { if (av) this.relache(av); this.doigts.set(e.pointerId, b); this.presse(b); }
      }
    });
    const fin = e => {
      if (this.manette && this.manette.id === e.pointerId) this.manette = null;
      if (this.doigts.has(e.pointerId)) { const b = this.doigts.get(e.pointerId); if (b) this.relache(b); this.doigts.delete(e.pointerId); }
    };
    addEventListener('pointerup', fin); addEventListener('pointercancel', fin);
    addEventListener('contextmenu', e => e.preventDefault());
    addEventListener('blur', () => { for (const k in T) T[k] = false; this.manette = null; this.doigts.clear(); this._sautTact = false; this.tArme = -1; });
  },
  // à appeler une fois par image, avant la simulation
  maj(dt) {
    for (const k in this.appui) this.appui[k] = Math.max(0, this.appui[k] - dt * 5);
    if (this.robot) return;
    const T = this.touches, s = this.manette;
    let mx = ((T.ArrowRight || T.KeyD) ? 1 : 0) - ((T.ArrowLeft || T.KeyA || T.KeyQ) ? 1 : 0);
    let my = (T.ArrowDown || T.KeyS) ? 1 : 0;
    if (s) {
      const vx = (s.x - s.ox) / 36, vy = (s.y - s.oy) / 36;
      mx = Math.abs(vx) < .2 ? 0 : U.borne(vx * 1.15, -1, 1);
      my = Math.abs(vy) < .45 ? 0 : U.borne(vy, -1, 1);
    }
    this.mx = mx; this.my = my;
    this.saut = !!(T.Space || T.ArrowUp || T.KeyZ || T.KeyW || this._sautTact);
    if (this.tArme >= 0) this.tArme += dt;
    this.special = !!T.KeyC || this.tArme >= this.SEUIL_TENU;
    if (this.saut) this.appui.saut = 1;
    if (this.tArme >= 0) this.appui.arme = 1;
  },
  // lu = faux quand la simulation n'a pas tourné cette image (arrêt sur impact) : SAUT, ESQUIVE, ARME et SURCHARGE pressés restent en attente
  finImage(lu) { this.pauseP = false; if (lu !== false) this.sautP = this.esquiveP = this.armeP = this.surchargeP = false; },
  surchargePrete: false, armeDirecte: false,

  _oB: { taille: 9, graisse: 600, esp: 1.2, couleur: 'rgba(240,248,255,.85)' }, _oS: { taille: 9, graisse: 700, esp: .6, couleur: '#eaffff' }, _oM: { taille: 9.5, graisse: 700, esp: 1.6, couleur: '#ffffff', ombre: 'rgba(8,6,22,.9)', epOmbre: 2.5 },
  // ── dessin des commandes tactiles : fines, lisibles, jamais sur la bande de jeu ──
  // info : {esquives, esquivesMax, rechargeEsquive (0…1), special (0…1 charge en cours), specialPret (0…1), couleurArme}
  dessine(c, info) {
    const D = Dessin, bs = this.boutons(); info = info || {};
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    for (const b of bs) {
      const a = this.appui[b.nom] || 0;
      if (b.nom === 'surcharge') {               // n'apparaît que jauge pleine : bouton pulsant, près du pouce
        if (!info.surcharge) continue;
        const p = .5 + .5 * Math.sin((info.t || 0) * 9), q = ((info.t || 0) * 1.3) % 1;
        c.beginPath(); c.arc(b.x, b.y, b.r, 0, U.TAU); c.fillStyle = 'rgba(40,110,150,' + (.5 + .25 * p) + ')'; c.fill();
        c.lineWidth = 2.2; c.strokeStyle = p > .5 ? '#ffffff' : '#bff8ff'; c.stroke();
        c.globalAlpha = 1 - q; c.lineWidth = 1.4; c.strokeStyle = '#bff8ff'; c.beginPath(); c.arc(b.x, b.y, b.r + q * 14, 0, U.TAU); c.stroke(); c.globalAlpha = 1;
        c.fillStyle = '#eaffff'; c.beginPath(); c.arc(b.x, b.y - 4, 5.5, 0, U.TAU); c.fill();
        c.lineWidth = 1.5; c.strokeStyle = '#eaffff'; for (let i = 0; i < 6; i++) { const an = i * U.TAU / 6 + (info.t || 0) * 2; c.beginPath(); c.moveTo(b.x + Math.cos(an) * 8.5, b.y - 4 + Math.sin(an) * 8.5); c.lineTo(b.x + Math.cos(an) * 11.5, b.y - 4 + Math.sin(an) * 11.5); c.stroke(); }
        D.texteVite(c, 'SURCHARGE', b.x, b.y + 14, this._oS);
        continue;
      }
      c.beginPath(); c.arc(b.x, b.y, b.r, 0, U.TAU);
      c.fillStyle = 'rgba(10,8,26,' + (.34 + .2 * a) + ')'; c.fill();
      if (a > 0) { c.fillStyle = 'rgba(190,240,255,' + (.22 * a) + ')'; c.fill(); }
      c.lineWidth = 1.4; c.strokeStyle = 'rgba(235,244,255,' + (.62 + .38 * a) + ')'; c.stroke();
      c.strokeStyle = c.fillStyle = 'rgba(240,248,255,' + (.86 + .14 * a) + ')';
      if (b.nom === 'saut') {
        c.lineWidth = 2.6;
        for (let i = 0; i < 2; i++) { c.beginPath(); c.moveTo(b.x - 13, b.y + 3 - i * 12); c.lineTo(b.x, b.y - 9 - i * 12); c.lineTo(b.x + 13, b.y + 3 - i * 12); c.stroke(); }
        D.texteVite(c, 'SAUT', b.x, b.y + 22, this._oB);
      } else if (b.nom === 'esquive') {
        c.lineWidth = 2.2;
        c.beginPath(); c.moveTo(b.x - 13, b.y - 4); c.lineTo(b.x + 9, b.y - 4); c.moveTo(b.x + 3, b.y - 10); c.lineTo(b.x + 10, b.y - 4); c.lineTo(b.x + 3, b.y + 2); c.stroke();
        c.lineWidth = 1.3; c.globalAlpha = .6;
        c.beginPath(); c.moveTo(b.x - 15, b.y - 10); c.lineTo(b.x - 5, b.y - 10); c.moveTo(b.x - 15, b.y + 2); c.lineTo(b.x - 7, b.y + 2); c.stroke(); c.globalAlpha = 1;
        D.texteVite(c, 'ESQUIVE', b.x, b.y + 16, this._oB);
        const n = info.esquivesMax || 0;          // charges d'esquive : petits arcs autour du bouton
        for (let i = 0; i < n; i++) {
          const a0 = U.PI - .5 * (n - 1) * .5 + i * .5 - .2 + .25, plein = i < (info.esquives || 0);
          const part = plein ? 1 : (i === (info.esquives || 0) ? (info.rechargeEsquive || 0) : 0);
          c.lineWidth = 2.4; c.strokeStyle = 'rgba(240,248,255,.22)'; c.beginPath(); c.arc(b.x, b.y, b.r + 4.5, a0, a0 + .4); c.stroke();
          if (part > 0) { c.strokeStyle = plein ? '#7ff2ff' : 'rgba(127,242,255,.55)'; c.beginPath(); c.arc(b.x, b.y, b.r + 4.5, a0, a0 + .4 * part); c.stroke(); }
        }
      } else {
        c.lineWidth = 1.8;                        // deux flèches en rond : arme suivante
        c.beginPath(); c.arc(b.x, b.y - 3, 8, -2.6, -.4); c.stroke();
        c.beginPath(); c.arc(b.x, b.y - 3, 8, .55, 2.75); c.stroke();
        c.beginPath(); c.moveTo(b.x + 9.5, b.y - 9.5); c.lineTo(b.x + 7.4, b.y - 5.8); c.lineTo(b.x + 3.6, b.y - 8); c.stroke();
        c.beginPath(); c.moveTo(b.x - 9.5, b.y + 3.5); c.lineTo(b.x - 7.4, b.y - .2); c.lineTo(b.x - 3.6, b.y + 2); c.stroke();
        D.texteVite(c, 'ARME', b.x, b.y + 15, this._oB);
        // tir spécial : il est prêt et le joueur ne l'a jamais lancé → « MAINTENIR » clignote au-dessus du bouton
        if (info.indice && (info.specialPret == null || info.specialPret >= 1) && !(info.special > 0)) { c.globalAlpha = .55 + .45 * Math.sin((info.t || 0) * 6); D.texteVite(c, 'MAINTENIR', b.x, b.y - b.r - 13, this._oM); c.globalAlpha = 1; }
        const pret = info.specialPret == null ? 1 : info.specialPret, col = info.couleurArme || '#7ff2ff';
        c.lineWidth = 2; c.strokeStyle = 'rgba(240,248,255,.2)'; c.beginPath(); c.arc(b.x, b.y, b.r + 4, 0, U.TAU); c.stroke();
        c.strokeStyle = pret >= 1 ? col : U.alpha(col, .45); c.beginPath(); c.arc(b.x, b.y, b.r + 4, -U.PI / 2, -U.PI / 2 + U.TAU * pret); c.stroke();
        if (info.special > 0) { c.lineWidth = 5; c.strokeStyle = '#ffffff'; c.beginPath(); c.arc(b.x, b.y, b.r + 5, -U.PI / 2, -U.PI / 2 + U.TAU * Math.min(1, info.special)); c.stroke(); c.fillStyle = U.alpha(col, .25 + .3 * info.special); c.beginPath(); c.arc(b.x, b.y, b.r * info.special, 0, U.TAU); c.fill(); }
      }
    }
    // manette : base là où le pouce s'est posé, sinon repère discret
    const s = this.manette, bx = s ? s.ox : 92, by = s ? s.oy : Ecran.H - 78;
    const px = s ? bx + U.borne(s.x - s.ox, -40, 40) : bx, py = s ? by + U.borne(s.y - s.oy, -40, 40) : by;
    c.globalAlpha = s ? 1 : .55;
    c.beginPath(); c.arc(bx, by, 44, 0, U.TAU); c.fillStyle = 'rgba(10,8,26,.26)'; c.fill();
    c.lineWidth = 1.3; c.strokeStyle = 'rgba(235,244,255,.5)'; c.stroke();
    c.lineWidth = 1.8; c.strokeStyle = 'rgba(235,244,255,.6)';
    c.beginPath(); c.moveTo(bx - 31, by - 6); c.lineTo(bx - 37, by); c.lineTo(bx - 31, by + 6); c.moveTo(bx + 31, by - 6); c.lineTo(bx + 37, by); c.lineTo(bx + 31, by + 6); c.stroke();
    c.beginPath(); c.arc(px, py, 19, 0, U.TAU); c.fillStyle = 'rgba(235,244,255,' + (s ? .34 : .2) + ')'; c.fill();
    c.lineWidth = 1.4; c.strokeStyle = 'rgba(245,250,255,.85)'; c.stroke();
    c.restore();
  }
};
