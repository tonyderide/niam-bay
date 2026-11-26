// ====================================================================
// KAGÉ — 07 JOUR : le côté lumière est BEAU ET LUMINEUX (demande de Tony :
// « lumière beau lumineux etc et ombre sombre chair npc déformé »). Rien ici
// ne touche aux règles : tout est dessin, aucun rnd()/rv().
// Le monde de nuit (06) reste peint tel quel : il sert de fond à l'Ombre
// (SOLN + calque ENVC) et de modèle au mobilier possédé. Le Jour est repeint
// PAR-DESSUS, une fois, après construireEnvers() :
//  - SOLJ : sol, façades, jardins du Jour ; SOL devient un calque de marques
//    (sang, morceaux) commun aux deux mondes ;
//  - DEC / p.s : mobilier reteint (bois clair, laque, dorures) et fleuri ;
//  - habitants, linge, lanternes, flammes, tirs cernés pour fond clair.
// ====================================================================
Object.assign(PAL,{
 paveJ:RP('8a7a66 a89a84 cfc4ac dcd2ba e8dfc8 f2ead6'),dalleJ:RP('7a6a5c a0907e c8baa6 d8ccb8 e6dccb efe8da f8f4ea'),
 sceauJ:RP('8a6a60 b89c90 dcc8bc e6d4c8 eedfd4 f6eae0'),herbeJ:RP('2c6a2c 3c8a34 58ac3c 7cc848 a8e060 d0f488'),eauJ:RP('1c6a90 2c98b8 48bcd0 78dce0 b0f4f0 e8fffc'),
 boisJ:RP('5a3418 8a5c30 b88448 d8a460 ecc484 fbe0aa'),platre:RP('8a6a50 c4ac8c dcc8a8 f0e2c6 fbf2de ffffff'),laque:RP('5a0c10 8a1414 b82018 e03a24 ff6a40'),
 feuil:RP('1c4a2c 2a6a38 3a8a44 54a84e 7cc45c'),pierreJ:RP('5a5468 9c98a8 b8b4c0 d0ccd2 e4e0e0 f4f2ee'),
 toitJ0:RP('1c2c54 2c4680 4468a8 608cc8 88b0e4 b8d8f8'),toitJ1:RP('5a2014 8a3420 b44c2c d46a3c ec9058 ffc08a'),toitJ2:RP('103c38 1c5c54 2c8070 48a48c 70c8a8 a8e8c8'),
 grisJ:RP('4a4a5c 7c7c90 a4a4b4 c8c8d4 ececf2'),rougeJ:RP('8a1810 c02a1c e04428 f86a3c ffa070'),vertJ:RP('1c5a24 2c8a34 44b040 6cd050 a0e870'),
 pailleJ:RP('7a5a1c b89038 dcb850 f4d878 fff0a8'),osJ:RP('8a6a58 c8b49c eadcc0 fff6e0 ffffff'),bronzeJ:RP('6a4410 a87818 d8a828 f4cc48 ffe888 fffbd0'),
 kimJ1:RP('8a1c28 d83a44 f0606a ff8e90'),kimJ2:RP('1c4a8a 3a80d0 5aa8f0 8accff'),kimJ3:RP('1c6a3a 34a858 58cc70 90e890'),
 kimJ4:RP('5a2a9a 8a54d0 b080f0 d4b0ff'),kimJ5:RP('8a5a10 d89a20 f4c040 ffe078'),roseJ:RP('8a2a5a d85a90 f488b4 ffb8d4 ffe0ec'),
 fruitO:RP('8a3a08 e06a10 ff9a28 ffc860'),feuJ:RP('c87010 ffb02e ffd860 fff0a0 fffbe0 ffffff'),
 // --- le Veilleur en Jour : capuche d'azur, tunique blanche, or, écharpe vermillon
 capH:RP('14204a 2448a0 3468d0 5a90f0 90bcff'),torseH:RP('4a3a5a a89cb0 d8d0d4 f4eee6 ffffff'),bleuH:RP('14204a 24408a 3460b8 4c84dc'),echH:RP('6a0a1c c0182c f03038 ff5a48 ff9a70')});
const FLJ=['ff8ab0','ffffff','ffd24a','c08aff','ff5a6a','ffb44a'].map(hx),PTJ=['ffb0c8','ffd0dc','fff0f4','f48aa8'].map(hx),PETALE=['#ffb0c8','#ffd0dc','#fff0f4','#f48aa8'];
const PETJ={'#d8342c':'#ffb0c8','#ff6638':'#ffd0dc','#d89a28':'#fff0f4','#8a3c3e':'#f48aa8'};   // les feuilles mortes de la nuit sont des pétales le jour
const CONTJ=hx('5a3418');
let SOLJ=null,SOLN=null,MAPJ=null,RAYJ=null,PUITJ=null,TIRCJ=null,TIRRJ=null,RILLX=null;
const DECJ={},TIRSJ=[],FLAMJ=[],PUITS=[],PAPI=[],KOI=[];
const RY0=23*TU-1;                                  // la rigole d'eau claire au pied du trottoir

