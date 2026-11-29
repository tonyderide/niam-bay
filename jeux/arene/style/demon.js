'use strict';
/* Démon « Panse-Gueule » : un ventre-bouche sur pattes, petite tête idiote à un œil, hachoir trop grand.
   Il a encore la jambe d'un passant qui dépasse de la panse. Variantes : chair (neutre), clair (lié au Jour), sombre (lié à l'Ombre). */
const DPAL = {
  chair: { peau: '#e2765a', raie: '#6a1e4a', ventre: '#f4a07a', gueule: '#3a0610', dent: '#f6ecd0', langue: '#c8487a', oeil: '#fff4d8', iris: '#ff9a1a', corne: '#efe0c0', lame: '#c8c4c8', manche: '#5a3020', pant: '#3a4a6a', geta: '#8a5a30', sang: '#d0122a' },
  clair: { peau: '#f0d8a0', raie: '#c8862a', ventre: '#fff0c8', gueule: '#3a0610', dent: '#ffffff', langue: '#e0607a', oeil: '#fff8e8', iris: '#e0502a', corne: '#fff4dc', lame: '#e0dcd8', manche: '#6a3a22', pant: '#3a4a6a', geta: '#8a5a30', sang: '#d0122a' },
  sombre: { peau: '#3a2e4e', raie: '#ff5a2a', ventre: '#54406a', gueule: '#12020a', dent: '#e8d8c0', langue: '#a02a5a', oeil: '#ffd84a', iris: '#ff2a1a', corne: '#2a2030', lame: '#6a6070', manche: '#1a0c10', pant: '#2a3048', geta: '#4a2a18', sang: '#d0122a' },
};
function demonGrand(c, D) {
  // jambe éloignée
  part(c, limb([30, -66], [46, -16], 24, 17, [[.4, 1, 5]]), D.peau, { far: true });
  part(c, [[28, -22], [62, -22], [80, -8, 1], [72, -6], [74, 0, 1], [62, -3], [58, 1, 1], [26, 0, 1]], D.peau, { far: true, after: c => { c.fillStyle = css(D.corne); for (const x of [64, 74]) { trace(c, [[x, -8, 1], [x + 10, -4, 1], [x, -1, 1]]); c.fill() } } });
  // bras éloigné qui brandit le hachoir
  part(c, limb([60, -196], [104, -206], 20, 16, [[.4, 1, 5]]), D.peau, { far: true });
  part(c, limb([104, -206], [118, -246], 16, 13), D.peau, { far: true });
  part(c, [[112, -246], [118, -290], [124, -292], [124, -244]], D.manche, { sd: 3 });
  part(c, [[100, -296], [196, -340, 1], [214, -286, 1], [126, -256, 1]], D.lame, {
    sd: 14, lt: [[[106, -294], [194, -336], [196, -330], [110, -290]]],
    after: c => { c.fillStyle = css(D.sang); trace(c, [[150, -280], [214, -306], [214, -286, 1], [126, -256, 1], [130, -266]]); c.fill(); for (const [x, l] of [[150, 30], [170, 44], [192, 22]]) brush(c, [[x, -272], [x - 1, -272 + l]], 5, css(D.sang)); c.fillStyle = css(S.ink); c.beginPath(); c.arc(184, -322, 5, 0, TAU); c.fill() }
  });
  for (const [x, y] of [[150, -232], [172, -220], [194, -236]]) { part(c, [[x - 3, y - 8], [x + 3, y - 8], [x + 4, y + 2], [x, y + 7, 1], [x - 4, y + 2]], D.sang, { sd: 1, paint: false }) }
  hand(c, 120, -250, -1.6, 1.6, D.peau, 'grip', { far: true });
  // la panse
  const ventre = [[0, -246], [58, -232], [98, -184], [108, -124], [90, -66], [44, -36], [-18, -32], [-76, -54], [-108, -108], [-104, -172], [-66, -226]];
  part(c, ventre, D.peau, {
    sd: 30, dk: [[[98, -184], [108, -124], [90, -66], [44, -36], [60, -80], [80, -140]]],
    after: c => {
      // ventre plus clair + rayures
      c.fillStyle = css(D.ventre, .7); trace(c, [[-40, -150], [0, -172], [50, -160], [70, -110], [40, -56], [-30, -50], [-70, -90]]); c.fill();
      for (const r of [[[-20, -242], [-70, -206], [-92, -160]], [[30, -240], [70, -214], [92, -176]], [[-96, -90], [-70, -62], [-40, -48]], [[94, -96], [70, -60], [50, -46]]]) brush(c, r, 9, css(D.raie));
      // sang éclaboussé sur la panse
      c.fillStyle = css(D.sang); for (let i = 0; i < 7; i++) { c.beginPath(); c.ellipse(-60 + rnd() * 70, -100 + rnd() * 40, rr(2, 6), rr(2, 4), rnd() * 3, 0, TAU); c.fill() }
    }
  });
  // la gueule du ventre
  const g = [[-86, -140], [-40, -126], [6, -122], [56, -134], [92, -156, 1], [78, -100], [34, -70], [-24, -66], [-68, -88], [-90, -134, 1]];
  part(c, g, D.gueule, {
    sd: 0, norim: true, paint: false, after: c => {
      glow(c, 0, -96, 60, '#ff2a1a', .25);
      // dents du haut (pointes vers le bas) et du bas
      const up = sample([[-86, -140], [-40, -126], [6, -122], [56, -134], [92, -156]], 40), dn = sample([[-90, -134], [-68, -88], [-24, -66], [34, -70], [78, -100], [92, -156]], 40);
      for (let i = 2; i < up.length - 3; i += 4) { const a = up[i], b = up[i + 3]; trace(c, [[a[0], a[1] - 2, 1], [b[0], b[1] - 2, 1], [(a[0] + b[0]) / 2 + 2, (a[1] + b[1]) / 2 + 16 + (i % 8 ? 0 : 6), 1]]); c.fillStyle = css(D.dent); c.fill(); c.strokeStyle = css(S.ink); c.lineWidth = 1.6; c.stroke() }
      for (let i = 3; i < dn.length - 6; i += 4) { const a = dn[i], b = dn[i + 3]; trace(c, [[a[0], a[1] + 2, 1], [b[0], b[1] + 2, 1], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 13, 1]]); c.fillStyle = css(D.dent); c.fill(); c.strokeStyle = css(S.ink); c.lineWidth = 1.6; c.stroke() }
    }
  });
  // la jambe du passant qui dépasse du coin de la gueule (pantalon, socque geta), pointée vers le ciel
  part(c, limb([62, -136], [126, -176], 12, 10, [[.5, 1, 2]]), D.pant, { cr: [[[84, -146], [96, -156]]], after: c => { c.fillStyle = css(D.sang); trace(c, [[58, -150], [80, -150], [76, -132], [60, -118]]); c.fill() } });
  part(c, limb([126, -176], [140, -184], 9, 8), '#e9b48a', { sd: 2 });
  part(c, [[136, -204, 1], [144, -200, 1], [150, -168, 1], [142, -166, 1]], D.geta, { sd: 2 });
  part(c, [[146, -200, 1], [152, -198, 1], [154, -192, 1], [148, -194, 1]], D.geta, { sd: 1 });
  part(c, [[150, -178, 1], [156, -176, 1], [157, -170, 1], [151, -171, 1]], D.geta, { sd: 1 });
  for (const [x, l] of [[70, 24], [80, 36]]) part(c, ribbon([[x, -124], [x + 1, -124 + l]], 5, 3), D.sang, { sd: 1, paint: false });
  // langue pendante qui bave du sang
  part(c, [[-30, -82], [6, -86], [22, -64], [14, -30], [2, -12], [-12, -14], [-14, -40], [-28, -62]], D.langue, { sd: 10, cr: [[[-4, -80], [2, -30]]], lt: [[[-20, -76], [-10, -78], [-12, -50], [-18, -56]]], after: c => { brush(c, [[10, -50], [12, -20], [10, 4]], 5, css(D.sang)) } });
  // jambe proche
  part(c, limb([-36, -60], [-46, -16], 26, 18, [[.4, -1, 6]]), D.peau, {});
  part(c, [[-70, -20], [-26, -22], [-22, 0, 1], [-46, -2], [-54, 1, 1], [-66, -2], [-80, 1, 1], [-84, -8]], D.peau, { after: c => { c.fillStyle = css(D.corne); for (const x of [-84, -68, -54]) { trace(c, [[x, -8, 1], [x - 10, -3, 1], [x + 2, -1, 1]]); c.fill() } } });
  // petite tête idiote, un seul gros œil, cornes, bave
  part(c, [[-28, -238], [-34, -262, 1], [-22, -256], [-24, -272, 1]], D.corne, { sd: 3 });
  part(c, [[22, -248], [26, -276, 1], [32, -256]], D.corne, { sd: 3 });
  part(c, [[-30, -230], [-24, -258], [0, -268], [26, -258], [34, -236], [14, -224], [-14, -222]], D.peau, {
    sd: 9, after: c => {
      c.fillStyle = css(D.oeil); c.beginPath(); c.ellipse(2, -246, 15, 12, -.1, 0, TAU); c.fill(); c.strokeStyle = css(S.ink); c.lineWidth = 2.4; c.stroke();
      c.fillStyle = css(D.iris); c.beginPath(); c.arc(-4, -244, 7, 0, TAU); c.fill(); c.fillStyle = css(S.ink); c.beginPath(); c.arc(-5, -244, 3.2, 0, TAU); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(-2, -247, 1.6, 0, TAU); c.fill();
      brush(c, [[-14, -258], [0, -262], [16, -256]], 2.4, css(S.ink)); // sourcil
      c.fillStyle = css(S.ink); trace(c, [[-10, -230, 1], [8, -228, 1], [2, -224, 1]]); c.fill(); // bouche bête
    }
  });
  part(c, [[-2, -226], [2, -226], [3, -212], [0, -206, 1], [-3, -212]], D.sang, { sd: 1, paint: false });
  // bras proche : se tapote la panse, content
  part(c, limb([-80, -196], [-122, -156], 20, 15, [[.4, -1, 5]]), D.peau, {});
  part(c, limb([-122, -156], [-104, -112], 15, 12), D.peau, {});
  hand(c, -102, -108, .6, 1.6, D.peau, 'open', { fingers: [[-.3, 13], [-.05, 14], [.2, 13], [.45, 11]] });
}

