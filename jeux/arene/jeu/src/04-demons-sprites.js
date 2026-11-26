// ====================================================================
// KAGÉ — 04 DÉMONS, DAME, GENS, BÊTES : images posées pixel par pixel
// Tout est dessiné tourné vers la droite ; l'affichage retourne au besoin.
// Chaque démon a les animations : marche, ant (prépare), tir, peur, dos (glissé).
// ====================================================================
const NOIR=hx('0c0a14'),BLANC=hx('ffffff');
let DOMB=0;   // 1 pendant qu'on dessine la version « chez eux » (Ombre) : yeux rouges allumés, plus gros, crocs
function yeux(S,x,y,e,dx,o){ // e : 1 normal, 2 fâché, 3 panique, 4 croix
 for(const ex of[x,x+dx]){
  if(DOMB&&e<3){const F=PAL.feu.s;S.raw(ex-1,y-1,NOIR,o);S.raw(ex,y-1,NOIR,o);S.raw(ex+1,y-1,e===2?NOIR:F[1],o);S.raw(ex-1,y,F[1],o);S.raw(ex,y,F[4],o);S.raw(ex+1,y,F[2],o);S.raw(ex-1,y+1,F[0],o);S.raw(ex,y+1,F[2],o);S.raw(ex+1,y+1,F[0],o)}
  else if(e===4){S.raw(ex,y,NOIR,o);S.raw(ex+1,y+1,NOIR,o);S.raw(ex-1,y-1,NOIR,o);S.raw(ex+1,y-1,NOIR,o);S.raw(ex-1,y+1,NOIR,o)}
  else if(e===3){S.raw(ex,y-1,BLANC,o);S.raw(ex+1,y-1,BLANC,o);S.raw(ex,y,BLANC,o);S.raw(ex+1,y,NOIR,o);S.raw(ex,y+1,BLANC,o);S.raw(ex+1,y+1,BLANC,o)}
  else if(e===2){S.raw(ex,y,PAL.feu.s[1],o);S.raw(ex+1,y,PAL.feu.s[3],o);S.raw(ex,y-1,NOIR,o)}
  else{S.raw(ex,y,NOIR,o);S.raw(ex,y+1,NOIR,o);S.raw(ex+1,y,BLANC,o)}}}
function goutte(S,x,y){S.raw(x,y,PAL.cyan.s[3],PAL.cyan.o);S.raw(x,y+1,PAL.cyan.s[2],PAL.cyan.o)}

// ---------- 0 : TOFU MAUDIT (clair) — cube de tofu à cornes, vient par paquets
function mkTofu(an,fr){const S=new Spr(24,24),ox=12,oy=20,R=PAL.tofu;let z=0,sq=0,e=1,dos=0;
 if(an==='marche'){z=[0,3,4,1][fr];sq=[.3,-.2,0,.2][fr]}else if(an==='ant'){sq=[.3,.45,.5][fr%3];e=2}else if(an==='tir'){z=5;sq=-.3;e=2}
 else if(an==='peur'){z=[0,2,0,2][fr];e=3}else if(an==='dos'){dos=1;e=4}
 const w=rond(6*(1+sq*.4)),h=rond(11*(1-sq*.5)),x0=ox-w,y1=oy-2-z,y0=y1-h;
 if(dos){S.rect(ox-4+(fr?1:0),y0-3,2,3,R.s[0],R.o);S.rect(ox+2-(fr?1:0),y0-3,2,3,R.s[0],R.o)}
 else{const ly=z>1?y1-1:oy-2;S.rect(ox-4,ly,2,z>1?3:2,R.s[0],R.o);S.rect(ox+2,ly,2,z>1?3:2,R.s[0],R.o)}
 for(let y=y0;y<y1;y++)for(let x=x0;x<x0+w*2;x++){const top=y<y0+3,rt=x>=x0+w*2-2;let c=top?(rt?R.s[2]:R.s[3]):rt?R.s[1]:(y===y1-1?R.s[1]:R.s[2]);if(!top&&hash(x,y+fr*0)<.08)c=R.s[1];S.raw(x,y,c,R.o)}
 if(!dos){S.rect(x0,y0-2,2,2,PAL.rouge.s[2],PAL.rouge.o);S.rect(x0+w*2-2,y0-2,2,2,PAL.rouge.s[2],PAL.rouge.o)}
 const fy=dos?y1-5:y0+5;yeux(S,ox-3,fy,e,4,R.o);
 if(e===3){S.rect(ox-1,fy+3,3,2,NOIR,R.o);goutte(S,x0-2,y0+2+(fr&1))}else if(e===2){for(let i=-2;i<=2;i++)S.raw(ox+i,fy+3+(i&1),NOIR,R.o)}else if(DOMB){S.rect(ox-3,fy+3,7,2,NOIR,R.o);S.raw(ox-2,fy+3,BLANC,R.o);S.raw(ox+2,fy+3,BLANC,R.o);S.raw(ox,fy+4,PAL.langue.s[2],R.o)}else S.rect(ox-1,fy+3,2,1,NOIR,R.o);
 return S.fin(ox,oy)}