// ---------- reteindre : chaque teinte d'une rampe de nuit devient celle de la rampe de jour
function tableJ(paires){const m=new Map();for(const[a,b]of paires){const A=PAL[a],B=PAL[b];if(!m.has(A.o))m.set(A.o,B.o);for(let i=0;i<A.s.length;i++)if(!m.has(A.s[i]))m.set(A.s[i],B.s[min(i,B.s.length-1)])}return m}
// s : image {c,ox,oy} ; m : table ; extra(S,R,B) : ajouts (fleurs, fruits…) cernés ; mt : marge ajoutée en haut
function reteint(s,m,extra,mt){mt=mt||0;const w=s.c.width,h=s.c.height,d=new Uint32Array(s.c.getContext('2d').getImageData(0,0,w,h).data.buffer),S=new Spr(w,h+mt);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=d[y*w+x];if(c>>>24){const k=m?m.get(c):undefined;S.c[(y+mt)*w+x]=k===undefined?c:k}}
 if(extra){const av=S.c.slice(),W_=w,H_=h+mt;extra(S,(x,y,c)=>S.raw(x,y+mt,c),(cx,cy,rx,ry,R,o)=>S.ball(cx,cy+mt,rx,ry,R,o),mt);
  const c=S.c,n=new Uint32Array(c),nv=i=>c[i]&&!av[i];
  for(let y=0;y<H_;y++)for(let x=0;x<W_;x++){const i=y*W_+x;if(c[i])continue;if((y<H_-1&&nv(i+W_))||(x>0&&nv(i-1))||(x<W_-1&&nv(i+1))||(y>0&&nv(i-W_)))n[i]=CONTJ}S.c=n}
 return{c:S.cv(),ox:s.ox,oy:s.oy+mt}}

// ---------- maison du Jour : même gabarit que mkMaison (porte, fenêtres, poteaux), autre matière
function mkMaisonJ(w,v){const S=new Spr(w,160),Rf=PAL['toitJ'+(v%3)],M=PAL.platre,B=PAL.boisJ,Fe=PAL.feuil.s,rh=96,KJ=PAL['kimJ'+(v%5+1)],Or=PAL.or.s;
 for(let y=rh-4;y<160;y++)for(let x=0;x<w;x++){let c=M.s[3+((hash(x>>2,(y>>2)+v)+hash(x,y)*.4)>.96?1:0)];if(hash(x>>3,(y>>1)+v*3)>.93)c=M.s[2];if(y<rh+5)c=M.s[0];else if(y<rh+9)c=M.s[1];else if(y<rh+11)c=M.s[2];S.raw(x,y,c)}
 for(let y=148;y<160;y++)for(let x=0;x<w;x++)S.raw(x,y,B.s[(x%7===0)?1:y===148?4:2+((hash(x/7|0,v)*2)|0)]);
 const np=max(2,rond(w/34));for(let i=0;i<=np;i++){const px=min(w-3,rond(i*(w-3)/np));for(let y=rh;y<160;y++){S.raw(px,y,B.s[4]);S.raw(px+1,y,B.s[3]);S.raw(px+2,y,B.s[1])}}
 for(let x=0;x<w;x++){S.raw(x,rh+11,B.s[4]);S.raw(x,rh+12,B.s[3]);S.raw(x,rh+13,B.s[1])}
 // fanions de fête sous la poutre
 const FG=[hx('f03038'),hx('ffd24a'),hx('3a80d0'),hx('58cc70'),hx('f488b4'),hx('ffffff')];
 for(let x=3;x<w-3;x++){const k=flo(x/7),u=x%7,hh=3-abs(u-3);for(let r=0;r<=hh;r++)S.raw(x,rh+14+r,r===0&&hh===0?FG[(k+v)%6]:FG[(k+v)%6])}
 // porte à rideau
 const dx=rond(w*(v%3===0?.5:v%3===1?.26:.72))-9;
 for(let y=rh+22;y<152;y++)for(let x=dx;x<dx+18;x++)S.raw(x,y,(x===dx||x===dx+17)?B.s[2]:(x===dx+9)?B.s[1]:hx(y<rh+38?'5a3c2c':hash(x>>1,y>>2)>.7?'8a6444':'7a5640'));
 for(let y=rh+20;y<rh+34;y++)for(let x=dx-1;x<dx+19;x++){const k=(x-dx+1)%7;S.raw(x,y,k===0&&y>rh+24?hx('5a3c2c'):y===rh+20?B.s[4]:y===rh+33?KJ.s[0]:KJ.s[y>rh+29?2:3])}
 for(let i=0;i<3;i++){S.raw(dx+2+i*7,rh+25,BLANC);S.raw(dx+3+i*7,rh+26,BLANC);S.raw(dx+2+i*7,rh+27,BLANC);S.raw(dx+4+i*7,rh+25,BLANC)}
 // fenêtres de papier blanc, jardinières en fleurs
 const wins=[];for(let i=0;i<=np-1;i++){const x0=rond(i*(w-3)/np)+6,x1=rond((i+1)*(w-3)/np)-4;if(x1-x0<14)continue;if(dx+18>x0-2&&dx<x1+2)continue;wins.push([x0,min(x1,x0+26)])}
 wins.forEach((q,i)=>{const x0=q[0],x1=q[1],y0=rh+24,y1=rh+44;
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const fr=x===x0||x===x1-1||y===y0||y===y1-1,gr=(x-x0)%5===0||(y-y0)%7===0;S.raw(x,y,fr?B.s[1]:gr?B.s[3]:(x-x0+y-y0<9&&((x+y)&1))?BLANC:hx(hash(x,y)>.8?'f6eeda':'fffaf0'))}
  for(let x=x0-1;x<x1+1;x++){S.raw(x,y1,B.s[4]);S.raw(x,y1+1,B.s[2]);S.raw(x,y1+2,B.s[2]);S.raw(x,y1+3,B.s[1])}
  for(let x=x0;x<x1;x++){const q_=hash(x*3+v,i*7);S.raw(x,y1-1,Fe[q_>.5?4:3]);if(hash(x+v*5,i)>.35){S.raw(x,y1-2,Fe[3]);if(q_>.3)S.raw(x,y1-2-(q_>.7?1:0),FLJ[flo(hash(x>>1,i+v)*6)])}}});
 // lanternes de papier pendues aux poteaux
 for(let i=1;i<np;i++){const px=min(w-3,rond(i*(w-3)/np));if(abs(px+1-dx-9)<13)continue;const R=[PAL.lamp,PAL.roseJ,PAL.kimJ5,PAL.kimJ2][(i+v)%4];
  S.raw(px+1,rh+14,B.s[0]);S.raw(px+1,rh+15,B.s[0]);S.ball(px+1.5,rh+20,3,3.6,R,{b:.25});S.raw(px,rh+16,Or[2]);S.raw(px+1,rh+16,Or[3]);S.raw(px+2,rh+16,Or[2]);S.raw(px+1,rh+24,Or[2]);S.raw(px+1,rh+25,Or[1])}
 // au pied de la façade : baquets de fleurs et cageots de fruits
 for(let i=0;i<np;i++){const x0=rond(i*(w-3)/np)+5,x1=rond((i+1)*(w-3)/np)-3;if(dx+18>x0-2&&dx<x1+2)continue;
  for(let x=x0;x+8<x1;x+=10){const q=hash(x+v*17,i+3);if(q<.25)continue;
   if(q<.62){for(let yy=152;yy<159;yy++)for(let xx=0;xx<7;xx++)S.raw(x+xx,yy,yy===154?PAL.grisJ.s[2]:B.s[xx===0||xx===6?1:2]);
    for(let k=0;k<4;k++){const fx=x+1+k*1.6,fy=149-(k&1)*2,c=FLJ[flo(hash(x+k,v)*6)];S.raw(fx,fy+2,Fe[3]);S.raw(fx,fy+1,Fe[4]);S.raw(fx,fy,c);S.raw(fx+1,fy,c);S.raw(fx,fy-1,c)}}
   else{for(let yy=151;yy<159;yy++)for(let xx=0;xx<8;xx++)S.raw(x+xx,yy,B.s[(xx===0||xx===7||yy===158)?1:yy===151?5:(xx&1)?3:4]);
    const F=q>.82?PAL.rougeJ:q>.72?PAL.vertJ:PAL.fruitO;for(let k=0;k<3;k++)S.ball(x+1.6+k*2.4,150-(k===1?1.4:0),1.5,1.5,F,{b:.2})}}}
 // le toit : tuiles au soleil
 for(let y=0;y<rh;y++){const k=y/rh,ins=rond((1-k)*9);for(let x=ins;x<w-ins;x++){const row=flo(y/6),ty=y%6,tx=(x+(row&1)*4)%8;
   let l=.42+k*.36+(ty===0?-.22:ty<2?.14:0)+(tx===0?-.16:0)+(hash(x>>3,row+v*7)-.5)*.2;if(y<4)l=.95-y*.08;if(y>rh-4)l=y===rh-3?.9:.12;if(x-ins<2||w-ins-x<=2)l-=.2;
   S.raw(x,y,S.sh(Rf,l,x,y,0))}}
 for(let x=7;x<w-7;x+=9){S.raw(x,2,Or[3]);S.raw(x+1,2,Or[2]);S.raw(x,3,Or[1])}
 return{c:S.cv()}}
