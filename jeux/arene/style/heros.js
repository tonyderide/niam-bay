'use strict';
/* Les quatre propositions de héros, en grand (≈300 unités de haut, pieds en 0,0, regard vers la droite). */

/* ---------- palettes ---------- */
const PAL = {
  A: {
    jour: { capuche: '#2e3a5e', peau: '#e9b48a', cheveux: '#2a1d2a', veste: '#f4ecdc', veste2: '#d8a94a', pant: '#3d3550', bande: '#e8dcc0', botte: '#2c2230', echarpe: '#ff8a1e', echarpe2: '#c2410c', masqueA: '#fbf6ea', masqueB: '#232036', or: '#f0b83a', metal: '#b8b0a8', sac: '#8a5a32', oeil: '#1d1118' },
    ombre: { capuche: '#2a1a3e', peau: '#8a6a7a', cheveux: '#120a14', veste: '#3a2e50', veste2: '#7a3cc8', pant: '#241c32', bande: '#4a3a58', botte: '#0e0a12', echarpe: '#b04aff', echarpe2: '#5a1a9a', masqueA: '#e8e0f0', masqueB: '#160f22', or: '#c890ff', metal: '#6a6070', sac: '#3a2228', oeil: '#ff3a2a' },
  },
  B: {
    jour: { peau: '#d9a07a', cheveux: '#1c1418', manteau: '#e6d2a8', manteau2: '#a8442c', doublure: '#7a2a26', kimono: '#30304a', obi: '#d9a03a', hakama: '#4a3a3a', chapeau: '#d8b46a', chapeau2: '#9a7038', masque: '#f2eadc', masque2: '#c43a2a', metal: '#c8c0b8', corde: '#e8d8a8', botte: '#2a2024', oeil: '#1d1118' },
    ombre: { peau: '#6a5060', cheveux: '#0a0608', manteau: '#3e3044', manteau2: '#8a1a3a', doublure: '#3a0a1a', kimono: '#221a2e', obi: '#9a3cff', hakama: '#2a1e2a', chapeau: '#3a2c30', chapeau2: '#1a1214', masque: '#d8d0e0', masque2: '#7a2aff', metal: '#5a5260', corde: '#6a5a6a', botte: '#0a0608', oeil: '#ff3a2a' },
  },
  C: {
    jour: { peau: '#c98a62', cheveux: '#221a2a', sweat: '#f6efe2', sweat2: '#e85a8a', pant: '#2e3850', pant2: '#e8b03a', basket: '#fbf7f0', basket2: '#e85a8a', masque: '#fbf6ee', masque2: '#e0402a', masqueOr: '#f0b83a', eventail: '#f6e8c8', eventail2: '#e85a8a', metal: '#c0b8b0', oeil: '#1d1118' },
    ombre: { peau: '#6a4a5a', cheveux: '#0e0a12', sweat: '#352a44', sweat2: '#c040ff', pant: '#1e1828', pant2: '#9a4ae8', basket: '#2a2234', basket2: '#c040ff', masque: '#e0d8ec', masque2: '#8a1aff', masqueOr: '#b080ff', eventail: '#2a1a34', eventail2: '#c040ff', metal: '#5a5262', oeil: '#ff3a2a' },
  },
  D: {
    jour: { peau: '#dba27c', cheveux: '#1a1216', laque: '#f2ead8', laque2: '#c8962c', cordon: '#e0602a', tissu: '#2c2a40', tissu2: '#4a4466', metal: '#d0c8c0', bois: '#6a3a22', masque: '#d9a33a', masque2: '#2a1a22', plume: '#fff4dc', oeil: '#1d1118' },
    ombre: { peau: '#6a4a5a', cheveux: '#0a0608', laque: '#30243c', laque2: '#9a4aff', cordon: '#ff3a2a', tissu: '#1e1828', tissu2: '#3a2c48', metal: '#5a5262', bois: '#2a1418', masque: '#e8e0f0', masque2: '#b060ff', plume: '#3a2a44', oeil: '#ff3a2a' },
  },
};

/* ---------- A — « Kagé », coursier élancé, longue écharpe, antivol-chaîne ---------- */
function chainLinks(c, p, n, w, col, state) {
  // chaîne le long d'une courbe : maillons alternés (face / tranche)
  const s = sample(p, 200); const step = Math.max(1, Math.floor(s.length / n));
  for (let i = 0; i < s.length - step; i += step) {
    const a = s[i], b = s[Math.min(s.length - 1, i + step)], ang = Math.atan2(b[1] - a[1], b[0] - a[0]), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    c.save(); c.translate(mx, my); c.rotate(ang);
    const face = (i / step) % 2 == 0;
    const ring = face ? [[-l * .62, 0], [-l * .3, -w], [l * .3, -w], [l * .62, 0], [l * .3, w], [-l * .3, w]] : [[-l * .62, 0, 1], [-l * .2, -w * .35], [l * .2, -w * .35], [l * .62, 0, 1], [l * .2, w * .35], [-l * .2, w * .35]];
    part(c, ring, col, { sd: w * .5, rd: w * .25, ilw: S.ilw * .8 });
    if (MODE == 'paint' && face) { c.beginPath(); c.ellipse(0, 0, l * .3, w * .38, 0, 0, TAU); c.fillStyle = css(S.ink); c.fill() }
    c.restore();
  }
}