// ---------- 1 : LAMPION (clair) — petite lanterne rouge qui crache des perles
function mkLampion(an,fr){const S=new Spr(28,32),ox=14,oy=27,R=PAL.lamp;let z=0,gon=0,e=1,b=0,dx=0,dos=0;
 if(an==='marche'){z=[0,2,3,1][fr]}else if(an==='ant'){gon=[1,2,3][fr%3];e=2}else if(an==='tir'){b=1;e=2;dx=fr?1:2}else if(an==='peur'){dx=fr&1?1:-1;e=3;b=1}else if(an==='dos'){dos=1;e=4}
 const cx=ox+dx,cy=oy-11-z;
 if(dos){S.ball(cx,oy-7,9,6.5,R,{d:.2});for(let j=-4;j<=4;j+=3)for(let i=-9;i<=9;i++)if(S.has(cx+i,oy-7+j))S.px(cx+i,oy-7+j,R.s[0]);
  S.seg(cx-3,oy-13,cx-4+(fr?1:-1),oy-17,.8,PAL.bois);S.seg(cx+3,oy-13,cx+4-(fr?1:-1),oy-17,.8,PAL.bois);yeux(S,cx-3,oy-7,4,4,R.o);return S.fin(ox,oy)}
 S.ball(cx-3,oy-1.5-(z>1?1:0),2,1.4,PAL.bois);S.ball(cx+3,oy-1.5-(z>1?1:0),2,1.4,PAL.bois);
 S.rect(cx-1,cy+8+gon*.3,2,3,PAL.or.s[2],PAL.or.o);                                   // gland
 S.ball(cx,cy,7+gon*.6,8+gon*.4,R,{d:.2,b:gon*.05});
 for(let j=-5;j<=5;j+=3)for(let i=-8;i<=8;i++)if(S.has(cx+i,cy+j))S.px(cx+i,cy+j+rond(i*i/40),R.s[0]);   // côtes de papier
 S.ball(cx,cy-8-gon*.3,4,1.6,PAL.bois,{b:.1});S.ball(cx,cy+8+gon*.3,3.4,1.4,PAL.bois);
 S.seg(cx+1,cy-9,cx+3,cy-13,.8,PAL.os);                                              // corne unique
 yeux(S,cx-2,cy-2,e,4,R.o);
 if(b){S.ball(cx+1,cy+3,3,2.2,PAL.feu,{b:.25});S.raw(cx,cy+2,PAL.feu.s[5]);S.raw(cx+1,cy+2,PAL.feu.s[5])}else if(DOMB)for(let i=-4;i<=5;i++){S.raw(cx+i,cy+3+(i&1),NOIR,R.o);S.raw(cx+i,cy+4-(i&1),BLANC,R.o);S.raw(cx+i,cy+5,NOIR,R.o)}else for(let i=-2;i<=3;i++)S.raw(cx+i,cy+3+(i&1),NOIR,R.o);
 if(e===3)goutte(S,cx-9,cy-5+(fr&1));
 return S.fin(ox,oy)}
