// ====================================================================
// KAGÉ — 08 EFFETS : réserves d'objets réutilisés (aucune allocation par image)
// particules, morceaux de démon, sang qui reste au sol, empreintes, chiffres, anneaux, bulles.
// LE SANG (seuls les démons saignent) : il gicle en gerbes orientées par le coup,
// retombe, tache le sol, les murs et les objets proches. Tout ce qui tache est
// peint une fois dans le sol (SOL, toile fixe de la carte entière : la mémoire ne
// grandit pas) ou dans une copie de l'objet (48 objets au plus). La maille HUM
// (8 px) retient où c'est mouillé : on y glisse, on y laisse des empreintes.
// ====================================================================
// partie principale (29/11, « beaucoup trop fouillis ») : moins de gouttes en vol, débris qui disparaissent vite
function KM(){return G&&!G.mode?.45:1}
function reserve(n,f){const a=[];for(let i=0;i<n;i++)a.push(f());return a}
// k : 'sang','etin' (étincelle lumineuse),'fum','douille','feuille','braise','eclab' (éclaboussure de pluie),'esprit','conf','fusee','vomi','larme'
const PART=reserve(1400,()=>({k:'',x:0,y:0,z:0,vx:0,vy:0,vz:0,vie:0,max:1,c:'#fff',t:1,g:0}));let pI=0;
function part(k,x,y,z,vx,vy,vz,vie,c,t,g){let p=null;for(let i=0;i<40;i++){const q=PART[pI=(pI+1)%PART.length];if(q.vie<=0){p=q;break}}if(!p)p=PART[pI];
 p.k=k;p.x=x;p.y=y;p.z=z;p.vx=vx;p.vy=vy;p.vz=vz;p.vie=p.max=vie;p.c=c;p.t=t||1;p.g=g||0;return p}
// ---------- morceaux : têtes, bras, yeux, tripes, moitiés. Ils volent, roulent, rebondissent,
// restent au sol un moment (le héros shoote dedans), puis sont peints dans le sol pour de bon.
// tour 4 : en partie, débris 5 s (au lieu de 7) et 40 au plus (au lieu de 56), posés au sol à 22 % : le sol de la rue ne garde plus des éclats de la taille d'une balle
const MORC=reserve(140,()=>({x:0,y:0,z:0,vx:0,vy:0,vz:0,s:null,vie:0,rb:0,rot:0,vr:0,repos:0,sg:0,but:0}));let mI=0;
function morceau(s,x,y,z,vx,vy,vz,vr,sg){const pp=G&&!G.mode,m=MORC[mI=(mI+1)%(pp?40:MORC.length)];if(m.vie>0)poseMorceau(m);m.s=s;m.pk=MPK;m.pi=mI*7+3;m.couche=0;m.x=x;m.y=y;m.z=z;m.vx=vx;m.vy=vy;m.vz=vz;m.vie=pp?5:24;m.rb=0;
 m.rot=0;m.vr=vr===undefined?rvr(-14,14):vr;m.repos=0;m.sg=sg===undefined?(rv()<.6?1:0):sg;m.but=0;if(G)G.sang+=.12;return m}
function angMorc(m){return rond(m.rot/(PI/4))*(PI/4)}
function imgMorc(m){return tourne(m.s,rond(m.rot/(PI/4)))}
function poseMorceau(m){if(m.pk&&PON()&&solide(m.x,m.y)!==1&&pPoseMorceau(m)){m.vie=0;return}if(solide(m.x,m.y)!==1){const s=imgMorc(m);if(G&&(G.mode==='maree'||!G.mode)){solx.globalAlpha=.22;solx.drawImage(variant(s,'s'),rond(m.x-s.ox),rond(m.y-s.oy));solx.globalAlpha=1}else solx.drawImage(s.c,rond(m.x-s.ox),rond(m.y-s.oy))}m.vie=0}   // Marée : les restes peints en ombre, pour qu'on distingue la foule vivante
const NUMS=reserve(48,()=>({x:0,y:0,t:'',c:'#fff',s:1,vie:0,max:1,vy:0}));let nI=0;
function chiffre(x,y,t,c,s,d){const j=rr(-3,3);if(SANSB)return;t=String(t);
 if(G&&!G.mode){let nb=0,vieux=null;for(const q of NUMS){if(q.vie<=0)continue;if(q.t===t&&abs(q.x-x)<40&&abs(q.y-y)<30){q.vie=q.max;return}nb++;if(!vieux||q.vie<vieux.vie)vieux=q}if(nb>=6&&vieux)vieux.vie=0;
  for(let k=0;k<4;k++){let gene=false;for(const q of NUMS)if(q.vie>0&&abs(q.x-x)<48&&abs(q.y-y)<9){gene=true;break}if(!gene)break;y-=10}}   // les textes empilés au même endroit se rangent en colonne au lieu de se chevaucher
 const n=NUMS[nI=(nI+1)%NUMS.length];n.x=x+j;n.y=y;n.t=String(t);n.c=c||'#ffffff';n.s=s||1;n.vie=n.max=d||.7;n.vy=-26}