function heroA(c, P, st) {
  // --- écharpe, pan arrière (derrière tout)
  const e2 = [[22, -238], [-10, -230], [-44, -216], [-80, -226], [-112, -214], [-146, -226], [-170, -218]];
  part(c, ribbon(e2, 15, 6, null, -1.6), P.echarpe2, { sd: 4, far: .5, cr: [[[-40, -218], [-76, -224]], [[-104, -216], [-140, -224]]] });
  // pan de veste arrière soulevé par la course
  part(c, [[-8, -168], [-30, -160], [-60, -162, 1], [-46, -150], [-66, -136, 1], [-36, -140], [-20, -134, 1], [-6, -146]], P.veste, { far: .45, cr: [[[-20, -156], [-48, -152]]] });
  // --- jambe arrière (poussée)
  const hipF = [22, -150], kneeF = [-20, -98], ankF = [-62, -50];
  part(c, limb(hipF, kneeF, 18, 13, [[.5, -1, 3], [.3, 1, 2]]), P.pant, { far: true, cr: [[[8, -128], [-8, -112]], [[-6, -104], [-22, -100]]] });
  part(c, limb(kneeF, ankF, 13, 9, [[.35, -1, 5]]), P.bande, { far: true, cr: [[[-30, -86], [-36, -78]], [[-38, -76], [-46, -66]], [[-46, -66], [-54, -58]]] });
  part(c, [[-56, -60], [-70, -44], [-84, -24, 1], [-92, -16], [-88, -10, 1], [-74, -16], [-58, -32], [-50, -46]], P.botte, { far: true });
  // --- bras arrière (en avant, main ouverte qui tend)
  const shF = [58, -228], elF = [92, -206], wrF = [120, -220];
  part(c, limb(shF, elF, 12, 9, [[.25, 1, 3]]), P.veste, { far: true });
  part(c, limb(elF, wrF, 9, 7, [[.3, 1, 2.5]]), P.bande, { far: true, cr: [[[98, -214], [102, -202]], [[106, -218], [110, -206]]] });
  hand(c, 120, -220, -0.35, 1.15, P.peau, 'open', { far: true, fingers: [[-.55, 13], [-.2, 15], [.12, 14], [.42, 11]] });
  // --- torse penché (veste courte de coursier)
  const torso = [[24, -242], [6, -228], [-4, -208], [-10, -182], [-12, -162], [-16, -146, 1], [40, -150, 1], [46, -166], [54, -186], [64, -206], [64, -226], [52, -242], [40, -248]];
  part(c, torso, P.veste, {
    cr: [[[56, -206], [44, -190], [40, -172]], [[20, -232], [26, -206], [22, -180]], [[-4, -186], [10, -176]], [[46, -174], [30, -168]]],
    dk: [[[-4, -208], [-10, -182], [-12, -162], [-16, -146], [4, -146], [0, -170], [8, -196]]],
    after: (c) => { c.lineWidth = 5; c.strokeStyle = css(P.veste2); trace(c, [[40, -152], [8, -146], [-16, -148]], false); c.stroke(); brush(c, [[40, -246], [46, -220], [50, -196], [46, -168]], 3, css(P.veste2)) }
  });
  part(c, [[-17, -154], [42, -160, 1], [44, -148, 1], [-16, -142, 1]], P.pant, { sd: 3 });
  // sac de coursier
  part(c, [[-38, -170, 1], [-6, -166, 1], [-2, -132, 1], [-40, -136, 1]], P.sac, { cr: [[[-36, -150], [-6, -148]]], lt: [[[-36, -168], [-10, -165], [-12, -162], [-35, -164]]] });
  part(c, [[-38, -170, 1], [-6, -166, 1], [-8, -152, 1], [-40, -156, 1]], mix(P.sac, '#000', .15), { sd: 2 });
  part(c, ribbon([[56, -238], [34, -206], [8, -178], [-16, -162]], 7, 7), P.veste2, { sd: 2, rd: 1.2 });
  // --- jambe avant (pliée, en appui)
  const hipN = [8, -148], kneeN = [48, -98], ankN = [36, -24];
  part(c, limb(hipN, kneeN, 20, 13, [[.45, 1, 5], [.4, -1, 2]]), P.pant, { cr: [[[30, -118], [40, -108]], [[18, -132], [26, -112]], [[38, -104], [50, -106]]] });
  part(c, limb(kneeN, ankN, 13, 9, [[.3, -1, 6]]), P.bande, { cr: [[[34, -82], [50, -86]], [[33, -68], [47, -72]], [[32, -54], [44, -58]], [[32, -40], [42, -44]]] });
  part(c, [[26, -34], [44, -36], [52, -22], [68, -14], [76, -6, 1], [72, -1, 1], [24, -1, 1], [22, -14]], P.botte, { lt: [[[46, -30], [54, -20], [50, -18]]], cr: [[[56, -14], [58, -3]]] });
  // --- tête : capuche, masque fendu, mèches
  part(c, limb([42, -252], [38, -238], 8, 9), P.peau, { sd: 4 });
  part(c, [[20, -244], [22, -272], [36, -294], [58, -302], [76, -292], [84, -274], [82, -252], [68, -238], [40, -236]], P.capuche, {
    cr: [[[30, -282], [28, -256]], [[40, -296], [36, -270]]], dk: [[[20, -244], [22, -272], [30, -270], [34, -246]]]
  });
  part(c, [[56, -284], [72, -282], [82, -270], [84, -256, 1], [76, -244], [64, -242], [55, -252], [52, -270]], P.masqueA, {
    sd: 5, after: (c) => {
      c.beginPath(); c.moveTo(72, -292); c.lineTo(74, -272); c.lineTo(70, -264); c.lineTo(75, -254); c.lineTo(72, -238); c.lineTo(96, -238); c.lineTo(96, -292); c.closePath(); c.fillStyle = css(P.masqueB); c.fill();
      brush(c, [[72, -290], [74, -272], [70, -264], [75, -254], [72, -240]], 3, css(P.or));
      c.fillStyle = css(st == 'ombre' ? '#ff4a2a' : P.oeil); trace(c, [[58, -268, 1], [68, -271, 1], [67, -264, 1]]); c.fill();
      c.fillStyle = css(st == 'ombre' ? '#ff4a2a' : P.or); trace(c, [[76, -269, 1], [83, -267, 1], [77, -263, 1]]); c.fill();
      brush(c, [[57, -256], [64, -250]], 2, css(P.or)); brush(c, [[58, -276], [66, -279]], 1.6, css(S.ink));
    }
  });
  if (st == 'ombre') { glow(c, 63, -267, 16, '#ff3a2a', .9); glow(c, 80, -266, 12, '#ff3a2a', .8) }
  part(c, ribbon([[54, -292], [50, -272], [52, -252], [64, -240]], 6, 5), mix(P.capuche, '#000', .35), { sd: 1, paint: false });
  part(c, [[50, -290], [62, -296], [76, -292], [84, -280, 1], [74, -282], [70, -274, 1], [64, -284], [58, -270, 1], [56, -284]], P.cheveux, { sd: 3 });
  // écharpe enroulée au cou
  part(c, [[22, -246], [42, -252], [62, -248, 1], [64, -234], [46, -228], [24, -232]], P.echarpe, { cr: [[[30, -242], [54, -238]]] });
  // pan principal : grande vague qui monte vers l'arrière
  const e1 = [[28, -244], [-4, -260], [-38, -274], [-76, -280], [-112, -270], [-150, -282], [-186, -300], [-206, -296]];
  part(c, ribbon(e1, 24, 9, t => 1 + .25 * Math.sin(t * Math.PI), -1.6), P.echarpe, { sd: 5,
    cr: [[[-6, -258], [-40, -270]], [[-60, -278], [-100, -274]], [[-124, -274], [-160, -286]]],
    dk: [ribbon([[-60, -280], [-84, -280], [-108, -272]], 16, 16), ribbon([[-160, -286], [-180, -296], [-196, -298]], 12, 10)]
  });
  // --- bras avant (en arrière, poing serré tenant l'antivol)
  const shN = [12, -226], elN = [-18, -192], wrN = [-44, -168];
  part(c, limb(shN, elN, 14, 10, [[.2, -1, 4], [.5, 1, 1]]), P.veste, { cr: [[[-2, -214], [-10, -200]]], dk: [[[0, -232], [16, -226], [6, -212]]] });
  part(c, limb(elN, wrN, 10, 8, [[.3, -1, 3]]), P.bande, { cr: [[[-26, -190], [-20, -178]], [[-32, -184], [-26, -172]], [[-38, -178], [-32, -168]]] });
  const ch = [[-52, -164], [-80, -174], [-112, -162], [-132, -134], [-128, -104]];
  chainLinks(c, ch, 15, 4.4, P.metal, st);
  part(c, [[-142, -108], [-114, -110], [-112, -84, 1], [-144, -82, 1]], P.or, { lt: [[[-138, -105], [-120, -106], [-121, -100], [-137, -100]]], after: c => { c.fillStyle = css(S.ink); c.beginPath(); c.arc(-128, -95, 2.8, 0, TAU); c.fill(); c.fillRect(-129, -95, 2, 7) } });
  part(c, [[-138, -108], [-137, -123], [-128, -128], [-119, -123], [-118, -108], [-122, -108], [-123, -119], [-128, -122], [-133, -119], [-134, -108]], P.metal, { sd: 1.5 });
  hand(c, -48, -166, Math.PI + .5, 1.2, P.peau, 'fist', { mirror: true });
}

