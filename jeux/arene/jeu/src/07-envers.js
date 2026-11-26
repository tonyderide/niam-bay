// ====================================================================
// KAGÉ — 07 ENVERS : l'Ombre est l'envers démoniaque du monde (demande de Tony :
// « plus sombre dans le sens démoniaque »). Rien ici ne touche aux règles :
// tout est dessin. Le décor de l'Ombre est peint UNE fois au chargement :
//  - ENVC : calque posé sur le sol du Jour (façades tordues, portes-gueules,
//    paupières des fenêtres, murs d'os, fissures, flaques de sang) ;
//  - BRZ : ce qui rougeoie (braise des fissures, veines), ajouté après la lumière ;
//  - DECO : le mobilier possédé ; lanternes-crânes, peaux, cages, mains, habitants.
// La bascule se propage en onde depuis le héros : ev(x,y) dit de quel côté est
// un point du monde ; chaque objet, chaque lumière, chaque goutte le demande.
// Aucun hasard de jeu ici (ni rnd ni rv) : hash() et le temps seulement.
// ?voir=ombre|jour force l'apparence (captures) ; ?onde=0..1 fige l'onde en route.
// ====================================================================
const VOIR=Q.get('voir')||'',ONDEF=Q.has('onde')?+Q.get('onde'):-1,ONDE_D=.5;
Object.assign(PAL,{
 chair:RP('14040c 2e0a16 4a1020 6a1a2c 8c2a3a b04450 d06868'),chairS:RP('0a040e 160818 28102a 3c183a 54244c 703660'),
 osO:RP('0e080c 2a1c22 54403e 86705e b4a080 d8caa0 f4ecc8'),toitO:RP('040206 0e0610 1e0a1a 341028 52183a 7a2850'),
 boisO:RP('080408 160a0e 281418 3e2022 583030 784840'),veine:RP('10040a 3a0814 6a0e20 a01a2e d0343c'),
 peauO:RP('140a16 3c3040 6e6070 9c909c c8c0c4 e8e4e0'),fumee:RP('2a1440 05040a 0c0814 161022 241836'),noirO:RP('05040c 05040c 05040c')});
const NOIRO=hx('08040a'),FNOIR=[hx('ff3a20'),hx('c41c22'),hx('5a0814'),hx('1a0610'),hx('06040c')];
const ENV={to:-1,x:0,y:0,t0:-9,r:0,r2:0,act:0,k:0,lent:0,coeur:0,tl:0,rm:400,px:0,py:0,pd:1,pi:0};
let ENVC=null,BRZ=null,DEVANTO=null,VIGO=null,TIRCO=null,TIRRO=null,IRIS=null,RAMPS=null;
const DECO={},MAISONS=[],YEUXF=[],YEUXN=[],MAINS=[],CAGES=[],GOUTTES=[],SOUFFLES=[],SIGNES=[],TIRSO=[],CHAIRF=[],OEILS={};
const PASB=reserve(40,()=>({x:0,y:0,vie:0})),RAMP=reserve(6,()=>({x:0,y:0,al:0,vie:0,n:0}));
// de quel côté est ce point du monde ? 1 = Ombre. Pendant l'onde, le cercle parti du héros tranche.
function ev(x,y){if(ENV.to<0)return G.h.omb;if(!ENV.act)return ENV.to;const dx=x-ENV.x,dy=(y-ENV.y)*1.25;return dx*dx+dy*dy<ENV.r2?ENV.to:1-ENV.to}
function ondeDepuis(h){ENV.x=h.x;ENV.y=h.y-8;ENV.act=1;ENV.rm=hyp(max(ENV.x-CX,CX+VW-ENV.x),max(ENV.y-CY,CY+VH-ENV.y)*1.25)+26}
function majEnvers(){const h=G.h,t=G.t,c=VOIR==='ombre'?1:VOIR==='jour'?0:h.omb;let dv=t-ENV.tl;ENV.tl=t;if(dv<0)dv=0;else if(dv>.1)dv=.1;
 if(ENV.to<0){ENV.to=c;ENV.k=ENV.lent=c;ENV.px=h.x;ENV.py=h.y;if(ONDEF>=0)ondeDepuis(h)}
 else if(c!==ENV.to){ENV.to=c;ENV.t0=t;ondeDepuis(h)}
 if(ENV.act){const q=ONDEF>=0?ONDEF:(t-ENV.t0)/ONDE_D;if(q>=1||q<0)ENV.act=0;else{ENV.r=6+ENV.rm*q*(.6+.4*q);ENV.r2=ENV.r*ENV.r}}
 ENV.k+=clamp(ENV.to-ENV.k,-dv*2.6,dv*2.6);ENV.lent+=clamp(ENV.to-ENV.lent,-dv*.6,dv*.13);     // les ombres gagnent en sept secondes, se retirent vite
 const p=(t%1.3)/1.3,u=(p-.1)/.055,w=(p-.34)/.07;ENV.coeur=Math.exp(-u*u)+.6*Math.exp(-w*w);  // le cœur : deux coups, un silence
 // les pas du héros laissent des braises
 const dx=h.x-ENV.px,dy=h.y-ENV.py,d=hyp(dx,dy);
 if(d>40||!h.omb||h.mort||h.roulT>0){ENV.px=h.x;ENV.py=h.y}else if(d>=7){ENV.pd=-ENV.pd;const b=PASB[ENV.pi=(ENV.pi+1)%PASB.length];b.x=h.x-dy/d*2*ENV.pd;b.y=h.y+dx/d*1.5*ENV.pd+1;b.vie=1.7;ENV.px=h.x;ENV.py=h.y}
 for(const b of PASB)if(b.vie>0)b.vie-=dv;
 // les ombres rampantes : elles viennent du bord, lentement, et se défont en arrivant
 for(let i=0;i<RAMP.length;i++){const r=RAMP[i],ddx=h.x-r.x,ddy=h.y-r.y,dd=hyp(ddx,ddy)||1;
  if(r.vie<=0){if(ENV.lent>.25&&ENV.to){const a=hash(i*7+3,r.n++)*TAU,l=150+hash(i,r.n)*80;r.x=h.x+cos(a)*l;r.y=h.y+sin(a)*l*.62;r.vie=1;r.al=0}continue}
  if(dd<30||!ENV.to||dd>330){r.al-=dv*1.4;if(r.al<=0)r.vie=0}else{r.al=min(1,r.al+dv*.5);const a=atan2(ddy,ddx)+sin(t*.8+i*2)*.5;r.x+=cos(a)*11*dv;r.y+=sin(a)*8*dv}}}

// ---------- teintes : toute couleur du Jour a sa chair, son os ou son bois noir
function lumi(c){return((c&255)*77+(c>>8&255)*150+(c>>16&255)*29)>>8}
function rampe(R,c,lo,hi){const n=R.s.length,l=(lumi(c)-lo)/(hi-lo);return R.s[l<=0?0:l>=1?n-1:flo(l*n)]}
function envc(c){const r=c&255,g=c>>8&255,b=c>>16&255;
 if(r>g*1.5&&r>b*1.3)return rampe(PAL.chair,c,14,150);if(b>r*1.2&&b>=g)return rampe(PAL.chairS,c,8,170);if(lumi(c)>140)return rampe(PAL.osO,c,60,235);return rampe(PAL.boisO,c,12,150)}
// une image du Jour recopiée dans une toile de pixels (marge m), déjà reteinte ; finO pose le contour des seuls ajouts
function sprDe(s,m,f){const w=s.c.width,h=s.c.height,d=new Uint32Array(s.c.getContext('2d').getImageData(0,0,w,h).data.buffer),S=new Spr(w+m*2,h+m*2);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=d[y*w+x];if(c>>>24){const i=(y+m)*S.w+x+m;S.c[i]=(f||envc)(c);S.o[i]=NOIRO}}S.ox0=s.ox+m;S.oy0=s.oy+m;S.av=S.c.slice();return S}
function finO(S){const w=S.w,h=S.h,c=S.c,av=S.av,n=new Uint32Array(c),nv=i=>c[i]&&!av[i];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(c[i])continue;if((y<h-1&&nv(i+w))||(x>0&&nv(i-1))||(x<w-1&&nv(i+1))||(y>0&&nv(i-w)))n[i]=NOIRO}
 S.c=n;return{c:S.cv(),ox:S.ox0,oy:S.oy0}}