const ANN=reserve(30,()=>({x:0,y:0,r0:0,r1:0,c:'#fff',vie:0,max:1}));let aI=0;
function anneau(x,y,r0,r1,c,d){const a=ANN[aI=(aI+1)%ANN.length];a.x=x;a.y=y;a.r0=r0;a.r1=r1;a.c=c;a.vie=a.max=d||.35}
const BULLES=reserve(14,()=>({o:null,t:'',vie:0,dy:0}));let bI=0;
function bulle(o,t,d,dy){if(SANSB)return;if(G&&!G.mode){const pri=o===G.h||o.elite||o.ty>=8||o===G.mini;for(const b of BULLES)if(b.vie>0&&b.o!==o){if(!pri)return;b.vie=0}}   // une seule bulle à l'écran (29/11 : « beaucoup trop fouillis »)
 for(const b of BULLES)if(b.vie>0&&b.o===o){b.t=t;b.vie=d||1.6;return}const b=BULLES[bI=(bI+1)%BULLES.length];b.o=o;b.t=t;b.vie=d||1.6;b.dy=dy||0}
// ---------- le sang
const SGC=Q.get('braise')!=='0'&&Q.get('pixel')!=='1'?['#1c0a0c','#34100f','#4a1818','#5a1e1c','#6a2420']:PAL.sang.css;   // 09/12 : sang au sol brun-bordeaux, sombre et désaturé (jamais le rouge vif des losanges) ; ?braise=0 rend l'ancien   // 0 contour presque noir, 1..4 du sombre au vif
const HMW=PW>>3,HUM=new Uint8Array(HMW*(PH>>3));
function humide(x,y){x|=0;y|=0;return x<0||y<0||x>=PW||y>=PH?0:HUM[(y>>3)*HMW+(x>>3)]}
function mouille(x,y,v){x|=0;y|=0;if(x<0||y<0||x>=PW||y>=PH)return;const i=(y>>3)*HMW+(x>>3);HUM[i]=min(255,HUM[i]+v)}
// 09/12 (tour 3) : couverture de sang plafonnée. SGD compte les pixels peints par case de 8 px ; une case pleine (≈ 5 % en essai, 25 % en partie) ne reçoit plus rien.
// solEstompe (3 fois par seconde de jeu) : si la zone autour du héros est trop couverte, le calque des marques pâlit, et le sol sous le héros reste lisible.
// Affichage seul : les tirages rv() de tache() sont faits exactement comme avant, HUM et sangT (la glisse) ne changent pas.
const SGD=new Uint8Array(HMW*(PH>>3));
function solEstompe(){const h=G&&G.h;if(!h||!solx)return;
 if(!solx._garde){solx._garde=1;const f=solx.fillRect.bind(solx);   // toutes les sources de sang (taches, traînées, gouttes qui tombent) peignent par petits fillRect : on les compte ici
  solx.fillRect=function(x,y,w,hh){if(w*hh<=12&&solx.globalCompositeOperation==='source-over'){const k=(y>>3)*HMW+(x>>3);if(SGD[k]>=(G&&G.mode?3:16))return;SGD[k]+=w*hh}f(x,y,w,hh)}}const R=PH>>3,x0=max(0,(h.x-300)>>3),x1=min(HMW-1,(h.x+300)>>3),y0=max(0,(h.y-180)>>3),y1=min(R-1,(h.y+180)>>3);let s=0,n=0;
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){s+=SGD[y*HMW+x];n++}
 const a=clamp((s/(n||1)-.8)*.1,0,.25);solx.globalCompositeOperation='destination-out';
 if(a>.004){solx.fillStyle='rgba(0,0,0,'+a.toFixed(3)+')';solx.fillRect(x0*8,y0*8,(x1-x0+1)*8,(y1-y0+1)*8);const k=1-a*1.2;for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*HMW+x;SGD[i]=SGD[i]*k}}
 {const cx=h.x>>3,cy=h.y>>3;let l=0,m=0;for(let y=max(0,cy-4);y<=min(R-1,cy+4);y++)for(let x=max(0,cx-5);x<=min(HMW-1,cx+5);x++){l+=SGD[y*HMW+x];m++}
  if(l/(m||1)>2){const g=solx.createRadialGradient(h.x,h.y-4,6,h.x,h.y-4,46);g.addColorStop(0,'rgba(0,0,0,.3)');g.addColorStop(1,'rgba(0,0,0,0)');solx.fillStyle=g;solx.fillRect(h.x-46,h.y-50,92,92);
   for(let y=max(0,cy-4);y<=min(R-1,cy+4);y++)for(let x=max(0,cx-5);x<=min(HMW-1,cx+5);x++){const i=y*HMW+x;SGD[i]=SGD[i]*.75}}}
 solx.globalCompositeOperation='source-over'}
