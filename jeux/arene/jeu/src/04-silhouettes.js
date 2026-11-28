// ====================================================================
// KAGÉ — 04 SILHOUETTES : les variantes de la Marée ont enfin leur propre dessin
// (avant : le démon de base agrandi ou teinté). Mêmes animations que leur démon
// de base (marche, ant, tir, peur, dos, crache), mêmes nombres d'images (DANIM).
//  éclair (tofu en zigzag), kamikaze (tofu-bombe à bandeau), mammouth (tofu laineux
//  à défenses), volant (lampion à ailes de chauve-souris), rampant (goulu-limace),
//  glouton (goulu au ventre de verre plein de tofus), roi (Gérard, cape et couronne).
// ====================================================================
const pose0=(an,fr)=>{let z=0,e=1,dos=0,k=0;   // z : saut, e : yeux, k : préparation (0..1)
 if(an==='marche')z=[0,3,4,1,0,2][fr]||0;else if(an==='ant'){k=[.4,.7,1,1][fr]||1;e=2}else if(an==='tir'){z=4;e=2}else if(an==='crache'){e=2;k=fr?1:.5}else if(an==='peur'){z=fr&1?2:0;e=3}else if(an==='dos'){dos=1;e=4}
 return{z,e,dos,k}};
// TOFU-ÉCLAIR : un tofu maigre taillé en éclair, jaune, des étincelles au front
function mkEclair(an,fr){const S=new Spr(22,26),ox=11,oy=22,R=PAL.or,{z,e,dos,k}=pose0(an,fr);
 if(dos){S.seg(ox-8,oy-3,ox+8,oy-4,2.4,R,{d:.2});yeux(S,ox-2,oy-5,4,3,R.o);S.raw(ox+9,oy-7+(fr&1),PAL.cyan.s[3]);return S.fin(ox,oy)}
 const b=oy-2-z,l=an==='tir'?4:an==='ant'?-1:0;
 S.seg(ox-2,b,ox-4+(fr&1)*2,oy,.8,R);S.seg(ox+2,b,ox+3-(fr&1)*2,oy,.8,R);
 const P=[[ox-4+l*.3,b-14],[ox+3+l,b-14],[ox,b-8],[ox+4+l*.6,b-8],[ox-2,b+0],[ox-4,b+0],[ox-1,b-6],[ox-5+l*.2,b-6]];
 for(let y=b-14;y<=b;y++){let x0=99,x1=-99;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];if((p[1]<=y&&q[1]>y)||(q[1]<=y&&p[1]>y)){const x=p[0]+(y-p[1])/(q[1]-p[1])*(q[0]-p[0]);x0=min(x0,x);x1=max(x1,x)}}
  for(let x=flo(x0);x<=x1;x++)S.raw(x,y,R.s[x>x1-1.5?1:y<b-11?4:3],R.o)}
 yeux(S,ox-1+l*.4,b-11,e,3,R.o);if(e===2)S.rect(ox-1+l*.4,b-8,4,1,NOIR,R.o);if(e===3)goutte(S,ox-6,b-12);
 for(let i=0;i<3;i++){const a=fr*1.7+i*2.1;S.raw(rond(ox+cos(a)*6),rond(b-17+sin(a)*2),i?PAL.cyan.s[4]:BLANC)}
 if(an==='tir')for(let i=0;i<3;i++)S.rect(ox-9-i*2,b-10+i*3,3,1,R.s[2],R.o);
 return S.fin(ox,oy)}
// TOFU KAMIKAZE : une bombe ronde, plaque de tofu en guise de visage, bandeau au soleil rouge, mèche
function mkKami(an,fr){const S=new Spr(24,28),ox=12,oy=24,N=PAL.nuit,{z,e,dos,k}=pose0(an,fr);
 if(dos){S.ball(ox,oy-6,8,5.5,N,{d:.2});yeux(S,ox-3,oy-7,4,5,N.o);S.seg(ox+8,oy-7,ox+11,oy-9,.6,PAL.paille);return S.fin(ox,oy)}
 const cy=oy-9-z+(k?k*1.5:0),sw=an==='ant'?((fr&1)?1:-1):0;
 S.ball(ox-3,oy-1.5,2,1.3,PAL.tofu);S.ball(ox+3,oy-1.5,2,1.3,PAL.tofu);
 S.ball(ox+sw,cy,8,7.5-k,N,{d:.15,b:.05});S.ball(ox+sw-2.5,cy-3,2,1.5,N,{b:.4});
 for(let y=cy-2;y<cy+4;y++)for(let x=ox-5+sw;x<ox+6+sw;x++)S.raw(x,y,PAL.tofu.s[y<cy?3:2],N.o);   // la plaque de tofu
 for(let x=ox-8+sw;x<=ox+8+sw;x++)if(S.has(x,cy-5))S.raw(x,cy-5,PAL.os.s[4],N.o);S.ball(ox+sw,cy-5,1.6,1.4,PAL.rouge,{b:.2});   // hachimaki
 S.seg(ox-8+sw,cy-5,ox-11+sw,cy-2-(fr&1),.6,PAL.os);
 yeux(S,ox-2+sw,cy,e,4,N.o);S.rect(ox-1+sw,cy+3,3,1,NOIR,N.o);
 S.seg(ox+3+sw,cy-7,ox+5+sw,cy-11,.6,PAL.paille);S.raw(ox+5+sw+(fr&1),cy-12,PAL.feu.s[4]);S.raw(ox+6+sw,cy-13-(fr&1),PAL.feu.s[3]);   // la mèche
 if(e===3)goutte(S,ox-10,cy-4);return S.fin(ox,oy)}