// ---------- 2 : PÉBROC (sombre) — parapluie borgne à une jambe, tire en tournant
function mkPebroc(an,fr){const S=new Spr(34,38),ox=17,oy=33,R=PAL.pebroc;let z=0,ouv=0,e=1,inv=0,dos=0,rot_=0;
 if(an==='marche'){z=[0,3,5,2][fr]}else if(an==='ant'){ouv=[.3,.6,.9][fr%3];e=2}else if(an==='tir'){ouv=1;rot_=fr;e=2}else if(an==='peur'){inv=1;e=3;z=fr&1?2:0}else if(an==='dos'){dos=1;e=4}
 if(dos){S.seg(ox-10,oy-4,ox+8,oy-5,2.6,R,{d:.2});S.seg(ox+8,oy-5,ox+13,oy-6-(fr?2:0),1,PAL.peau);S.ball(ox+14,oy-7-(fr?2:0),2,1.2,PAL.bois);yeux(S,ox-3,oy-6,4,3,R.o);
  S.seg(ox-6,oy-2,ox-9,oy+1,.8,PAL.langue);return S.fin(ox,oy)}
 const base=oy-z;
 S.seg(ox,base-9,ox+(z>2?2:0),base-3,1,PAL.peau);S.ball(ox+1+(z>2?2:0),base-1.5,3,1.5,PAL.bois,{b:.1});   // la jambe et sa sandale
 const top=base-29,bot=base-9;
 if(inv){ // retourné par la peur, comme par un coup de vent
  S.seg(ox,top+6,ox,bot,1,PAL.bois);for(let y=top-2;y<top+9;y++){const k=(top+9-y)/11,hw=3+k*k*11;for(let x=-hw;x<=hw;x++){const st=flo((x+hw)/4)&1;S.px(ox+x,y,abs(x)>hw-1.5?R.s[4]:st?R.s[3]:R.s[2],R.o)}}
  S.ball(ox,bot-5,3.6,3.6,R,{b:.1});yeux(S,ox-1,bot-6,3,2,R.o);goutte(S,ox-7,bot-8+(fr&1));goutte(S,ox+6,bot-6-(fr&1));return S.fin(ox,oy)}
 if(ouv<.5){for(let y=top;y<bot;y++){const k=(y-top)/(bot-top),hw=1+k*(4+ouv*5);for(let x=-hw;x<=hw;x++){const st=flo((x+hw)/2.5)&1;S.px(ox+x,y,x>hw-1.5?R.s[1]:st?R.s[3]:R.s[2],R.o)}}
  S.rect(ox-1,top-3,2,3,PAL.bois.s[3],PAL.bois.o)}
 else{const hw=6+ouv*8,ch=5+ouv*2;S.seg(ox,top+ch,ox,bot,1,PAL.bois);
  for(let y=top-1;y<top+ch+2;y++){const k=(y-top+1)/(ch+3),w=hw*Math.sqrt(k);for(let x=-w;x<=w;x++){const st=flo((x+w+rot_*2.5)/5)&1;S.px(ox+x,y,y>top+ch?R.s[1]:st?R.s[4]:R.s[2],R.o)}}
  for(let i=-2;i<=2;i++)S.px(ox+i*hw/2.2,top+ch+2,R.s[5],R.o);S.rect(ox-1,top-3,2,2,PAL.or.s[3],PAL.or.o)}
 const ey=bot-8+ouv*3;S.ball(ox,ey,3.2,3,PAL.os,{b:.15});S.raw(ox,ey,e===2?PAL.feu.s[1]:NOIR);S.raw(ox+1,ey,e===2?PAL.feu.s[3]:NOIR);S.raw(ox,ey+1,NOIR);S.raw(ox+1,ey-1,BLANC);     // l'œil unique
 if(DOMB){const F=PAL.feu.s;S.raw(ox-1,ey,F[1]);S.raw(ox,ey,F[4]);S.raw(ox+1,ey,F[2]);S.raw(ox,ey+1,F[1]);S.raw(ox+1,ey+1,F[1]);S.raw(ox,ey-1,F[1]);S.raw(ox+2,ey,F[0])}
 S.seg(ox+1,ey+4,ox+3+(fr&1),ey+8,.9,PAL.langue,{b:.1});                              // la langue
 return S.fin(ox,oy)}