/* ---------- B — « Rōnin », manteau long déchiré, chapeau de paille, chaîne lestée ---------- */
function heroB(c, P, st) {
  // grand manteau qui flotte derrière, ourlet déchiré
  part(c, [[2, -228], [-30, -204], [-74, -156], [-112, -104], [-136, -72, 1], [-114, -80, 1], [-112, -56, 1], [-94, -76, 1], [-84, -48, 1], [-72, -78, 1], [-54, -58, 1], [-46, -90], [-22, -140], [10, -196]], P.doublure, { far: .4, cr: [[[-30, -190], [-90, -100]], [[-10, -180], [-60, -90]], [[-50, -170], [-110, -96]]], dk: [[[-74, -156], [-112, -104], [-136, -72], [-114, -80], [-90, -120]]] });
  // jambe avant (côté éloigné) : hakama, genou plié vers l'avant
  part(c, [[14, -152], [46, -152], [72, -104], [82, -30, 1], [48, -26, 1], [44, -88], [22, -118]], P.hakama, { far: true, cr: [[[30, -140], [56, -40]], [[22, -128], [50, -36]], [[50, -110], [68, -36]]] });
  part(c, [[50, -30], [76, -32], [88, -14], [100, -4, 1], [50, -2, 1], [46, -16]], P.botte, { far: true });
  // jambe arrière (côté proche) : tendue loin derrière
  part(c, [[-18, -152], [22, -150], [6, -104], [-34, -44], [-50, -20, 1], [-78, -30, 1], [-52, -70], [-30, -112]], P.hakama, { cr: [[[-4, -136], [-40, -50]], [[6, -128], [-26, -60]], [[-16, -120], [-56, -40]]], dk: [[[6, -104], [-34, -44], [-50, -20], [-40, -52], [-12, -100]]] });
  part(c, [[-80, -36], [-50, -24], [-46, -8], [-52, -1, 1], [-96, -3, 1], [-94, -16]], P.botte, {});
  // bras arrière : tient l'autre bout de la chaîne, bas devant
  part(c, limb([50, -224], [78, -194], 12, 10, [[.3, 1, 2]]), P.kimono, { far: true });
  part(c, limb([78, -194], [96, -166], 10, 8), P.corde, { far: true, cr: [[[80, -186], [90, -190]], [[84, -178], [94, -182]]] });
  // torse (kimono croisé + obi), légèrement vrillé
  part(c, [[4, -234], [24, -242], [48, -236, 1], [58, -214], [52, -178], [46, -150, 1], [-2, -146, 1], [-10, -180], [-10, -214]], P.kimono, { cr: [[[30, -230], [24, -190]], [[42, -200], [36, -170]]], dk: [[[48, -236], [58, -214], [52, -178], [46, -150], [36, -160], [44, -210]]] });
  part(c, [[24, -242], [32, -238], [22, -184, 1], [14, -186]], P.peau, { sd: 3 });
  part(c, [[-6, -178], [50, -182, 1], [52, -150, 1], [-4, -146, 1]], P.obi, { cr: [[[2, -164], [48, -166]]], lt: [[[-2, -176], [48, -179], [48, -175], [-2, -172]]] });
  part(c, [[0, -162], [-14, -144, 1], [-6, -132, 1], [8, -150]], P.obi, { sd: 2 }); // pan du nœud
  // pan de manteau avant
  part(c, [[-8, -230], [-22, -212], [-38, -170], [-52, -120], [-70, -84, 1], [-56, -90, 1], [-48, -64, 1], [-38, -94, 1], [-28, -78, 1], [-20, -120], [-10, -170], [4, -210]], P.manteau, { cr: [[[-24, -196], [-40, -120]], [[-14, -180], [-28, -110]]], after: c => { brush(c, [[-22, -212], [-38, -170], [-52, -120], [-68, -86]], 3, css(P.manteau2)) } });
  part(c, [[-22, -240], [10, -248], [36, -246], [60, -236, 1], [52, -216], [20, -214], [-14, -208], [-30, -216, 1]], P.manteau, { cr: [[[0, -228], [26, -228]]], after: c => { c.fillStyle = css(P.manteau2); trace(c, [[-26, -218], [-14, -212], [-4, -226], [-18, -232]]); c.fill() } });
  // chaîne lestée qui tournoie au-dessus du chapeau (traînée de vitesse)
  if (MODE == 'paint') { c.save(); c.globalAlpha = .35; brush(c, [[-22, -300], [-56, -326], [-30, -350], [30, -352], [96, -330], [132, -298]], 14, css(S.name == 'jour' ? '#fff6dc' : '#ff6a4a')); c.restore() }
  chainLinks(c, [[-18, -296], [-48, -318], [-34, -342], [20, -348], [80, -332], [118, -306]], 22, 4, P.metal, st);
  part(c, [[112, -320], [134, -318], [142, -296], [128, -282], [110, -292]], P.metal, { lt: [[[116, -314], [126, -314], [118, -300]]], after: c => { for (let i = 0; i < 4; i++) { c.fillStyle = css(S.ink); trace(c, [[118 + i * 6, -320, 1], [122 + i * 6, -328, 1], [124 + i * 6, -319, 1]]); c.fill() } } });
  // chaîne entre les deux mains
  chainLinks(c, [[-14, -280], [10, -240], [40, -196], [70, -176], [96, -166]], 13, 3.4, P.metal, st);
  hand(c, 96, -166, .2, 1.15, P.peau, 'fist', { far: true });
  // tête : masque d'oni blanc à corne cassée, chapeau conique
  part(c, limb([24, -246], [20, -232], 8, 9), P.peau, { sd: 4 });
  part(c, [[6, -276], [10, -262], [12, -246], [22, -238], [40, -240], [52, -250], [56, -266], [50, -278]], P.masque, {
    sd: 7, after: c => {
      c.fillStyle = css(P.masque2); trace(c, [[30, -262, 1], [50, -270, 1], [48, -264, 1]]); c.fill();
      c.fillStyle = css(st == 'ombre' ? '#ff4a2a' : P.oeil); trace(c, [[34, -264, 1], [48, -268, 1], [44, -260, 1]]); c.fill();
      c.fillStyle = css(S.ink); trace(c, [[28, -248, 1], [52, -252, 1], [48, -244, 1], [32, -242, 1]]); c.fill();
      c.fillStyle = css(P.masque); for (let i = 0; i < 4; i++) { trace(c, [[31 + i * 5, -247, 1], [35 + i * 5, -248, 1], [33 + i * 5, -244, 1]]); c.fill() }
      brush(c, [[14, -270], [24, -252]], 2.2, css(P.masque2));
    }
  });
  if (st == 'ombre') glow(c, 42, -264, 16, '#ff3a2a', .9);
  part(c, [[44, -276], [58, -290, 1], [60, -282], [54, -272]], P.masque, { sd: 2 });
  part(c, [[6, -266], [-14, -262], [-30, -248], [-52, -254, 1], [-30, -238], [-12, -244], [4, -250]], P.cheveux, { sd: 4 });
  part(c, [[-34, -270], [10, -302, 1], [24, -304, 1], [86, -276], [84, -270, 1], [60, -272], [52, -266, 1], [40, -270], [-30, -264, 1]], P.chapeau, {
    sd: 7, cr: [[[14, -300], [-20, -270]], [[18, -300], [10, -268]], [[22, -300], [40, -270]], [[24, -300], [68, -276]]],
    dk: [[[-34, -270], [86, -276], [84, -270], [-30, -264]]], after: c => { brush(c, [[-30, -268], [20, -270], [84, -273]], 2.4, css(P.chapeau2)) }
  });
  // bras avant levé au-dessus de la tête (manche large qui retombe)
  part(c, [[-4, -232], [-22, -226], [-34, -250], [-36, -280, 1], [-16, -282], [-10, -258], [8, -238]], P.manteau, { cr: [[[-20, -236], [-26, -262]]], after: c => { c.fillStyle = css(P.manteau2); trace(c, [[-36, -280, 1], [-26, -276], [-16, -282, 1], [-26, -286]]); c.fill() } });
  part(c, limb([-26, -280], [-20, -294], 6, 5), P.corde, {});
  hand(c, -18, -296, -1.75, 1.15, P.peau, 'fist', {});
}