// TOFU-MAMMOUTH : un bloc laineux grand comme un buffet, défenses d'ivoire, minuscules yeux
function mkMammouth(an,fr){const S=new Spr(50,44),ox=25,oy=39,R=PAL.tofu,F=PAL.paille,{z,e,dos,k}=pose0(an,fr);
 if(dos){S.ball(ox,oy-8,20,8,F,{d:.3});S.ball(ox,oy-9,15,5,R,{b:.1});yeux(S,ox-4,oy-10,4,8,R.o);for(const sd of[-1,1])S.seg(ox+sd*7,oy-14,ox+sd*12,oy-19+(fr?1:0),1.2,PAL.os);return S.fin(ox,oy)}
 const b=oy-3-rond(z*.5),lean=an==='tir'?3:k?-2:0,top=b-24+rond(k*2);
 for(const sd of[-1,1]){const up=an==='marche'&&((fr+(sd>0?2:0))&2)?2:0;S.rect(ox+sd*10-3,b-2-up,6,5+up,F.s[1],F.o);S.rect(ox+sd*10-3,oy-1,6,1,F.s[0],F.o)}
 for(let y=top;y<b;y++)for(let x=ox-17+lean;x<ox+17+lean;x++){const fr_=y>b-6||x<ox-15+lean||x>ox+14+lean;S.raw(x,y,fr_?F.s[1+((hash(x,y>>1)*3)|0)]:y<top+4?R.s[3]:R.s[2+(hash(x>>2,y>>2)>.8?-1:0)],R.o)}   // bloc et frange de laine
 for(let x=ox-17+lean;x<ox+17+lean;x++)if(hash(x,3)>.4)S.raw(x,b+(x&1),F.s[2],F.o);
 for(let x=ox-14+lean;x<ox+14+lean;x+=3)S.raw(x,top-1-(x&2?1:0),F.s[3],F.o);
 yeux(S,ox-5+lean,top+8,e,9,R.o);
 for(const sd of[-1,1]){S.seg(ox+sd*7+lean,top+14,ox+sd*14+lean,top+20-(k?3:0),1.6,PAL.os,{b:.2});S.seg(ox+sd*14+lean,top+20-(k?3:0),ox+sd*17+lean,top+15-(k?3:0),1.3,PAL.os,{b:.3})}   // défenses
 S.rect(ox-2+lean,top+12,4,an==='tir'?4:2,NOIR,R.o);if(e===3){goutte(S,ox-19,top+4);goutte(S,ox+19,top+6)}
 return S.fin(ox,oy)}