// ---------- 3 : GOULU (sombre) — gros ventre, grande gueule, charge et glisse
function mkGoulu(an,fr){const S=new Spr(44,42),ox=22,oy=36,R=PAL.goulu;let sw=0,lean=0,e=1,g=0,dos=0,bras=0,ft=0;
 if(an==='marche'){sw=[0,1,0,-1,0,1][fr];ft=fr}else if(an==='ant'){lean=-2-(fr&1);e=2;ft=fr*3}else if(an==='tir'){lean=4;e=2;g=1;ft=fr*3}else if(an==='crache'){g=2;e=2;lean=fr?2:0}
 else if(an==='peur'){e=3;g=3;bras=1;sw=fr&1?2:-2;ft=fr*3}else if(an==='dos'){dos=1;e=4}
 const cx=ox+sw+lean;
 if(dos){S.ball(ox,oy-9,14,9,R,{d:.25,b:.08});for(const sd of[-1,1]){S.seg(ox+sd*7,oy-16,ox+sd*9+(fr?sd:-sd),oy-23,1.8,R,{b:-.1});S.ball(ox+sd*9+(fr?sd:-sd),oy-24,2.6,1.8,PAL.bois)}
  for(let i=-7;i<=7;i++){S.px(ox+i,oy-8+(i&1),NOIR,R.o);if(i&1)S.px(ox+i,oy-9,PAL.os.s[3],R.o)}S.seg(ox+3,oy-6,ox+9,oy-1,1.4,PAL.langue);yeux(S,ox-5,oy-13,4,8,R.o);return S.fin(ox,oy)}
 for(const sd of[-1,1]){const up=((ft+(sd>0?3:0))%6)<3?1.6:0;S.ball(cx+sd*6-lean*.6,oy-2-up,3.6,2.2,PAL.bois,{b:-.05})}
 S.ball(cx,oy-15,13,12,R,{d:.25});S.ball(cx+2,oy-8,9,5,R,{b:.14,d:.25});
 for(const sd of[-1,1]){const hy=bras?oy-28+(fr&1)*2:oy-13;S.seg(cx+sd*12,oy-17,cx+sd*(bras?15:16),hy,1.6,R,{b:-.08});S.ball(cx+sd*(bras?15:16),hy,2,2,R,{b:.12})}
 S.seg(cx-6,oy-25,cx-9,oy-31,1.2,PAL.os);S.seg(cx+7,oy-25,cx+10,oy-31,1.2,PAL.os);    // cornes
 yeux(S,cx-3,oy-22,e,7,R.o);if(e===3){goutte(S,cx-13,oy-22+(fr&1));goutte(S,cx+14,oy-19-(fr&1))}
 // la gueule : fermée en dents de scie, ouverte en four
 if(g===0){for(let i=-9;i<=10;i++){S.px(cx+i,oy-13+(i&1),NOIR,R.o);if(i&1)S.px(cx+i,oy-14,PAL.os.s[3],R.o)}}
 else{const mh=g===2?7:g===3?4:5.5;S.ball(cx+1,oy-12,10,mh,PAL.langue,{b:-.3});S.ball(cx+2,oy-10,6,mh*.5,PAL.langue,{b:.1});
  for(let i=-8;i<=9;i+=2){if(S.has(cx+i,oy-12-mh+1.5))S.px(cx+i,oy-12-mh+1.5,PAL.os.s[3],R.o);if(S.has(cx+i+1,oy-12+mh-1.5))S.px(cx+i+1,oy-12+mh-1.5,PAL.os.s[3],R.o)}
  if(g===2){S.raw(cx+2,oy-13,PAL.violet.s[3]);S.raw(cx+3,oy-12,PAL.violet.s[4])}}
 for(let i=-10;i<=10;i++)if(S.has(cx+i,oy-5)&&(i&3))S.px(cx+i,oy-5,PAL.kim1.s[1],R.o);     // le pagne
 return S.fin(ox,oy)}
// ---------- 4 : CLOCHE (claire) — cloche de bronze grognon, tourelle à spirales
function mkCloche(an,fr){const S=new Spr(34,38),ox=17,oy=33,R=PAL.bronze;let tilt=0,e=1,bat=0,dos=0,dx=0;
 if(an==='marche'){tilt=[-1,0,1,0][fr];bat=[-1,0,1,0][fr]}else if(an==='ant'){tilt=-2-fr%3;e=2}else if(an==='tir'){tilt=fr?2:3;bat=fr?3:-3;e=2}else if(an==='peur'){dx=fr&1?1:-1;e=3;bat=fr&1?2:-2}else if(an==='dos'){dos=1;e=4}
 if(dos){S.ball(ox-1,oy-7,11,7,R,{d:.25});S.ball(ox+10,oy-7,3,7,R,{b:-.15});S.ball(ox+12,oy-5+(fr?1:-1),2.4,2.4,PAL.gris,{b:.1});yeux(S,ox-5,oy-9,4,5,R.o);S.rect(ox-12,oy-8,2,3,R.s[3],R.o);return S.fin(ox,oy)}
 const cx=ox+dx+tilt*.5,top=oy-28;
 S.ball(cx-4,oy-1.5,2.2,1.4,PAL.gris);S.ball(cx+4,oy-1.5,2.2,1.4,PAL.gris);
 S.ball(cx+bat,oy-4,2.6,2.6,PAL.gris,{b:.15});                                        // le battant
 for(let y=top;y<oy-4;y++){const k=(y-top)/(oy-4-top),hw=k<.25?5+Math.sqrt(k/.25)*4.5:9.5+(k>.82?(k-.82)*14:0),sx=tilt*(1-k)*.8;
  for(let x=-hw;x<=hw;x++){const l=.55-x/hw*.34-(k-.3)*.2;S.px(cx+sx+x,y,k>.86?R.s[l>.5?3:1]:S.sh(R,l,x|0,y,.25),R.o)}}
 S.ball(cx+tilt*.8,top-1.5,2.6,2,R,{b:.1});S.raw(cx+tilt*.8,top-2,NOIR);
 for(let x=-9;x<=9;x++)if(S.has(cx+x,oy-12))S.px(cx+x,oy-12,R.s[(x&1)?0:4],R.o);
 yeux(S,cx-3+tilt*.4,oy-21,e,5,R.o);
 if(e===3){S.rect(cx-1,oy-17,3,3,NOIR,R.o);goutte(S,cx-11,oy-24+(fr&1))}else for(let i=-3;i<=3;i++)S.raw(cx+i,oy-17+(abs(i)>1?1:0),NOIR,R.o);
 if(an==='tir')for(const sd of[-1,1]){S.raw(cx+sd*13,oy-14,PAL.or.s[3]);S.raw(cx+sd*14,oy-18,PAL.or.s[3]);S.raw(cx+sd*14,oy-10,PAL.or.s[2])}
 return S.fin(ox,oy)}
