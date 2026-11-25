'use strict';
// ───────── Effets sonores : une recette par nom émis par le jeu (Sons.NOMS), un tir par arme de progression.md, la voix d'ARIA. ─────────
// Recette : f(B, d, t, o) — B = banc, d = destination, t = date. Briques : Sono.ton / souffle / fm / tenue.
// Une arme sonne toute seule : Sons.joue('tir') joue 'tir:<id de l'arme en main>' si la recette existe.
(function () {
  const S = Sono;
  const T = (B, d, ty, t, du, f0, f1, v, a) => S.ton(B, d, ty, t, du, f0, f1, v, a);
  const N = (B, d, t, du, fi, f0, f1, q, v, a) => S.souffle(B, d, t, du, fi, f0, f1, q, v, a);
  const F = (B, d, t, du, f, r, i, v, a) => S.fm(B, d, t, du, f, r, i, v, a);
  const var_ = (B, e) => 1 + (B.h() * 2 - 1) * e;          // variation de hauteur ±e
  const hz = m => S.hz(m);

  // ══ tirs du joueur : un par arme ══
  // 1. Moineau, pistolet à rail : claquement sec, sifflement descendant
  S.def('tir:moineau', -9, .05, (B, d, t) => {
    const k = var_(B, .05);
    T(B, d, 'square', t, .085, 1900 * k, 300 * k, .42);
    T(B, d, 'sine', t, .03, 4200 * k, 900, .3, .001);
    N(B, d, t, .05, 'highpass', 3200, 5200, .7, .4, .001);
    T(B, d, 'sine', t, .14, 190, 62, .6, .002);
    N(B, d, t + .01, .16, 'bandpass', 2400 * k, 900, 1.1, .22, .004);       // queue : le coup résonne sur les toits
    F(B, d, t, .12, 1320 * k, 2.5, .8, .12, .001);                           // le rail qui tinte
  });
  // 2. Parapluie, fusil à dispersion : détonation large, coup de poitrine, queue qui roule
  S.def('tir:parapluie', -6, .12, (B, d, t) => {
    const k = var_(B, .04);
    N(B, d, t, .26, 'lowpass', 4200 * k, 380, .6, 1, .001);
    N(B, d, t, .05, 'bandpass', 1900, 1200, 1.2, .7, .001);
    T(B, d, 'sine', t, .24, 150 * k, 38, 1, .002);
    N(B, d, t + .04, .5, 'lowpass', 1000, 180, .5, .22, .03);
  });
  // 3. Faucheuse, lame à arc : souffle de lame + grésillement électrique ; le 3ᵉ coup (large) est plus grave et plus long
  const lame = (B, d, t, fort) => {
    const du = fort ? .26 : .16, k = fort ? .78 : var_(B, .08);
    N(B, d, t, du, 'bandpass', 500 * k, 3800 * k, 1.6, .8, du * .35);
    F(B, d, t, du * .9, 330 * k, 7.1, 1.6, .3, .01);
    T(B, d, 'sawtooth', t + du * .3, du * .6, 1400 * k, 420 * k, .16, .01);
    if (fort) T(B, d, 'sine', t + .05, .22, 120, 45, .7, .005);
  };
  S.def('tir:faucheuse', -12, .08, (B, d, t) => lame(B, d, t, false));
  S.def('geste:faucheuse:coup3', -13, .08, (B, d, t) => lame(B, d, t, true));
  // 4. Cigale, mitrailleuse rotative : coup très court et sec, tic mécanique
  S.def('tir:cigale', -11, .03, (B, d, t) => {
    const k = var_(B, .07);
    T(B, d, 'square', t, .045, 520 * k, 130, .45, .001);
    N(B, d, t, .035, 'bandpass', 2600 * k, 1800, 1.5, .5, .001);
    F(B, d, t, .03, 3100 * k, 1.9, 1.2, .14, .001);
    T(B, d, 'sine', t, .07, 150, 70, .45, .001);
    N(B, d, t + .005, .07, 'lowpass', 1800, 600, .8, .2, .003);
  });
  // 5. Pétanque, lance-boules : « tonk » creux, boule d'acier qui part
  S.def('tir:petanque', -7, .1, (B, d, t) => {
    const k = var_(B, .04);
    T(B, d, 'sine', t, .2, 330 * k, 82, .9, .002);
    N(B, d, t, .09, 'lowpass', 1100, 300, .8, .6, .001);
    F(B, d, t + .01, .16, 780 * k, 1.41, 1.3, .28, .001);
    N(B, d, t + .03, .22, 'bandpass', 700, 1500, 2, .14, .06);
  });
  // 6. Givre, projecteur cryogénique : grain de souffle glacé (tir continu)
  S.def('tir:givre', -16, .06, (B, d, t) => {
    N(B, d, t, .17, 'highpass', 4800, 7600, .8, .6, .03);
    N(B, d, t, .15, 'bandpass', 2300 * var_(B, .15), 3100, 6, .3, .04);
    T(B, d, 'sine', t, .14, 3300 * var_(B, .1), 4100, .08, .03);
  });
  // 7. Aiguille, arbalète à rail : claquement supersonique puis le rail qui chante
  S.def('tir:aiguille', -6, .2, (B, d, t) => {
    N(B, d, t, .03, 'highpass', 4500, 7000, .7, 1, .0005);
    T(B, d, 'sawtooth', t, .07, 3400, 520, .5, .001);
    T(B, d, 'sine', t, .16, 120, 44, .9, .002);
    F(B, d, t + .015, .6, 1480, 3.01, .9, .3, .002);
    N(B, d, t + .03, .4, 'bandpass', 2400, 600, 1.2, .16, .02);
  });
  // 8. Fil d'Ariane, faisceau : grain de bourdon électrique (tir continu)
  S.def('tir:fil', -19, .07, (B, d, t) => {
    S.tenue(B, d, t, .09, 'sawtooth', [196, 294], 9, 'lowpass', 1500, 2600, 3, .4, .02, .08);
    T(B, d, 'sine', t, .15, 1568 * var_(B, .01), 1600, .12, .03);
    N(B, d, t, .12, 'bandpass', 5200, 6000, 8, .1, .03);
  });
  // 9. Ruche, essaim guidé : six petits départs bourdonnants en rafale
  S.def('tir:ruche', -12, .2, (B, d, t) => {
    for (let i = 0; i < 6; i++) {
      const u = t + i * .028, f = (1250 + i * 170) * var_(B, .05);
      F(B, d, u, .08, f, .25, .7, .32, .003);
      N(B, d, u, .04, 'bandpass', 3400, 2200, 2, .2, .002);
    }
    T(B, d, 'sine', t, .12, 220, 110, .4, .003);
  });
  // 10. Singularité de poche : chute grave, aspiration
  S.def('tir:singularite', -9, .3, (B, d, t) => {
    T(B, d, 'sine', t, .8, 96, 34, 1, .02);
    F(B, d, t, .6, 440, .5, 2.2, .3, .03);
    N(B, d, t, .7, 'bandpass', 2600, 240, 2.5, .35, .25);
    T(B, d, 'triangle', t + .05, .5, 740, 92, .2, .05);
  });
  S.alias('tir', 'tir:moineau'); S.alias('tirLourd', 'tir:parapluie');
  for (const id of ['moineau', 'parapluie', 'faucheuse', 'cigale', 'petanque', 'givre', 'aiguille', 'fil', 'ruche', 'singularite'])
    S.alias('tir' + id[0].toUpperCase() + id.slice(1), 'tir:' + id);

  // ══ combat ══
  // tir ennemi : plus mat et plus grave que ceux du héros (on doit les distinguer à l'oreille)
  S.def('tirEnnemi', -11, .06, (B, d, t) => {
    const k = var_(B, .06);
    T(B, d, 'triangle', t, .12, 640 * k, 170, .7, .002);
    N(B, d, t, .06, 'bandpass', 1300, 700, 1.4, .5, .001);
    T(B, d, 'sawtooth', t, .05, 330 * k, 165, .2, .001);
  });
  S.def('impact', -13, .035, (B, d, t) => {
    const k = var_(B, .18);
    N(B, d, t, .04, 'bandpass', 3300 * k, 1800, 2, .8, .0008);
    T(B, d, 'triangle', t, .045, 950 * k, 280, .5, .001);
  });
  // coup bloqué : tôle qui sonne
  S.def('pare', -9, .06, (B, d, t) => {
    const k = var_(B, .06);
    F(B, d, t, .28, 830 * k, 1.41, 2.6, .7, .001);
    F(B, d, t, .16, 2140 * k, 2.3, 1, .25, .001);
    N(B, d, t, .025, 'highpass', 3500, 0, .7, .5, .0008);
  });
  // projectile renvoyé (Coup de vent, parade)
  S.def('renvoi', -11, .08, (B, d, t) => {
    T(B, d, 'square', t, .12, 320, 1900, .35, .004);
    F(B, d, t, .25, 1240, 1.5, 1.4, .5, .002);
    N(B, d, t, .12, 'bandpass', 900, 3600, 1.6, .4, .03);
  });
  // explosions : claquement, corps de bruit qui se ferme, coup grave, braises. taille 0,6 / 1 / 2,2
  const boum = (B, d, t, g) => {
    const k = var_(B, .08);
    N(B, d, t, .012, 'highpass', 2500, 0, .7, .8, .0005);
    N(B, d, t, .5 * g, 'lowpass', 2600 * k / Math.sqrt(g), 110, .6, 1, .003);
    T(B, d, 'sine', t, .45 * g, 120 * k / Math.sqrt(g), 30, 1, .003);
    T(B, d, 'triangle', t, .2 * g, 240 * k / g, 60, .4, .002);
    N(B, d, t + .06, .8 * g, 'bandpass', 520, 200, .9, .25, .05 * g);
    const n = Math.round(3 * g);
    for (let i = 0; i < n; i++) N(B, d, t + .08 + B.h() * .5 * g, .03 + B.h() * .04, 'bandpass', 1500 + B.h() * 3000, 0, 3, .2, .001);   // braises
  };
  S.def('explosionPetite', -9, .06, (B, d, t) => boum(B, d, t, .6));
  S.def('explosion', -5, .07, (B, d, t) => boum(B, d, t, 1));
  S.def('explosionGrosse', -3, .25, (B, d, t) => {
    boum(B, d, t, 2.2);
    boum(B, d, t + .13, 1.3);
    boum(B, d, t + .34, .9);
    T(B, d, 'sine', t, 1.5, 62, 22, .9, .01);                     // grondement
    N(B, d, t + .2, 1.5, 'lowpass', 700, 90, .5, .3, .3);
  });
  // humanoïde mis au tapis
  S.def('chute', -9, .08, (B, d, t) => {
    T(B, d, 'sine', t, .17, 140 * var_(B, .08), 48, 1, .002);
    N(B, d, t, .11, 'lowpass', 850, 250, .7, .7, .002);
    N(B, d, t + .09, .1, 'bandpass', 2200, 1200, 1.5, .18, .01);   // matériel qui racle
  });
  S.def('degat', -6, .12, (B, d, t) => {
    T(B, d, 'sine', t, .16, 170, 52, 1, .002);
    N(B, d, t, .1, 'lowpass', 1700, 400, .7, .7, .001);
    T(B, d, 'square', t, .13, 311, 290, .22, .002); T(B, d, 'square', t, .13, 330, 300, .22, .002);   // frottement dissonant
  });
  S.def('bouclierCasse', -6, .3, (B, d, t) => {
    N(B, d, t, .22, 'highpass', 5200, 3000, .7, .7, .001);
    T(B, d, 'sawtooth', t, .38, 950, 85, .4, .002);
    for (let i = 0; i < 7; i++) F(B, d, t + .01 + B.h() * .16, .14 + B.h() * .3, 2100 + B.h() * 4200, 1.37 + B.h(), 1.5, .22, .001);   // éclats
    T(B, d, 'sine', t, .25, 140, 50, .8, .002);
  });
  S.def('bouclierPlein', -19, .3, (B, d, t) => {
    F(B, d, t, .22, hz(81), 2, .5, .6, .004);
    F(B, d, t + .09, .4, hz(86), 2, .5, .7, .004);
    N(B, d, t + .09, .25, 'highpass', 7000, 9000, .7, .08, .05);
  });
  S.def('mort', -5, 1, (B, d, t) => {
    S.tenue(B, d, t, .9, 'sawtooth', [hz(62), hz(65)], 12, 'lowpass', 2400, 160, 2, .5, .01, .4);
    T(B, d, 'sawtooth', t, 1.2, 440, 52, .3, .01);
    T(B, d, 'sine', t, 1.3, 92, 28, 1, .004);
    N(B, d, t, 1.1, 'lowpass', 1400, 120, .6, .5, .01);
    F(B, d, t + .9, 1.4, hz(50), 2.76, 1.1, .5, .01);            // glas
  });
  // battement de cœur sous 25 PV (déclenché par la musique)
  S.def('coeur', -17, .2, (B, d, t) => {
    T(B, d, 'sine', t, .12, 95, 48, 1, .004); T(B, d, 'triangle', t, .08, 190, 90, .3, .004);
    T(B, d, 'sine', t + .16, .14, 82, 42, .7, .004);
  });

  // ══ déplacements ══
  S.def('pas', -20, .1, (B, d, t) => {
    const k = (B.kPas = (B.kPas | 0) + 1) & 1 ? 1.12 : .94;      // pied gauche, pied droit
    N(B, d, t, .05, 'bandpass', 1750 * k * var_(B, .12), 900, 1.2, .7, .002);     // semelle mouillée
    T(B, d, 'sine', t, .055, 104 * k, 58, .8, .002);
    N(B, d, t + .012, .06, 'highpass', 4200, 6000, .7, .16, .008);                // éclaboussure
  });
  S.def('saut', -15, .08, (B, d, t) => {
    N(B, d, t, .11, 'bandpass', 480, 1700, 1.3, .7, .015);
    T(B, d, 'sine', t, .09, 230, 430, .5, .006);
  });
  S.def('doubleSaut', -16, .08, (B, d, t) => {
    N(B, d, t, .17, 'bandpass', 900, 3600, 1.5, .7, .02);
    T(B, d, 'sine', t, .13, 520, 1040, .4, .008);
    F(B, d, t + .02, .2, hz(86), 2, .4, .25, .004);
  });
  S.def('reception', -14, .1, (B, d, t) => {
    T(B, d, 'sine', t, .11, 125, 52, 1, .002);
    N(B, d, t, .07, 'lowpass', 1300, 400, .7, .6, .002);
    N(B, d, t + .01, .1, 'highpass', 3600, 5500, .7, .18, .01);
  });
  S.def('esquive', -16, .1, (B, d, t) => {
    N(B, d, t, .24, 'bandpass', 380, 2900, 1.4, .9, .07);
    N(B, d, t + .04, .16, 'highpass', 5000, 8000, .7, .12, .05);
    T(B, d, 'sine', t, .2, 180, 360, .2, .05);
  });
  // esquive parfaite : le temps s'étire — souffle, puis accord de verre qui descend
  S.def('esquiveParfaite', -8, .3, (B, d, t) => {
    N(B, d, t, .3, 'bandpass', 500, 4200, 1.4, .6, .08);
    F(B, d, t + .03, 1, hz(86), 2, .7, .5, .004); F(B, d, t + .07, 1, hz(93), 2, .7, .4, .004); F(B, d, t + .11, 1.1, hz(98), 2, .6, .3, .004);
    T(B, d, 'sine', t + .05, .6, 1900, 260, .22, .02);
    T(B, d, 'sine', t + .03, .45, 110, 50, .5, .01);
  });

  // ══ arme en main ══
  S.def('recharge', -18, .15, (B, d, t) => {
    N(B, d, t, .022, 'bandpass', 2600, 0, 2.5, .8, .001);
    F(B, d, t + .07, .05, 1250, 1.6, 1.4, .5, .001); N(B, d, t + .07, .03, 'highpass', 3000, 0, .7, .5, .001);
    T(B, d, 'sine', t + .1, .08, 660, 990, .28, .004);
  });
  S.def('chargeurVide', -13, .15, (B, d, t) => {
    N(B, d, t, .016, 'bandpass', 3900, 0, 3, .9, .0008);
    T(B, d, 'square', t, .035, 185, 140, .35, .001);
    T(B, d, 'sine', t + .05, .09, 520, 390, .2, .004);
  });
  S.def('armeSuivante', -18, .1, (B, d, t) => {
    N(B, d, t, .07, 'bandpass', 900, 2400, 2, .7, .01);
    F(B, d, t + .06, .05, 1500, 1.5, 1.2, .55, .001);
    T(B, d, 'sine', t + .07, .07, 880, 1320, .2, .004);
  });
  // charge du tir spécial : montée de 0,6 s
  S.def('charge', -17, .3, (B, d, t) => {
    T(B, d, 'sawtooth', t, .62, 110, 520, .22, .5);
    T(B, d, 'sine', t, .62, 220, 1040, .5, .52);
    N(B, d, t, .62, 'bandpass', 700, 5200, 3, .3, .55);
  });
  S.def('special', -5, .3, (B, d, t) => {
    N(B, d, t, .28, 'highpass', 1800, 600, .7, .7, .001);
    T(B, d, 'sine', t, .4, 980, 100, .5, .002);
    S.tenue(B, d, t, .16, 'sawtooth', [hz(62), hz(69), hz(74)], 10, 'lowpass', 5000, 700, 1.5, .3, .004, .35);
    T(B, d, 'sine', t, .55, 100, 32, 1, .003);
    N(B, d, t + .05, .6, 'lowpass', 900, 150, .6, .3, .05);
  });
  // surchauffe (Cigale, Givre) : jet de vapeur
  S.def('surchauffe', -12, .4, (B, d, t) => {
    N(B, d, t, .7, 'highpass', 2600, 5200, .7, .8, .02);
    N(B, d, t, .5, 'bandpass', 1100, 500, 2, .3, .02);
    T(B, d, 'sine', t, .3, 1700, 600, .12, .01);
  });
  // ennemi gelé / brisé
  S.def('gel', -12, .1, (B, d, t) => {
    for (let i = 0; i < 4; i++) F(B, d, t + i * .035 * B.h(), .12 + B.h() * .15, 2600 + B.h() * 3000, 1.73, 1.8, .4, .001);
    N(B, d, t, .09, 'highpass', 6000, 0, .7, .5, .001);
  });

  // ══ gestes propres à une arme : Sons.joue(nom, {arme, geste}) → 'geste:<arme>:<geste>' ══
  // Moineau — ricochet de la 5ᵉ balle : sifflement qui file
  S.def('geste:moineau:ricochet', -13, .05, (B, d, t) => {
    const k = var_(B, .1);
    T(B, d, 'sine', t, .2, 2900 * k, 1250 * k, .5, .002);
    F(B, d, t, .1, 1900 * k, 1.5, 1, .3, .001);
    N(B, d, t, .02, 'highpass', 5000, 0, .7, .4, .0008);
  });
  // Moineau — Coup de bec : le rail lâché d'un coup, traîne aiguë
  S.def('geste:moineau:special', -6, .2, (B, d, t) => {
    N(B, d, t, .04, 'highpass', 3500, 6500, .7, 1, .0005);
    T(B, d, 'square', t, .16, 2600, 180, .5, .001);
    T(B, d, 'sine', t, .3, 170, 40, 1, .002);
    F(B, d, t + .01, .7, 1320, 2.5, 1.2, .3, .002);
    N(B, d, t + .03, .45, 'bandpass', 3000, 700, 1.2, .2, .02);
  });
  // Parapluie — Coup de vent : bourrasque, toile qui claque
  S.def('geste:parapluie:special', -12, .2, (B, d, t) => {
    N(B, d, t, .42, 'bandpass', 300, 2600, 1.1, 1, .09);
    N(B, d, t + .05, .3, 'highpass', 4200, 7000, .7, .2, .08);
    T(B, d, 'sine', t + .06, .22, 130, 46, .8, .01);
    N(B, d, t + .12, .05, 'lowpass', 1500, 500, .8, .6, .002);
  });
  S.alias('geste:parapluie:renvoi', 'renvoi');
  S.alias('geste:faucheuse:coup1', 'tir:faucheuse'); S.alias('geste:faucheuse:coup2', 'tir:faucheuse'); S.alias('geste:faucheuse:onde', 'geste:faucheuse:coup3');
  // Faucheuse — balle orange coupée en deux : tranche brève et claire
  S.def('geste:faucheuse:coupe', -11, .04, (B, d, t) => {
    const k = var_(B, .08);
    F(B, d, t, .14, 2350 * k, 1.5, 1.2, .6, .001);
    N(B, d, t, .05, 'bandpass', 5200, 2400, 2, .5, .001);
  });
  // Faucheuse — Fente : ruée, la lame chante sur toute la longueur
  S.def('geste:faucheuse:special', -13, .2, (B, d, t) => {
    N(B, d, t, .34, 'bandpass', 420, 4600, 1.5, .9, .1);
    F(B, d, t + .04, .4, 392, 7.1, 1.8, .35, .02);
    T(B, d, 'sawtooth', t + .08, .3, 1900, 380, .2, .02);
    T(B, d, 'sine', t + .1, .25, 140, 48, .7, .005);
  });
  // Cigale — Purge : toute la chaleur sort d'un coup
  S.def('geste:cigale:special', -10, .3, (B, d, t) => {
    N(B, d, t, .8, 'highpass', 1800, 5200, .7, 1, .006);
    N(B, d, t, .5, 'lowpass', 1500, 200, .6, .8, .004);
    T(B, d, 'sine', t, .4, 115, 34, 1, .003);
    T(B, d, 'sine', t + .02, .5, 2400, 700, .12, .01);
  });
  // brûlure (palier 3) : grésillement
  S.def('geste:cigale:brulure', -20, .25, (B, d, t) => {
    for (let i = 0; i < 4; i++) N(B, d, t + i * .05 + B.h() * .03, .03, 'bandpass', 2500 + B.h() * 3500, 0, 3, .6, .001);
    N(B, d, t, .22, 'highpass', 5500, 7500, .7, .25, .03);
  });
  // Pétanque — rebond de la boule d'acier sur le zinc
  S.def('geste:petanque:rebond', -11, .05, (B, d, t) => {
    const k = var_(B, .06);
    F(B, d, t, .22, 620 * k, 1.41, 1.6, .7, .001);
    T(B, d, 'sine', t, .09, 210 * k, 90, .7, .002);
    N(B, d, t, .02, 'bandpass', 2400, 0, 2, .5, .0008);
  });
  // Cochonnet : départ de la mine (petit « poc »), puis elle colle
  S.def('geste:petanque:cochonnet', -14, .06, (B, d, t) => {
    T(B, d, 'sine', t, .07, 520, 240, .8, .002);
    N(B, d, t, .03, 'lowpass', 1800, 700, .9, .5, .001);
    F(B, d, t + .03, .08, 1650, 2, .6, .25, .002);
  });
  // Givre — réserve vide : la bonbonne crache
  S.def('geste:givre:vide', -13, .3, (B, d, t) => {
    N(B, d, t, .3, 'highpass', 5200, 2600, .7, .8, .004);
    T(B, d, 'sine', t, .2, 1500, 500, .15, .004);
    T(B, d, 'square', t + .22, .05, 180, 140, .3, .002);
  });
  // Congère : le mur de glace se dresse
  S.def('geste:givre:special', -13, .3, (B, d, t) => {
    N(B, d, t, .4, 'bandpass', 900, 5200, 2, .7, .12);
    for (let i = 0; i < 7; i++) F(B, d, t + .04 + i * .04, .2 + B.h() * .2, 1500 + i * 420 + B.h() * 300, 1.73, 1.6, .3, .001);   // la glace monte
    T(B, d, 'sine', t + .3, .3, 150, 50, .8, .004);
  });
  S.alias('geste:givre:jet', 'tir:givre');
  // ennemi brisé : verre épais qui éclate
  S.def('geste:givre:brise', -12, .08, (B, d, t) => {
    N(B, d, t, .1, 'highpass', 3800, 0, .7, .9, .0008);
    for (let i = 0; i < 9; i++) F(B, d, t + B.h() * .14, .12 + B.h() * .35, 1900 + B.h() * 4600, 1.37 + B.h(), 1.7, .26, .001);
    T(B, d, 'sine', t, .18, 180, 55, .8, .002);
    N(B, d, t + .03, .3, 'bandpass', 2800, 1200, 1.2, .2, .02);
  });

  // ══ ramassage, progression ══
  // ferraille : tintement ; des ramassages rapprochés montent la gamme (envie d'enchaîner)
  const GAMME = [74, 77, 79, 81, 84, 86, 89, 91, 93];
  S.def('ferraille', -12, .035, (B, d, t) => {
    B.serie = (t - (B.tFer || -9) < .45) ? Math.min(GAMME.length - 1, (B.serie || 0) + 1) : 0; B.tFer = t;
    const f = hz(GAMME[B.serie] + 12);
    F(B, d, t, .11, f, 2.41, .9, .7, .001);
    T(B, d, 'sine', t, .16, f * 1.5, f * 1.5, .25, .002);
    N(B, d, t, .02, 'highpass', 6000, 0, .7, .3, .001);
  });
  S.def('soin', -15, .2, (B, d, t) => {
    const n = [74, 78, 81, 86];
    for (let i = 0; i < 4; i++) { T(B, d, 'sine', t + i * .065, .3, hz(n[i]), hz(n[i]), .5, .006); T(B, d, 'triangle', t + i * .065, .2, hz(n[i] + 12), 0, .12, .006); }
    N(B, d, t + .1, .4, 'highpass', 6500, 9000, .7, .07, .1);
  });
  // gain de score qui saute à l'écran
  S.def('gain', -15, .05, (B, d, t) => { T(B, d, 'sine', t, .06, 1175, 1568, .6, .003); });
  // vague d'ennemis : deux coups de cuivre graves
  S.def('vague', -13, .5, (B, d, t) => {
    S.tenue(B, d, t, .12, 'sawtooth', [hz(50), hz(57)], 8, 'lowpass', 500, 1700, 2, .5, .01, .12);
    S.tenue(B, d, t + .2, .22, 'sawtooth', [hz(50), hz(57), hz(63)], 8, 'lowpass', 600, 2300, 2, .55, .01, .3);
    T(B, d, 'sine', t, .2, 110, 55, .6, .003); T(B, d, 'sine', t + .2, .3, 110, 50, .7, .003);
  });
  // arrivée d'un boss : montée, silence d'un souffle, coup
  S.def('boss', -4, 2, (B, d, t) => {
    S.tenue(B, d, t, 1.25, 'sawtooth', [hz(38), hz(44), hz(50)], 14, 'lowpass', 180, 1900, 3, .55, 1.1, .08);   // triton qui enfle
    N(B, d, t, 1.3, 'bandpass', 300, 4200, 2, .35, 1.2);
    T(B, d, 'sine', t, 1.3, 55, 58, .5, 1);
    const u = t + 1.45;
    N(B, d, u, .9, 'lowpass', 2400, 90, .6, 1, .003);
    T(B, d, 'sine', u, 1.1, 98, 26, 1, .003);
    S.tenue(B, d, u, .5, 'sawtooth', [hz(38), hz(50), hz(51)], 10, 'lowpass', 2600, 300, 1.5, .4, .005, .8);
    F(B, d, u, 1.6, hz(38), 2.76, 1.3, .35, .004);
  });
  S.def('reprise', -15, .5, (B, d, t) => {
    N(B, d, t, .42, 'bandpass', 380, 3200, 1.6, .5, .32);
    F(B, d, t + .34, .5, hz(81), 2, .5, .5, .004); F(B, d, t + .42, .7, hz(86), 2, .5, .5, .004);
  });
  // victoire : arpège de ré majeur (tierce picarde : la nuit s'ouvre) puis accord tenu
  S.def('victoire', -6, 3, (B, d, t) => {
    const a = [62, 66, 69, 74, 78];
    for (let i = 0; i < 5; i++) S.tenue(B, d, t + i * .11, .1, 'sawtooth', hz(a[i]), 8, 'lowpass', 3200, 1200, 1.2, .32, .006, .16);
    const u = t + .58;
    S.tenue(B, d, u, 1.3, 'sawtooth', [hz(50), hz(62), hz(66), hz(69), hz(74)], 9, 'lowpass', 900, 3400, 1, .2, .03, 1);
    F(B, d, u, 1.8, hz(93), 2, .6, .3, .004); F(B, d, u + .16, 1.8, hz(98), 2, .6, .22, .004);
    T(B, d, 'sine', u, .5, 110, 46, .8, .004);
    N(B, d, u, .6, 'highpass', 6000, 9000, .7, .12, .01);
  });

  // fin d'acte : le motif d'ARIA (la-ré-fa-mi) en cloches lentes sur un accord qui s'ouvre, puis un grave qui s'éteint
  S.def('acte', -11, 4, (B, d, t) => {
    const m = [69, 74, 77, 76];
    for (let i = 0; i < 4; i++) { F(B, d, t + i * .42, 2.2, hz(m[i] + 12), 2, .55, .42, .004); T(B, d, 'sine', t + i * .42, 1.2, hz(m[i]), 0, .22, .01); }
    const u = t + 1.72;
    S.tenue(B, d, u, 2.2, 'sawtooth', [hz(38), hz(50), hz(57), hz(62), hz(65), hz(69)], 9, 'lowpass', 500, 2600, .8, .2, .5, 1.6);
    T(B, d, 'sine', u, 2.4, 73.4, 36.7, .7, .02);
    N(B, d, u, 1.8, 'highpass', 5000, 9000, .7, .08, .6);
    F(B, d, u + .5, 2.4, hz(93), 2, .5, .2, .004);
  });

  // ══ interface ══
  S.def('menu', -14, .06, (B, d, t) => { T(B, d, 'sine', t, .04, 1320, 1320, .6, .002); T(B, d, 'sine', t + .03, .07, 1760, 1760, .5, .002); });
  S.def('menuValide', -17, .08, (B, d, t) => { F(B, d, t, .12, hz(74), 2, .5, .6, .002); F(B, d, t + .07, .25, hz(81), 2, .5, .6, .002); });
  S.def('menuRetour', -17, .08, (B, d, t) => { F(B, d, t, .1, hz(81), 2, .4, .6, .002); F(B, d, t + .06, .2, hz(74), 2, .4, .5, .002); });
  S.def('menuRefus', -18, .1, (B, d, t) => { T(B, d, 'square', t, .07, 196, 185, .4, .003); T(B, d, 'square', t + .09, .1, 147, 139, .4, .003); });
  // annonce d'un tir orange (entendue souvent : brève et discrète)
  S.def('alerte', -24, .22, (B, d, t) => {
    S.tenue(B, d, t, .035, 'square', 740, 0, 'lowpass', 2600, 2600, 1, .5, .003, .03);
    S.tenue(B, d, t + .085, .05, 'square', 740, 0, 'lowpass', 2600, 2600, 1, .5, .003, .05);
  });
  // annonce d'une attaque rouge, imparable : plus grave, trois coups
  S.def('alerteRouge', -14, .5, (B, d, t) => {
    for (let i = 0; i < 3; i++) S.tenue(B, d, t + i * .13, .07, 'sawtooth', [311, 440], 6, 'lowpass', 1800, 900, 2, .5, .004, .05);
  });
  // bip de bourdon en piqué
  S.def('bip', -14, .05, (B, d, t) => { T(B, d, 'square', t, .04, 1480, 1480, .4, .002); });
  // balayage laser
  S.def('laser', -12, .3, (B, d, t) => {
    S.tenue(B, d, t, .45, 'sawtooth', [220, 331], 14, 'bandpass', 900, 3400, 4, .6, .03, .15);
    N(B, d, t, .5, 'highpass', 5000, 7000, .7, .2, .05);
    T(B, d, 'sine', t, .55, 70, 60, .5, .03);
  });

  // ══ voix : bips expressifs, un par syllabe ══
  // ARIA : sinus de verre sur la gamme de la musique (ré mineur pentatonique) ; les humains : plus graves, plus rêches.
  const VOYELLES = 'aeiouyàâäéèêëîïôöùûüœAEIOUYÀÂÉÈÊÎÔÙÛ';
  const PENTA = [0, 3, 5, 7, 10, 12, 15, 17];
  const graine = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return h; };
  S.def('dialogue', -16, .15, (B, d, t, o) => {
    o = o || {}; B = S.libre(B);
    const qui = String(o.qui || 'ARIA'), texte = String(o.texte || '…'), aria = qui.toUpperCase().indexOf('ARIA') >= 0;
    let h = graine(qui + texte);
    const alea = () => { h = (Math.imul(h, 1664525) + 1013904223) >>> 0; return h / 4294967296; };
    const base = aria ? 74 : 45 + graine(qui) % 10;            // ARIA : ré5 ; les autres : une tessiture par nom
    const pas = aria ? .068 : .078, maxi = Math.min(2.4, o.duree ? o.duree * .75 : 2.4);
    const fin = texte.replace(/\s+$/, '').slice(-1), question = fin === '?', cri = fin === '!';
    let u = t, deg = 3, n = 0, dansVoy = false;
    // dernière syllabe : repérée d'avance pour lui donner le contour de la phrase
    let total = 0; { let v = false; for (let i = 0; i < texte.length; i++) { const e = VOYELLES.indexOf(texte[i]) >= 0; if (e && !v) total++; v = e; } }
    for (let i = 0; i < texte.length && u - t < maxi; i++) {
      const ch = texte[i], estV = VOYELLES.indexOf(ch) >= 0;
      if (estV && !dansVoy) {
        n++;
        const derniere = n === total || u - t + pas >= maxi;
        deg += Math.round((alea() - .56) * 3);                  // la phrase descend doucement
        if (/[A-ZÀÂÉÈÊÎÔÙÛ]/.test(ch)) deg += 1;
        deg = Math.max(0, Math.min(PENTA.length - 1, deg));
        let m = base + PENTA[deg], gl = 1 + (alea() - .5) * .05, v = .55 + alea() * .25, du = pas * 1.25;
        if (derniere) { du = pas * 2.6; if (question) { m = base + PENTA[Math.min(7, deg + 2)]; gl = 1.19; } else if (cri) { v = .9; gl = .84; } else { m = base; gl = .94; } }
        const f = hz(m);
        if (aria) {
          S.tenue(B, d, u, du * .5, 'sine', f, 0, 'lowpass', 6000, 6000, .5, v * .8, .008, du * .7);
          T(B, d, 'sine', u, du * 1.4, f * gl, f * gl * gl, v * .35, .01);     // glissé : l'intonation
          T(B, d, 'triangle', u, du * .8, f * 2, f * 2 * gl, v * .16, .006);
          if (derniere) F(B, d, u, du * 1.6, f * 2, 2, .3, v * .12, .01);      // petit écho de verre
        } else {
          S.tenue(B, d, u, du * .55, 'sawtooth', f * (1 + (alea() - .5) * .04), 0, 'lowpass', 900 + alea() * 500, 500, 2.5, v * .8, .01, du * .5);
          N(B, d, u, du * .4, 'bandpass', 1400 + alea() * 900, 0, 3, v * .15, .01);
        }
        u += pas;
      } else if (ch === ' ') u += pas * .28;
      else if (ch === ',' || ch === ';' || ch === ':') u += pas * 1.5;
      else if (ch === '.' || ch === '!' || ch === '?' || ch === '…' || ch === '—') { u += pas * 2.2; deg = 3 + Math.round(alea() * 2); }
      dansVoy = estV;
    }
    if (!n) T(B, d, 'sine', t, .12, hz(base), hz(base) * .94, .6, .008);
  });

  S.alias('geste:givre:gel', 'gel'); S.alias('geste:cigale:surchauffe', 'surchauffe');

  // Crêtes mesurées à gain 1 (rendu hors ligne, captures/son/mesure.html). Servent à normaliser chaque recette sur sa cible.
  S.CRETES = Object.assign(S.CRETES, /*CRETES*/{"tir:moineau":1.249, "tir:parapluie":1.533, "tir:faucheuse":0.316, "geste:faucheuse:coup3":0.756, "tir:cigale":0.929, "tir:petanque":0.883, "tir:givre":0.835, "tir:aiguille":1.853, "tir:fil":1.151, "tir:ruche":0.743, "tir:singularite":1.19, tirEnnemi:0.684, impact:0.762, pare:1.201, renvoi:0.752, explosionPetite:1.544, explosion:1.532, explosionGrosse:1.951, chute:1.022, degat:1.198, bouclierCasse:1.482, bouclierPlein:0.723, mort:2.285, coeur:0.729, pas:0.845, saut:0.475, doubleSaut:0.426, reception:0.863, esquive:0.478, esquiveParfaite:1.154, recharge:0.877, chargeurVide:0.623, armeSuivante:0.536, charge:0.66, special:2.938, surchauffe:1.141, gel:0.895, "geste:moineau:ricochet":0.984, "geste:moineau:special":1.925, "geste:parapluie:special":0.869, "geste:faucheuse:coupe":0.781, "geste:faucheuse:special":0.957, "geste:cigale:special":2.109, "geste:cigale:brulure":0.333, "geste:petanque:rebond":1.14, "geste:petanque:cochonnet":0.75, "geste:givre:vide":1.034, "geste:givre:special":0.998, "geste:givre:brise":1.381, ferraille:1.063, soin:0.711, gain:0.589, vague:2.43, boss:2.589, reprise:0.637, victoire:1.444, acte:1.131, menu:0.576, menuValide:0.597, menuRetour:0.598, menuRefus:0.367, alerte:0.606, alerteRouge:2.123, bip:0.382, laser:0.895, dialogue:1.04}/*FIN*/);
  for (const n in S.recettes) { const r = S.recettes[n]; for (const m in S.recettes) if (S.recettes[m] === r && S.CRETES[m] && !S.CRETES[n]) S.CRETES[n] = S.CRETES[m]; }
})();