/* ---------- C — « Kitsune », danseur de rue, masque de renard cassé, éventails de fer ---------- */
function heroC(c, P, st) {
  // jambe arrière : tendue loin derrière en fente basse
  part(c, limb([4, -118], [-46, -78], 18, 13, [[.5, 1, 3]]), P.pant, { far: true, cr: [[[-14, -110], [-26, -88]]] });
  part(c, limb([-46, -78], [-96, -40], 13, 10, [[.5, -1, 3]]), P.pant, { far: true, after: c => { brush(c, [[-50, -86], [-98, -48]], 3, css(P.pant2)) } });
  part(c, [[-90, -50], [-112, -26], [-122, -12, 1], [-114, -4, 1], [-92, -14], [-82, -34]], P.basket, { far: true, cr: [[[-104, -24], [-96, -16]]] });
  // bras arrière : éventail ouvert brandi haut derrière
  part(c, limb([34, -192], [8, -226], 10, 8, [[.4, 1, 2]]), P.sweat, { far: true });
  part(c, limb([8, -226], [-14, -260], 8, 6), P.sweat, { far: true });
  fan(c, -16, -266, -2.2, 1.1, P, true);
  hand(c, -14, -260, -2.1, 1, P.peau, 'fist', { far: true });
  // torse en torsion (sweat à capuche ouvert, croisé)
  part(c, [[22, -206], [48, -214], [62, -206, 1], [64, -180], [56, -150], [46, -124, 1], [6, -118, 1], [0, -140], [4, -178], [12, -200]], P.sweat, {
    cr: [[[38, -200], [34, -170]], [[50, -170], [44, -140]], [[10, -150], [24, -146]]],
    dk: [[[48, -214], [62, -206], [64, -180], [56, -150], [46, -160], [50, -196]]],
    after: c => { brush(c, [[22, -204], [30, -170], [26, -128]], 4, css(P.sweat2)) }
  });
  // capuche rabattue sur la nuque
  part(c, [[6, -214], [24, -222], [44, -218], [40, -204], [22, -200], [4, -198]], P.sweat2, { sd: 4 });
  // pantalon bouffant, jambe avant pliée très bas (fente)
  part(c, [[0, -130], [46, -128], [74, -98], [86, -68], [70, -56], [54, -78], [26, -96], [-2, -104]], P.pant, { cr: [[[30, -114], [60, -96]], [[20, -104], [50, -88]]], after: c => { brush(c, [[4, -126], [44, -122], [72, -96]], 3, css(P.pant2)) } });
  part(c, limb([78, -66], [72, -18], 13, 10, [[.4, -1, 3]]), P.pant, { cr: [[[68, -48], [80, -50]], [[66, -36], [80, -38]]] });
  part(c, [[58, -26], [86, -28], [96, -14], [108, -8], [110, -1, 1], [58, -1, 1], [56, -14]], P.basket, { cr: [[[70, -22], [76, -8]]], after: c => { brush(c, [[60, -6], [104, -6]], 3, css(P.basket2)); brush(c, [[64, -20], [86, -14]], 2, css(P.basket2)) } });
  // tête : cheveux clairs en longue queue de cheval qui balaie
  part(c, [[30, -232], [10, -244], [-24, -240], [-60, -252], [-84, -244, 1], [-56, -236], [-30, -226], [-4, -222], [24, -220]], P.cheveux, { sd: 5, cr: [[[0, -234], [-50, -244]]] });
  part(c, limb([42, -226], [40, -212], 7, 8), P.peau, { sd: 4 });
  // masque de renard : museau pointé, une oreille cassée
  part(c, [[28, -258], [44, -262], [62, -254], [84, -238, 1], [64, -232], [52, -222], [36, -222], [26, -234]], P.masque, {
    sd: 6, after: c => {
      // cassure : morceau manquant laisse voir la peau et l'œil
      c.fillStyle = css(P.peau); trace(c, [[26, -236], [34, -248, 1], [40, -238, 1], [36, -226, 1], [28, -228]]); c.fill();
      c.fillStyle = css(P.oeil); trace(c, [[31, -242, 1], [37, -240, 1], [32, -238, 1]]); c.fill();
      brush(c, [[34, -248], [40, -238], [36, -226]], 1.6, css(S.ink));
      // marques rouges du renard
      c.fillStyle = css(P.masque2); trace(c, [[46, -250, 1], [62, -246, 1], [50, -244, 1]]); c.fill();
      trace(c, [[52, -238, 1], [72, -236, 1], [56, -232, 1]]); c.fill();
      c.fillStyle = css(st == 'ombre' ? '#ff3a2a' : S.ink); trace(c, [[48, -246, 1], [58, -244, 1], [50, -242, 1]]); c.fill();
      c.fillStyle = css(S.ink); c.beginPath(); c.arc(82, -238, 2.2, 0, TAU); c.fill();
    }
  });
  part(c, [[40, -258], [46, -282, 1], [56, -258]], P.masque, { sd: 3, after: c => { c.fillStyle = css(P.masque2); trace(c, [[45, -262], [47, -276, 1], [52, -260]]); c.fill() } }); // oreille intacte
  part(c, [[30, -256], [30, -268, 1], [36, -264, 1], [38, -258]], P.masque, { sd: 2 }); // oreille cassée
  part(c, [[22, -248], [36, -262], [56, -264], [42, -258, 1], [30, -250]], P.cheveux, { sd: 2 }); // mèche
  // bras avant : éventail fermé pointé vers l'avant
  part(c, limb([54, -204], [80, -178], 11, 9, [[.4, -1, 2]]), P.sweat, { cr: [[[62, -196], [70, -184]]] });
  part(c, limb([80, -178], [112, -186], 9, 7), P.sweat, { after: c => { brush(c, [[96, -190], [100, -176]], 3, css(P.sweat2)) } });
  part(c, [[112, -196], [156, -206, 1], [158, -200, 1], [114, -180, 1]], P.metal, { lt: [[[118, -192], [150, -202], [118, -188]]], cr: [[[120, -190], [150, -200]]] });
  hand(c, 114, -186, -0.2, 1.05, P.peau, 'fist', {});
}
function fan(c, x, y, ang, k, P, far) {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(k, k);
  const pts = [[0, 0, 1]]; for (let i = 0; i <= 8; i++) { const a = -.95 + i * 1.9 / 8; pts.push([Math.cos(a) * 64, Math.sin(a) * 64, i % 2 ? 0 : 1]) }
  part(c, pts, P.eventail, {
    far, sd: 10, after: c => {
      for (let i = 0; i <= 8; i++) { const a = -.95 + i * 1.9 / 8; brush(c, [[4 * Math.cos(a), 4 * Math.sin(a)], [Math.cos(a) * 62, Math.sin(a) * 62]], 1.4, css(S.ink)) }
      c.fillStyle = css(P.eventail2); c.beginPath(); c.arc(0, 0, 60, -.95, .95); c.arc(0, 0, 48, .95, -.95, true); c.closePath(); c.fill();
      c.beginPath(); c.arc(30, 0, 9, 0, TAU); c.fill();
    }
  });
  c.restore();
}