// un liseré sombre autour d'une petite image (les tirs restent découpés sur le rouge)
function cerne(c,col){const w=c.width,h=c.height,o=mkCv(w+2,h+2),g=o.getContext('2d');for(const[a,b]of[[0,1],[2,1],[1,0],[1,2]])g.drawImage(c,a,b);
 g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,w+2,h+2);g.globalCompositeOperation='source-over';g.drawImage(c,1,1);return o}

// ---------- le mobilier possédé : même empreinte, même origine, autre nature
function construireDeco(){const m=3,O=PAL.osO,C=PAL.chair,N=NOIRO,jau=hx('ffe46a'),rg=hx('ff3020'),os=c=>rampe(O,c,8,150);
 const de=(nom,f,fc,src)=>{const S=sprDe(DEC[src||nom],m,fc),R=(x,y,c)=>S.raw(x+m,y+m,c,N);if(f)f(S,R);DECO[nom]=finO(S)};
 const orb=(R,x,y,w)=>{for(let j=0;j<(w||2);j++)for(let i=0;i<(w||2);i++)R(x+i,y+j,N)};
 const vide=(S,x0,y0,x1,y1)=>{for(let y=y0+m;y<y1+m;y++)for(let x=x0+m;x<x1+m;x++){S.c[y*S.w+x]=0;S.av[y*S.w+x]=0}};
 const crane=(S,R,x,y,r)=>{S.ball(x+m,y+m,r,r*.9,O,{b:.15});orb(R,rond(x-r*.55),rond(y-.6));orb(R,rond(x+r*.2),rond(y-.6));for(let i=-1;i<=1;i++)R(rond(x)+i,rond(y+r*.9),i?O.s[5]:N)};
 // lampadaire : une potence d'os, un crâne pendu dont les orbites brûlent
 de('lampadaire',(S,R)=>{S.ball(17.5+m,21.5+m,4.7,4.5,O,{b:.18});for(let x=15;x<21;x++){R(x,26,O.s[3]);R(x,27,(x&1)?O.s[6]:N)}orb(R,15,21);orb(R,19,21);R(17,24,N);R(18,24,N)},os);
 de('tonneau',(S,R)=>{for(let x=4;x<14;x++){R(x,11,N);R(x,12,(x&1)?O.s[6]:N);R(x,13,(x&1)?N:O.s[6]);R(x,14,N)}for(let x=7;x<11;x++){R(x,6,N);R(x,7,jau);R(x,8,N)}R(9,7,N)});
 de('caisse',(S,R)=>{for(let y=7;y<17;y++)for(let x=3;x<15;x++)if((x-3)%3)R(x,y,N);R(7,11,rg);R(8,11,rg);R(10,11,rg);R(11,11,rg);R(7,14,PAL.peauO.s[4]);R(7,15,PAL.peauO.s[3])},os);
 const pot=(S,R)=>{vide(S,-3,-3,21,15);for(let i=0;i<5;i++){const a=-PI/2+(i-2)*.36,L=i===2?11:i===0||i===4?6.5:9,tx=9+cos(a)*L,ty=15.5+sin(a)*L;
   S.seg(9+(i-2)*1.3+m,15.5+m,tx+m,ty+m,.9,PAL.peauO,{b:i&1?.12:-.04});R(rond(tx),rond(ty)-1,PAL.sang.s[2])}S.ball(9+m,15.5+m,3.6,1.9,PAL.peauO,{b:-.12})};
 de('pot0',pot);de('pot1',pot);
 de('banc',(S,R)=>{for(let x=4;x<27;x+=4){R(x,9,O.s[4]);R(x,10,O.s[4]);R(x+1,11,O.s[3]);R(x+1,12,O.s[3])}for(let x=2;x<28;x+=3)R(x,5,N)},os);
 de('velo',(S,R)=>{crane(S,R,6.5,6.5,3.4)});
 de('echoppe',(S,R)=>{vide(S,-3,14,67,17);for(let x=1;x<62;x+=4)for(let r=0;r<4;r++){R(x+1,14+r,O.s[r?5:4]);if(r<2){R(x,14+r,O.s[6]);R(x+2,14+r,O.s[3])}}
  for(let i=0;i<4;i++){const cx=34+i*6;S.ball(cx+m,31.5+m,2.5,2.1,O,{b:.3});R(cx,31,N);R(cx-1,31,rg)}crane(S,R,20,30,4.2);
  for(const x of[11,47,54]){for(let y=18;y<24;y++)R(x,y,PAL.gris.s[2]);S.ball(x+m,26+m,1.8,2.6,C,{b:.1});R(x,29,PAL.sang.s[3])}});
 de('charrette',(S,R)=>{for(const[x,y]of[[9,14],[18,13],[27,14],[36,13]])crane(S,R,x,y,4);R(33,4,rg);R(35,4,rg);R(34,5,rg);R(34,6,rg);R(36,6,rg);R(32,6,rg)});
 de('autel',(S,R)=>{for(let y=11;y<17;y++)for(let x=11;x<17;x++)R(x,y,(x===13||x===14)?N:O.s[6]);R(13,13,rg);R(14,14,rg)},0,'autelO');
 de('torii',(S,R)=>{for(let y=7;y<49;y++)R(5+rond(sin(y*.5)*1.3),y,PAL.veine.s[y%5===0?3:1]);for(const y of[17,35]){R(4,y,jau);R(5,y,N);R(6,y,jau);R(4,y-1,N);R(5,y-1,N);R(6,y-1,N)}},c=>rampe(C,c,10,150));
 de('toriiH',(S,R)=>{for(let y=7;y<11;y++)for(let x=34;x<42;x++)R(x,y,(x===37||x===38)?N:O.s[6]);R(37,8,rg);R(38,9,rg);for(let x=10;x<66;x+=7)R(x,16,PAL.sang.s[2])},c=>rampe(C,c,10,150));
 de('panneau',(S,R)=>{for(let i=0;i<3;i++)for(let x=4;x<18;x+=2)if(hash(x,i)>.3){R(x,5+i*2,rg);if(hash(x,i+7)>.6)R(x,6+i*2,PAL.sang.s[2])}});
 de('torche',0,os);
 de('brasero',(S,R)=>{for(let y=8+m;y<15+m;y++)for(let x=0;x<S.w;x++){const i=y*S.w+x;if(S.c[i])S.c[i]=S.av[i]=O.s[2+min(4,flo(hash(x>>1,y)*2)+(x<10+m?2:x<14+m?1:0))]}
  orb(R,6,10);orb(R,13,10);R(10,12,N);R(11,12,N);for(let x=5;x<17;x++)R(x,14,(x&1)?O.s[6]:N)});
 de('pilier',(S,R)=>{for(let y=14;y<35;y+=4){for(let x=6;x<17;x++)R(x,y,O.s[1]);R(5,y+1,O.s[5]);R(17,y+1,O.s[5]);R(5,y+2,O.s[3]);R(17,y+2,O.s[3])}
  S.ball(11+m,7.5+m,7.8,5.6,O,{b:.12});orb(R,6,5,3);orb(R,13,5,3);R(10,9,N);R(11,9,N);for(let x=6;x<16;x++){R(x,12,(x&1)?O.s[6]:N);R(x,13,O.s[2])}},c=>rampe(O,c,8,112));
 de('lantPierre',(S,R)=>{for(let y=12;y<16;y++)for(let x=8;x<14;x++)R(x,y,(x===10||x===11)?N:jau);R(10,13,rg)},c=>rampe(O,c,8,125))}
// ---------- lanternes de guirlande côté Ombre : 0 crâne, 1 œil qui brûle, 2 crâne cornu
function mkLantO(c){const S=new Spr(11,15),O=PAL.osO;S.rect(5,0,1,2,NOIRO);
 if(c===1){S.ball(5.5,7,4.2,4.2,O,{b:.3});S.disc(5.5,7.5,2.5,2.5,hx('c41c22'));S.disc(5.5,7.5,1.5,1.5,hx('ffb02e'));S.rect(5,6,1,4,NOIRO);S.raw(4,6,BLANC);S.raw(2,5,hx('8f0f1a'));S.raw(8,10,hx('8f0f1a'));S.rect(5,11,1,3,hx('8f0f1a'))}
 else{S.ball(5.5,6.5,4.4,4.3,O,{b:.2});S.rect(3,10,5,2,O.s[3]);for(let x=3;x<8;x++)S.raw(x,12,(x&1)?O.s[6]:NOIRO);S.rect(3,6,2,2,NOIRO);S.rect(6,6,2,2,NOIRO);
  const b=c?hx('ffb02e'):hx('ff3020');S.raw(3,7,b);S.raw(7,7,b);S.raw(5,9,NOIRO);if(c===2){S.raw(1,3,O.s[4]);S.raw(0,2,O.s[6]);S.raw(9,3,O.s[4]);S.raw(10,2,O.s[6])}}
 return S.fin(5,2)}
