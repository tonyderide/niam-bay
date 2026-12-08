// ====================================================================
// KAGÉ — 17 PLANCHES : ?planche=1 toutes les animations du héros (Jour, Ombre,
// 8 directions, salissure) ; ?planche=2 les démons, la Dame, les gens, les bêtes.
// ====================================================================
function planche(){const g=uix;g.fillStyle='#161020';g.fillRect(0,0,W,H);
 if(Q.get('planche')==='2'){planche2(g);return}
 if(Q.get('planche')==='3'){planche3(g);return}
 if(Q.get('planche')==='4'){planche4(g);return}
 if(Q.get('planche')==='5'){planche5(g);return}
 const noms=Object.keys(ANIMS),rows=noms.map((k,i)=>({lab:(i+1)+'. '+ANIMS[k].lab+' - '+ANIMS[k].n+' IMAGES',fr:Array.from({length:ANIMS[k].n},(_,j)=>[k,j,dirPlanche(k),i%5===3||k==='ruee'||k==='basculeO'?1:0,0,0])}));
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
// ?planche=4 : l'envers — chaque chose en Jour puis en Ombre (héros en gros plan, habitants, chat, démons, mobilier)
function planche4(g){peindreSol();construire();construireEnvers();construireJour();g.fillStyle='#2c1a26';g.fillRect(0,0,W,H);drawT(g,"KAGÉ - L'ENVERS : CHAQUE CHOSE EN JOUR PUIS EN OMBRE",8,5,'#ffd24a');
 const Z=(c,x,y,k,sx,sy,sw,sh)=>{sx=sx||0;sy=sy||0;sw=sw||c.width;sh=sh||c.height;g.drawImage(c,sx,sy,sw,sh,x,y,sw*k,sh*k)},T=(t,y)=>drawT(g,t,8,y,'#a8fff0',{ol:''});let x=8;
 for(const[an,fr,dir,o]of[['attente',0,2,0],['attente',0,2,1],['attente',3,1,1],['course',2,0,1],['katana1',2,1,1]]){Z(heroSpr(an,fr,dir,o,0,0).c,x,14,3,12,6,46,56);x+=141}
 for(let f=1;f<6;f+=2){Z(mkMain(f).c,x,100,2);x+=40}Z(mkCage(0).c,720,16,3);for(let c=0;c<2;c++)Z(mkPeau(c,c).c,780+c*38,20,2);Z(FLAM[0][0].c,770,62,2);Z(FLAM[2][0].c,810,62,2);
 T('LE VEILLEUR : JOUR, PUIS OMBRE (MASQUE EN GUEULE, YEUX QUI BRÛLENT, ÉCHARPE DE FUMÉE) - MAINS DES FLAQUES, CAGE, PEAUX, FLAMME NOIRE',184);x=8;
 for(const v of[0,5,6]){Z(civSpr(v,'attente',0).c,x,222,2);x+=58;Z(civOSpr(v,0,1,0).c,x-8,196,2);x+=62;Z(civOSpr(v,2,-1,1).c,x-8,196,2);x+=56}
 Z(DEC.echoppe.c,x,200,2);Z(DECO.echoppe.c,x+136,194,2);
 T("HABITANTS : JOUR, OMBRE, OMBRE LA TÊTE RETOURNÉE VERS LE HÉROS - L'ÉCHOPPE",322);x=8;
 Z(chatSpr(1,'assis',0).c,x,362,3);x+=54;for(let f=0;f<2;f++){Z(chatOSpr('assis',f*2).c,x,334,3);x+=68}Z(chatOSpr('marche',1).c,x,334,3);x+=88;
 for(let ty=0;ty<5;ty++){const s=demSpr(ty,'marche',0),so=demSprO(ty,'marche',0),col=DEM[ty].col,o=demO(so,col),a=aura(o,col),w=s.c.width*2,y=420-s.c.height*2;Z(demT(s).c,x,y,2);x+=w-10;g.globalAlpha=.45;Z(a.c,x-6,y-10,2);g.globalAlpha=1;Z(o.c,x,y,2);x+=w-6}
 T("LE CHAT, PUIS CE QU'IL DEVIENT - DÉMONS : TERNES AU JOUR, CHEZ EUX DANS L'OMBRE (YEUX ALLUMÉS, CONTOUR QUI LUIT, AURA)",432);x=8;
 for(const n of['lampadaire','torii','pilier','lantPierre','brasero','charrette']){const a=DEC[n],b=DECO[n];Z(a.c,x,548-a.c.height*2,2);x+=a.c.width*2+2;Z(b.c,x,548-b.c.height*2,2);x+=b.c.width*2+14}
 for(let c=0;c<3;c++){Z(mkLanterne(c,0).c,x,500,2);Z(mkLantO(c).c,x+24,500,2);x+=54}x=8;
 for(const n of['tonneau','caisse','pot0','banc','velo','panneau','autel']){const a=DEC[n],b=DECO[n];Z(a.c,x,628-a.c.height*2,2);x+=a.c.width*2+2;Z(b.c,x,628-b.c.height*2,2);x+=b.c.width*2+12}
 document.title='Kagé · planche envers'}

function dirPlanche(k){return ANIMS[k].d!==undefined?ANIMS[k].d:k==='course'||k==='arret'||k==='roulade'||k==='fouet'||k==='katana1'||k==='katana2'||k==='katana3'||k==='sulfateuse'||k==='etoiles'||k==='mort1'?0:k==='touche'?1:2}
// ?montre=anims : toutes les animations du héros d'un coup d'œil, chacune jouée en boucle (12 × 4 cases, taille ×2)
// 08/12 : le Rônin de braise joue les 48 animations du jeu (chaque case a sa propre trame, pilotée comme en partie)
function plancheRonin(){const g=uix,noms=Object.keys(ANIMS),cols=12,cw=W/cols,ch=(H-17)/4,VIT={marche:45,course:86,sprint:99,reculons:-60,pasCote:60,lancerCourse:86};BRAISE.regle(PHP);
 const C=noms.map((k,i)=>{const A=ANIMS[k],dir=dirPlanche(k),a=dir*PI/4,omb=OMBRE0||k==='ruee'||k==='basculeO'?1:0,h={x:0,y:0,dir,omb,an:k,af:0,pv:3,inv:0,roulT:0,atkT:0,mort:0,aim:a,cibleD:999,rdx:cos(a),rdy:sin(a),inp:{mx:0,my:0,tir:false},_v:[0,0]};
  return{k,A,h,a,r:BRAISE.rNouveau(h),d:A.n/A.fps,i}});
 const dessine=()=>{const now=performance.now()/1000;g.setTransform(1,0,0,1,0,0);g.fillStyle='#8a8478';g.fillRect(0,0,W,H);
  drawT(g,'KAGÉ - LE RÔNIN DE BRAISE : '+noms.length+' ANIMATIONS DU JEU, JOUÉES EN BOUCLE',6,3,'#ffd24a',{ol:''});
  for(const c of C){const x=rond((c.i%cols)*cw),y=rond(14+flo(c.i/cols)*ch);g.fillStyle=((c.i%cols)+flo(c.i/cols))&1?'#7c766a':'#8a8478';g.fillRect(x,y,rond(cw)-1,rond(ch)-1)}   // 09/12 : fonds, puis héros, puis étiquettes sur cartouche (plus rien de coupé)
  for(const c of C){const h=c.h,k=c.k,x=rond((c.i%cols)*cw),y=rond(14+flo(c.i/cols)*ch),u=c.A.once?(now+c.i*.37)%(c.d+.7):now;h.af=u;
   let v=VIT[k]||0,va=c.a;if(k==='pasCote')va+=PI/2;const rl=(k==='roulade'||k==='ruee')&&u<.34;h.roulT=rl||(k==='saut'&&u<.34)?.1:0;if(rl)v=205;
   h._v[0]=cos(va)*v;h._v[1]=sin(va)*v;h.inp.mx=v?cos(va)*Math.sign(v):0;h.inp.my=v?sin(va)*Math.sign(v):0;h.inp.tir=k==='reculons'||k==='pasCote';h.mort=k.slice(0,4)==='mort'?1:0;h.pv=k==='toucheLourd'?1:3;
   BRAISE.rMaj(c.r,h,now);g.imageSmoothingEnabled=true;BRAISE.rDessin(g,c.r,x+cw/2,y+ch-15,PHP/BRAISE.HPX*min(1.8,ch/52));
   }
  for(const c of C){const x=rond((c.i%cols)*cw),y=rond(14+flo(c.i/cols)*ch),lim=(cw-5)/.8;let t=(c.i+1)+' '+c.k.toUpperCase();while(t.length>3&&tw(t)>lim)t=t.slice(0,-1);g.fillStyle='rgba(20,16,28,.78)';g.fillRect(x,rond(y+ch-10),rond(cw)-1,9);drawT(g,t,x+2,rond(y+ch-9),'#f4efe6',{ol:'',s:.8})}   // tour 3 : étiquette raccourcie à la largeur de sa case, dernière rangée entière
  document.title='Kagé · '+noms.length+' animations'};
 const boucle=()=>{dessine();requestAnimationFrame(boucle)};boucle()}
function plancheAnims(){if(PEINT&&BRON)return plancheRonin();const g=uix,noms=Object.keys(ANIMS),cols=12,cw=W/cols,ch=(H-14)/4;
 const dessine=()=>{const now=performance.now()/1000;g.setTransform(1,0,0,1,0,0);g.fillStyle='#161020';g.fillRect(0,0,W,H);
  drawT(g,'KAGÉ - LE VEILLEUR : '+noms.length+' ANIMATIONS, JOUÉES EN BOUCLE (OMBRE POUR LA RUÉE ET LA BASCULE VERS L\'OMBRE)',6,3,'#ffd24a',{ol:''});
  noms.forEach((k,i)=>{const A=ANIMS[k],c=i%cols,r=flo(i/cols),x=rond(c*cw),y=rond(14+r*ch),f=flo(now*A.fps+i*.37)+(+Q.get('img')||0),fr=A.once?min(A.n-1,f%(A.n+6)):f%A.n,omb=k==='ruee'||k==='basculeO'?1:0;
   g.fillStyle=(c+r)&1?'#221a32':'#2a2040';g.fillRect(x,y,rond(cw)-1,rond(ch)-1);const s=heroSpr(k,fr,dirPlanche(k),omb,0,0);
   g.drawImage(s.c,18,12,36,48,rond(x+cw/2-36),y,72,96);drawT(g,(i+1)+' '+k.toUpperCase().slice(0,10),x+2,rond(y+ch-9),'#a8fff0',{ol:''})});
  document.title='Kagé · '+noms.length+' animations'};
 const boucle=()=>{dessine();requestAnimationFrame(boucle)};boucle()}
// ?planche=5 : les sept silhouettes des variantes (04-silhouettes.js), toutes leurs animations, Jour puis Ombre
function planche5(g){drawT(g,'KAGÉ - LES VARIANTES DESSINÉES : MARCHE, PRÉPARE, TIRE, PEUR, SUR LE DOS (PUIS LA MÊME EN OMBRE)',8,5,'#ffd24a');let y=20;
 for(const[k,b]of[['eclair',0],['kami',0],['mammouth',0],['volant',1],['rampant',3],['glouton',3],['roi',0]]){drawT(g,(VARS[k]||{nom:'GÉRARD, ROI DES TOFUS'}).nom,8,y,'#a8fff0',{ol:''});let x=30;const big=k==='mammouth'||k==='glouton'||k==='roi',hh=big?62:36;
  for(const an of['marche','ant','tir','peur','dos']){const n=DANIM[an][b];for(let f=0;f<n;f+=(n>4?2:1)){const s=vSpr(k,an,f);g.drawImage(s.c,x-s.ox,y+hh-s.oy);x+=big?52:28}x+=6}
  const so=vSprO(k,'marche',0);g.drawImage(demO(so,DEM[b].col).c,x+10-so.ox,y+hh-so.oy);y+=hh+12}
 document.title='Kagé · planche variantes'}