function mkToitDevantJ(w,v){const S=new Spr(w,72),Rf=PAL['toitJ'+((v+1)%3)];
 for(let y=0;y<72;y++){const k=y/72,ins=y<8?rond((8-y)*.8):0;for(let x=ins;x<w-ins;x++){const row=flo(y/6),ty=y%6,tx=(x+(row&1)*4)%8;
   let l=.74-k*.3+(ty===0?-.22:ty<2?.12:0)+(tx===0?-.16:0)+(hash(x>>3,row+v*5)-.5)*.2;if(y<3)l=y===1?.98:.2;if(y>22&&y<27)l=y===24?.95:.7;if(x-ins<2||w-ins-x<=2)l-=.25;
   S.raw(x,y,S.sh(Rf,l,x,y,0))}}
 for(let x=6;x<w-6;x+=9){S.raw(x,23,PAL.or.s[3]);S.raw(x+1,23,PAL.or.s[2])}
 return S.cv()}
function mkLantJ(k){const S=new Spr(11,15),R=[PAL.lamp,PAL.papier,PAL.roseJ,PAL.kimJ2,PAL.kimJ3,PAL.kimJ5][k];S.rect(5,0,1,2,PAL.boisJ.o);S.ball(5.5,7,4.2,4.6,R,{b:.3});
 for(let j=4;j<=10;j+=3)for(let i=1;i<10;i++)if(S.has(i,j))S.px(i,j,R.s[1]);S.rect(4,2,3,1,PAL.or.s[2],PAL.or.o);S.rect(4,11,3,1,PAL.or.s[2],PAL.or.o);S.rect(5,12,1,2,PAL.or.s[3]);S.raw(4,5,BLANC);return S.fin(5,2)}
function lantJ(k){return sp('lj'+k,()=>mkLantJ(k))}