// le linge est devenu des peaux tendues, trouées de deux yeux et d'une bouche
function mkPeau(c,fr){const S=new Spr(16,20),K=c&1?PAL.peauO:PAL.peau,w=[0,1,0,-1][fr],n=K.s.length;
 for(let y=0;y<16;y++){const hw=y<2?6:y<5?4+(c%3):y<9?5:y<13?4:3-((y+c)&1);for(let x=-hw;x<=hw;x++){const sx=rond(w*y/7);
   if((y===5||y===6)&&(abs(x)===2))continue;if(y===9&&abs(x)<2)continue;S.raw(8+x+sx,y+1,K.s[min(n-1,abs(x)>=hw-1?1:2+(((x+y*2+fr)%7)===0?1:0))],K.o)}}
 for(let y=11;y<15;y+=2)S.raw(8+rond(w*y/7),y+1,PAL.sang.s[1]);S.raw(8-6,1,PAL.sang.s[3]);S.raw(8+6,1,PAL.sang.s[3]);return S.fin(8,0)}
// une cage pendue : deux yeux dedans, une petite main sur un barreau (fr 1 : les yeux clignent)
function mkCage(fr){const S=new Spr(18,26),G_=PAL.gris,cx=9,cy=13;
 for(let y=4;y<23;y++)for(let x=1;x<17;x++){const nx=(x+.5-cx)/7.5,ny=(y+.5-cy)/9.5,d2=nx*nx+ny*ny;if(d2>1)continue;S.raw(x,y,(x%3===0||d2>.78)?G_.s[x<8?3:2]:NOIRO,G_.o)}
 for(let x=3;x<15;x++){S.raw(x,22,G_.s[3],G_.o);S.raw(x,23,G_.s[1],G_.o)}S.rect(8,1,2,3,G_.s[2],G_.o);S.raw(8,0,G_.s[4],G_.o);S.raw(9,0,G_.s[4],G_.o);
 if(!fr){S.raw(7,12,hx('ff3020'));S.raw(8,12,hx('ffb02e'));S.raw(10,12,hx('ff3020'));S.raw(11,12,hx('ffb02e'))}S.raw(13,16,PAL.peauO.s[4]);S.raw(13,17,PAL.peauO.s[3]);S.raw(14,16,PAL.peauO.s[4]);return S.fin(9,0)}
// une main sort de la flaque : fr 0 le bout des doigts, 4 le bras dehors, 5 les doigts qui se referment
function mkMain(fr){const S=new Spr(24,32),ox=12,oy=28,P=PAL.peauO,H=[1,5,10,15,19,19][fr],sw=[0,0,1,0,-1,1][fr],g=fr===5;
 for(let a=0;a<TAU;a+=.25)S.px(ox+cos(a)*6.5,oy-1+sin(a)*2.2,PAL.sang.s[sin(a)>0?3:1]);
 if(fr>0)S.seg(ox,oy-1,ox+sw,oy-1-H,1.5,P,{b:-.08,d:.15});const hx_=ox+sw,hy=oy-1-H;
 if(fr>1)S.ball(hx_,hy-1,2.6,2.3,P,{b:.05});
 for(let i=0;i<4;i++){const a=-PI/2+(i-1.5)*(g?.2:.46),L=fr===0?2.5:g?3.4:5.6;S.seg(hx_+(i-1.5)*1.2,hy-2,hx_+(i-1.5)*1.2+cos(a)*L+(g?1.5:0),hy-2+sin(a)*L+(g?2.5:0),.75,P,{b:.1})}
 if(fr>1)S.seg(hx_+2,hy,hx_+5,hy-1+(g?2:-1),.75,P,{b:.1});if(fr>2){S.raw(ox,oy-6,PAL.sang.s[3]);S.raw(ox+1,oy-9,PAL.sang.s[2])}return S.fin(ox,oy)}
// un coussin de chair qui respire sous les dalles
function mkChair(fr){const S=new Spr(34,22),k=[0,.7,1.3,.7][fr],C=PAL.chair,V=PAL.veine;S.ball(17,11,13+k,7+k*.6,C,{d:.2,b:-.12+k*.05});
 for(let i=0;i<3;i++){const a=i*2.1+.4;let x=17,y=11;for(let s=0;s<9+k;s++){x+=cos(a+sin(s*.9)*.6);y+=sin(a+sin(s*.9)*.6)*.55;if(S.has(x,y))S.raw(x,y,V.s[s&1?3:2])}}
 for(const[x,y]of[[8,6],[25,7],[22,15]])if(S.has(x,y)){S.raw(x,y-(fr===2?1:0),PAL.osO.s[6]);S.raw(x,y+1,PAL.osO.s[3])}return S.fin(17,11,true)}
// l'ombre rampante : un bras et cinq doigts trop longs, à plat (la pointe des doigts est à l'origine)
function mkRampe(fr){const S=new Spr(52,26),N=PAL.noirO;S.seg(0,13,26,13,2.4,N);S.seg(0,13,12,13,3.4,N);S.ball(30,13,4.6,4,N);
 for(let i=0;i<5;i++){const a=(i-2)*.3+(fr?(i&1?.07:-.07):0),L=i===2?20:i===0||i===4?13:17;S.seg(32,13+(i-2)*1.7,32+cos(a)*L,13+(i-2)*1.7+sin(a)*L,.8,N)}return S.fin(51,13,true)}
function mkOeil(w){const S=new Spr(w,20),O=PAL.osO.s,cx=w/2,rx=w/2-1,ry=8.5;
 for(let y=0;y<20;y++)for(let x=0;x<w;x++){const nx=(x+.5-cx)/rx,ny=(y+.5-10)/ry,d2=nx*nx+ny*ny;if(d2>1)continue;let c=O[d2>.8?4:ny<-.45?5:6];if(d2>.45&&hash(x*3,y*5+w)<.1)c=hx('c41c22');if(abs(ny)<.1&&abs(nx)>.6)c=hx('e83a30');S.raw(x,y,c)}return S.cv()}
function mkIris(r){const n=r*2+1,S=new Spr(n,n);S.disc(r+.5,r+.5,r+.4,r+.4,hx('5a0814'));S.disc(r+.5,r+.5,r-.5,r-.5,hx('e83a30'));S.disc(r+.5,r+.5,r-1.7,r-1.7,hx('ffb02e'));
 for(let y=1;y<n-1;y++)S.raw(r,y,NOIRO);S.raw(r+1,r,NOIRO);S.raw(r-1,r,NOIRO);S.raw(r-2,r-2,BLANC);return S.cv()}
