'use strict';
/* Héros à la taille du jeu (≈56 px), caméra plongeante : tête un peu grosse, corps raccourci, signes distinctifs exagérés.
   Pieds en 0,0, regard vers la droite. Dessinés avec le même moteur (silhouette épaisse + ombre franche + contre-jour). */
function miniA(c, P, st) {
  part(c, ribbon([[-2, -36], [-16, -40], [-28, -36], [-40, -42], [-50, -38]], 7, 3, null, -1.4), P.echarpe, { sd: 2, cr: [[[-16, -39], [-28, -37]]] });
  part(c, ribbon([[-2, -34], [-14, -31], [-26, -33], [-36, -28]], 5, 2.5, null, -1.4), P.echarpe2, { sd: 1.5, far: .4 });
  part(c, limb([-2, -16], [-10, -4], 4.2, 3.4), P.pant, { far: true, sd: 2 }); part(c, [[-15, -6], [-6, -6], [-6, -1, 1], [-16, -1, 1]], P.botte, { far: true, sd: 1 });
  part(c, limb([3, -16], [9, -4], 4.4, 3.4), P.pant, { sd: 2 }); part(c, [[4, -6], [12, -6], [15, -1, 1], [4, -1, 1]], P.botte, { sd: 1 });
  part(c, limb([6, -32], [15, -26], 3.4, 2.8), P.veste, { far: true, sd: 1.5 });
  part(c, [[-8, -35], [8, -36, 1], [10, -24], [7, -15, 1], [-7, -14, 1], [-10, -24]], P.veste, { sd: 4, after: c => { brush(c, [[6, -35], [-6, -16]], 2.2, css(P.veste2)) } });
  part(c, [[-8, -17, 1], [8, -18, 1], [8, -14, 1], [-8, -13, 1]], P.pant, { sd: 1 });
  part(c, limb([-6, -32], [-14, -22], 3.4, 2.8), P.veste, { sd: 1.5 });
  chainLinks(c, [[-15, -20], [-22, -14], [-24, -6]], 4, 1.6, P.metal, st);
  part(c, [[-28, -8, 1], [-20, -8, 1], [-20, -1, 1], [-28, -1, 1]], P.or, { sd: 1 });
  // tête : capuche + masque fendu
  part(c, [[-9, -40], [-8, -50], [0, -56], [9, -54], [12, -46], [10, -38], [0, -35]], P.capuche, { sd: 3 });
  part(c, [[0, -52], [9, -51], [13, -45], [12, -38, 1], [5, -36], [-1, -42]], P.masqueA, { sd: 1.2, after: c => { c.fillStyle = css(P.masqueB); c.fillRect(10, -52, 6, 16); c.fillStyle = css(P.or); c.fillRect(9.4, -52, 1.3, 16); c.fillStyle = css(st == 'ombre' ? '#ff4a2a' : P.oeil); c.fillRect(3, -46, 3.5, 1.8) } });
  if (st == 'ombre') glow(c, 5, -45, 6, '#ff3a2a', .9);
  part(c, [[-5, -41], [5, -43, 1], [8, -37], [0, -33], [-7, -35]], P.echarpe, { sd: 1.5 });
}
function miniB(c, P, st) {
  part(c, [[-4, -36], [-18, -26], [-26, -10, 1], [-20, -12, 1], [-18, -6, 1], [-12, -11, 1], [-8, -5, 1], [-4, -14]], P.doublure, { far: .4, sd: 2 });
  part(c, [[-6, -16], [6, -16], [10, -2, 1], [-12, -2, 1]], P.hakama, { sd: 3, cr: [[[-1, -14], [-2, -3]]] });
  part(c, [[-14, -4], [-4, -4], [-4, 0, 1], [-15, 0, 1]], P.botte, { sd: 1 }); part(c, [[4, -4], [13, -4], [14, 0, 1], [4, 0, 1]], P.botte, { sd: 1 });
  part(c, [[-8, -34], [8, -34, 1], [9, -18], [-9, -17]], P.kimono, { sd: 3 });
  part(c, [[-9, -22, 1], [9, -23, 1], [9, -18, 1], [-9, -17, 1]], P.obi, { sd: 1 });
  part(c, [[-10, -36], [10, -37, 1], [8, -30], [-10, -28]], P.manteau, { sd: 2 });
  // chaîne qui tournoie (traînée) au-dessus
  if (MODE == 'paint') { c.save(); c.globalAlpha = .4; c.strokeStyle = st == 'jour' ? '#fff4d8' : '#ff6a4a'; c.lineWidth = 3; c.beginPath(); c.ellipse(4, -58, 18, 6, 0, Math.PI * .9, Math.PI * 2.3); c.stroke(); c.restore() }
  part(c, limb([-6, -34], [-6, -52], 3, 2.6), P.manteau, { sd: 1.5 });
  part(c, [[18, -64], [25, -62], [24, -55], [17, -56]], P.metal, { sd: 1.5 });
  // chapeau très large, signe n°1 à cette taille
  part(c, [[-18, -44], [-2, -55, 1], [4, -55, 1], [22, -44], [20, -40, 1], [-16, -39, 1]], P.chapeau, { sd: 3, cr: [[[2, -54], [-10, -41]], [[2, -54], [10, -41]]] });
  part(c, [[0, -40], [10, -41], [11, -35], [6, -32], [1, -34]], P.masque, { sd: 1, after: c => { c.fillStyle = css(st == 'ombre' ? '#ff4a2a' : P.oeil); c.fillRect(4, -39, 5, 1.6); c.fillStyle = css(S.ink); c.fillRect(4, -35, 6, 1.5) } });
  if (st == 'ombre') glow(c, 6, -38, 6, '#ff3a2a', .9);
}
function miniC(c, P, st) {
  part(c, ribbon([[-4, -44], [-14, -46], [-24, -42], [-32, -46]], 6, 2.5, null, -1.4), P.cheveuxMini || P.cheveux, { sd: 1.5 });
  part(c, limb([-1, -16], [-14, -6], 4.4, 3.4), P.pant, { far: true, sd: 2 }); part(c, [[-20, -8], [-10, -6], [-11, -1, 1], [-21, -2, 1]], P.basket, { far: true, sd: 1 });
  part(c, limb([4, -17], [12, -5], 5, 3.6), P.pant, { sd: 2, after: c => brush(c, [[3, -16], [12, -6]], 1.6, css(P.pant2)) }); part(c, [[6, -6], [15, -6], [18, -1, 1], [6, -1, 1]], P.basket, { sd: 1, after: c => { c.fillStyle = css(P.basket2); c.fillRect(6, -3, 12, 1.5) } });
  // éventail ouvert derrière (grand, coloré)
  c.save(); c.translate(-8, -40); c.rotate(-2.3); c.scale(.3, .3); fan(c, 0, 0, 0, 1, P); c.restore();
  part(c, [[-8, -34], [8, -35, 1], [10, -24], [7, -15, 1], [-7, -14, 1], [-10, -24]], P.sweat, { sd: 4, after: c => brush(c, [[-1, -34], [0, -16]], 2, css(P.sweat2)) });
  part(c, [[-8, -36], [6, -38], [6, -33], [-7, -31]], P.sweat2, { sd: 1.5 });
  part(c, limb([6, -32], [18, -28], 3.2, 2.6), P.sweat, { sd: 1.5 }); part(c, [[18, -31, 1], [30, -32, 1], [30, -30, 1], [18, -27, 1]], P.metal, { sd: 1 });
  // masque de renard : oreilles + museau
  part(c, [[-2, -48], [0, -58, 1], [4, -49]], P.masque, { sd: 1, after: c => { c.fillStyle = css(P.masque2); c.fillRect(0, -53, 1.5, 4) } });
  part(c, [[-6, -46], [-3, -54, 1], [0, -48]], P.masque, { sd: 1 });
  part(c, [[-7, -44], [2, -50], [10, -46], [18, -40, 1], [9, -36], [-1, -35], [-7, -38]], P.masque, { sd: 2, after: c => { c.fillStyle = css(P.masque2); trace(c, [[2, -45, 1], [10, -43, 1], [3, -42, 1]]); c.fill(); c.fillStyle = css(st == 'ombre' ? '#ff4a2a' : S.ink); c.fillRect(3, -44.5, 4, 1.4) } });
  if (st == 'ombre') glow(c, 5, -44, 6, '#ff3a2a', .9);
}
function miniD(c, P, st) {
  part(c, limb([-26, -12], [34, -46], 1.6, 1.6, [], 0, 0), P.bois, { sd: .8, rd: .5, olw: S.olw * .8 });
  part(c, [[32, -44], [40, -52], [48, -56, 1], [42, -49], [35, -42, 1]], P.metal, { sd: 1.5 });
  part(c, [[2, -16], [12, -16], [16, -2, 1], [6, -2, 1]], P.laque, { far: true, sd: 2 });
  part(c, [[-10, -16], [0, -16], [-6, -2, 1], [-16, -2, 1]], P.laque, { sd: 2 });
  part(c, [[-17, -4], [-6, -4], [-6, 0, 1], [-18, 0, 1]], P.tissu2, { sd: 1 }); part(c, [[6, -4], [16, -4], [18, 0, 1], [6, 0, 1]], P.tissu2, { sd: 1 });
  part(c, [[-10, -20, 1], [10, -21, 1], [12, -12, 1], [-12, -11, 1]], P.laque, { sd: 2, after: c => { c.fillStyle = css(S.ink); c.fillRect(-12, -16, 24, 1) } });
  part(c, [[-9, -35], [9, -36, 1], [10, -22], [-10, -21]], P.laque, { sd: 4, after: c => { c.fillStyle = css(P.laque2); c.fillRect(-2, -32, 5, 4); c.fillStyle = css(P.cordon); c.fillRect(-10, -23, 20, 2) } });
  // épaulières larges : signe n°1
  part(c, [[-17, -38], [-6, -39, 1], [-5, -28, 1], [-18, -27, 1]], P.laque, { sd: 2, after: c => { c.fillStyle = css(P.cordon); c.fillRect(-12, -36, 1.6, 8) } });
  part(c, [[6, -39], [17, -38, 1], [18, -27, 1], [5, -28, 1]], P.laque, { sd: 2, far: .3 });
  part(c, limb([-12, -28], [-6, -20], 2.8, 2.4), P.tissu, { sd: 1 });
  part(c, [[-7, -52], [3, -55], [10, -50], [10, -41], [3, -37], [-6, -40]], P.cheveux, { sd: 2.5 });
  part(c, [[1, -48], [9, -48], [11, -42], [6, -38], [1, -40]], P.peau, { sd: 1.5, after: c => { c.fillStyle = css(P.masque); c.fillRect(1, -43, 11, 6); c.fillStyle = css(st == 'ombre' ? '#ff4a2a' : P.oeil); c.fillRect(4, -47, 4, 1.6) } });
  part(c, [[-8, -51, 1], [10, -52, 1], [10, -49, 1], [-8, -48, 1]], P.cordon, { sd: .8 });
  part(c, [[-8, -50], [-18, -48, 1], [-22, -42, 1], [-14, -46]], P.plume, { sd: 1 });
  if (st == 'ombre') glow(c, 6, -46, 6, '#ff3a2a', .9);
}
const MINI = { A: miniA, B: miniB, C: miniC, D: miniD };