const DEMS=[mkTofu,mkLampion,mkPebroc,mkGoulu,mkCloche];
const DANIM={marche:[4,4,4,6,4],ant:[3,3,3,4,3],tir:[1,2,4,2,2],crache:[0,0,0,2,0],peur:[4,4,2,4,4],dos:[2,2,2,2,2]};
function demSpr(ty,an,fr){return sp('d'+ty+an+fr,()=>DEMS[ty](an,fr))}
function demSprO(ty,an,fr){return sp('dO'+ty+an+fr,()=>{DOMB=1;const s=DEMS[ty](an,fr);DOMB=0;return s})}

// ---------- LA DAME AUX MILLE LANTERNES : kimono en cloche, tête-lanterne à œil unique
// ph : 0 sereine, 1 le ventre s'ouvre en seconde gueule, 2 en feu, elle retrousse sa robe et court
function mkDame(ph,an,fr,seul){const S=new Spr(132,140),ox=66,oy=128,R=PAL.dame,O=PAL.or,Pp=PAL.papier;
 let sw=0,br=0,aL=[-30,-40],aR=[30,-40],bouche=0,oeil=0,leve=0,jb=0,ecr=0;
 if(an==='attente'){sw=[0,1,0,-1][fr];br=[0,1,1,0][fr]}
 else if(an==='ant'){const k=[.4,.8,1][fr];aL=[-34,-52-k*26];aR=[34,-52-k*26];br=k*2;oeil=1}
 else if(an==='tir'){aL=[-46,-60];aR=[46,-60];bouche=1;oeil=1;sw=fr?1:-1}
 else if(an==='mal'){sw=fr?3:-3;oeil=2;bouche=1;aL=[-38,-64];aR=[38,-60]}
 else if(an==='course'){leve=11;jb=fr;sw=[2,0,-2,0][fr];aL=[-40,-70-(fr&1)*6];aR=[40,-76+(fr&1)*6];bouche=1;oeil=2}
 else if(an==='mort'){ecr=fr/5;oeil=2;bouche=1;sw=fr&1?2:-2}
 const cx=ox+sw,hem=oy-leve,H=1-ecr*.6;
 if(leve)for(const sd of[-1,1]){const k=(jb+(sd>0?2:0))%4,lx=cx+sd*9+[0,4,0,-4][k],ly=oy-[0,6,0,3][k];S.seg(cx+sd*8,hem-4,lx,ly-2,1.4,PAL.paille);S.seg(lx,ly-2,lx+4,ly,1,PAL.paille);S.seg(lx,ly-2,lx-3,ly,1,PAL.paille)}
 // la robe : trois volants
 S.ball(cx,hem-14*H,38,16*H,R,{d:.25,b:-.12});S.ball(cx,hem-25*H,32,18*H,R,{d:.25,b:-.04});S.ball(cx,hem-41*H,25,22*H,R,{d:.2});
 for(let i=-36;i<=36;i++){const yy=hem-3*H-Math.sqrt(max(0,1-(i/38)*(i/38)))*9*H+2;if(S.has(cx+i,yy))S.px(cx+i,yy,O.s[(i&3)===0?3:1],R.o)}
 for(let i=0;i<10;i++){const px=cx-29+i*6.5,py=hem-17*H-((i*5)%9)*H;if(S.has(px,py)&&S.has(px+1,py+1)){S.px(px,py,O.s[3],R.o);S.px(px,py+1,O.s[2],R.o);S.px(px+1,py,O.s[2],R.o);S.px(px+1,py+1,O.s[1],R.o);S.px(px,py-1,O.s[0],R.o)}}
 // phase 1+ : le ventre s'ouvre en seconde gueule
 if(ph>=1&&ecr<.5){const my=hem-30*H,o=ph===2?5:3+(fr&1);S.ball(cx,my,17,o,PAL.langue,{b:-.3});for(let i=-15;i<=15;i+=3){if(S.has(cx+i,my-o+1.5)){S.px(cx+i,my-o+1.5,PAL.os.s[3],R.o);S.px(cx+i,my-o+2.5,PAL.os.s[2],R.o)}if(S.has(cx+i+1,my+o-1.5))S.px(cx+i+1,my+o-1.5,PAL.os.s[3],R.o)}
  S.seg(cx+2,my+1,cx+6+(fr&1)*2,my+o+5,1.6,PAL.langue,{b:.15})}
 // buste, ceinture dorée, col
 S.seg(cx,hem-52*H,cx,hem-68*H,13,R,{d:.2,b:.04});
 for(let i=-14;i<=14;i++)for(let j=0;j<5;j++)if(S.has(cx+i,hem-54*H+j))S.px(cx+i,hem-54*H+j,O.s[j===0?3:j===4?0:((i+j)&3)?2:1],O.o);
 for(let j=0;j<9;j++){S.px(cx-j*.8,hem-76*H+j,Pp.s[3],R.o);S.px(cx+j*.8,hem-76*H+j,Pp.s[2],R.o)}
 // manches et mains griffues
 if(seul){S.c.fill(0);S.o.fill(0)}
 for(const[sd,arm]of[[-1,aL],[1,aR]]){const sx=cx+sd*13,sy=hem-70*H,ax=cx+arm[0],ay=hem+arm[1]*H;
  if(seul&&sd!==seul)continue;if(!seul&&(sd<0?ph>=1:ph>=2)){S.ball(sx+sd*3,sy+2,5.5,5,PAL.sang,{b:.15});S.ball(sx+sd*5,sy+1,2,2,PAL.os,{b:.3});S.raw(sx+sd*3,sy+6,PAL.sang.s[2]);S.raw(sx+sd*3,sy+7,PAL.sang.s[1]);continue}   // moignon
  S.seg(sx,sy,ax,ay,6,R,{d:.2,b:-.05});S.ball(ax-sd*2,ay+6,8,6,R,{b:-.12,d:.2});
  S.ball(ax+sd*2,ay-2,3.4,3,Pp,{b:-.1});for(let k=-1;k<=1;k++)S.seg(ax+sd*3,ay-2+k*2,ax+sd*8,ay-4+k*3,.7,PAL.os)}
 if(seul)return S.fin(ox,oy);
 // la tête : énorme lanterne de papier fêlée
 const hy=hem-93*H-br,hrx=19,hry=17*H+1;
 S.ball(cx,hy-hry-3,13,7,PAL.cheveu,{b:.05});S.ball(cx,hy-hry-9,6.5,5,PAL.cheveu,{b:.1});S.seg(cx-17,hy-hry-9,cx+17,hy-hry-2,.8,O,{b:.2});S.seg(cx-16,hy-hry-1,cx+16,hy-hry-10,.8,O,{b:.2});
 S.ball(cx,hy,hrx,hry,Pp,{d:.15,b:ph===2?.12:-.04});
 for(let j=-12;j<=12;j+=5)for(let i=-hrx;i<=hrx;i++){const yy=hy+j+rond(i*i/110);if(S.has(cx+i,yy))S.px(cx+i,yy,Pp.s[0])}
 S.ball(cx,hy-hry+1,9,2.4,PAL.bois,{b:.05});S.ball(cx,hy+hry-1,8,2.2,PAL.bois);
 for(let i=0;i<9;i++)S.px(cx+11-i*.6+((i*7)&1),hy-13+i*1.6,NOIR);                     // la fêlure
 const ey=hy-3,er=oeil===2?8:6.5;S.ball(cx,ey,8,er,PAL.os,{b:.22});S.ball(cx,ey+1,oeil===2?2.6:3.8,oeil===2?2.6:3.8,(oeil||DOMB)?PAL.feu:O,{b:.1});S.rect(cx-1,ey-1,2,oeil===2?3:5,NOIR);S.raw(cx+2,ey-2,BLANC);
 if(oeil===0)for(let i=-8;i<=8;i++)for(let j=0;j<3;j++)if(S.has(cx+i,ey-er+j+1))S.px(cx+i,ey-er+j+1,Pp.s[1],Pp.o);          // paupière lourde
 for(let i=-11;i<=11;i++){const yy=hy+10-rond(abs(i)*.3);S.px(cx+i,yy,NOIR);if(bouche){S.px(cx+i,yy+1,PAL.langue.s[0]);S.px(cx+i,yy+2,PAL.langue.s[1]);S.px(cx+i,yy+3,NOIR)}if((i&1)===0)S.px(cx+i,yy+(bouche?1:1),PAL.os.s[4])}
 if(ph===2)for(let i=0;i<6;i++)S.px(cx-8+i*3.2,hy-hry+3+(i&1),PAL.feu.s[2+(i&1)]);
 return S.fin(ox,oy)}