// ---------- les habitants : cou trop long, bras qui traînent, bouche cousue ; hd = -1 : la tête regarde derrière
function mkCivilO(v,fr,hd,vt){const S=new Spr(44,62),ox=22,oy=54,K=PAL.chairS,Pe=PAL.peauO,sc=v===2?.8:v===5?.86:1,gros=v===6?1.5:1,sw=[0,1,0,-1][fr],nl=(v===3?13:10)+[0,1,2,1][fr];
 S.k=sc;S.kx=ox;S.ky=oy;const by=oy-17;
 S.ball(ox-1.2,oy-1.3,2,1.3,PAL.boisO);S.ball(ox+1.2,oy-1.3,2,1.3,PAL.boisO);
 if(v===6){S.ball(ox-7,by+2,6.5,8,PAL.boisO,{d:.25,b:-.1});S.seg(ox-10,by-4,ox-10,by-22,.7,PAL.boisO);S.ball(ox-10,by-23,2.4,2.4,PAL.osO,{b:.15});S.px(ox-11,by-23,NOIRO);S.px(ox-9,by-23,NOIRO)}
 if(v===4){S.seg(ox-12,by-2,ox+12,by-4,.7,PAL.boisO);S.ball(ox-12,by+3,3,2.8,PAL.osO,{b:.1});S.ball(ox+12,by+1,3,2.8,PAL.osO,{b:.1});S.px(ox-13,by+3,NOIRO);S.px(ox-11,by+3,NOIRO);S.px(ox+11,by+1,NOIRO);S.px(ox+13,by+1,NOIRO)}
 S.seg(ox,oy-4,ox,by,4.2*gros,K,{d:.2});S.ball(ox,oy-4,4.8*gros,2.5,K,{b:-.1});
 for(let i=-6;i<=6;i++)if(S.has(ox+i,by+4)&&S.has(ox+i,by+5))S.px(ox+i,by+4,PAL.veine.s[2],K.o);
 for(const sd of[-1,1]){const ax=ox+sd*(4.6*gros)+sw*.4;S.seg(ox+sd*2.6,by-1.5,ax,oy-7,1.15,K,{b:.06});S.seg(ax,oy-7,ax+sd*.6,oy-1.5,.75,Pe,{b:.05});S.px(ax+sd*1.6,oy-.6,Pe.s[3],Pe.o);S.px(ax-sd*.6,oy-.4,Pe.s[3],Pe.o)}
 if(v===3||v===5)S.seg(ox+6,by+2,ox+7,oy-1,.6,PAL.osO);
 const nx=ox+sw*.5,hx0=ox+.5+sw*1.4,hy=by-6-nl;S.seg(ox,by-3,nx-hd*1.2,by-3-nl*.5,1.05,Pe,{b:-.05});S.seg(nx-hd*1.2,by-3-nl*.5,hx0,hy+3,1.05,Pe,{b:.05});
 for(let i=2;i<nl;i+=3)S.px(lerp(ox,hx0,i/nl)+(i&2?-1:1),by-3-i,Pe.s[1],Pe.o);                 // le cou vrillé
 S.ball(hx0,hy,4.1,3.9,Pe,{b:.06});
 const HC=v===3||v===5?PAL.chevG:PAL.cheveu;S.ball(hx0-hd*1.2,hy-1.8,3.9,2.5,HC,{b:.02});
 if(v===0||v===5)S.ball(hx0-hd*1.4,hy-4.6,2.2,1.8,HC,{b:.1});
 if(v===7)for(let i=-3;i<=4;i++)S.px(hx0+i,hy-1.6,PAL.osO.s[5],HC.o);
 if(v===1||v===6||v===4)for(let j=0;j<4;j++)for(let i=-2-j*1.6;i<=2+j*1.6;i++)S.px(hx0+i,hy-6.4+j,PAL.boisO.s[i<0?4:j===3?1:3],PAL.boisO.o);
 if(v===0){S.seg(ox+5,by,ox+5,hy-8,.6,PAL.boisO);for(let k=-2;k<=2;k++)S.seg(ox+5,hy-9,ox+5+k*4.4,hy-5+abs(k)*.5,.5,PAL.osO)}
 // le visage : deux yeux blancs sans pupille, la bouche cousue
 const q=S.T(hx0+hd*.9,hy+.3+vt*.9),ex=rond(q[0]),ey=rond(q[1]);S.raw(ex,ey,BLANC);S.raw(ex+hd*2,ey,BLANC);S.raw(ex,ey-1,NOIRO);S.raw(ex+hd*2,ey-1,NOIRO);
 for(let i=-1;i<=3;i++){S.raw(ex+hd*i,ey+2,NOIRO);if(i&1){S.raw(ex+hd*i,ey+1,Pe.s[1]);S.raw(ex+hd*i,ey+3,Pe.s[1])}}
 return S.fin(ox,oy)}
function civOSpr(v,fr,hd,vt){return sp('co'+v+fr+hd+vt,()=>mkCivilO(v,fr,hd,vt))}
// ---------- le chat est devenu autre chose : un seul œil, un sourire trop large, une petite main au bout de la queue
function mkChatO(an,fr){const S=new Spr(28,32),ox=14,oy=27,N=PAL.chatN,j=hx('ffe46a'),k=[0,1,2,1][fr&3];
 const main=(x,y)=>{S.raw(x,y,PAL.peauO.s[4]);S.raw(x-1,y-1,PAL.peauO.s[4]);S.raw(x,y-2,PAL.peauO.s[5]);S.raw(x+1,y-1,PAL.peauO.s[4]);S.raw(x+2,y-2,PAL.peauO.s[4])};
 if(an==='assis'){S.ball(ox,oy-5,3.6,5,N,{d:.15});S.seg(ox,oy-9,ox+1,oy-16,1.2,N);S.ball(ox+1,oy-19,3.6,3.2,N,{b:.08});S.seg(ox-1,oy-21,ox-2,oy-25,.6,N);S.seg(ox+3,oy-21,ox+4,oy-25,.6,N);
  S.rect(ox-1,oy-21,5,3,j);S.rect(ox+1,oy-21,1,3,NOIRO);for(let i=-2;i<=4;i++)S.raw(ox+i,oy-16,(i&1)?BLANC:NOIRO);S.raw(ox-3,oy-17,BLANC);S.raw(ox+5,oy-17,BLANC);
  S.seg(ox-3,oy-2,ox-7,oy-4,.7,N);S.seg(ox-7,oy-4,ox-8,oy-10-k,.7,N);main(ox-8,oy-11-k);return S.fin(ox,oy)}
 const ly=k&1;S.ball(ox-1,oy-4,7.5,2.4,N,{d:.15});S.seg(ox+5,oy-5,ox+8,oy-9,1.2,N);S.ball(ox+9,oy-11,3.2,2.9,N,{b:.08});S.raw(ox+7,oy-15,N.s[2],N.o);S.raw(ox+11,oy-15,N.s[2],N.o);
 S.rect(ox+8,oy-13,4,3,j);S.rect(ox+10,oy-13,1,3,NOIRO);for(let i=7;i<=12;i++)S.raw(ox+i,oy-8,(i&1)?BLANC:NOIRO);
 for(let i=0;i<6;i++)S.rect(ox-7+i*2.6+((i+ly)&1),oy-2,1,2+((i+ly)&1),N.s[0],N.o);S.seg(ox-8,oy-5,ox-11,oy-9-k,.7,N);main(ox-11,oy-10-k);return S.fin(ox,oy)}
function chatOSpr(an,fr){return sp('cho'+an+fr,()=>mkChatO(an,fr))}
function dessineChat(g,o){const h=G.h;if(ev(o.x,o.y)){const as=o.st==='assis'||o.toit;img(g,chatOSpr(as?'assis':'marche',flo(o.af*(as?3:9))&3),o.x,o.y,as?h.x<o.x:o.face<0);return}
 const s=o.st==='assis'||o.toit?chatSpr(o.c,'assis',flo(o.af*3)%4):chatSpr(o.c,o.st==='fuite'?'fuite':'marche',flo(o.af*(o.st==='fuite'?16:8))%4);img(g,s,o.x,o.y,o.toit?0:o.face<0)}

// ---------- les démons : chez eux dans l'Ombre (contour qui luit, couleurs à vif, aura), ternes et fumants au Jour
function demO(s,col){const k='O'+col;if(s[k])return s[k];const w=s.c.width,h=s.c.height,c=mkCv(w,h),g=c.getContext('2d');g.drawImage(s.c,0,0);
 const im=g.getImageData(0,0,w,h),d=new Uint32Array(im.data.buffer),n=new Uint32Array(d),L=col?hx('e268ff'):hx('ffc040'),op=i=>d[i]>>>24;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,p=d[i];if(!(p>>>24))continue;
  if(x===0||y===0||x===w-1||y===h-1||!op(i-1)||!op(i+1)||!op(i-w)||!op(i+w)){n[i]=L;continue}
  const l=lumi(p),f=v=>clamp(((l+(v-l)*1.3)-100)*1.18+100,0,255)|0;n[i]=(0xff000000|f(p>>16&255)<<16|f(p>>8&255)<<8|f(p&255))>>>0}
 d.set(n);g.putImageData(im,0,0);return s[k]={c,ox:s.ox,oy:s.oy}}