// ---------- le mobilier du Jour : reteint, puis fleuri
function construireDecJ(){const O=PAL.or.s,Fe=PAL.vertJ.s;
 MAPJ=tableJ([['bois','boisJ'],['gris','grisJ'],['dalle','pierreJ'],['rouge','rougeJ'],['vert','vertJ'],['paille','pailleJ'],['os','osJ'],['toit','toitJ0'],['bronze','bronzeJ'],
  ['kim1','kimJ1'],['kim2','kimJ2'],['kim3','kimJ3'],['kim4','kimJ4'],['kim5','kimJ5']]);
 const de=(nom,extra,mt)=>{DECJ[nom]=reteint(DEC[nom],MAPJ,extra,mt)};
 const fleur=(R,x,y,c)=>{R(x,y,c);R(x+1,y,c);R(x,y-1,c);R(x-1,y,c);R(x,y+1,c);R(x,y,hx('ffe46a'))};
 de('lampadaire',(S,R)=>{R(16,20,BLANC);R(17,19,BLANC)});de('tonneau');de('panneau');de('palissade');de('torii');de('toriiH');de('autel');de('lantPierre');
 de('caisse',(S,R,B)=>{B(5.5,1,2.2,2.2,PAL.fruitO,{b:.2});B(10,.4,2.2,2.2,PAL.rougeJ,{b:.2});B(14,1.2,2,2,PAL.fruitO,{b:.25});R(10,-2,Fe[3])},4);
 const pot=k=>(S,R)=>{for(let i=0;i<6;i++){const a=-PI/2+(i-2.5)*.42,x=rond(9+cos(a)*8),y=rond(15+sin(a)*9);fleur(R,x,y,FLJ[k?(i*2+1)%6:i&1?0:4])}};
 de('pot0',pot(0),3);de('pot1',pot(1),3);
 de('banc',(S,R,B)=>{const C=PAL.chatR;B(13,2.6,5,2.4,C,{d:.15});B(18.5,2.8,2.4,2,C,{b:.1});R(17,0,C.s[1]);R(20,0,C.s[1]);R(19,3,C.o);R(20,3,C.o);R(8,3,C.s[2]);R(7,2,C.s[1])},6);   // un chat dort au soleil
 de('velo',(S,R)=>{fleur(R,5,3,FLJ[0]);fleur(R,8,2,FLJ[1]);R(6,4,Fe[3]);R(9,4,Fe[3])},3);
 de('echoppe',(S,R,B)=>{for(const[x,k]of[[45,0],[49,1],[53,0],[47,2],[51,0]])B(x+.5,k===2||x===51?28.6:31.4,2,2,k===1?PAL.rougeJ:k===2?PAL.vertJ:PAL.fruitO,{b:.25});
  for(let k=0;k<4;k++){const x=8+k*2,y=27-(k&1)*2;R(x,y+3,Fe[2]);R(x,y+2,Fe[3]);fleur(R,x,y,FLJ[(k*2)%6])}R(28,29,PAL.or.s[3])});
 de('charrette',(S,R)=>{fleur(R,22,8,FLJ[0]);fleur(R,14,7,FLJ[1])});
 de('torche',(S,R)=>{R(4,4,O[3]);R(5,4,O[2]);R(6,4,O[1])});de('brasero');
 // pilier : fût de laque rouge, bagues d'or, base et chapiteau de pierre claire
 {const s=DEC.pilier,D=PAL.dalle,L=PAL.laque,P=PAL.pierreJ,m=new Map(),mp=new Map();m.set(D.o,L.o);mp.set(D.o,P.o);D.s.forEach((c,i)=>{m.set(c,L.s[min(4,max(0,i-1))]);mp.set(c,P.s[i])});
  const a=reteint(s,m),b=reteint(s,mp),g=a.c.getContext('2d');g.drawImage(b.c,0,0,22,13,0,0,22,13);g.drawImage(b.c,0,35,22,11,0,35,22,11);
  const im=g.getImageData(0,0,22,46),d=new Uint32Array(im.data.buffer);for(const y of[13,14,33,34])for(let x=1;x<21;x++)if(d[y*22+x]>>>24&&d[y*22+x-1]>>>24&&d[y*22+x+1]>>>24)d[y*22+x]=O[(y&1)?2:x<9?3:1];g.putImageData(im,0,0);DECJ.pilier=a}
 for(const p of props){const j=DECJ[p.nom];if(j)p.s=j}
 for(const k in DECJ)DEC[k]=DECJ[k];
 // flammes claires, tirs cernés de sombre (ils se découpent sur la pierre claire)
 const mf=tableJ([['feu','feuJ']]);for(let f=0;f<4;f++)FLAMJ.push(reteint(FLAM[0][f],mf));
 TIRCJ=cerne(TIRC,'#5a1206');TIRRJ=cerne(TIRR,'#30000a');for(const c of TIRS)TIRSJ.push(cerne(c,'#22083c'));
 // rayon de soleil (bande douce) et puits de lumière (faisceau qui tombe du plafond)
 RAYJ=mkCv(64,8);{const g=RAYJ.getContext('2d'),q=g.createLinearGradient(0,0,64,0);[[0,0],[.3,.5],[.5,1],[.7,.5],[1,0]].forEach(s=>q.addColorStop(s[0],'rgba(255,238,190,'+s[1]+')'));g.fillStyle=q;g.fillRect(0,0,64,8)}
 PUITJ=mkCv(96,150);{const g=PUITJ.getContext('2d'),im=g.createImageData(96,150),d=im.data;for(let y=0;y<150;y++){const k=y/150,cx=22+k*26,hw=10+k*20;for(let x=0;x<96;x++){const u=abs(x-cx)/hw;if(u>=1)continue;const a=(1-u*u)*(.25+.75*k)*(y>138?(150-y)/12:1),i=(y*96+x)*4;d[i]=255;d[i+1]=240;d[i+2]=200;d[i+3]=rond(a*255/14)*14}}g.putImageData(im,0,0)}}
function civJSpr(v,an,fr){return sp('cj'+v+an+fr,()=>reteint(civSpr(v,an,fr),MAPJ,(S,R)=>{const sc=v===2?.75:v===5?.82:1,by=38-17+((an==='marche'?fr&1:fr)*.6),hy=by-7,T=(x,y)=>[rond(17+(x-17)*sc),rond(38+(y-38)*sc)];
  const m=T(17+2.7,hy+2.4),j=T(17+1,hy+1.7);S.c[j[1]*S.w+j[0]]=hx('ff9c88');S.c[m[1]*S.w+m[0]]=hx('a8323a');if(an==='parle'&&(fr&1))S.c[(m[1]-1)*S.w+m[0]]=hx('a8323a');else if(sc===1)S.c[m[1]*S.w+m[0]-1]=hx('c8504a')}))}   // des joues roses et un sourire
function lingeJ(c,fr){return sp('lj'+c+'_'+fr,()=>reteint(mkLinge(c,fr),MAPJ))}

