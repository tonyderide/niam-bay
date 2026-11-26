boot(1600,1000,()=>{srand(3);paper(1600,1000);const R='#b8321f',B='#6b4a35',V='#5a3aa8';
 txt('KAGÉ — la carte de la ville',34,46,{size:36,bold:1});txt('Tsukihama : cinq quartiers, un repaire, cinq portails',470,46,{size:22,color:B});
 carte(30,64,1130,912);tape(590,62,110,24,-.02);
 let x=1188,y=96;txt('Légende',x,y,{size:27,color:R,bold:1});
 portal(x+16,y+36,13);txt('portail-donjon (numéro = ordre conseillé)',x+44,y+42,{size:18});
 demon(x+16,y+76,1.25);txt('grand démon du quartier',x+44,y+80,{size:18});
 dashed([[x,y+110],[x+16,y+106],[x+34,y+110]]);txt('chemin depuis le repaire',x+44,y+116,{size:18});
 metroM(x+16,y+146);txt('bouche de métro = descente sous la ville',x+44,y+152,{size:18});
 txt('Les grands démons',x,y+200,{size:24,color:R,bold:1});
 para(['1 des Lanternes · 2 des Marées · 3 des Néons','4 des Rails · 5 du Sceau (le dernier, au temple)','Le temple reste fermé tant que les quatre','autres sceaux ne sont pas rallumés.'],x,y+226,{size:18.5});
 // trois structures
 y=430;txt('Comment relier tout ça ? trois propositions',x,y,{size:23,color:R,bold:1});
 const node=(nx,ny,s,c)=>{blob(ell(nx,ny,11,11,9),c||'#f6ecd2',{line:1.5,tex:0});txt(s,nx,ny+5,{size:14,align:'center',style:'normal',weight:'bold',font:'Ubuntu,sans-serif',color:c?'#fff':INK})};
 const link=(a,b,o={})=>ink([a,[(a[0]+b[0])/2+rr(-4,4),(a[1]+b[1])/2+rr(-4,4)],b],{w:o.w||2,color:o.c||INK,alpha:.85});
 // A étoile
 let ox=x+84,oy=y+92;tag('A',x+4,y+34,13);const A=[[ox-58,oy+26,'V'],[ox+60,oy+30,'P'],[ox+52,oy-36,'N'],[ox,oy+52,'M'],[ox-50,oy-40,'T']];A.forEach(q=>link([ox,oy],[q[0],q[1]],{c:R}));A.forEach(q=>node(q[0],q[1],q[2]));node(ox,oy,'R',R);
 txt('en ÉTOILE',x+172,y+52,{size:21,bold:1});para(['tout part du repaire ; on choisit','l\'ordre des quartiers. Le temple','s\'ouvre en dernier. (carte ci-contre)'],x+172,y+76,{size:17});
 // B boucle
 oy=y+262;ox=x+84;tag('B',x+4,y+204,13);const Bn=[[ox-56,oy+34,'V'],[ox-10,oy+54,'P'],[ox+52,oy+34,'N'],[ox+56,oy-22,'M'],[ox+4,oy-46,'T']];for(let i=0;i<4;i++)link([Bn[i][0],Bn[i][1]],[Bn[i+1][0],Bn[i+1][1]],{c:R,w:2.4});link([ox-34,oy-8],[Bn[0][0],Bn[0][1]],{c:R});Bn.forEach(q=>node(q[0],q[1],q[2]));node(ox-34,oy-8,'R',R);
 txt('en BOUCLE',x+172,y+222,{size:21,bold:1});para(['chaque quartier ouvre le suivant ;','histoire guidée, raccourcis qui se','débloquent vers le repaire.'],x+172,y+246,{size:17});
 // C étages
 oy=y+432;tag('C',x+4,y+374,13);for(const[k,lab,c]of[[0,'toits','#8a90b0'],[1,'rues','#d8b880'],[2,'sous-sol','#6a5a50']]){const yy=oy-36+k*34;paint([[x+26,yy],[x+134,yy],[x+146,yy+16],[x+38,yy+16]],c,{ink:1.2,alpha:.9});txt(lab,x+86,yy+13,{size:15,align:'center',color:k==2?'#fff':INK})}for(const px of[x+60,x+114])ink([[px,oy-28],[px+6,oy+6],[px+2,oy+40]],{w:2,color:R});
 txt('en ÉTAGES',x+172,y+392,{size:21,bold:1});para(['ville plus petite mais trois niveaux','superposés : toits, rues, sous-sol.','On monte et descend partout.'],x+172,y+416,{size:17});
 txt('mon choix : A, avec les raccourcis de B',x,y+510,{size:20,color:R,bold:1});
});
