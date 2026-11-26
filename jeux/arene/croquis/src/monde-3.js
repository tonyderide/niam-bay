boot(1600,1000,()=>{srand(3);paper(1600,1000);const R='#b8321f',B='#6b4a35',V='#5a3aa8';
 txt('KAGÉ — les deux visages du monde',34,44,{size:34,bold:1});txt('le même lieu (la placette du puits), en JOUR puis en OMBRE',520,44,{size:21,color:B});
 panel(30,62,760,()=>scenePlace(0));panel(810,62,760,()=>scenePlace(1));tape(410,62,90,22,-.03);tape(1190,62,90,22,.02);
 tag('A',54,86,15);tag('B',834,86,15,V);
 txt('A — JOUR : la ville des vivants',34,442,{size:25,color:R,bold:1});txt('B — OMBRE : la même place, côté esprits',814,442,{size:25,color:V,bold:1});
 para(['passants, étal, linge, pont de bois, mur et portail fermés.','Les tirs CLAIRS te traversent ; les sombres te blessent.'],34,466,{size:18.5});
 para(['les gens ne sont plus que des échos pâles ; les démons, eux, sont bien là.','Les tirs SOMBRES te traversent ; les clairs te blessent.'],814,466,{size:18.5});
 // le repaire
 const h=panel(30,560,900,sceneRepaire);tape(480,560,90,22,.02);tag('C',54,584,15);
 txt('C — Le repaire sur les toits',34,538,{size:27,color:R,bold:1});txt('(château d\'eau du vieux quartier, vue sur le centre et la colline)',318,538,{size:19,color:B});
 // colonne de droite
 let x=968,y=548;txt('Ce qui change quand on bascule',x,y,{size:26,bold:1});
 txt('apparaît en OMBRE',x,y+34,{size:22,color:V,bold:1});
 para(['· escalier secret derrière le mur (le mur s\'efface)','· sceau sur la porte close : salle cachée','· le puits devient PORTAIL vers le donjon','· pont de lumière + coffre sur l\'autre rive','· feux follets dorés à ramasser, démons'],x,y+58,{size:18.5});
 txt('disparaît (reste en pointillé)',x,y+178,{size:22,color:R,bold:1});
 para(['· les passants, l\'étal, le linge, le pont de bois','· le mur du passage, les couleurs chaudes'],x,y+202,{size:18.5});
 txt('ne change jamais',x,y+262,{size:22,color:B,bold:1});para(['· les chats : ils te voient dans les deux mondes','· les toits, les maisons, le canal (on ne se perd pas)'],x,y+286,{size:18.5});
 txt('Au repaire',x,y+340,{size:24,color:R,bold:1});
 const L=['1 futon : sauvegarder','2 établi : armes','3 tableau : quêtes','4 mannequin : s\'entraîner','5 longue-vue : carte, voyage','6 coffre : butin','7 costumes : équipement','8 cachette : dormir = jour suivant'];
 L.forEach((s,i)=>txt(s,x+(i%2)*290,y+366+Math.floor(i/2)*23,{size:18.5}));
});