function tache(x,y,r){if(x<2||y<2||x>PW-2||y>PH-2)return;if(!SANG)r*=.75;const n=flo(r*r*(G&&!G.mode?1.1:1.6))+2;
 for(let i=0;i<n;i++){const a=rv()*TAU,d=rv()*rv()*r,px=rond(x+cos(a)*d*1.3),py=rond(y+sin(a)*d*.8),t=solide(px,py);if(t===1&&solide(px,py+TU)===1)continue;
  solx.fillStyle=SGC[G&&!G.mode?(d<r*.25?3:2):d<r*.4?3:rv()<.3?4:2];solx.fillRect(px,py,d<r*.3&&rv()<.5?2:1,1)}
 mouille(x,y,r*24);if(r>3){mouille(x-8,y,r*10);mouille(x+8,y,r*10);mouille(x,y-8,r*8);mouille(x,y+8,r*8)}
 const i=(y>>4)*MW+(x>>4);if(sangT[i]<250)sangT[i]+=r>3?3:1}
// une goutte qui arrive vite au sol s'étire en traînée dans le sens de sa course
function trainee(x,y,vx,vy,n,c){const v=hyp(vx,vy)||1,ux=vx/v,uy=vy/v;for(let i=0;i<n;i++){const px=rond(x+ux*i),py=rond(y+uy*i*.8);if(solide(px,py)===1)break;solx.fillStyle=c||SGC[i>n-3?3:2];solx.fillRect(px,py,1,1)}
 solx.fillStyle=SGC[3];solx.fillRect(rond(x+ux*n),rond(y+uy*n*.8),2,1);mouille(x,y,14)}
// une goutte qui frappe un mur : tache à la hauteur de l'impact, puis elle coule
function murTache(x,y,r){const px=rond(x),py=rond(y),ex=ENVC?ENVC.getContext('2d'):solx;   // le mur d'os de l'Ombre garde la tache lui aussi
 for(let i=0;i<r*3;i++){const c=SGC[rv()<.5?3:2],a=px+rond(rvr(-r,r)),b=py+rond(rvr(-r,r)*.7);solx.fillStyle=c;solx.fillRect(a,b,1,1);ex.fillStyle=c;ex.fillRect(a,b,1,1)}
 const L=2+flo(rv()*6*r);for(let j=0;j<L;j++){const c=SGC[j>L-2?3:2];solx.fillStyle=c;solx.fillRect(px,py+j,1,1);ex.fillStyle=c;ex.fillRect(px,py+j,1,1)}}