// ---------- le sol du Jour, peint une fois
function feuillage(x,y,plus){const Fe=PAL.feuil.s,n=vnoise(x/13+3,y/10+1)*.55+vnoise(x/5+9,y/4+2)*.3+hash(x,y)*.15;let c=Fe[n>.62?4:n>.52?3:n>.4?2:n>.3?1:0];
 const b=vnoise(x/31+40,y/23+7)+vnoise(x/9+2,y/7)*.25+(plus||0);
 if(b>.9){const q=hash(x>>1,y>>1);c=n<.36?hx('d86a90'):q>.62?PTJ[1]:q>.3?PTJ[0]:q>.1?PTJ[3]:PTJ[2]}
 else if(vnoise(x/27+90,y/21+50)+vnoise(x/8,y/6+9)*.2>.99)c=n<.36?hx('b84c1c'):hash(x>>1,y>>1)>.5?hx('f09a3c'):hx('e8742c');
 return c}
function peindreSolJour(){
 SOLJ=mkCv(PW,PH);const sj=SOLJ.getContext('2d'),im=sj.createImageData(PW,PH),d=new Uint32Array(im.data.buffer);sj.imageSmoothingEnabled=false;
 const Pv=PAL.paveJ.s,Dl=PAL.dalleJ.s,Bo=PAL.boisJ.s,Sc=PAL.sceauJ.s,He=PAL.herbeJ.s,Ea=PAL.eauJ.s,Pl=PAL.platre.s,La=PAL.laque.s,Or=PAL.or.s,Bl=PAL.bleuH.s;
 const T=(x,y)=>x<0||y<0||x>=MW||y>=MH?0:tu[y*MW+x],by=22*TU;
 for(let ty=0;ty<MH;ty++)for(let tx=0;tx<MW;tx++){const t=tu[ty*MW+tx],bas=T(tx,ty+1),plein=t===VIDE;
  for(let j=0;j<TU;j++)for(let i=0;i<TU;i++){const x=tx*TU+i,y=ty*TU+j;let c=0;
   if(plein){
    if(bas!==VIDE){c=j===0?hx('2c4680'):j===1?hx('88b0e4'):j===2?Pl[0]:j===3?Pl[1]:j<11?Pl[3+(hash(x>>1,y>>1)>.9?1:0)]:j===11?Or[2]:j===12?Or[1]:j<15?La[2+((x>>1)&1&&j===13?1:0)]:La[0];   // mur : chaperon de tuiles, plâtre, filet d'or, plinthe de laque
     if(j>1&&j<11&&(i===0||i===15))c=La[i?1:3]}
    else if((T(tx,ty-1)!==VIDE&&j<3)||(T(tx-1,ty)!==VIDE&&i<3)||(T(tx+1,ty)!==VIDE&&i>12))c=(j===2||i===2||i===13)?Pl[1]:Pl[3];
    else c=feuillage(x,y,tx<66&&y>120&&y<200?.14:0)}
   else if(t===PAVE){const row=flo(y/7),xx=x+(row&1)*5+flo(hash(row,3)*4),col=flo(xx/10),jx=xx%10,jy=y%7,h=hash(col,row);
    let l=1+flo(h*3.2);if(jx===0||jy===0)l=0;else if(jx===1||jy===1)l=min(4,l+1);if(hash(x,y)>.95)l=max(1,l-1);c=Pv[min(4,l)];
    if(l===0){const m=vnoise(x/19+3,y/15+7);if(m>.76&&hash(x*5,y*7)>.35)c=He[m>.8?2:1]}
    const f=vnoise(x/46+3,y/30+7)+vnoise(x/17,y/13)*.35;if(f>.88&&hash(x,y)>.72)c=PTJ[(x*3+y)&3];else if(hash(x*5,y*3)>.994)c=PTJ[(x^y)&3]}
   else if(t===BOIS){const pl=flo(x/11),jx=x%11;c=Bo[jx===0?1:2+flo(hash(pl,ty)*2.6)+(j===0?1:0)];if(j===15)c=Bo[1];if(hash(x>>1,y)>.94)c=Bo[2];if(j<3)c=Bo[1+(j>>1)]}
   else if(t===TERRE){c=hx(hash(x>>1,y>>1)>.7?'d8c494':'e6d4a8');if(hash(x,y)>.93)c=hx('c0ac84');if(vnoise(x/9,y/9)>.7)c=He[hash(x,y)>.5?2:3];if(hash(x*3,y*7)>.985)c=FLJ[flo(hash(y,x)*6)]}
   else if(t===HERBE){const n=vnoise(x/11,y/11)+hash(x,y)*.35;c=He[n>1.05?4:n>.8?3:n>.5?2:1];if(hash(x*3,y*7)>.972)c=FLJ[flo(hash(y,x)*6)];else if(hash(x*7,y*5)>.99)c=PTJ[(x+y)&3]}
   else if(t===EAU){const n=vnoise(x/13,y/6+2);c=Ea[n>.7?3:n>.4?2:1];if(abs(vnoise(x/7+5,y/5+3)-.5)<.025)c=Ea[4];if(T(tx,ty-1)!==EAU&&j<5)c=j<1?Dl[6]:j<4?Dl[2]:Ea[0]}
   else if(t===DALLE){const sx=x&15,sy=y&15,h=hash(x>>4,y>>4);let l=2+flo(h*2.6);if(sx===0||sy===0)l=0;else if(sx===1||sy===1)l=min(5,l+1);else if(sx===15||sy===15)l=max(1,l-1);
    if(hash(x,y)>.95)l=max(1,l-1);const cr=vnoise(x/5+9,y/5);if(h>.8&&abs(cr-.5)<.02&&l)l=1;
    if(T(tx,ty-1)===VIDE&&j<5)l=max(0,l-2+(j>>1));if(T(tx-1,ty)===VIDE&&i<3&&l)l=max(1,l-1);c=Dl[min(5,l)];
    const m=vnoise(x/21+2,y/18+8)+vnoise(x/7,y/6+4)*.3;
    if((sx===0||sy===0)&&m>.8&&hash(x*7,y*3)>.4){c=He[m>.88?2:1];if(hash(x,y)>.93)c=FLJ[flo(hash(y,x)*6)]}else if((sx===1||sy===1||sx===15||sy===15)&&m>.9&&hash(x,y)>.55)c=He[1];
    if((tx&3)===1&&(ty&3)===2){const q=abs(sx-8)+abs(sy-8);if(q===5)c=Or[1];else if(q<5&&q>1)c=Or[2+((sx+sy)&1)];else if(q<=1)c=La[3]}}   // dorure : un losange d'or toutes les quatre dalles
   else{ // SCEAU : pierre rosée, grand cercle d'or, anneau de laque
    const sx=x%24,sy=y%12,h=hash(flo(x/24),flo(y/12));let l=1+flo(h*2.8);if(sx===0||sy===0)l=0;else if(sx===1||sy===1)l=min(4,l+1);c=Sc[min(4,l)];
    const dx=x-BOSSC.x,dy=(y-BOSSC.y)*1.25,r=hyp(dx,dy),a=atan2(dy,dx);
    if(abs(r-118)<1.5||abs(r-108)<1||abs(r-46)<1.5)c=Or[1+((x+y)&1)];else if(r>119.5&&r<124)c=La[r>122.5?1:2+((x+y)&1)];else if(r<108&&r>100&&((a*18/PI+18)|0)%2===0)c=Or[2];
    else if(r<44){c=dx<0?(r>38?Or[2]:hx((x^y)&1?'fffaf0':'f4ecd8')):(r>38?Or[1]:Bl[1+((x^y)&1)]);if(hyp(dx-(dx<0?-16:16),dy)<8)c=dx<0?Bl[1]:hx('fffaf0')}
    else if(r<100&&r>50&&abs(((a+TAU)%(PI/4))-PI/8)<.02)c=Or[1];
    if(T(tx,ty-1)===VIDE&&j<4)c=Sc[0]}
   d[y*PW+x]=c}}
 // --- la rigole : une eau claire court au pied du trottoir ; des dalles l'enjambent devant les portes et sous le mobilier
 RILLX=new Uint8Array(PW);for(let x=32;x<1024;x++)RILLX[x]=1;
 const couvre=(a,b)=>{for(let x=max(0,a|0);x<=min(PW-1,b|0);x++)RILLX[x]=0};
 for(const M of MAISONS)couvre(M.x0+M.m.porte-12,M.x0+M.m.porte+12);couvre(476,532);couvre(284,354);couvre(700,738);
 for(const p of props)if(abs(p.y-(RY0+3))<14)couvre(p.x-(p.s.c.width>>1)-1,p.x+(p.s.c.width>>1)+1);
 for(let x=32;x<1024;x++){const w=RILLX[x],bord=!w&&(RILLX[x-1]||RILLX[x+1]);
  for(let k=0;k<6;k++){const y=RY0+k;d[y*PW+x]=w?(k===0?hx('8a7a66'):k===5?Pv[4]:Ea[1+((vnoise(x/6,k*.9+3)>.5)?1:0)+(k===1?-1:0)]):bord?Pv[0]:(k===0||k===5)?Pv[1]:Pv[(x%6===0)?1:3]}}
 // --- le portail de l'ouest : bois clair clouté d'or
 for(let y=by-40;y<33*TU;y++)for(let x=0;x<32;x++){d[y*PW+x]=y<by-34?La[y<by-37?1:3]:(x%8===0)?Bo[0]:(y%40===0)?Or[1]:(x%8===4&&y%10===5)?Or[3]:Bo[2+flo(hash(x>>3,y>>4)*2.4)]}
 sj.putImageData(im,0,0);
 // --- les maisons du Jour, leurs enseignes
 for(const M of MAISONS){const m=mkMaisonJ(M.m.c.width,M.v);sj.drawImage(m.c,M.x0,by-160);sj.fillStyle='rgba(60,40,30,.28)';sj.fillRect(M.x0,by,M.m.c.width,2)}
 for(const e of ENSEIGNES){const L=e.t.length*8+3;sj.fillStyle='#8a1414';sj.fillRect(e.x-1,e.y-2,9,L);sj.fillStyle='#fff6e0';sj.fillRect(e.x,e.y-1,7,L-2);sj.fillStyle='#d89a28';sj.fillRect(e.x-1,e.y-3,9,1);
  for(let i=0;i<e.t.length;i++)drawT(sj,e.t[i],e.x+3.5,e.y+i*8,'#3a1418',{al:'c',ol:''})}
 // --- vitraux : la lumière des fenêtres hautes tombe en couleurs sur les dalles, sous chaque lanterne
 const VC=['#ff7a9a','#6ab8ff','#ffd24a','#7ae08a','#c08aff','#ff9a5a'];
 for(const q of TORCHES){if(q.lant||q.gros)continue;sj.drawImage(DECJ.torche.c,q.x-5,q.y-7);
  for(let v=0;v<34;v++)for(let u=0;u<18;u++){if(v<8&&(u-8.5)*(u-8.5)+(v-8)*(v-8)>76)continue;const px=rond(q.x-9+u+v*.45),py=rond(q.y+17+v*.8),t=T(px>>4,py>>4);if(t!==DALLE&&t!==SCEAU)continue;
   const plomb=u===0||u===17||u===9||v%8===7;sj.globalAlpha=plomb?.16:.3;sj.fillStyle=plomb?'#6a5a70':VC[(flo(u/4.5)+flo(v/8)*3+(q.x>>4))%6];sj.fillRect(px,py,1,1)}}
 sj.globalAlpha=1;
 // --- nénuphars du bassin
 for(const[x,y,f]of[[1226,664,1],[1300,668,0],[1232,708,0],[1290,706,1],[1262,662,0],[1302,690,1],[1222,688,0]]){sj.fillStyle='#2c8a34';sj.fillRect(x-3,y-1,6,3);sj.fillRect(x-2,y-2,4,5);sj.fillStyle='#6cd050';sj.fillRect(x-2,y-1,3,2);sj.fillStyle='#1c6a90';sj.fillRect(x,y,2,1);
  if(f){sj.fillStyle='#ffb0c8';sj.fillRect(x-1,y-2,3,2);sj.fillStyle='#ffffff';sj.fillRect(x,y-2,1,1)}}
 // --- la bouche d'égout : une plaque de bronze à fleur
 sj.fillStyle='#a87818';for(let j=-5;j<=5;j++){const w=rond(8*Math.sqrt(1-j*j/25));sj.fillRect(620-w,28*TU+j,w*2,1)}sj.fillStyle='#f4cc48';for(let j=-3;j<=3;j++){const w=rond(6*Math.sqrt(1-j*j/12));sj.fillRect(620-w,28*TU+j,w*2,1)}
 sj.fillStyle='#a87818';for(let a=0;a<TAU;a+=PI/3){sj.fillRect(rond(620+cos(a)*3.4),rond(28*TU+sin(a)*2),2,1)}sj.fillRect(620,28*TU,1,1);
 // --- ombres portées du mobilier : nettes, toutes du même côté (le soleil est au nord-ouest)
 for(const p of props){const s=p.s;sj.globalAlpha=s.c.height>50?.16:.24;sj.setTransform(1,0,-.75,-.4,rond(p.x),rond(p.y));sj.drawImage(variant(s,'s'),-s.ox,-s.oy);sj.setTransform(1,0,0,1,0,0)}
 sj.globalAlpha=1}