// LAMPION VOLANT : la lanterne a poussé des ailes de chauve-souris ; pas de pieds, un gland qui pend
function mkVolant(an,fr){const S=new Spr(36,32),ox=18,oy=28,R=PAL.lamp,{z,e,dos,k}=pose0(an,fr);
 if(dos){S.ball(ox,oy-6,8,5,R,{d:.2});for(const sd of[-1,1])S.seg(ox+sd*7,oy-6,ox+sd*14,oy-3,1,PAL.nuit);yeux(S,ox-3,oy-6,4,4,R.o);return S.fin(ox,oy)}
 const cy=oy-16-(fr&1),fl=(fr+(an==='tir'?1:0))&1;
 for(const sd of[-1,1]){const tip=fl?-7:4;for(let i=0;i<=12;i++){const x=ox+sd*(6+i),y=cy-2+tip*i/12-(i>6?(i-6)*.3:0);S.seg(ox+sd*6,cy+1,x,y,.5,PAL.nuit);if(i%4===0)S.seg(x,y,x-sd,y+4-(fl?0:2),.5,PAL.nuit)}}   // les ailes
 S.ball(ox,cy,6.5,7.5,R,{d:.2,b:k*.1});for(let j=-5;j<=5;j+=3)for(let i=-7;i<=7;i++)if(S.has(ox+i,cy+j))S.px(ox+i,cy+j+rond(i*i/40),R.s[0]);
 S.ball(ox,cy-7.5,3.4,1.3,PAL.bois);S.ball(ox,cy+7.5,3,1.2,PAL.bois);S.rect(ox-1,cy+9,2,3+(fr&1),PAL.or.s[2],PAL.or.o);
 S.seg(ox-2,cy-8,ox-4,cy-12,.6,PAL.os);S.seg(ox+2,cy-8,ox+4,cy-12,.6,PAL.os);   // deux oreilles pointues
 yeux(S,ox-2,cy-2,e,4,R.o);if(an==='tir'||k>.6){S.ball(ox+1,cy+3,2.6,2,PAL.feu,{b:.25})}else{S.raw(ox-1,cy+3,BLANC);S.raw(ox+2,cy+3,BLANC);for(let i=-2;i<=3;i++)S.raw(ox+i,cy+4,NOIR,R.o)}
 if(e===3)goutte(S,ox-8,cy-4);return S.fin(ox,oy)}
// GOULU RAMPANT : une limace de démon, gueule devant, sans pattes, laisse sa bave
function mkRampant(an,fr){const S=new Spr(44,22),ox=22,oy=19,R=PAL.vert,{z,e,dos,k}=pose0(an,fr);
 if(dos){S.ball(ox,oy-4,15,4,R,{d:.2});yeux(S,ox-3,oy-5,4,5,R.o);return S.fin(ox,oy)}
 const ond=an==='marche'?fr:0,g=an==='tir'||an==='crache'?1:0;
 for(let i=0;i<9;i++){const x=ox-15+i*3.6,h=3.2+sin(i/8*PI)*2.4+(i>6?1:0),yy=oy-3-h*.6-abs(sin((i+ond*1.5)*.9))*1.2;S.ball(x,yy,3.2,h,R,{d:.2,b:i>6?.08:0})}
 for(let i=0;i<8;i++)S.raw(ox-14+i*3,oy-1,PAL.cyan.s[2],R.o);
 const hx_=ox+15;S.ball(hx_,oy-7,5.5,4.6,R,{b:.08});S.seg(hx_-1,oy-11,hx_-3,oy-15,.7,PAL.os);S.seg(hx_+3,oy-11,hx_+5,oy-15,.7,PAL.os);
 yeux(S,hx_-3,oy-9,e,4,R.o);if(g){S.ball(hx_+3,oy-5,3,2.6,PAL.langue,{b:-.2});for(let i=0;i<4;i++)S.raw(hx_+1+i,oy-7+(i&1)*4,PAL.os.s[4])}else for(let i=-3;i<=4;i++)S.raw(hx_+i,oy-5+(i&1),NOIR,R.o);
 if(e===3)goutte(S,hx_+7,oy-12);return S.fin(ox,oy)}
// GOULU GLOUTON : ventre de verre plein de tofus qui se cognent, ceinture qui craque
function mkGlouton(an,fr){const S=new Spr(56,50),ox=28,oy=44,R=PAL.goulu,{z,e,dos,k}=pose0(an,fr);
 if(dos){S.ball(ox,oy-11,20,11,R,{d:.25});yeux(S,ox-5,oy-15,4,9,R.o);for(const sd of[-1,1])S.ball(ox+sd*12,oy-24,3,2,PAL.bois);return S.fin(ox,oy)}
 const sw=an==='marche'?[0,1,0,-1,0,1][fr]:an==='peur'?(fr&1?2:-2):0,cx=ox+sw;
 for(const sd of[-1,1])S.ball(cx+sd*9,oy-2-((an==='marche'&&((fr+(sd>0?3:0))%6)<3)?1.5:0),4.4,2.4,PAL.bois);
 S.ball(cx,oy-18,20,16,R,{d:.25});
 S.ball(cx+1,oy-15,12,10,PAL.cyan,{b:.25});S.ball(cx+1,oy-15,11,9,PAL.eau||PAL.cyan,{b:.1});   // le ventre de verre
 for(let i=0;i<5;i++){const a=fr*.8+i*1.3,x=cx+1+cos(a)*6,y=oy-15+sin(a*1.4)*4;S.rect(rond(x)-2,rond(y)-2,4,4,PAL.tofu.s[3],PAL.tofu.o);S.raw(rond(x)-1,rond(y)-1,NOIR);S.raw(rond(x)+1,rond(y)-1,NOIR)}
 for(let x=-19;x<=19;x++)if(S.has(cx+x,oy-6))S.raw(cx+x,oy-6,(x&3)?PAL.rouge.s[2]:PAL.or.s[3],R.o);
 for(const sd of[-1,1]){const hy=an==='peur'?oy-38:oy-16;S.seg(cx+sd*18,oy-22,cx+sd*22,hy,2,R,{b:-.08});S.ball(cx+sd*22,hy,2.6,2.6,R,{b:.12})}
 S.seg(cx-8,oy-32,cx-11,oy-39,1.4,PAL.os);S.seg(cx+8,oy-32,cx+11,oy-39,1.4,PAL.os);
 yeux(S,cx-4,oy-29,e,8,R.o);
 if(an==='tir'||an==='crache'||k>.6){S.ball(cx+1,oy-24,8,3.4,PAL.langue,{b:-.2});for(let i=-6;i<=7;i+=2)S.raw(cx+i,oy-27,PAL.os.s[4])}else for(let i=-8;i<=9;i++){S.raw(cx+i,oy-24+(i&1),NOIR,R.o);if(i&1)S.raw(cx+i,oy-25,PAL.os.s[3],R.o)}
 if(e===3){goutte(S,cx-22,oy-30);goutte(S,cx+23,oy-28)}return S.fin(ox,oy)}