// objets du décor (tonneaux, caisses, pots…) : la première goutte leur donne leur propre copie, puis on peint dessus
let PROPG=null,nPropS=0;
function propSous(x,y){if(!PROPG){PROPG=new Int16Array(MW*MH);props.forEach((o,i)=>{if(!o.s||o.s.c.height>70)return;const w=o.s.c.width>>1;for(let xx=(o.x-w)>>4;xx<=(o.x+w)>>4;xx++){const j=(o.y>>4)*MW+xx;if(xx>=0&&xx<MW)PROPG[j]=i+1}})}
 const tx=x>>4,ty=y>>4;if(tx<0||ty<0||tx>=MW||ty>=MH)return null;const i=PROPG[ty*MW+tx];return i?props[i-1]:null}
function tacheProp(o,x,y,r){if(!o.sg){if(nPropS>=48)return false;const c=mkCv(o.s.c.width,o.s.c.height);c.getContext('2d').drawImage(o.s.c,0,0);o.s0=o.s;o.s={c,ox:o.s.ox,oy:o.s.oy};o.sg=c.getContext('2d');nPropS++}
 const g=o.sg,px=rond(x-o.x+o.s.ox),py=rond(y-o.y+o.s.oy);g.globalCompositeOperation='source-atop';
 for(let i=0;i<r*3;i++){g.fillStyle=SGC[rv()<.5?3:4];g.fillRect(px+rond(rvr(-r,r)),py+rond(rvr(-r,r)*.7),1,1)}const L=1+flo(rv()*4);g.fillStyle=SGC[2];g.fillRect(px,py,1,L);
 g.globalCompositeOperation='source-over';
 if(o.so){if(!o.sgo){const c=mkCv(o.so.c.width,o.so.c.height);o.sgo=c.getContext('2d');o.sgo.drawImage(o.so.c,0,0);o.so={c,ox:o.so.ox,oy:o.so.oy}}   // sa version de l'Ombre se tache aussi
  const q=o.sgo;q.globalCompositeOperation='source-atop';q.fillStyle=SGC[3];q.fillRect(px+3,py+3,2,1);q.fillStyle=SGC[2];q.fillRect(px+3,py+4,1,L);q.globalCompositeOperation='source-over'}
 if(o.pd)pdTache(o);   // meuble peint : les taches passent sur son image (15-decor.js)
 return true}
function compteSang(n){if(G)G.sang+=n*.04}
// gouttes dans toutes les directions, un peu poussées par (dx,dy)
function sang(x,y,z,n,f,dx,dy){n=Math.ceil(n*KS*KM());compteSang(n);for(let i=0;i<n;i++){const a=rv()*TAU,v=rvr(.3,1)*f;part('sang',x,y,z,cos(a)*v+(dx||0)*f*.6,sin(a)*v*.7+(dy||0)*f*.6,rvr(30,120),1.2,SGC[rv()<.4?4:3],rv()<.25?2:1,300)}}
// une gerbe : un cône dans le sens du coup (ang), ouverture ec, vitesse v
function gerbe(x,y,z,n,ang,v,ec){n=Math.ceil(n*KS*KM());compteSang(n);for(let i=0;i<n;i++){const a=ang+rvr(-ec,ec)*rv(),w=v*rvr(.35,1.15);part('sang',x,y,z,cos(a)*w,sin(a)*w*.75,rvr(10,95),1.4,SGC[rv()<.5?4:3],rv()<.3?2:1,300)}}
// un geyser : ça monte tout droit et ça retombe autour
function geyser(x,y,z,n,f){n=Math.ceil(n*KS*KM());compteSang(n);for(let i=0;i<n;i++)part('sang',x,y,z,rvr(-28,28)*f,rvr(-18,18)*f,rvr(110,190)*f,1.6,SGC[rv()<.5?4:3],rv()<.3?2:1,300)}
// une pluie : on lance très haut, large, ça retombe partout (bombe, fin de la Dame)
function pluie(x,y,z,n,R){n=Math.ceil(n*KS*KM());compteSang(n);for(let i=0;i<n;i++){const a=rv()*TAU,v=rvr(.1,1)*R;part('sang',x,y,z,cos(a)*v,sin(a)*v*.7,rvr(140,300),2.4,SGC[rv()<.5?4:3],rv()<.35?2:1,300)}}
// feu d'artifice : une fusée (lanterne) qui monte et éclate en couronne de sang et d'or
const FUS=reserve(24,()=>({x:0,y:0,z:0,vx:0,vy:0,vz:0,vie:0,c:0}));let fI=0;
function fusee(x,y,z,vx,vy){const f=FUS[fI=(fI+1)%FUS.length];if(f.vie>0)bouquet(f.x,f.y,f.z);f.x=x;f.y=y;f.z=z;f.vx=vx;f.vy=vy;f.vz=rvr(120,165);f.vie=rvr(.5,.75);f.c=rv()<.5?0:2}
function bouquet(x,y,z){const n=Math.ceil(40*KS);compteSang(n);const a0=rv()*TAU;
 for(let i=0;i<n;i++){const a=a0+i/n*TAU,v=rvr(70,105);part('sang',x,y,z,cos(a)*v,sin(a)*v*.7,rvr(30,90),2.2,SGC[i&1?4:3],2,200)}
 for(let i=0;i<16;i++){const a=a0+(i+.5)/16*TAU,v=rvr(80,130);part('etin',x,y,z,cos(a)*v,sin(a)*v*.7,rvr(10,60),rvr(.4,.8),i&1?'#ffd24a':'#ffffff',1,90)}
 for(let i=0;i<5;i++)part('conf',x,y,z,rvr(-50,50),rvr(-40,40),rvr(20,80),1.4,i&1?'#f04a34':'#ffd080',2,160);
 anneau(x,y-z,4,34,'#ffd24a',.3);eclair(x,y-z,80,'feu',.9,.2)}