function dameSpr(ph,an,fr){return sp('D'+ph+an+fr,()=>mkDame(ph,an,fr))}
function dameSprO(ph,an,fr){return sp('DO'+ph+an+fr,()=>{DOMB=1;const s=mkDame(ph,an,fr);DOMB=0;return s})}
// le bras qu'elle perd en changeant de phase (sd -1 gauche, +1 droit), seul sur sa toile : il part en morceau
function brasDame(sd){return sp('Db'+sd,()=>{const s=mkDame(0,'attente',0,sd),bb=boite(s);s.ox=rond((bb.x0+bb.x1)/2);s.oy=rond((bb.y0+bb.y1)/2);return s})}

// ---------- GENS DU QUARTIER (tournés vers la droite)
// v : 0 dame à l'ombrelle, 1 homme au chapeau de paille, 2 gamin, 3 vieux à la canne, 4 porteur, 5 Mamie Tsuru, 6 le marchand, 7 le cuisinier
const CIVK=['kim1','kim2','kim3','kim4','kim5','kim4','kim5','kim2'];
function mkCivil(v,an,fr){const S=new Spr(34,44),ox=17,oy=38,K=PAL[CIVK[v]],sc=v===2?.75:v===5?.82:1,gros=v===6?1.5:1;
 let st=0,bob=0,bras=0;if(an==='marche'){st=[1,0,-1,0][fr];bob=fr&1}else if(an==='attente'){bob=fr}else if(an==='parle'){bras=1+fr;bob=fr}
 S.k=sc;S.kx=ox;S.ky=oy;
 const by=oy-17+bob*.6;
 if(v!==7){S.ball(ox-1.5+st*2,oy-1.3,2,1.3,PAL.bois);S.ball(ox+1.5-st*2,oy-1.3,2,1.3,PAL.bois)}
 if(v===6){S.ball(ox-7,by+2,6.5,8,PAL.paille,{d:.25,b:-.1});S.ball(ox-8,by-7,4,3,PAL.kim1);S.seg(ox-10,by-4,ox-10,by-22,.7,PAL.bois);S.ball(ox-10,by-23,2.6,3,PAL.lamp,{b:.15});S.raw(ox-4,by+6,PAL.or.s[3]);S.raw(ox-11,by+3,PAL.acier.s[4])}
 if(v===4){S.seg(ox-12,by-2,ox+12,by-4,.7,PAL.bois);S.ball(ox-12,by+3,3.4,3.4,PAL.paille,{d:.2});S.ball(ox+12,by+1,3.4,3.4,PAL.paille,{d:.2})}
 S.seg(ox,oy-4,ox,by,4.4*gros,K,{d:.2});S.ball(ox,oy-4,5*gros,2.6,K,{b:-.1});
 for(let i=-6;i<=6;i++)if(S.has(ox+i,by+4)&&S.has(ox+i,by+5)){S.px(ox+i,by+4,PAL.or.s[v&1?2:1],K.o);S.px(ox+i,by+5,PAL.or.s[0],K.o)}
 const hx_=ox+3.6*gros+(bras?1:st),hy_=bras?by-2-bras*2:by+3+abs(st);S.seg(ox+2,by-2,hx_,hy_,1.3,K,{b:.08});S.ball(hx_,hy_,1.3,1.3,PAL.peau);
 if(v===3||v===5){S.seg(hx_+1,hy_,hx_+2,oy-1,.6,PAL.bois)}
 if(v===7){S.seg(hx_,hy_,hx_+3,hy_+5,.6,PAL.bois)}
 const hy=by-7;S.ball(ox+.5,hy,3.7,3.6,PAL.peau);
 const HC=v===3||v===5?PAL.chevG:PAL.cheveu;S.ball(ox-.8,hy-1.6,3.8,2.6,HC,{b:.05});
 if(v===0||v===5)S.ball(ox-1,hy-4.4,2.2,1.8,HC,{b:.1});
 if(v===7)for(let i=-3;i<=4;i++)S.px(ox+i,hy-1.5,BLANC,HC.o);
 S.raw(rond(S.T(ox+2.4,hy+.4)[0]),rond(S.T(ox+2.4,hy+.4)[1]),NOIR);
 if(v===5){S.raw(rond(S.T(ox+3,hy+.4)[0]),rond(S.T(ox+3,hy+.4)[1])-1,PAL.acier.s[4])}
 if(v===1||v===6||v===4){for(let j=0;j<4;j++)for(let i=-2-j*1.6;i<=2+j*1.6;i++)S.px(ox+.5+i,hy-6+j,PAL.paille.s[i<0?3:j===3?1:2],PAL.paille.o)}
 if(v===0){S.seg(ox+4,by,ox+4,hy-9,.6,PAL.bois);for(let j=0;j<5;j++){const w=4+j*2.4;for(let i=-w;i<=w;i++)S.px(ox+4+i,hy-13+j,(flo((i+w)/3)&1)?PAL.rouge.s[2]:PAL.rouge.s[3],PAL.rouge.o)}}
 return S.fin(ox,oy)}
