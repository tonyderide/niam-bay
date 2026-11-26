boot(1600,1000,()=>{srand(3);paper(1600,1000);const R='#b8321f',B='#6b4a35';
 txt('KAGÉ — le monde vu en jeu',34,44,{size:34,bold:1});txt('trois quartiers, plongée à trois quarts, écran de téléphone 844 × 390',410,44,{size:21,color:B});
 panel(30,62,844,sceneVieux);tag('A',54,86,15);tape(452,62,90,22,-.03);
 panel(30,560,760,sceneNeon);tag('B',54,584,15);tape(410,560,90,22,.02);
 panel(810,560,760,sceneTemple);tag('C',834,584,15);tape(1190,560,90,22,-.02);
 // notes
 let x=910,y=92;txt('A — Vieux quartier aux lanternes',x,y,{size:27,color:R,bold:1});txt('crépuscule : tout est éclairé par les lanternes',x,y+26,{size:20,color:B});
 para(['· guirlandes qui se balancent, linge au vent, vapeur des nouilles','· passants qui s\'arrêtent, mangent, portent, balaient','· chats sur les toits, au seuil, dans la rue (ils fuient les démons)','· toits du premier plan : on passe DERRIÈRE, ça donne la profondeur','· dans la ruelle : deux yeux… un portail n\'est jamais loin'],x,y+58,{size:19});
 
 txt('héros : chaîne-fouet au pouce droit',x,y+196,{size:19,color:R});arrow([[906,286],[820,300],[700,330],[430,312]],{color:R,w:1.4});
 txt('Ce qui bouge partout (le « plus de vie »)',x,y+244,{size:23,color:R,bold:1});
 para(['enseignes qui grésillent · flaques qui reflètent · feuilles et pluie','fils électriques qui vibrent · oiseaux qui s\'envolent à ton passage','les gens réagissent : ils s\'écartent, applaudissent, se cachent'],x,y+272,{size:19});
 txt('Palettes',x,y+358,{size:23,color:R,bold:1});
 txt('A',x,y+390,{size:20});swatch(x+24,y+372,['#3a3566','#7582a6','#7b5239','#e3d3b2','#df3a22','#ffb060']);
 txt('B',x+230,y+390,{size:20});swatch(x+254,y+372,['#1a1638','#444a6a','#ff3da0','#35e0ff','#7dff5a','#ffd23a']);
 txt('C',x+460,y+390,{size:20});swatch(x+484,y+372,['#7a8f5c','#c94a2a','#e8a03a','#b0ab9e','#4f8a98','#dfe6ee']);
 txt('Pouces',910,516,{size:23,color:R,bold:1});txt('les deux coins du bas restent calmes (toits) : rien d\'important sous les doigts',986,516,{size:19});
 txt('B — Centre aux néons, nuit de pluie',34,940,{size:26,color:R,bold:1});para(['reflets sur la chaussée, parapluies, taxi, livreur, bouche de MÉTRO (entrée du','donjon souterrain), écran géant d\'alerte : la ville sait qu\'elle est envahie.'],34,964,{size:18.5});
 txt('C — Colline du temple, matin de brume',814,940,{size:26,color:R,bold:1});para(['feuilles qui tombent, moine au balai, carpes, encens ; la ville en contrebas','dans la brume. Calme avant le dernier grand démon.'],814,964,{size:18.5});
});