// ---------- tout le Jour, une fois, après l'Ombre (qui s'est construite sur le monde de nuit)
function construireJour(){
 construireDecJ();peindreSolJour();
 // premier plan : les toits du sud au soleil, des branches de cerisier par-dessus
 const dj=mkCv(DEVANT.width,DEVANT.height),g=dj.getContext('2d');let xx=24,v=0;for(const w of[120,96,136,104,88,128,112,96,120]){g.drawImage(mkToitDevantJ(w,v++),xx,4);g.fillStyle='#3a6a3c';g.fillRect(xx+w,4,6,72);g.fillStyle='#54a84e';g.fillRect(xx+w+1,4,3,72);xx+=w+6}
 {const im=g.getImageData(0,0,dj.width,dj.height),d=new Uint32Array(im.data.buffer),W_=dj.width;
  for(let y=0;y<dj.height;y++)for(let x=0;x<W_;x++){const b=vnoise(x/26+11,y/15+3)+vnoise(x/7,y/6+1)*.3-(y<30?0:(y-30)*.012)-abs(((x+60)%330)-165)*.004;
   if(b>.86){const q=hash(x>>1,y>>1);d[y*W_+x]=b<.89?hx('d86a90'):q>.6?PTJ[1]:q>.3?PTJ[0]:q>.12?PTJ[3]:PTJ[2]}else if(b>.845&&(d[y*W_+x]>>>24))d[y*W_+x]=hx('6a3a2c')}
  g.putImageData(im,0,0)}
 DEVANT=dj;
 // le sol de nuit devient le fond de l'Ombre ; SOL n'est plus qu'un calque de marques (sang, morceaux), commun aux deux mondes
 SOLN=SOL;SOL=mkCv(PW,PH);solx=SOL.getContext('2d');
 // puits de lumière du sanctuaire, papillons du quartier, carpes du bassin
 for(const[x,y,r]of[[79,26.5,62],[78.5,11,58],[79,42.6,60],[95.5,40.5,54],[108.5,24,96],[99,16,44],[118,32,44],[67,26.5,40]])PUITS.push({x:x*TU,y:y*TU,r});
 for(const p of props)if(p.nom==='pot0'||p.nom==='pot1'||p.nom==='echoppe'||p.nom==='charrette')PAPI.push({x:p.x,y:p.y-18});
 PAPI.push({x:29*TU,y:8.5*TU},{x:34*TU,y:9.5*TU},{x:31.5*TU,y:10*TU},{x:340,y:27*TU},{x:880,y:28*TU},{x:66*TU,y:27*TU});
 for(let i=0;i<6;i++)KOI.push({a:i*1.05,v:(i&1?.32:-.26)*(1+i*.07),c:i%3})}