function civSpr(v,an,fr){return sp('c'+v+an+fr,()=>mkCivil(v,an,fr))}

// ---------- BÊTES
function mkChat(col,an,fr){const S=new Spr(20,16),ox=10,oy=13,R=PAL[['chatN','chatR','chatB'][col]];
 if(an==='assis'){S.ball(ox,oy-4,3,3.6,R,{d:.15});S.ball(ox+1,oy-9,2.6,2.3,R,{b:.08});S.raw(ox-1,oy-12,R.s[1],R.o);S.raw(ox+3,oy-12,R.s[1],R.o);S.raw(ox+1,oy-9,PAL.vert.s[4]);S.raw(ox+3,oy-9,PAL.vert.s[4]);
  S.seg(ox-3,oy-2,ox-6,oy-2-[0,1,2,1][fr],.7,R,{b:.1});return S.fin(ox,oy)}
 const k=fr%4,ly=[0,1,0,1][k];S.ball(ox,oy-4-(an==='fuite'&&(k&1)?1:0),4.4,2.4,R,{d:.15});S.ball(ox+5,oy-6,2.4,2.2,R,{b:.08});S.raw(ox+4,oy-9,R.s[1],R.o);S.raw(ox+7,oy-9,R.s[1],R.o);S.raw(ox+6,oy-6,PAL.vert.s[4]);
 S.rect(ox-3+ly,oy-2,1,2,R.s[0],R.o);S.rect(ox-1-ly,oy-2,1,2,R.s[0],R.o);S.rect(ox+2+ly,oy-2,1,2,R.s[0],R.o);S.rect(ox+4-ly,oy-2,1,2,R.s[0],R.o);
 S.seg(ox-4,oy-5,ox-7,oy-8-(k&1),.7,R,{b:.1});return S.fin(ox,oy)}
