# Kagé, intégration tour 3 : juge 1 (aveugle)

Matière : captures `jeu/captures/integ3-*.png` et `integ3-nonreg/`, plus 20 captures faites par le juge dans un navigateur headless au format 844×390 DPR 2, à partir de `kage.html` servi sur le port 9951 avec `?auto=1&graine=7`. Lieux testés : rue, `lieu=melee` à t=0/40/120/200, `essai=maree` à t=20/55/75, puis t=300. Aucun rapport ni doc lu.

| Critère | Note | Preuve |
|---|---|---|
| A. Lisibilité des balles et du héros en pleine action | 3 | Dans la mêlée, ça marche bien : les balles chartreuse sont grosses et cerclées de halo, les cyan sont petites, pleines et sarcelle, et le héros au chapeau doré ressort bien (integ3-melee-jour, melee-6000). Dans la Marée, en revanche, le sol est couvert d'éclaboussures de sang, une trentaine de tofus et la grosse tache du boss entourent le héros. À maree20-5000, le héros est noyé dans la tache jaune du boss. Les petites balles cyan se perdent dans le sang (integ3-maree-75, maree55-5500). |
| B. Fluidité | 5 | Mesure de l'arbitre avec carte graphique : 60 i/s et pire image à 17 ms partout, Marée dense comprise. Non mesuré par le juge. |
| C. Courbe de difficulté | 3 | La Marée monte bien (11, puis 23, puis 42 démons, avec la barre et l'alternance « Nid clair / Nid sombre »). Mais dès la vague 1/3 de la mêlée (t=6 s), on a déjà un tapis d'environ 40 balles chartreuse. À l'inverse, à t=300 il y a de longs creux (« VAGUE 1/4 - 1 », 5 ennemis). Le robot n'est mort dans aucune partie (morts=0, 5 à 10 cœurs) : la pression semble faible à moyenne et ne monte pas régulièrement. |
| D. Cohérence du style | 4 | Le pixel art est homogène : héros, tofus, lanternes, monde Jour pâle et monde Ombre rouge sang. Deux écarts : le boss de la Marée est une tache floue et lumineuse, non pixelisée (rose ou jaune), et l'interface utilise une police lisse anti-crénelée sur fond pixel. |
| E. Retour de coup | 4 | Onomatopées (SCRONCH, SPLOUTCH, DONG), multiplicateur « ×2 11 », gerbes de sang, bulles des ennemis (« PAS LE VISAGE ! », « ÉPINGLÉ ! »), compteur de série « 78 ×2,75 ». C'est généreux, mais dans la Marée les textes s'empilent (voir H). |
| F. Clarté des menaces | 3 | Le bon : le « ! » rouge porte un carré de la couleur du tir à venir (cyan ou chartreuse), et le bandeau « NID CLAIR : FRAPPE EN OMBRE » est clair. Le moins bon : le rouge sert à tout (« ! », flèches de visée, cœurs au sol, orbes rouges cerclées au sol du monde Ombre à m200-3000 ~(515,665)) et aucun losange rouge n'apparaît dans mes 20 captures. Les menaces de la Marée se perdent dans le sang. |
| G. Envie de rejouer | 4 | Cartes de niveau avec évolution (« MURAMASA COMBINAISON ! »), « TA MAIN », Autel des âmes, or, carte du donjon, bascule entre deux mondes, humour des dialogues. |
| H. Aucune régression visible | 3 | Le point d'impact, la planche de roulade et d'animations et le titre sont présents. Mais : « CHAÎNE-FOUET 39 S » déborde de son bandeau (maree55-5500, bas centre). La bulle « PFFFT… » est à demi transparente, sous « ×2 11 » et sous les ennemis (maree75-3500). Sur le titre, le sabre du héros passe sur la ligne « LE SANG SE RAMASSE » (titre-3000, 11-titre). L'objectif et « VAGUE x/y » se touchent presque en haut (auto-15000, melee-6000). Le « 1 » de la carte 1 chevauche son cadre (integ3-cartes). |

**Moyenne : 29 / 8 = 3,6**

## Les 3 défauts les plus visibles

1. **La Marée noie le héros et les balles cyan.** Le sang couvre tout le sol, la tache floue du boss se pose sur le héros et des dizaines de tofus l'entourent. Où le voir : maree20-5000 (héros dans la tache jaune), integ3-maree-75, integ3-maree-40, maree55-5500.
2. **Les textes débordent ou se chevauchent dans la Marée.** « CHAÎNE-FOUET 39 S » sort du bandeau du bas (maree55-5500). La bulle « PFFFT… » est fantôme, sous « ×2 11 » (maree75-3500). « +1 CŒUR », « CHAÎNE PERDUE », « PASSE ! » et la bulle « PFFFFT… » s'empilent autour du héros (integ3-maree-40).
3. **La règle des couleurs est brouillée.** On voit des balles vert olive ternes, sans halo, à côté des chartreuse vives (maree20-5000 en haut à gauche vers (250,250) et (325,130) : on les prend pour un troisième type). On voit aussi une pile de cyan lumineuses et plus grosses que les cyan normales (t300-6000, à droite vers (1510,340)). Le rouge est partout (« ! », flèches, cœurs, orbes du monde Ombre), alors que le losange rouge censé avoir le rouge pour lui seul n'apparaît dans aucune de mes captures.

Captures du juge : `/tmp/claude-1000/-home-tony/2c25ff3c-37a9-4b0e-a8fd-9600199a4cb4/scratchpad/ji3j1/shots/`