// ---------- dessin du Jour
// le fond : sol du Jour ou sol de nuit selon le côté de l'onde, puis les marques
function solFond(g){
 if(!ENV.act)g.drawImage(ENV.to?SOLN:SOLJ,CX,CY,VW,VH,0,0,VW,VH);
 else{g.drawImage(SOLJ,CX,CY,VW,VH,0,0,VW,VH);g.save();g.beginPath();if(!ENV.to)g.rect(0,0,VW,VH);g.ellipse(ENV.x-CX,ENV.y-CY,ENV.r,ENV.r*.8,0,0,TAU);g.clip(ENV.to?'nonzero':'evenodd');g.drawImage(SOLN,CX,CY,VW,VH,0,0,VW,VH);g.restore()}
 g.drawImage(SOL,CX,CY,VW,VH,0,0,VW,VH)}
// au sol, avant les êtres : la rigole qui scintille, les carpes
function jourSol(g,x0,x1,y0,y1){const t=G.t;if(!ENV.act&&ENV.to)return;
 if(RY0>y0&&RY0<y1){g.fillStyle='#ffffff';for(let x=(max(32,x0)/7|0)*7;x<min(1024,x1);x+=7){const q=hash(x,flo(t*5+x*.37));if(q<.6||!RILLX[x]||ev(x,RY0))continue;g.fillRect(x+flo(q*5)-CX,RY0+1+flo(q*31)%4-CY,q>.9?2:1,1)}}
 if(1264>x0-60&&1264<x1+60&&688>y0-50&&688<y1+50&&!ev(1264,688))for(const k of KOI){const a=k.a+t*k.v,r=1+.12*sin(a*3+k.c),x=1264+cos(a)*37*r,y=688+sin(a)*23*r,s=k.v<0?-1:1,ux=-sin(a)*s,uy=cos(a)*s*.62,X=rond(x-CX),Y=rond(y-CY),w=sin(t*9+k.a)*.8;
   g.fillStyle=k.c===1?'#fff6e8':k.c?'#ffb02e':'#f2541c';g.fillRect(X-1,Y-1,3,2);g.fillRect(X+rond(ux*2)-1,Y+rond(uy*2)-1,2,2);g.fillRect(X-rond(ux*3),Y-rond(uy*3),2,1);
   g.fillStyle=k.c===1?'#f2541c':'#fff6e8';g.fillRect(X,Y-1,1,1);g.fillRect(X-rond(ux*5+uy*w),Y-rond(uy*5-ux*w),1,1)}}