function etincelles(x,y,z,n,c,f){for(let i=0;i<n;i++){const a=rnd()*TAU,v=rr(.3,1)*(f||60);part('etin',x,y,z,cos(a)*v,sin(a)*v*.7,rr(10,70),rr(.12,.28),c,1,160)}}
function fumee(x,y,z,n,c){for(let i=0;i<n;i++)part('fum',x+rr(-3,3),y+rr(-2,2),z,rr(-6,6),rr(-3,3),rr(8,22),rr(.35,.7),c||'#8088a0',rnd()<.5?2:3,0)}
// ---------- empreintes : qui marche dans le sang le porte aux pieds quelques pas ; elles s'estompent
const EMP=reserve(240,()=>({x:0,y:0,ux:0,uy:0,vie:0,max:1,f:1}));let eI=0;
function empreinte(x,y,ux,uy,f){const e=EMP[eI=(eI+1)%EMP.length];e.x=x;e.y=y;e.ux=ux;e.uy=uy;e.vie=e.max=G&&!G.mode?2.5+3*f:8+10*f;e.f=f}
// o : un être (héros ou démon) avec lx,ly (position au pas précédent), sp (pas sanglants restants), pa (distance), pd (pied)
function pieds(o,ecart){const dx=o.x-o.lx,dy=o.y-o.ly,d=abs(dx)+abs(dy);o.lx=o.x;o.ly=o.y;o.dx_=dx;o.dy_=dy;if(d<.05||d>24)return;
 const w=humide(o.x,o.y);if(w>36){o.sp=SANG?9:5;if(w>110&&d>.7&&(G.n&3)===0)trainee(o.x-dx*2,o.y-dy*2,dx,dy,3+flo(d*2),SGC[2])}
 o.pa+=d;if(o.pa<ecart)return;o.pa=0;if(o.sp<=0)return;o.sp--;const n=hyp(dx,dy)||1,ux=dx/n,uy=dy/n;o.pd=-o.pd;empreinte(o.x-uy*2*o.pd,o.y+ux*1.5*o.pd,ux,uy,o.sp/9)}