function demonMini(c, D) {
  part(c, limb([8, -10], [12, -2], 5, 4), D.peau, { far: true, sd: 2 });
  part(c, [[22, -30], [28, -40], [34, -50], [40, -44], [32, -34], [26, -28]], D.lame, { sd: 3, after: c => { c.fillStyle = css(D.sang); trace(c, [[30, -34], [38, -44], [40, -40], [32, -32]]); c.fill() } });
  part(c, [[0, -42], [14, -38], [21, -28], [22, -16], [14, -6], [0, -4], [-14, -6], [-21, -16], [-20, -30], [-12, -39]], D.peau, {
    sd: 7, after: c => { brush(c, [[-16, -34], [-20, -24]], 2.6, css(D.raie)); brush(c, [[16, -34], [20, -24]], 2.6, css(D.raie)) }
  });
  part(c, [[-17, -26], [0, -22], [17, -26, 1], [12, -14], [0, -10], [-12, -14], [-18, -24, 1]], D.gueule, {
    sd: 0, norim: true, paint: false, after: c => { c.fillStyle = css(D.dent); for (let i = 0; i < 5; i++) { trace(c, [[-14 + i * 6, -25, 1], [-10 + i * 6, -24, 1], [-12 + i * 6, -19, 1]]); c.fill() } c.fillStyle = css(D.langue); trace(c, [[-4, -14], [4, -14], [3, -4], [-2, -3]]); c.fill() }
  });
  part(c, limb([-6, -20], [-22, -26], 2.6, 2.2), D.pant, { sd: 1 });
  part(c, limb([-8, -10], [-12, -2], 5, 4), D.peau, { sd: 2 });
  part(c, [[-8, -40], [-6, -50], [2, -53], [9, -49], [10, -41], [0, -38]], D.peau, { sd: 2.5, after: c => { c.fillStyle = css(D.oeil); c.beginPath(); c.ellipse(1, -46, 4.6, 3.6, 0, 0, TAU); c.fill(); c.fillStyle = css(S.ink); c.beginPath(); c.arc(0, -46, 1.7, 0, TAU); c.fill() } });
  part(c, [[-6, -48], [-8, -56, 1], [-3, -51]], D.corne, { sd: 1 }); part(c, [[6, -50], [9, -57, 1], [9, -49]], D.corne, { sd: 1 });
}
function dessineDemon(c, v, st, x, y, k = 1, dir = -1, gros = 1) {
  c.save(); c.translate(x, y); shadowBlob(c, 0, 0, 22 * k * gros, 6 * k * gros, st == 'jour' ? .5 : .7, st == 'jour' ? '#2a1020' : '#000');
  c.scale(k * dir * gros, k * gros); setAmb(st, .42); S.olw = 3.2 / gros; S.ilw = 1.1 / gros; S.k = .42; S.sdk = 1.2; seed(9);
  figure(c, cc => demonMini(cc, DPAL[v]));
  c.restore();
}