function chatSpr(col,an,fr){return sp('ch'+col+an+fr,()=>mkChat(col,an,fr))}
function mkOiseau(an,fr){const S=new Spr(12,10),ox=6,oy=8,R=PAL.bois;
 if(an==='vol'){S.ball(ox,oy-3,2.2,1.4,R,{b:.1});if(fr){S.seg(ox-1,oy-3,ox-4,oy-6,.6,R);S.seg(ox+1,oy-3,ox+4,oy-6,.6,R)}else{S.seg(ox-1,oy-3,ox-4,oy-1,.6,R);S.seg(ox+1,oy-3,ox+4,oy-1,.6,R)}}
 else{S.ball(ox,oy-2,2.2,1.6,R,{b:.1});S.ball(ox+2,oy-3.5+(fr?1.5:0),1.3,1.2,R,{b:.2});S.raw(ox+4,oy-3+(fr?2:0),PAL.or.s[3]);S.raw(ox-3,oy-3,R.s[1])}
 return S.fin(ox,oy)}
function mkRat(fr){const S=new Spr(14,8),ox=7,oy=7,R=PAL.gris;S.ball(ox,oy-2.4,3.4,1.8,R,{b:-.05});S.ball(ox+3.4,oy-2,1.6,1.3,R,{b:.05});S.raw(ox+5,oy-2,PAL.langue.s[3]);S.raw(ox+3,oy-4,R.s[2]);
 S.seg(ox-3,oy-2,ox-6,oy-2-(fr?1:0),.5,PAL.langue);S.raw(ox-2+fr,oy-1,R.s[0]);S.raw(ox+2-fr,oy-1,R.s[0]);return S.fin(ox,oy)}