function demT(s){if(s.T)return s.T;const w=s.c.width,h=s.c.height,c=mkCv(w,h),g=c.getContext('2d');g.drawImage(s.c,0,0);const im=g.getImageData(0,0,w,h),d=new Uint32Array(im.data.buffer);
 for(let i=0;i<d.length;i++){const p=d[i];if(!(p>>>24))continue;const l=lumi(p),f=v=>((l+(v-l)*.55)*.9+8)|0;d[i]=(0xff000000|f(p>>16&255)<<16|f(p>>8&255)<<8|f(p&255))>>>0}
 g.putImageData(im,0,0);return s.T={c,ox:s.ox,oy:s.oy}}
// l'image d'un démon selon le côté du monde où il se trouve (so : la même, dessinée les yeux allumés)
function demEtat(e,s,so){return ev(e.x,e.y)?demO(so||s,e.col):demT(s)}
function aura(s,col){const k='au'+col;if(s[k])return s[k];const w=s.c.width,h=s.c.height,c=mkCv(w+6,h+8),g=c.getContext('2d'),si=variant(s,'s');
 for(const[a,b]of[[1,5],[5,5],[3,3],[3,7],[0,5],[6,5],[3,2],[2,1],[4,0],[3,5]])g.drawImage(si,a,b);g.globalCompositeOperation='source-in';g.fillStyle=col?'#9040e0':'#ff5a1c';g.fillRect(0,0,w+6,h+8);return s[k]={c,ox:s.ox+3,oy:s.oy+5}}
function envDemon(g,o,s,m){const t=G.t;if(o.ty===0&&G.mode==='maree')return;
 if(ev(o.x,o.y)){g.globalAlpha=.34+.16*sin(t*6+o.x);img(g,aura(s,o.col),o.x,o.y-((G.n>>3)&1),m);g.globalAlpha=1}
 else if(o.st!=='nait'){g.fillStyle='#9a9aa8';const x=rond(o.x-CX),y=rond(o.y-CY)-o.hc*2;for(let i=0;i<3;i++){const q=(t*.9+i*.37+o.af*.1)%1;g.globalAlpha=.34*(1-q);g.fillRect(x+rond(sin(t*2+i*2.1+o.x)*4),y-2-rond(q*11),2,2)}g.globalAlpha=1}}

// ---------- le décor de l'Ombre, peint une fois
function mkMurOs(k){const S=new Spr(16,16),O=PAL.osO;S.c.fill(O.s[0]);
 if(k===0){S.ball(8,6.5,5.8,5.4,O,{b:.08});for(let x=5;x<11;x++){S.raw(x,11,O.s[3]);S.raw(x,12,O.s[4]);S.raw(x,13,(x&1)?O.s[6]:NOIRO)}
  for(let y=6;y<9;y++)for(const x of[4,5,6,9,10,11])S.raw(x,y,NOIRO);S.raw(7,10,NOIRO);S.raw(8,10,NOIRO)}
 else if(k===1){for(const[y,dx]of[[3.5,0],[8,3],[12.5,-2]]){S.seg(3+dx,y,12+dx,y,1,O,{b:.05});S.ball(2.5+dx,y,1.7,1.7,O,{b:.15});S.ball(12.5+dx,y,1.7,1.7,O,{b:.15})}}
 else{for(let x=2;x<16;x+=4)S.seg(x,4,x+1,13,.9,O,{b:.1});S.seg(1,2.5,14,2.5,.9,O,{b:.2})}
 return S}
const TX=(x,y)=>rond((sin(y*.085+x*.011)+sin(y*.04+x*.027+2)*.7)*(1-y/160)*3.2),TY=(x,y)=>rond(sin(x*.023+1.3)*1.7*(1-y/160));   // la torsion des façades
function mkMaisonO(M){const m=M.m,w=m.c.width,rh=96,v=M.v,src=new Uint32Array(m.c.getContext('2d').getImageData(0,0,w,160).data.buffer),A=new Spr(w,160),C=PAL.chair,O=PAL.osO,Ve=PAL.veine.s,Sg=PAL.sang.s,N=NOIRO;
 for(let y=0;y<160;y++)for(let x=0;x<w;x++){const c=src[y*w+x];if(!(c>>>24))continue;let k;
  if(y<rh-3)k=rampe(PAL.toitO,c,6,112);else if(y<rh+16||y>=150)k=rampe(PAL.chairS,c,10,120);
  else k=C.s[clamp(3+(vnoise(x/9+v*5,y/7)>.62?1:0)-(vnoise(x/5+3,y/12+v)>.7?1:0)-(hash(x>>1,v+40)>.86?1:0),0,6)];A.c[y*w+x]=k}
 // les veines descendent du toit
 for(let k=0;k<max(2,w>>4);k++){let x=flo(hash(k,v+3)*(w-8))+4,y=rh+14;const L=18+flo(hash(k,v+9)*34);for(let s=0;s<L;s++,y++){A.raw(x,y,Ve[s%4===0?4:3]);if(s%3===0)A.raw(x+1,y,Ve[1]);const q=hash(k*31+s,v);x+=q<.3?-1:q>.7?1:0;if(s===(L>>1))for(let b=1;b<7;b++)A.raw(x+b,y+(b>>1),Ve[2])}}
 // les poteaux sont des échines
 for(let i=0;i<=m.np;i++){const px=min(w-3,rond(i*(w-3)/m.np));for(let y=rh;y<160;y++){const n=y%5===0;A.raw(px,y,O.s[n?1:4]);A.raw(px+1,y,O.s[n?0:3]);A.raw(px+2,y,O.s[1]);if(n&&px>0)A.raw(px-1,y+1,O.s[3]);if(n&&px+3<w)A.raw(px+3,y+1,O.s[2])}}
 // l'avant-toit : une gencive et des dents
 for(let x=0;x<w;x++){if(A.c[(rh-3)*w+x]){A.raw(x,rh-3,Sg[3]);A.raw(x,rh-2,Sg[1])}}
 for(let x=3;x<w-3;x+=5){const hh=3+((x*7+v)%3);for(let r=0;r<hh;r++){A.raw(x,rh-1+r,O.s[r?6:5]);if(r<hh-2){A.raw(x-1,rh-1+r,O.s[6]);A.raw(x+1,rh-1+r,O.s[3])}}}
 // les fenêtres : des paupières closes (l'œil ouvert est dessiné vivant, par-dessus)
 M.yeux=[];m.wins.forEach((q,qi)=>{const cx=q.x+q.w/2,cy=q.y+q.h/2,rx=q.w/2,ry=q.h/2-.5,cousu=hash(v*13+qi,3)<.17;
  for(let yy=q.y-1;yy<=q.y+q.h;yy++)for(let xx=q.x-1;xx<=q.x+q.w;xx++){const nx=(xx+.5-cx)/rx,ny=(yy+.5-cy)/ry,d2=nx*nx+ny*ny;if(d2>1.3)continue;if(d2>1){A.raw(xx,yy,C.s[0]);continue}
   A.raw(xx,yy,rond(cy+2.5-nx*nx*3)===yy?N:C.s[ny<-.5?6:ny<0?5:ny<.42?4:3])}
  for(let k=-2;k<=2;k++){const xx=rond(cx+k*rx*.38),yy=rond(cy+2.5-(k*.38)*(k*.38)*3);A.raw(xx,yy+1,N);if(cousu){A.raw(xx,yy-1,O.s[6]);A.raw(xx,yy+2,O.s[6]);A.raw(xx,yy-2,O.s[4])}else A.raw(xx,yy+2,C.s[1])}
  M.yeux.push({x:cx,y:cy,w:q.w,cousu})});
 // la porte : une gueule
 const dx=m.dx;
 for(let y=rh+19;y<160;y++)for(let x=dx-2;x<dx+20;x++){const inn=x>=dx&&x<dx+18&&y>=rh+22&&y<158;A.raw(x,y,inn?(hash(x,y)>.8?hx('220812'):hx('0c0408')):C.s[(x===dx-2||x===dx+19||y===rh+19)?2:5])}
 for(let x=dx;x<dx+18;x++){A.raw(x,rh+22,Sg[2]);A.raw(x,rh+23,Sg[3]);A.raw(x,157,Sg[2])}
 A.ball(dx+9,151,4.8,5.6,PAL.langue,{b:.05});for(let y=148;y<156;y++)A.raw(dx+9,y,PAL.langue.s[0]);
 for(let k=0;k<6;k++){const x0=dx+k*3,hh=(k===0||k===5)?9:4+((k*5+v)%3);for(let r=0;r<hh;r++){const y=rh+24+r;A.raw(x0+1,y,O.s[5]);if(r<hh-2){A.raw(x0,y,O.s[6]);A.raw(x0+2,y,O.s[3])}}
  const h2=(k===2||k===3)?0:3+((k+v)&1)*2;for(let r=0;r<h2;r++){const y=156-r;A.raw(x0+1,y,O.s[5]);if(r<h2-1){A.raw(x0,y,O.s[6]);A.raw(x0+2,y,O.s[3])}}}
 return A}
