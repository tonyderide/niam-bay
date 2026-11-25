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
  armes: null, iArme: 0, armeChoix: -1,   // armes portées et arme en main (tenus à jour par Jeu.rendu) ; arme choisie par glissé (lue par Joueur)
  choix: { on: false, id: -1, x: 0, y: 0, vise: -1 },      // sélecteur d'arme : ouvert en glissant le pouce hors du bouton ARME, vers le haut
  surTouche: null,              // rappel (x, y) quand un écran de menu est ouvert
  SEUIL_TENU: 0.28,

  boutons() {
    const L = Ecran.L, H = Ecran.H, m = Math.max(0, (L - 844) * .25);
    return [
      { nom: 'saut', x: L - 60 - m, y: H - 60, r: 42 },
      { nom: 'esquive', x: L - 150 - m, y: H - 43, r: 31 },
      { nom: 'arme', x: L - 236 - m, y: H - 46, r: 30 },          // rangée basse, sous la ligne de sol (Ecran.SOL = 292)
      { nom: 'surcharge', x: L - 152 - m, y: H - 112, r: 27 }     // n'existe que jauge pleine ; au-dessus d'ESQUIVE, sans chevauchement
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
    else if (nom === 'arme') {
      if (this.choix.on) { if (this.choix.vise >= 0) this.armeChoix = this.choix.vise; this.choix.on = false; }      // sélecteur ouvert : on prend l'arme visée, ou rien
      else if (this.tArme >= 0 && this.tArme < this.SEUIL_TENU) this.armeP = true;
      this.tArme = -1;
    }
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
      if (this.doigts.get(e.pointerId) === 'arme' && this.glisseArme(x, y)) return;      // glisser depuis ARME : sélecteur d'arme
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
    addEventListener('blur', () => { for (const k in T) T[k] = false; this.manette = null; this.doigts.clear(); this._sautTact = false; this.tArme = -1; this.choix.on = false; });
  },
  // ── sélecteur d'arme : le pouce posé sur ARME glisse vers le haut, une pastille par autre arme s'ouvre à 56 points ; relâcher dessus la prend ──
  pastille(k, n, b, o) { const a = n === 1 ? -U.PI / 2 : -U.PI / 2 + (k - (n - 1) / 2) * 1.5 / (n - 1) * (n > 2 ? 1.6 : 1); o.x = b.x + Math.cos(a) * 66; o.y = b.y + Math.sin(a) * 66; return o; },
  _pa: { x: 0, y: 0 },
  glisseArme(x, y) {
    const A = this.armes, n = A ? A.length - 1 : 0, C = this.choix; if (n < 1) return false;
    let b = null; const bs = this.boutons(); for (let i = 0; i < bs.length; i++) if (bs[i].nom === 'arme') b = bs[i];
    if (!b) return false;
    if (!C.on) { if (y > b.y - b.r * .55 || Math.hypot(x - b.x, y - b.y) < b.r + 4) return false; C.on = true; this.tArme = -2; }      // ouvert : ni toucher bref, ni tir spécial
    C.vise = -1; let k = 0, dm = 34;
    for (let i = 0; i < A.length; i++) { if (i === this.iArme) continue; const p = this.pastille(k++, n, b, this._pa), d = Math.hypot(x - p.x, y - p.y); if (d < dm) { dm = d; C.vise = i; } }
    return true;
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
  finImage(lu) { this.pauseP = false; if (lu !== false) { this.sautP = this.esquiveP = this.armeP = this.surchargeP = false; this.armeChoix = -1; } },
  surchargePrete: false, armeDirecte: false,

  // libellés : 11 points au moins (plancher de l'ATH)
  _oB: { taille: 11, graisse: 600, esp: 1, couleur: 'rgba(240,248,255,.9)' }, _oS: { taille: 11, graisse: 700, esp: 1, couleur: '#eaffff', ombre: 'rgba(8,6,22,.9)', epOmbre: 2.5 }, _oM: { taille: 11, graisse: 700, esp: 1.6, couleur: '#ffffff', ombre: 'rgba(8,6,22,.9)', epOmbre: 2.5 },
  _oBe: { taille: 11, graisse: 600, esp: .1, couleur: 'rgba(240,248,255,.9)' },
  _oPa: { taille: 11, graisse: 700, esp: .6, couleur: '#ffffff', ombre: 'rgba(8,6,22,.9)', epOmbre: 2.5 },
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
        c.beginPath(); c.arc(b.x, b.y, b.r, 0, U.TAU); c.fillStyle = 'rgba(40,110,150,.5)'; c.fill(); c.globalAlpha = .25 * p; c.fillStyle = 'rgba(40,110,150,1)'; c.fill(); c.globalAlpha = 1;
        c.lineWidth = 2.2; c.strokeStyle = p > .5 ? '#ffffff' : '#bff8ff'; c.stroke();
        c.globalAlpha = 1 - q; c.lineWidth = 1.4; c.strokeStyle = '#bff8ff'; c.beginPath(); c.arc(b.x, b.y, b.r + q * 14, 0, U.TAU); c.stroke(); c.globalAlpha = 1;
        c.fillStyle = '#eaffff'; c.beginPath(); c.arc(b.x, b.y - 4, 5.5, 0, U.TAU); c.fill();
        c.lineWidth = 1.5; c.strokeStyle = '#eaffff'; for (let i = 0; i < 6; i++) { const an = i * U.TAU / 6 + (info.t || 0) * 2; c.beginPath(); c.moveTo(b.x + Math.cos(an) * 8.5, b.y - 4 + Math.sin(an) * 8.5); c.lineTo(b.x + Math.cos(an) * 11.5, b.y - 4 + Math.sin(an) * 11.5); c.stroke(); }
        D.texteVite(c, 'SURCHARGE', b.x, b.y - b.r - 9, this._oS);         // libellé au-dessus du disque : il ne déborde plus sur ses voisins
        continue;
      }
      c.beginPath(); c.arc(b.x, b.y, b.r, 0, U.TAU);
      // bouton au repos : couleurs constantes (aucune chaîne fabriquée par image)
      c.fillStyle = a > 0 ? 'rgba(10,8,26,' + (.34 + .2 * a) + ')' : 'rgba(10,8,26,.34)'; c.fill();
      if (a > 0) { c.fillStyle = 'rgba(190,240,255,' + (.22 * a) + ')'; c.fill(); }
      c.lineWidth = 1.4; c.strokeStyle = a > 0 ? 'rgba(235,244,255,' + (.62 + .38 * a) + ')' : 'rgba(235,244,255,.62)'; c.stroke();
      c.strokeStyle = c.fillStyle = a > 0 ? 'rgba(240,248,255,' + (.86 + .14 * a) + ')' : 'rgba(240,248,255,.86)';
      if (b.nom === 'saut') {
        c.lineWidth = 2.6;
        for (let i = 0; i < 2; i++) { c.beginPath(); c.moveTo(b.x - 13, b.y + 3 - i * 12); c.lineTo(b.x, b.y - 9 - i * 12); c.lineTo(b.x + 13, b.y + 3 - i * 12); c.stroke(); }
        D.texteVite(c, 'SAUT', b.x, b.y + 23, this._oB);
      } else if (b.nom === 'esquive') {
        c.lineWidth = 2.2;
        c.beginPath(); c.moveTo(b.x - 13, b.y - 4); c.lineTo(b.x + 9, b.y - 4); c.moveTo(b.x + 3, b.y - 10); c.lineTo(b.x + 10, b.y - 4); c.lineTo(b.x + 3, b.y + 2); c.stroke();
        c.lineWidth = 1.3; c.globalAlpha = .6;
        c.beginPath(); c.moveTo(b.x - 15, b.y - 10); c.lineTo(b.x - 5, b.y - 10); c.moveTo(b.x - 15, b.y + 2); c.lineTo(b.x - 7, b.y + 2); c.stroke(); c.globalAlpha = 1;
        D.texteVite(c, 'ESQUIVE', b.x, b.y + 15, this._oBe);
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
        // tir spécial jamais lancé : « MAINTENIR » au-dessus du bouton, 2 s, trois fois au plus dans la vie du joueur (voir Jeu.indiceMaintenir)
        if (info.indice && !(info.special > 0)) D.texteVite(c, 'MAINTENIR', b.x, b.y - b.r - 13, this._oM);
        const pret = info.specialPret == null ? 1 : info.specialPret, col = info.couleurArme || '#7ff2ff';
        c.lineWidth = 2; c.strokeStyle = 'rgba(240,248,255,.2)'; c.beginPath(); c.arc(b.x, b.y, b.r + 4, 0, U.TAU); c.stroke();
        c.strokeStyle = col; if (pret < 1) c.globalAlpha = .45; c.beginPath(); c.arc(b.x, b.y, b.r + 4, -U.PI / 2, -U.PI / 2 + U.TAU * pret); c.stroke(); c.globalAlpha = 1;
        if (info.special > 0) { c.lineWidth = 5; c.strokeStyle = '#ffffff'; c.beginPath(); c.arc(b.x, b.y, b.r + 5, -U.PI / 2, -U.PI / 2 + U.TAU * Math.min(1, info.special)); c.stroke(); c.fillStyle = U.alpha(col, .25 + .3 * info.special); c.beginPath(); c.arc(b.x, b.y, b.r * info.special, 0, U.TAU); c.fill(); }
      }
    }
    // sélecteur d'arme ouvert : une pastille par autre arme, celle que vise le pouce est pleine
    if (this.choix.on && this.armes) {
      let b = null; for (let i = 0; i < bs.length; i++) if (bs[i].nom === 'arme') b = bs[i];
      const A = this.armes, n = A.length - 1; let k = 0;
      if (b) for (let i = 0; i < A.length; i++) {
        if (i === this.iArme) continue; const p = this.pastille(k++, n, b, this._pa), ici = this.choix.vise === i, col = A[i].couleur || '#7ff2ff';
        c.beginPath(); c.arc(p.x, p.y, ici ? 25 : 21, 0, U.TAU); c.fillStyle = ici ? U.alpha(col, .5) : 'rgba(10,8,26,.7)'; c.fill(); c.lineWidth = ici ? 2.4 : 1.4; c.strokeStyle = ici ? '#ffffff' : col; c.stroke();
        D.texteVite(c, A[i].nom.toUpperCase(), p.x + (n > 1 ? (p.x < b.x ? -10 : 10) : 0), p.y - (ici ? 35 : 31), this._oPa);
        if (typeof IU !== 'undefined' && IU.dessineArme) IU.dessineArme(c, A[i], p.x, p.y, 1.05, 'vrai');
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
    c.beginPath(); c.arc(px, py, 19, 0, U.TAU); c.fillStyle = s ? 'rgba(235,244,255,.34)' : 'rgba(235,244,255,.2)'; c.fill();
    c.lineWidth = 1.4; c.strokeStyle = 'rgba(245,250,255,.85)'; c.stroke();
    c.restore();
  }
};