/* ---------- D — « Laqué », chasseur de démons en armure légère laquée, naginata ---------- */
function heroD(c, P, st) {
  // plumet/cordon de cheveux arrière
  part(c, [[28, -276], [6, -282], [-24, -268], [-50, -274, 1], [-30, -258], [-6, -258], [20, -262]], P.plume, { far: .3, sd: 4 });
  // naginata tenue en garde basse, lame vers l'avant et le haut
  part(c, limb([-96, -116], [156, -244], 4.2, 4.2, [], 0, 0), P.bois, { sd: 2, rd: 1, cr: [[[100, -214], [104, -222]], [[108, -220], [112, -226]]] });
  part(c, [[150, -236], [176, -262], [206, -282], [232, -290, 1], [212, -268], [186, -244], [164, -232, 1]], P.metal, { sd: 5, lt: [[[176, -258], [210, -280], [222, -282], [192, -258]]] });
  part(c, [[146, -246], [160, -228, 1], [154, -222, 1], [140, -240, 1]], P.laque2, { sd: 2 });
  part(c, limb([-100, -114], [-86, -121], 6, 6, [], 0, 0), P.metal, { sd: 2 });
  if (MODE == 'paint') { c.save(); c.globalAlpha = .9; brush(c, [[146, -240], [130, -214], [140, -190], [126, -170]], 3, css(P.cordon)); c.restore() }
  // jambe arrière (côté éloigné) : genou en avant
  part(c, limb([30, -146], [70, -98], 17, 12, [[.5, 1, 3]]), P.tissu, { far: true });
  part(c, limb([70, -98], [74, -22], 12, 9, [[.3, -1, 4]]), P.laque, { far: true, cr: [[[64, -80], [80, -80]], [[66, -60], [80, -60]], [[66, -40], [80, -40]]] });
  part(c, [[62, -26], [84, -28], [96, -12], [106, -4, 1], [62, -2, 1], [58, -14]], P.tissu2, { far: true });
  // bras arrière tenant la hampe devant
  part(c, limb([48, -222], [70, -188], 12, 10), P.tissu, { far: true });
  part(c, limb([70, -188], [88, -206], 10, 8), P.laque, { far: true });
  hand(c, 92, -208, -0.5, 1.15, P.peau, 'grip', { far: true });
  // jupe d'armure (kusazuri) en lamelles
  for (let i = 0; i < 4; i++) {
    const x0 = -20 + i * 17, sk = i * 3;
    part(c, [[x0, -152, 1], [x0 + 20, -154, 1], [x0 + 22 + sk, -104, 1], [x0 - 2 + sk * 1.6, -100, 1]], i % 2 ? P.laque : mix(P.laque, P.laque2, .15), {
      far: i == 3 ? .5 : 0, after: c => { for (let j = 1; j < 4; j++) { brush(c, [[x0 + j * .5 * sk, -152 + j * 13], [x0 + 20 + j * .6 * sk, -154 + j * 13]], 1.3, css(S.ink)) } c.fillStyle = css(P.cordon); for (let j = 1; j < 4; j++) { c.fillRect(x0 + 9 + j * sk * .5, -150 + j * 13, 3, 4) } }
    });
  }
  // jambe avant (côté proche) : tendue loin derrière
  part(c, limb([-4, -146], [-40, -88], 18, 13, [[.5, -1, 3]]), P.tissu, { cr: [[[-10, -130], [-26, -108]]] });
  part(c, limb([-40, -88], [-76, -26], 13, 10, [[.3, -1, 4]]), P.laque, { cr: [[[-52, -78], [-36, -70]], [[-60, -62], [-46, -54]], [[-68, -46], [-54, -38]]], lt: [[[-44, -84], [-36, -80], [-66, -30], [-72, -34]]] });
  part(c, [[-90, -30], [-64, -26], [-56, -10], [-52, -2, 1], [-100, -2, 1], [-100, -14]], P.tissu2, {});
  // plastron laqué (dō) sculpté
  part(c, [[-4, -236], [24, -244], [52, -238, 1], [60, -212], [54, -180], [48, -152, 1], [-10, -150, 1], [-16, -186], [-14, -218]], P.laque, {
    cr: [[[0, -200], [44, -204]], [[2, -184], [46, -186]], [[2, -168], [46, -168]]],
    lt: [[[2, -230], [20, -236], [10, -210], [-2, -208]]],
    dk: [[[52, -238], [60, -212], [54, -180], [48, -152], [40, -156], [46, -200]]],
    after: c => { c.fillStyle = css(P.laque2); trace(c, [[16, -226], [28, -232], [36, -222], [26, -210], [16, -216]]); c.fill(); brush(c, [[-12, -152], [48, -153]], 3, css(P.cordon)) }
  });
  // épaulière arrière (sode) — gros volume lisible
  part(c, [[38, -250], [72, -246, 1], [78, -212, 1], [46, -206, 1]], P.laque, { far: .4, after: c => { for (let j = 1; j < 4; j++) brush(c, [[40, -250 + j * 11], [74, -246 + j * 11]], 1.3, css(S.ink)) } });
  // tête : demi-masque menpo sombre, bandeau, cheveux noués
  part(c, limb([28, -250], [26, -236], 8, 9), P.peau, { sd: 4 });
  part(c, [[12, -274], [30, -284], [50, -278], [56, -262], [52, -248], [40, -240], [22, -242], [12, -256]], P.peau, { sd: 7, after: c => { c.fillStyle = css(P.oeil); trace(c, [[36, -266, 1], [48, -268, 1], [44, -262, 1]]); c.fill(); brush(c, [[34, -272], [48, -274]], 2, css(S.ink)); if (st == 'ombre') glow(c, 42, -265, 14, '#ff3a2a', .9) } });
  part(c, [[20, -258], [36, -258], [52, -256, 1], [60, -248, 1], [54, -238], [40, -232], [24, -236], [16, -246]], P.masque, {
    sd: 5, after: c => {
      c.fillStyle = css(P.masque2); trace(c, [[30, -248, 1], [56, -250, 1], [50, -244, 1], [32, -242, 1]]); c.fill();
      c.fillStyle = css(S.ink); for (let i = 0; i < 4; i++) { trace(c, [[33 + i * 5, -248, 1], [36 + i * 5, -244, 1], [38 + i * 5, -248, 1]]); c.fill() }
    }
  });
  part(c, [[8, -268], [16, -290], [36, -296], [54, -286], [56, -276, 1], [44, -280], [30, -278], [14, -262]], P.cheveux, { sd: 4 });
  part(c, [[10, -276, 1], [54, -282, 1], [56, -274, 1], [12, -268, 1]], P.cordon, { sd: 2 }); // bandeau
  part(c, [[10, -274], [-6, -270, 1], [-18, -258, 1], [-4, -262], [8, -266]], P.cordon, { sd: 2 }); // nœud
  // épaulière avant
  part(c, [[-20, -244], [12, -248, 1], [16, -210, 1], [-18, -204, 1], [-26, -224]], P.laque, { lt: [[[-16, -240], [8, -244], [4, -236], [-16, -232]]], after: c => { for (let j = 1; j < 4; j++) brush(c, [[-22, -244 + j * 11], [14, -248 + j * 11]], 1.3, css(S.ink)); c.fillStyle = css(P.cordon); for (let j = 1; j < 4; j++) c.fillRect(-4, -242 + j * 11, 3, 5) } });
  // bras avant tenant la hampe près de la hanche
  part(c, limb([-8, -214], [-24, -180], 11, 9), P.tissu, {});
  part(c, limb([-24, -180], [-8, -158], 10, 8, [[.4, -1, 2]]), P.laque, { lt: [[[-26, -176], [-20, -174], [-10, -160], [-14, -162]]] });
  hand(c, -6, -160, -.45, 1.2, P.peau, 'grip', {});
}

const HEROS = [
  { id: 'A', nom: 'Kagé', fn: heroA, desc: 'Coursier élancé : veste courte, très longue écharpe, antivol-chaîne au poing, masque fendu clair/sombre.' },
  { id: 'B', nom: 'Rōnin', fn: heroB, desc: 'Masque d\'oni à corne cassée, chapeau de paille, manteau long déchiré, chaîne lestée tendue.' },
  { id: 'C', nom: 'Kitsune', fn: heroC, desc: 'Danseur de rue en fente basse : masque de renard cassé, sweat à capuche, éventails de fer.' },
  { id: 'D', nom: 'Laqué', fn: heroD, desc: 'Chasseur de démons en armure légère laquée, demi-masque à crocs, naginata.' },
];
