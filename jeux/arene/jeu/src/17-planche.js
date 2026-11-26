// ====================================================================
// KAGÉ — 17 PLANCHES : ?planche=1 toutes les animations du héros (Jour, Ombre,
// 8 directions, salissure) ; ?planche=2 les démons, la Dame, les gens, les bêtes.
// ====================================================================
function planche(){const g=uix;g.fillStyle='#161020';g.fillRect(0,0,W,H);
 if(Q.get('planche')==='2'){planche2(g);return}
 if(Q.get('planche')==='3'){planche3(g);return}
 const noms=Object.keys(ANIMS),rows=noms.map((k,i)=>({lab:(i+1)+'. '+ANIMS[k].lab+' - '+ANIMS[k].n+' IMAGES',fr:Array.from({length:ANIMS[k].n},(_,j)=>[k,j,k==='course'||k==='arret'||k==='roulade'||k==='fouet'||k==='katana1'||k==='katana2'||k==='katana3'||k==='sulfateuse'||k==='etoiles'||k==='mort1'?0:k==='touche'?1:2,i%5===3?1:0,0,0])}));
 rows.push({lab:'MARCHE - 8 DIRECTIONS, JOUR',fr:[0,1,2,3,4,5,6,7].map(d=>['marche',2,d,0,0,0])});
 rows.push({lab:'COURSE - 8 DIRECTIONS, OMBRE',fr:[0,1,2,3,4,5,6,7].map(d=>['course',1,d,1,0,0])});
 rows.push({lab:'KATANA EN MARCHANT, SULFATEUSE EN MARCHANT (OMBRE)',fr:[0,1,2,3,4].map(f=>['katana1',f,1,0,1,0]).concat([0,1,2,3].map(f=>['sulfateuse',f,1,1,1,0]))});
 rows.push({lab:'IL SE SALIT : PROPRE, TACHÉ, TREMPÉ (JOUR PUIS OMBRE)',fr:[0,1,2].map(s=>['attente',0,2,0,0,s]).concat([0,1,2].map(s=>['attente',0,1,1,0,s])).concat([0,1,2].map(s=>['course',2,0,0,0,s]))});
 drawT(g,'KAGÉ - LE VEILLEUR : '+noms.length+' ANIMATIONS, 8 DIRECTIONS, JOUR ET OMBRE',8,5,'#ffd24a');
 const half=Math.ceil(rows.length/2),rh=43,cw=33;
 rows.forEach((r,i)=>{const col=i<half?0:1,x0=8+col*428,y0=18+(i-col*half)*rh;g.fillStyle=(i&1)?'#221a32':'#2a2040';g.fillRect(x0-2,y0+9,416,rh-10);drawT(g,r.lab,x0,y0,'#a8fff0',{ol:''});
  r.fr.forEach((f,j)=>{const s=heroSpr(f[0],f[1],f[2],f[3],f[4],f[5]),px=x0+j*cw+cw/2+2,py=y0+rh-5;g.globalAlpha=.3;g.setTransform(1,0,-.7,-.3,rond(px),py);g.drawImage(variant(s,'s'),-s.ox,-s.oy);g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.drawImage(s.c,rond(px-s.ox),py-s.oy)})});
 document.title='Kagé · planche héros '+noms.length+' animations'}