// signes inconnus (dessinés ici, ils ne ressemblent à rien de connu)
const GLYPHES=['01110 10001 10101 10001 01110 01010 10001','10000 10110 10001 10001 01101 00001 00110','00100 01010 10001 00000 10101 00000 01010','11111 00000 01110 00000 11111 10001 10001',
 '10001 10001 01010 01010 00100 00000 00100','01000 10100 01000 00010 00101 00010 11111','00111 01000 10010 10101 01001 00010 11100','10001 00000 01110 01010 01110 00000 10001'].map(s=>s.split(' '));
function mkSigne(n,gr){const c=mkCv(7,n*8+1),g=c.getContext('2d');for(let k=0;k<n;k++){const G_=GLYPHES[flo(hash(k*3+gr,gr+11)*8)];for(let j=0;j<7;j++)for(let i=0;i<5;i++)if(G_[j][i]==='1'){g.fillStyle=(i+j+k)&3?'#ff3a20':'#ffb02e';g.fillRect(1+i,k*8+j,1,1)}}return c}
function peindreEnvers(){
 ENVC=mkCv(PW,PH);BRZ=mkCv(PW,PH);const ex=ENVC.getContext('2d'),bx=BRZ.getContext('2d');
 const im=ex.createImageData(PW,PH),d=new Uint32Array(im.data.buffer),ib=bx.createImageData(PW,PH),b=new Uint32Array(ib.data.buffer),md=new Uint32Array(MASQ.getContext('2d').getImageData(0,0,PW,PH).data.buffer);
 const O=PAL.osO.s,Ch=PAL.chair.s,Cs=PAL.chairS.s,Sg=PAL.sang.s,Ve=PAL.veine.s,Gr=PAL.gris.s,MO=[0,1,2].map(mkMurOs);
 const T=(x,y)=>x<0||y<0||x>=MW||y>=MH?0:tu[y*MW+x],B1=hx('c4301c'),B2=hx('ff7a2a'),B3=hx('6a0e18'),NV=hx('050208'),by=22*TU;
 for(let ty=0;ty<MH;ty++)for(let tx=0;tx<MW;tx++){const t=tu[ty*MW+tx],bas=T(tx,ty+1),plein=t===VIDE,h1=hash(tx*5+1,ty*3),km=h1<.36?0:h1<.72?1:2;
  if(plein&&bas===VIDE&&T(tx,ty-1)===VIDE&&T(tx-1,ty)===VIDE&&T(tx+1,ty)===VIDE){       // le noir derrière les murs : des yeux y veillent
   if(hash(tx*9+2,ty*5)<.3&&!(ty>=12&&ty<=21&&tx>=1&&tx<=64)&&!(ty>=32&&tx<64)){let pres=0;for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++)if(T(tx+a,ty+c)!==VIDE)pres=1;
    if(pres)YEUXN.push({x:tx*TU+3+flo(hash(tx,ty)*8),y:ty*TU+4+flo(hash(ty,tx)*8),s:hash(tx,ty+1)*9,w:hash(tx+3,ty)>.5?2:3})}continue}
  for(let j=0;j<TU;j++)for(let i=0;i<TU;i++){const x=tx*TU+i,y=ty*TU+j,p=y*PW+x;let c=0,g=0;
   if(plein){
    if(bas!==VIDE){c=MO[km].c[j*16+i];if(j<1)c=O[4];else if(j>=15)c=O[0];if(km===0&&j===7&&(i===5||i===10)&&h1<.2)g=B1}
    else if((T(tx,ty-1)!==VIDE&&j<3)||(T(tx-1,ty)!==VIDE&&i<3)||(T(tx+1,ty)!==VIDE&&i>12))c=(j===2||i===2||i===13)?Ch[3]:Ch[1+((x+y)&1)]}
   else{const fl=md[p]!==0;
    if(t===PAVE||t===SCEAU||t===TERRE){
     if(fl&&t!==SCEAU){c=Sg[hash(x>>1,y)>.9?1:0];if(hash(x,y>>1)>.975)c=Sg[2]}
     else if(vnoise(x/64+9,y/44+3)>(t===SCEAU?.58:.5)){const a=abs(vnoise(x/21+5,y/15+1)*.72+vnoise(x/6.5+2,y/5.5)*.28-.5);if(a<.0038){c=Sg[1];g=hash(x,y)>.8?B2:B1}else if(a<.012)c=NV}}
    else if(t===DALLE){const sx=x&15,sy=y&15;if(fl)c=Sg[hash(x>>1,y)>.9?1:0];else if((sx===0||sy===0)&&vnoise(x/34+2,y/30+8)+vnoise(x/9,y/8+4)*.3>.82){c=Ve[1+((x+y)&1)];g=hash(x>>2,y>>2)>.5?B3:0}}
    else if(t===BOIS){if(x%11===0&&hash(x,ty)>.4)c=Ve[1]}
    else if(t===HERBE){const n=vnoise(x/11,y/11)+hash(x,y)*.35;if(n>.8)c=Cs[n>1.05?4:2];if(hash(x*3,y*7)>.985){c=hx('ffe46a');g=B2}}
    else if(t===EAU){const n=vnoise(x/13,y/6+2);c=Sg[n>.7?2:n>.4?1:0];if(T(tx,ty-1)!==EAU&&j<5)c=j<1?O[4]:j<4?O[1]:Sg[0]}}
   if(c)d[p]=c;if(g)b[p]=g}}
 // chaînes et fers scellés aux murs du donjon
 for(let ty=0;ty<MH-2;ty++)for(let tx=64;tx<MW;tx++){if(tu[ty*MW+tx]!==VIDE||T(tx,ty+1)===VIDE||hash(tx*3+1,ty*7)>.2)continue;const x=tx*TU+3+flo(hash(tx,ty+5)*9),L=12+flo(hash(tx+2,ty)*13);
  for(let s=0;s<L;s++)d[(ty*TU+2+s)*PW+x+((s&3)<2?0:1)]=Gr[s&1?3:1];const yb=ty*TU+2+L;for(let a=0;a<4;a++)for(let c=-1;c<3;c++)d[(yb+a)*PW+x+c]=(a===0||a===3||c===-1||c===2)?Gr[3]:NV}
 // la rangée de maisons : reteinte, puis tordue d'un seul tenant
 const BX=32,BW=992,BH=160,band=new Uint32Array(BW*BH);
 for(const M of MAISONS){const A=mkMaisonO(M),w=A.w;for(let y=0;y<BH;y++)for(let x=0;x<w;x++){const c=A.c[y*w+x];if(c)band[y*BW+M.x0-BX+x]=c}
  const m=M.m;for(const q of M.yeux){const X=M.x0+q.x,yb=q.y,o={x:X+TX(X,yb),y:by-BH+yb+TY(X,yb),w:q.w,cousu:q.cousu,s:hash(X,7)*9,sol:0};YEUXF.push(o);
   if(!q.cousu&&hash(X,3)<.5)GOUTTES.push({x:o.x+rond((hash(X,5)-.5)*q.w*.5),y:o.y+7,len:9+hash(X,9)*12,ph:hash(X,1)*4,v:.5})}
  for(let x=6;x<m.c.width-6;x+=5)if(hash(M.x0+x,31)<.3)GOUTTES.push({x:M.x0+x+TX(M.x0+x,100),y:by-BH+100,len:14+hash(x,M.v)*22,ph:hash(x,M.v+2)*4,v:.38});
  GOUTTES.push({x:M.x0+m.dx+4,y:by-BH+124,len:26,ph:M.v*.7,v:.6},{x:M.x0+m.dx+13,y:by-BH+124,len:26,ph:M.v*.7+1.1,v:.55});
  for(let i=1;i<m.np;i++){const px=min(m.c.width-3,rond(i*(m.c.width-3)/m.np));if(hash(M.v*7+i,5)<.5&&abs(px-m.dx-9)>16)CAGES.push({x:M.x0+px+1,y:by-BH+94,len:9+flo(hash(i,M.v)*13),ph:hash(M.v,i)*9})}}
 ENSEIGNES.forEach((e,gi)=>{const L=e.t.length*8+3,y0=e.y-2-(by-BH),x0=e.x-1-BX;for(let y=0;y<L;y++)for(let x=0;x<9;x++)band[(y0+y)*BW+x0+x]=(x===0||x===8||y===0||y===L-1)?O[3]:hx('12040a');
  SIGNES.push({x:e.x+TX(e.x,y0+L/2),y:e.y-1+TY(e.x,y0+L/2),c:mkSigne(e.t.length,gi),h:L})});
 for(let y=0;y<BH;y++)for(let x=0;x<BW;x++){const X=BX+x,c=band[clamp(y-TY(X,y),0,BH-1)*BW+clamp(x-TX(X,y),0,BW-1)];if(c)d[(by-BH+y)*PW+X]=c}
 // le portail de l'ouest : une rangée de dents serrées
 for(let y=by-40;y<33*TU;y++)for(let x=0;x<32;x++){const k=x%8;d[y*PW+x]=y<by-34?Sg[y<by-37?1:3]:k===0?NV:(y%40===0)?O[1]:O[k<3?5:k>5?2:4]}
 // la bouche d'égout : un œil dans le pavé
 for(let j=-6;j<=6;j++)for(let i=-10;i<=10;i++){const d2=i*i/100+j*j/36;if(d2<=1)d[(28*TU+j)*PW+620+i]=d2>.72?Ch[1]:O[d2>.45?4:6]}
 YEUXF.push({x:620,y:28*TU,w:14,cousu:0,s:3.3,sol:1});
 ex.putImageData(im,0,0);bx.putImageData(ib,0,0);
 for(const q of TORCHES)if(!q.lant&&!q.gros)ex.drawImage(DECO.torche.c,q.x-8,q.y-10);
 // les mains attendent dans les flaques de la rue et dans les bains ; la chair respire sous les dalles du donjon
 for(let y=22*TU+10;y<46*TU;y+=11)for(let x=40;x<88*TU;x+=13){const X=x+flo(hash(x,y)*9),t=T(X>>4,y>>4);if(MAINS.length>=64)break;
  if(t===EAU&&hash(X,y)<.3)MAINS.push({k:'main',x:X,y,ph:hash(X+1,y)*9});
  else if((t===PAVE||(t===DALLE&&y>36*TU))&&md[y*PW+X]&&md[y*PW+X-5]&&md[y*PW+X+5]&&md[(y-3)*PW+X]&&md[(y+3)*PW+X]&&hash(X,y+2)<.3)MAINS.push({k:'main',x:X,y,ph:hash(X+1,y)*9})}
 for(let ty=5;ty<47;ty++)for(let tx=70;tx<102;tx++){if(hash(tx*11,ty*13)>.045)continue;let ok=1;for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++)if(T(tx+a,ty+c)!==DALLE)ok=0;if(ok)SOUFFLES.push({x:tx*TU+8,y:ty*TU+8,ph:hash(tx,ty)*4})}
 // les toits du premier plan
 DEVANTO=mkCv(DEVANT.width,DEVANT.height);const dg=DEVANTO.getContext('2d');dg.drawImage(DEVANT,0,0);const id=dg.getImageData(0,0,DEVANT.width,DEVANT.height),dd=new Uint32Array(id.data.buffer),W_=DEVANT.width;
 for(let i=0;i<dd.length;i++){const c=dd[i];if((c>>>24)===255)dd[i]=rampe(PAL.toitO,c,6,112)}
 for(let x=4;x<W_-4;x+=9){if((dd[28*W_+x]>>>24)!==255)continue;for(let r=0;r<4;r++){dd[(27-r)*W_+x]=O[r<3?6:5];if(r<2)dd[(27-r)*W_+x+1]=O[3]}}
 dg.putImageData(id,0,0)}