function majEffets(dt){
 for(const p of PART){if(p.vie<=0)continue;p.vie-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vz-=p.g*dt;const k=p.k;
  if(k==='sang'){
   if(p.z>1&&solide(p.x,p.y)===1){murTache(p.x,p.y-p.z,p.t);p.vie=0;continue}
   if(p.z>2){const o=propSous(p.x|0,p.y|0);if(o&&p.z<o.s.oy-2&&abs(p.x-o.x)<o.s.ox&&tacheProp(o,p.x,p.y-p.z,p.t)){p.vie=0;continue}}}
  if(p.z<0){if(k==='sang'){const v=hyp(p.vx,p.vy);if(v>70)trainee(p.x,p.y,p.vx,p.vy,min(7,flo(v/22)));else tache(p.x,p.y,p.t>1?2.6:1.5);p.vie=0}
   else if(k==='vomi'){solx.fillStyle=p.c;solx.fillRect(rond(p.x),rond(p.y),p.t,1);p.vie=0}
   else if(k==='larme')p.vie=0;
   else if(k==='douille'){p.z=0;p.vz=-p.vz*.4;p.vx*=.5;p.vy*=.5;if(abs(p.vz)<12){p.vz=0;p.g=0;p.vx=p.vy=0}}else if(k==='etin'||k==='conf'){p.z=0;p.vz=-p.vz*.4;p.vx*=.6;p.vy*=.6}else if(k==='feuille'){p.z=0;p.vz=0;p.vx*=.9}else p.z=0}
  if(k==='fum'){p.vx*=.98;p.vy*=.98}
  if(k==='douille'&&p.vie<=0&&solide(p.x,p.y)!==1){solx.fillStyle='#9a6418';solx.fillRect(rond(p.x),rond(p.y),2,1)}}
 const h=G.h;
 for(const m of MORC){if(m.vie<=0)continue;m.vie-=dt;
  if(!m.repos){m.x+=m.vx*dt;m.y+=m.vy*dt;m.z+=m.vz*dt;m.vz-=320*dt;m.rot+=m.vr*dt;
   if(m.sg>0&&(G.n&3)===0){m.sg-=.06;part('sang',m.x,m.y,m.z+2,rvr(-12,12),rvr(-8,8),rvr(0,25),1,SGC[3],1,300)}
   if(mur(m.x,m.y)){m.x-=m.vx*dt;m.y-=m.vy*dt;m.vx*=-.5;m.vy*=-.5;m.vr=-m.vr;murTache(m.x,m.y-m.z-2,2);if(m.but){m.but=0;chiffre(m.x,m.y-m.z-10,pick(['BUT !','LUCARNE !','DANS LE MUR !']),'#ffe46a',1,.9)}}
   if(m.z<0){m.z=0;m.rb++;if(m.rb<4&&abs(m.vz)>30){m.vz=-m.vz*.45;m.vx*=.62;m.vy*=.62;m.vr*=.6;tache(m.x,m.y,1.8)}
    else{m.vz=0;m.vx*=.85;m.vy*=.85;m.vr*=.8;if(hyp(m.vx,m.vy)<6){m.repos=1;m.but=0;m.rot=angMorc(m);m.vx=m.vy=0;tache(m.x,m.y,2.4)}}}}
  else if(h&&!h.mort&&h.dx_!==undefined){const dx=m.x-h.x,dy=m.y-h.y;if(dx*dx+dy*dy<50){const v=hyp(h.dx_,h.dy_);if(v>.4){
    m.repos=0;m.rb=0;m.vx=h.dx_/v*rvr(120,180)+dx*3;m.vy=h.dy_/v*rvr(90,140)+dy*3;m.vz=rvr(70,130);m.vr=rvr(-20,20);m.but=1;m.sg=.3;G.shoots++;tache(m.x,m.y,1.5);
    if(rv()<.3)chiffre(m.x,m.y-12,pick(['TIR AU BUT !','ET HOP !','PASSE !','CORNER !']),'#ffffff',1,.6)}}}
  if(m.vie<=0&&m.s)poseMorceau(m)}
 for(const e of EMP)if(e.vie>0)e.vie-=dt;
 for(const f of FUS){if(f.vie<=0)continue;f.vie-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;f.vz-=150*dt;if((G.n&1)===0)part('etin',f.x,f.y,f.z,rvr(-8,8),rvr(-6,6),-20,.3,'#ffb02e',1,0);if(f.vie<=0){bouquet(f.x,f.y,f.z);son('ploc')}}
 if(G&&(G.n%20)===0)solEstompe();
 for(const n of NUMS)if(n.vie>0){n.vie-=dt;n.y+=n.vy*dt;n.vy*=.94}
 for(const a of ANN)if(a.vie>0)a.vie-=dt;
 for(const b of BULLES)if(b.vie>0)b.vie-=dt;
 for(const f of ECL)if(f.vie>0)f.vie-=dt}