function planche2(g){drawT(g,'KAGÉ - DÉMONS, DAME, GENS ET BÊTES',8,5,'#ffd24a');let y=22;
 DEM.forEach((D,ty)=>{drawT(g,D.nom+(D.col?' (SOMBRE)':' (CLAIR)')+' : MARCHE, PRÉPARE, TIRE, A PEUR, GLISSE SUR LE DOS',8,y,'#a8fff0',{ol:''});let x=20;
  for(const an of['marche','ant','tir','crache','peur','dos']){const n=DANIM[an][ty];for(let f=0;f<n;f++){const s=demSpr(ty,an,f);g.drawImage(s.c,x-s.ox,y+50-s.oy);x+=ty===3?40:30}x+=10}y+=56});
 drawT(g,'LA DAME AUX MILLE LANTERNES : PHASE 1 (ATTENTE, PRÉPARE, TIRE), PHASE 2 (VENTRE OUVERT), PHASE 3 (EN FEU, ELLE COURT), MORT',8,y,'#a8fff0',{ol:''});
 let x=70;for(const[p,a,f]of[[0,'attente',0],[0,'ant',2],[0,'tir',0],[1,'attente',1],[1,'tir',1],[2,'course',0],[2,'course',1],[2,'mort',2],[2,'mort',5]]){const s=dameSpr(p,a,f);g.drawImage(s.c,x-s.ox,y+142-s.oy);x+=92}y+=150;
 drawT(g,'GENS DU QUARTIER (MARCHE) : DAME À L\'OMBRELLE, HOMME AU CHAPEAU, GAMIN, VIEUX, PORTEUR, MAMIE TSURU, MARCHAND, CUISINIER - PUIS CHATS, MOINEAUX, RAT',8,y,'#a8fff0',{ol:''});x=24;
 for(let v=0;v<8;v++)for(let f=0;f<2;f++){const s=civSpr(v,'marche',f*1);g.drawImage(s.c,x-s.ox,y+52-s.oy);x+=30}
 for(let c=0;c<3;c++){let s=chatSpr(c,'assis',c);g.drawImage(s.c,x-s.ox,y+52-s.oy);x+=22;s=chatSpr(c,'marche',1);g.drawImage(s.c,x-s.ox,y+52-s.oy);x+=24}
 for(const[a,f]of[['pic',0],['pic',1],['vol',0],['vol',1]]){const s=mkOiseau(a,f);g.drawImage(s.c,x,y+40);x+=14}g.drawImage(mkRat(0).c,x,y+44);g.drawImage(mkRat(1).c,x+16,y+44);
 y+=60;drawT(g,'TIRS : CLAIR (PERLE), SOMBRE (GRAINE), ROUGE (LOSANGE) - BUTIN - MORCEAUX',8,y,'#a8fff0',{ol:''});x=20;g.drawImage(TIRC,x,y+14);for(let i=0;i<16;i+=2)g.drawImage(TIRS[i],x+14+i*7,y+12);g.drawImage(TIRR,x+140,y+12);
 for(let i=0;i<10;i++)g.drawImage(mkIcone(i).c,200+i*18,y+10);for(let t_=0;t_<4;t_++)for(let f=0;f<4;f++)g.drawImage(mkMedaille(t_,f).c,390+(t_*4+f)*10,y+12);
 ['tofu','lamp','pebroc','goulu','bronze'].forEach((p,k)=>{for(let i=0;i<6;i++)g.drawImage(mkMorceau(p,i).c,570+k*56+i*9,y+12)});
 document.title='Kagé · planche démons'}
// ?planche=3 : le sang — blessures (intact, 66 %, 33 %, criblé), katana (deux moitiés), chaîne (tête et corps), morceaux, la Dame amputée
function planche3(g){drawT(g,'KAGÉ - LE SANG : INTACT, BLESSÉ, EN MORCEAUX, CRIBLÉ | KATANA : COUPÉ EN DEUX | CHAÎNE : TÊTE ARRACHÉE | MORCEAUX',8,5,'#ffd24a');let y=20;
 DEM.forEach((D,ty)=>{const s=demSpr(ty,'marche',0),cw=ty===3?50:38;let x=24;drawT(g,D.nom,8,y,'#a8fff0',{ol:''});
  for(const v of[0,'b1','b2','b3']){g.drawImage(v?variant(s,v):s.c,x-s.ox,y+52-s.oy);x+=cw}x+=14;
  const mo=moities(s,1);g.drawImage(mo.b.c,x-s.ox,y+52-s.oy);g.drawImage(mo.a.c,x-s.ox+9,y+52-s.oy+5);x+=cw+10;
  const dc=decoupe(s,COU[ty]);g.drawImage(dc.c.c,x-s.ox,y+52-s.oy);x+=cw;g.drawImage(dc.t.c,x-dc.t.ox,y+40-dc.t.oy);x+=cw;
  for(let i=0;i<9;i++){g.drawImage(morcSpr(D.pal,i).c,x+i*13,y+38)}y+=60});
 drawT(g,'LA DAME : PHASE 1 INTACTE, PHASE 2 SANS BRAS GAUCHE, PHASE 3 SANS LES DEUX',8,y,'#a8fff0',{ol:''});let x=80;
 for(const[p,a,f]of[[0,'attente',0],[1,'attente',1],[2,'course',0]]){const s=dameSpr(p,a,f);g.drawImage(s.c,x-s.ox,y+142-s.oy);x+=150}
 document.title='Kagé · planche sang'}