/* dessine un mini-héros en x,y (pieds), k = zoom, dir = ±1 */
function dessineMini(c, id, st, x, y, k = 1, dir = 1) {
  c.save(); c.translate(x, y); shadowBlob(c, 0, 0, 16 * k, 5 * k, st == 'jour' ? .5 : .7, st == 'jour' ? '#2a1020' : '#000');
  // anneau au sol du héros (repère toujours visible)
  c.strokeStyle = st == 'jour' ? 'rgba(255,255,255,.55)' : 'rgba(255,200,255,.5)'; c.lineWidth = 1.5 * k; c.beginPath(); c.ellipse(0, 0, 14 * k, 4.6 * k, 0, 0, TAU); c.stroke();
  c.scale(k * dir, k); setAmb(st, .42 / 1);
  S.olw = 3.2; S.ilw = 1.1; S.k = .42; S.sdk = 1.2;
  const P = PAL[id][st]; seed(5);
  figure(c, cc => MINI[id](cc, P, st));
  c.restore();
}
function miniPanneau(c, x, y, w, h, hero) {
  const hh = (h - 8) / 2;
  ['jour', 'ombre'].forEach((st, j) => {
    const ty = y + j * (hh + 8);
    rue(c, x, ty, w, hh, st, 11 + j * 0 + hero.id.charCodeAt(0), { facade: false });
    c.save(); c.beginPath(); c.rect(x, ty, w, hh); c.clip();
    dessineMini(c, hero.id, st, x + 50, ty + hh * .52, 1, 1);
    dessineMini(c, hero.id, st, x + 118, ty + hh * .62, 1, -1);
    tir(c, x + 88, ty + hh * .25, 6, 'jour'); tir(c, x + 30, ty + hh * .82, 6, 'ombre'); tir(c, x + 100, ty + hh * .84, 6, 'jour');
    dessineMini(c, hero.id, st, x + w - 52, ty + hh - 12, 2, 1);
    c.restore();
    c.font = '600 11px system-ui, sans-serif'; c.fillStyle = 'rgba(255,240,220,.85)'; c.textAlign = 'left';
    c.fillText(`taille réelle ×1 · zoom ×2`, x + 6, ty + 14);
  });
}