function construireEnvers(){
 construireDeco();for(const p of props)p.so=DECO[p.nom]||null;
 FLAM.push([0,1,2,3].map(f=>mkFlamme(f,2)));
 TIRCO=cerne(TIRC,'#0a0206');TIRRO=cerne(TIRR,'#0a0206');for(const c of TIRS)TIRSO.push(cerne(c,'#0a0206'));
 IRIS=[mkIris(4),mkIris(3)];RAMPS=[mkRampe(0),mkRampe(1)];for(let f=0;f<4;f++)CHAIRF.push(mkChair(f));
 VIGO=mkCv(160,80);const g=VIGO.getContext('2d');g.scale(2,1);const q=g.createRadialGradient(40,40,12,40,40,47);[[0,0],[.5,.04],[.76,.42],[1,.9]].forEach(s=>q.addColorStop(s[0],'rgba(6,0,3,'+s[1]+')'));g.fillStyle=q;g.fillRect(0,0,80,80);
 peindreEnvers()}

// ---------- dessin : le calque de l'Ombre n'est posé que là où l'onde est passée
function calque(g,c){if(!ENV.act){if(ENV.to)g.drawImage(c,CX,CY,VW,VH,0,0,VW,VH);return}
 g.save();g.beginPath();if(!ENV.to)g.rect(0,0,VW,VH);g.ellipse(ENV.x-CX,ENV.y-CY,ENV.r,ENV.r*.8,0,0,TAU);g.clip(ENV.to?'nonzero':'evenodd');g.drawImage(c,CX,CY,VW,VH,0,0,VW,VH);g.restore()}
// au sol, avant les êtres : calque, chair qui respire, ce qui suinte
function envSol(g,x0,x1,y0,y1){const t=G.t;if(!ENV.act&&!ENV.to)return;calque(g,ENVC);
 for(const s of SOUFFLES){if(s.x<x0||s.x>x1||s.y<y0||s.y>y1||!ev(s.x,s.y))continue;const f=CHAIRF[flo(t*2.2+s.ph)&3];g.drawImage(f.c,rond(s.x-CX-f.ox),rond(s.y-CY-f.oy))}
 for(const q of GOUTTES){if(q.x<x0||q.x>x1||!ev(q.x,q.y))continue;const k=(t*q.v+q.ph)%1.7;if(k>1)continue;const x=q.x-CX,y=rond(q.y+k*k*q.len-CY);g.fillStyle='#8f0f1a';g.fillRect(x,rond(q.y-CY),1,rond(k*3)+1);g.fillStyle='#e83a30';g.fillRect(x,y,1,2)}}
// les ombres du mobilier et des habitants s'allongent vers le héros ; les mains d'ombre rampent
function ombreVers(g,o,s,miroir){const h=G.h,dx=h.x-o.x,dy=h.y-o.y,d=hyp(dx,dy)||1,k=(.3+1.25*ENV.lent)*(1+.14*sin(G.t*.9+o.x*.07));let c=-dx/d*k,e=-dy/d*k*.8;if(abs(e)<.2)e=e<0?-.2:.2;
 g.globalAlpha=.4*ENV.k;g.setTransform(1,0,c,e,rond(o.x-CX),rond(o.y-CY));g.drawImage(variant(s,miroir?'fs':'s'),miroir?-(s.c.width-s.ox):-s.ox,-s.oy);g.setTransform(1,0,0,1,0,0);g.globalAlpha=1}
function envOmbres(g,x0,x1,y0,y1){const h=G.h,t=G.t;if(ENV.k<.02)return;
 for(const p of props){if(!p.r||p.x<x0||p.x>x1||p.y<y0||p.y>y1||!ev(p.x,p.y))continue;ombreVers(g,p,p.so||p.s,0)}
 for(const p of PNJ){if(p.x<x0||p.x>x1||!ev(p.x,p.y))continue;ombreVers(g,p,civOSpr(p.v,0,1,0),p.face<0)}
 for(let i=0;i<RAMP.length;i++){const r=RAMP[i];if(r.vie<=0||r.al<=0)continue;const a=atan2(h.y-r.y,h.x-r.x),c=cos(a),s=sin(a),f=RAMPS[flo(t*2+i)&1];
  g.globalAlpha=r.al*.5*ENV.k;g.setTransform(c,s*.62,-s,c*.62,rond(r.x-CX),rond(r.y-CY));g.drawImage(f.c,-f.ox,-f.oy);g.setTransform(1,0,0,1,0,0)}
 g.globalAlpha=1;
 // braises des pas : la trace noire d'abord (la lueur vient après la lumière)
 g.fillStyle='#0a0408';for(const b of PASB)if(b.vie>0)g.fillRect(rond(b.x-CX)-1,rond(b.y-CY),3,2)}