// GÉRARD, ROI DES TOFUS : tofu géant, moustache, cape rouge, couronne, sceptre-baguette
function mkRoi(an,fr){const S=new Spr(64,60),ox=32,oy=54,R=PAL.tofu,K=PAL.kim1,O=PAL.or,{z,e,dos,k}=pose0(an,fr);
 if(dos){S.ball(ox,oy-10,24,9,K,{d:.2});S.ball(ox,oy-12,18,7,R,{b:.1});yeux(S,ox-5,oy-13,4,10,R.o);S.rect(ox+18,oy-16,8,4,O.s[3],O.o);return S.fin(ox,oy)}
 const b=oy-3-rond(z*.8),sq=k*.15,w=rond(15*(1+sq*.4)),h=rond(28*(1-sq*.5)),x0=ox-w,top=b-h;
 for(let y=top+6;y<b+2;y++){const q=(y-top)/(h+2),hw=w+3+q*6;for(let x=-hw;x<=hw;x++)S.px(ox+x-2,y,K.s[abs(x)>hw-2?0:y<top+9?3:2],K.o)}   // la cape
 for(const sd of[-1,1]){const up=an==='marche'&&((fr+(sd>0?2:0))&2)?3:0;S.rect(ox+sd*8-3,b-up,6,4+up,R.s[1],R.o)}
 for(let y=top;y<b;y++)for(let x=x0;x<x0+w*2;x++){const tp=y<top+5,rt=x>=x0+w*2-3;S.raw(x,y,tp?(rt?R.s[2]:R.s[3]):rt?R.s[1]:R.s[2],R.o)}
 yeux(S,ox-6,top+10,e,10,R.o);
 for(let i=-8;i<=8;i++){const yy=top+16+abs(i)*.25+(abs(i)>5?1:0);S.raw(ox+i,rond(yy),PAL.cheveu.s[1],R.o);S.raw(ox+i,rond(yy)+1,PAL.cheveu.s[2],R.o)}   // la moustache
 if(e===2||an==='tir')S.rect(ox-3,top+19,7,3,NOIR,R.o);
 for(let x=-9;x<=9;x++){S.px(ox+x,top-1,O.s[2],O.o);S.px(ox+x,top-2,O.s[3],O.o)}for(const x of[-9,-4,0,4,9]){S.rect(ox+x,top-6,2,4,O.s[3],O.o);S.raw(ox+x,top-7,O.s[4],O.o)}S.raw(ox,top-4,PAL.rouge.s[3]);   // couronne
 const sx=ox+w+4,sy=b-12-(an==='ant'?6:0);S.seg(sx,sy,sx+(an==='tir'?8:3),sy-16,.8,O,{b:.2});S.ball(sx+(an==='tir'?8:3),sy-17,2.4,2.4,PAL.cyan,{b:.3});   // sceptre
 if(e===3){goutte(S,x0-3,top+6);goutte(S,x0+w*2+3,top+8)}return S.fin(ox,oy)}
const VSPR={eclair:mkEclair,kami:mkKami,mammouth:mkMammouth,volant:mkVolant,rampant:mkRampant,glouton:mkGlouton,roi:mkRoi};
function vSpr(k,an,fr){return sp('v'+k+an+fr,()=>VSPR[k](an,fr))}
function vSprO(k,an,fr){return sp('vO'+k+an+fr,()=>{DOMB=1;const s=VSPR[k](an,fr);DOMB=0;return s})}