// après la lumière : halos des papiers clairs, puits de lumière et leur poussière
function jourLueurs(g,x0,x1,y0,y1){const t=G.t;if(!ENV.act&&ENV.to)return;
 g.globalCompositeOperation='lighter';
 for(const f of FEN){if(f.x>x1||f.x+f.w<x0||ev(f.x,f.y))continue;g.globalAlpha=.13+.03*sin(t*1.3+f.x);g.drawImage(LS.blanc,f.x-12-CX,f.y-10-CY,f.w+24,f.h+20)}
 for(const p of PUITS){if(p.x<x0-40||p.x>x1+40||p.y<y0-20||p.y>y1+130||ev(p.x,p.y))continue;const k=p.r/60;g.globalAlpha=.3+.05*sin(t*.7+p.x);g.drawImage(PUITJ,rond(p.x-CX-48*k),rond(p.y-CY-140*k),rond(96*k),rond(150*k));
  g.globalAlpha=1;g.fillStyle='#fff3a8';for(let i=0;i<9;i++){const a=hash(i,p.x),q=((t*(.05+a*.05)+hash(i,p.y))%1),x=p.x+(a-.5)*p.r*.9-(1-q)*22*k+sin(t*.8+i*2)*3,y=p.y-6-q*86*k;if(sin(t*2.1+i*1.7)>-.2)g.fillRect(rond(x-CX),rond(y-CY),1,1)}}
 g.globalAlpha=1;g.globalCompositeOperation='source-over'}
// le ciel du Jour : pétales, poussière dorée, papillons, oiseaux (plus de pluie)
function jourCiel(g,ext){const t=G.t,A=ENV.act;
 if(ext){for(let i=0;i<44;i++){const a=hash(i,5),b=hash(i,9),x=(((a*1.3*VW-CX*1.15+t*(15+a*17)+sin(t*.9+i)*9)%(VW+20))+VW+20)%(VW+20)-10,y=(((b*VH+t*(13+b*13)-CY*1.15)%(VH+20))+VH+20)%(VH+20)-10;if(A&&ev(CX+x,CY+y))continue;
   const f=flo(t*3+i)&3;g.fillStyle=PETALE[i&3];g.fillRect(x|0,y|0,f===1?1:2,f===3?2:1)}
  for(const p of PAPI){const i=p.x*.01,x=p.x+sin(t*.7+i*2)*20+sin(t*1.9+i)*6,y=p.y+cos(t*.9+i*1.3)*9+sin(t*2.3+i)*3;if(x<CX-4||x>CX+VW+4||y<CY-4||y>CY+VH+4||ev(x,y))continue;const X=rond(x-CX),Y=rond(y-CY),fl=flo(t*9+i*3)&1;
   g.fillStyle=['#ffd24a','#ffffff','#5aa8f0','#ff8ab0','#ff9a28'][flo(p.x+p.y)%5];if(fl){g.fillRect(X-2,Y-1,2,2);g.fillRect(X+1,Y-1,2,2)}else{g.fillRect(X-1,Y-2,1,3);g.fillRect(X+1,Y-2,1,3)}g.fillStyle='#3a2a30';g.fillRect(X,Y-1,1,2)}
  for(let i=0;i<2;i++){const x=((t*(46+i*13)+i*260+CX*.2)%(VW+420))-60,y=VH*(.2+i*.33)+sin(t*.8+i*2)*12;if(x>VW+10||(A&&ev(CX+x,CY+y)))continue;const f=flo(t*9+i)&1,s=sp('oiv'+f,()=>mkOiseau('vol',f));g.globalAlpha=.16;g.fillStyle='#3a2a30';g.fillRect(rond(x)+18,rond(y)+30,5,1);g.globalAlpha=1;g.drawImage(s.c,rond(x),rond(y))}}
 const nb=ext?22:14;g.fillStyle='#fff3a8';for(let i=0;i<nb;i++){const a=hash(i,25),b=hash(i,29),x=(((a*1.9*VW+sin(t*.5+i)*8-CX*1.05+t*4)%(VW+10))+VW+10)%(VW+10)-5,y=(((b*VH-t*(3+a*5)-CY*1.05)%(VH+10))+VH+10)%(VH+10)-5;if(A&&ev(CX+x,CY+y))continue;
   const k=sin(t*1.7+i*2.3);if(k<-.3)continue;g.globalAlpha=.35+.5*max(0,k);g.fillRect(x|0,y|0,1,1)}
 g.globalAlpha=1}
// tout à la fin : les rayons du soleil couchant traversent la rue (à la place de la brume bleue)
function jourRayons(g,ext,k){if(!ext||k<=.02)return;const t=G.t;g.globalCompositeOperation='lighter';
 for(let i=0;i<6;i++){const w=34+hash(i,41)*60,x=((hash(i,31)*(VW+260)+t*(3+i)-CX*.5)%(VW+260)+VW+260)%(VW+260)-130;g.globalAlpha=(.1+.04*sin(t*.4+i*1.7))*k;g.setTransform(1,0,.55,1,rond(x-VH*.28),0);g.drawImage(RAYJ,0,0,64,8,0,0,w,VH)}
 g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over'}