function dessineMain(g,o){const h=G.h,t=G.t,d=hyp(h.x-o.x,(h.y-o.y)*1.4),w=sin(t*.6+o.ph)*.5+.5;let fr=d<26?1:d<70?(sin(t*5+o.ph)>0?4:5):flo(w*w*4.99);img(g,sp('mn'+fr,()=>mkMain(fr)),o.x,o.y,h.x<o.x)}
// premier plan de l'Ombre : cages pendues sous les avant-toits
function envDevant(g,x0,x1){const t=G.t;for(const c of CAGES){if(c.x<x0||c.x>x1||!ev(c.x,c.y))continue;const sx=rond(sin(t*1.2+c.ph)*1.6),x=c.x-CX,y=c.y-CY;g.fillStyle='#6a6a7c';
  for(let i=0;i<c.len;i++)if(i&1)g.fillRect(x+rond(sx*i/c.len),y+i,1,1);else g.fillRect(x+rond(sx*i/c.len)+((i>>1)&1),y+i,1,1);const f=(t*.7+c.ph)%4<.2?1:0;img(g,sp('cg'+f,()=>mkCage(f)),c.x+sx,c.y+c.len)}}
// après la lumière : tout ce qui rougeoie
function envLueurs(g,x0,x1,y0,y1){const h=G.h,t=G.t,n=G.n,co=ENV.coeur;if(!ENV.act&&!ENV.to)return;
 g.globalCompositeOperation='lighter';g.globalAlpha=.5+.5*co;calque(g,BRZ);g.globalAlpha=1;g.globalCompositeOperation='source-over';
 // les fenêtres sont des yeux : ils suivent le héros, ils clignent
 for(let i=0;i<YEUXF.length;i++){const f=YEUXF[i];if(f.cousu||f.x<x0||f.x>x1||!ev(f.x,f.y))continue;const p=(t*.31+f.s)%1,x=f.x-CX,y=f.y-CY;if(p<.035)continue;
  const dx=clamp((h.x-f.x)*.07,-(f.w/2-5.5),f.w/2-5.5),dy=clamp((h.y-12-f.y)*.045,-3,f.sol?1.5:3),I=IRIS[f.w<20?1:0],r=I.width>>1;
  if(f.sol){if(p<.07){g.fillStyle='#4a1020';g.fillRect(x-9,y-3,18,3)}g.drawImage(I,rond(x+dx*1.3)-r,rond(y+dy)-r);continue}
  const E=OEILS[f.w]||(OEILS[f.w]=mkOeil(f.w)),hf=p<.075?4:0;g.globalAlpha=.62;g.drawImage(E,0,hf,f.w,20-hf*2,rond(x-f.w/2),rond(y-10)+hf,f.w,20-hf*2);g.globalAlpha=1;
  if(!hf)g.drawImage(I,rond(x+dx)-r,rond(y+dy)-r);else g.drawImage(I,0,2,I.width,I.height-4,rond(x+dx)-r,rond(y)-r+2,I.width,I.height-4)}
 // des yeux dans le noir, derrière les murs
 g.fillStyle='#ff3020';for(const e of YEUXN){if(e.x<x0||e.x>x1||e.y<y0||e.y>y1||!ev(e.x,e.y))continue;const p=(t*.23+e.s)%1;if(p<.3)continue;const x=e.x-CX,y=e.y-CY,lx=h.x<e.x?0:1;g.fillRect(x,y,2,p<.34?1:2);g.fillRect(x+e.w+2,y,2,p<.34?1:2);
  if(p>=.34){g.fillStyle='#ffe46a';g.fillRect(x+lx,y,1,1);g.fillRect(x+e.w+2+lx,y,1,1);g.fillStyle='#ff3020'}}
 // les enseignes : des signes inconnus qui battent
 for(const s of SIGNES){if(s.x<x0||s.x>x1||!ev(s.x,s.y))continue;g.globalAlpha=.55+.45*co;g.drawImage(s.c,rond(s.x-CX),rond(s.y-CY));g.globalCompositeOperation='lighter';g.globalAlpha=.16+.2*co;g.drawImage(LS.sang,s.x-20-CX,s.y-12-CY,47,s.h+24);g.globalCompositeOperation='source-over'}
 g.globalAlpha=1;
 // braises des pas
 for(const b of PASB){if(b.vie<=0)continue;const q=b.vie/1.7,x=rond(b.x-CX),y=rond(b.y-CY);g.globalAlpha=min(1,q*1.6);g.fillStyle=q>.75?'#fff3a8':q>.45?'#ff8a2a':'#c4201c';g.fillRect(x,y,2,1);if(q>.6){g.fillStyle='#ff5a1c';g.fillRect(x-1,y,1,1);g.fillRect(x+2,y,1,1);g.fillRect(x+((n>>2)&1),y-1-flo((1-q)*8),1,1)}}
 g.globalAlpha=1;
 // les yeux des démons luisent
 g.globalCompositeOperation='lighter';for(const e of ENN){if(!e.actif||e.mort||e.ty>=8||e.x<x0||e.x>x1||e.y<y0||e.y>y1||!ev(e.x,e.y)||(e.ty===0&&G.mode==='maree'))continue;g.globalAlpha=.42+.12*sin(t*7+e.x);g.drawImage(LS.sang,rond(e.x-CX)-8,rond(e.y-CY-e.hc*1.5)-8,16,16)}
 g.globalAlpha=1;g.globalCompositeOperation='source-over'}
// le front de l'onde : un cercle de braises (ou d'or quand le Jour revient)
function envOnde(g){if(!ENV.act)return;const n=G.n,r=ENV.r,m=clamp(flo(r*.55),28,240),O=ENV.to;
 for(let i=0;i<m;i++){const a=i/m*TAU,j=hash(i,n>>1),q=r+(j-.5)*12-(i&1?7:0),x=rond(ENV.x+cos(a)*q-CX),y=rond(ENV.y+sin(a)*q*.8-CY);if(x<0||y<0||x>VW||y>VH)continue;
  g.fillStyle=O?(j>.72?'#ffffff':j>.36?'#ff5a1c':'#c41c22'):(j>.6?'#ffffff':'#ffd24a');g.fillRect(x,y,j>.5?2:1,j>.8?3:1)}}
// le ciel : la pluie du Jour (dehors), les cendres de l'Ombre (partout)
function envCiel(g,ext){const t=G.t,A=ENV.act,O=ENV.to;
 if(ext&&(A||!O)){g.fillStyle='rgba(170,200,255,.34)';for(let i=0;i<70;i++){const a=hash(i,5),b=hash(i,9),sp_=260+a*120,x=(((a*1.3*VW-CX*1.2-t*60)%(VW+20))+VW+20)%(VW+20)-10,y=(((b*VH+t*sp_-CY*1.2)%(VH+20))+VH+20)%(VH+20)-10;if(A&&ev(CX+x,CY+y))continue;g.fillRect(x|0,y|0,1,4);g.fillRect((x|0)-1,(y|0)+4,1,3)}}
 if(A||O){const nb=ext?64:34;for(let i=0;i<nb;i++){const a=hash(i,15),b=hash(i,19),x=(((a*1.7*VW+sin(t*.6+i)*11-CX*1.1)%(VW+20))+VW+20)%(VW+20)-10,y=(((b*VH+t*(9+a*19)-CY*1.1)%(VH+20))+VH+20)%(VH+20)-10;if(A&&!ev(CX+x,CY+y))continue;
   if(i%7===0){g.fillStyle=((G.n>>3)+i)&1?'#ff7a2a':'#c4301c';g.fillRect(x|0,y|0,1,1)}else{g.fillStyle=i%3?'#8a7a82':'#5a4a54';g.fillRect(x|0,y|0,i%5===0?2:1,1);if(i%4===0)g.fillRect((x|0)+1,(y|0)+1,1,1)}}}}
