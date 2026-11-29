// ====================================================================
// KAGÉ — 07 SOLS PEINTS : le décor fixe repeint au pinceau du code (29/11, lot « repeindre ») :
// pavés chauds de la rue, dalles ivoire du donjon, planches du trottoir, parvis du sceau, murs et
// façades en aplats, trait d'encre léger ; côté Ombre, la même chose en chair veinée. Bas contraste
// et désaturé : les personnages peints et les balles doivent ressortir (docs/analyse-fouillis.md,
// leçons 1 et 5). Peint une fois au chargement, PAR-DESSUS les sols en pixels (SOLJ, SOLN) et le
// calque de l'Ombre (ENVC), après le gouffre ; l'eau du bassin, le gouffre, les portes, les plaques
// et tout ce qui se lit dans une énigme restent ceux du jeu. Rien ici ne touche à la simulation.
// ====================================================================
const SPJ={pave:'#d3c6ae',paveJ:'#b9aa92',dalle:'#e6ddca',dalleJ:'#c8bba3',bois:'#c39c70',boisJ:'#94704c',sceau:'#e2cec2',sceauJ:'#c4aa9c',or:'#c8a050',
 mur:'#ece2cd',murH:'#4c5c80',plinthe:'#a84c36',dessus:'#97ab84',dessus2:'#87a076',dessus3:'#aabd94',herbe:'#a4bd86',terre:'#dccb9f',encre:'rgba(52,36,28,.55)'};
const SPO={pave:'#3c151b',paveJ:'#1c080c',dalle:'#36161c',dalleJ:'#1a080c',bois:'#2e1214',boisJ:'#160608',sceau:'#3a1418',sceauJ:'#1a070a',or:'#7a3424',
 mur:'#2a1016',murH:'#14060a',plinthe:'#4a1a1e',dessus:'#0b0408',dessus2:'#120609',dessus3:'#0b0408',herbe:'#26101a',terre:'#2a1214',encre:'rgba(4,1,3,.7)',veine:'#7a2632',os:'#8a6a58'};
function spVar(c,k){// éclaircit/assombrit une couleur #rrggbb de k (−1..1), sans changer la teinte
 const n=parseInt(c.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=v=>clamp(rond(k>0?v+(255-v)*k:v*(1+k)),0,255);return'rgb('+f(r)+','+f(g)+','+f(b)+')'}
function repeindreDecor(){if(!PEINT)return;const t0=performance.now();
 const T=(x,y)=>x<0||y<0||x>=MW||y>=MH?0:tu[y*MW+x],by=22*TU;
 const gj=SOLJ.getContext('2d'),gn=SOLN.getContext('2d'),ge=ENVC?ENVC.getContext('2d'):null;
 const saute=(tx,ty,t)=>t===EAU||(tx>=GOUF.x0&&tx<=GOUF.x1&&ty>=GOUF.y0&&ty<=GOUF.y1)||(t===VIDE&&ty>=12&&ty<=21&&tx>=2&&tx<=63)||(tx<2&&ty>=19&&ty<=32);
 // --- les tuiles, une à une : d'abord le fond (joints), puis les pierres
 for(let ty=0;ty<MH;ty++)for(let tx=0;tx<MW;tx++){const t=tu[ty*MW+tx];if(saute(tx,ty,t))continue;const X=tx*TU,Y=ty*TU;
  if(t===VIDE&&T(tx,ty+1)===VIDE&&T(tx,ty-1)===VIDE&&T(tx-1,ty)===VIDE&&T(tx+1,ty)===VIDE&&T(tx-1,ty+1)===VIDE&&T(tx+1,ty+1)===VIDE){   // loin des salles : rien à repeindre côté Ombre (les yeux y veillent), une masse de verdure au Jour
   spDessus(gj,X,Y,SPJ,1);continue}
  if(ge)ge.clearRect(X,Y,TU,TU);
  for(const[g,P,o]of[[gj,SPJ,0],[gn,SPO,1]])spTuile(g,P,o,tx,ty,t,T)}
 // --- la rigole du Jour : de l'eau claire au pied du trottoir
 if(RILLX){gj.fillStyle='#86b4bc';for(let x=32;x<1024;x++)if(RILLX[x])gj.fillRect(x,RY0+1,1,4);gj.fillStyle='rgba(255,255,255,.35)';for(let x=32;x<1024;x++)if(RILLX[x]&&hash(x>>3,7)>.4)gj.fillRect(x,RY0+2,1,1);
  gj.fillStyle=SPJ.encre;for(let x=32;x<1024;x++)if(RILLX[x]){gj.fillRect(x,RY0,1,1);gj.fillRect(x,RY0+5,1,1)}}
 // --- côté Ombre : les flaques sont du sang, la chair luit par endroits
 {const c=mkCv(PW,PH),x=c.getContext('2d');x.fillStyle='#4a0c14';x.fillRect(0,0,PW,PH);x.globalCompositeOperation='destination-in';x.drawImage(MASQ,0,0);
  for(let ty=0;ty<MH;ty++)for(let tx=0;tx<MW;tx++){const t=tu[ty*MW+tx];if(t!==PAVE&&t!==DALLE&&t!==TERRE)x.clearRect(tx*TU,ty*TU,TU,TU)}
  gn.globalAlpha=.75;gn.drawImage(spFlou(c,1),0,0);gn.globalAlpha=1}
 // --- la bouche d'égout : plaque de bronze au Jour, paupière close dans l'Ombre
 spEllipse(gj,620,28*TU,8.5,5.5,'#b08a3c',SPJ.encre);spEllipse(gj,620,28*TU,5.5,3.4,'#cfa850',null);
 spEllipse(gn,620,28*TU,10,6,'#5a2028',SPO.encre);gn.beginPath();gn.moveTo(611,28*TU);gn.quadraticCurveTo(620,28*TU+4,629,28*TU);gn.strokeStyle='#0a0204';gn.lineWidth=1;gn.stroke();
 // --- les maisons du nord, façades en aplats (Jour), puis leur envers de chair, tordu comme avant (les yeux vivants restent à leur place)
 spMaisons(gj,gn,ge,by);
 // --- le portail de l'ouest : planches de bois clair (Jour), dents serrées (Ombre)
 {const y0=by-40,y1=33*TU;for(const[g,o]of[[gj,0],[gn,1]]){g.fillStyle=o?'#1a070a':'#8a6440';g.fillRect(0,y0,32,y1-y0);
   for(let x=0;x<32;x+=8){g.fillStyle=o?'#c8b48c':spVar('#b88a58',(hash(x,3)-.5)*.1);if(o){for(let y=y0+8;y<y1;y+=10){g.beginPath();g.moveTo(x+1,y);g.lineTo(x+7,y);g.lineTo(x+4,y+8);g.fill()}}else g.fillRect(x+1,y0+6,6.4,y1-y0-6)}
   g.fillStyle=o?'#5a1a20':'#a8402c';g.fillRect(0,y0,32,6);g.fillStyle=o?SPO.encre:SPJ.encre;g.fillRect(0,y0+6,32,1);g.fillRect(31,y0,1,y1-y0);
   if(!o)for(let y=y0+20;y<y1;y+=40){g.fillStyle='#6a4a30';g.fillRect(0,y,32,3)}}
  if(ge)ge.clearRect(0,y0,32,y1-y0)}
 // --- les toits du premier plan ; la palissade (elle n'existe qu'en Jour : une énigme, elle garde sa place et sa taille)
 spToitsDevant();spPalissade();
 // --- les torches des murs (en pixels, petites) et la marque de la palissade reviennent par-dessus
 for(const q of TORCHES){if(q.lant||q.gros)continue;gj.drawImage(DECJ.torche.c,q.x-5,q.y-7);gn.drawImage(DECO.torche.c,q.x-8,q.y-10)}
 // --- ombres portées douces du mobilier au Jour (le soleil est au nord-ouest) ; l'Ombre a ses ombres qui rampent (07-envers)
 // (le flou passe par des toiles à part : une toile filtrée devient lente à recopier, et SOLJ est recopié à chaque image)
 if(typeof PD!=='undefined'){const a=mkCv(PW,PH),x=a.getContext('2d');for(const p of props){const D=p.pd;if(!D)continue;const s=D.j,c=spSil(s);x.globalAlpha=s.h>40?.13:.18;x.setTransform(1,0,-.7,-.38,rond(p.x),rond(p.y));x.drawImage(c,-s.ax,-s.ay,s.w,s.h)}
  gj.drawImage(spFlou(a,1.2),0,0)}
 window.__repeint=rond(performance.now()-t0)}
function spFlou(c,r){const b=mkCv(c.width,c.height),x=b.getContext('2d');x.filter='blur('+r+'px)';x.drawImage(c,0,0);return b}
const SPSIL=new Map();
function spSil(s){let c=SPSIL.get(s);if(c)return c;c=mkCv(s.c.width,s.c.height);const x=c.getContext('2d');x.drawImage(s.c,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#3a2a22';x.fillRect(0,0,c.width,c.height);SPSIL.set(s,c);return c}
function spEllipse(g,x,y,rx,ry,f,s){g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);if(f){g.fillStyle=f;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=.8;g.stroke()}}
// le dessus des murs (hors des salles) : au Jour une verdure calme, en grandes masses
function spDessus(g,X,Y,P,jour){g.fillStyle=P.dessus;g.fillRect(X,Y,TU,TU);if(!jour)return;
 for(let k=0;k<3;k++){const h=hash(X+k*7,Y+k*13),q=vnoise((X+k*5)/40,(Y+k*3)/34);if(q<.45)continue;g.fillStyle=q>.62?P.dessus3:P.dessus2;g.beginPath();g.ellipse(X+h*16,Y+hash(Y,X+k)*16,5+h*5,3.5+h*3,0,0,TAU);g.fill()}}
function spTuile(g,P,o,tx,ty,t,T){const X=tx*TU,Y=ty*TU,lo=(x,y)=>vnoise(x/70+(o?7:0),y/50)*.08-.04;
 if(t===VIDE){
  if(T(tx,ty+1)!==VIDE){// face du mur : un aplat, un chaperon, une plinthe
   g.fillStyle=P.mur;g.fillRect(X,Y,TU,TU);g.fillStyle=spVar(P.mur,lo(X,Y)-.04);g.fillRect(X,Y+9,TU,4);
   g.fillStyle=P.murH;g.fillRect(X,Y,TU,3);g.fillStyle=P.plinthe;g.fillRect(X,Y+12,TU,4);
   g.fillStyle=P.encre;g.fillRect(X,Y+3,TU,1);g.fillRect(X,Y+12,TU,1);if(((tx*5+ty*3)&3)===0)g.fillRect(X,Y+4,1,8);
   if(o){g.fillStyle='rgba(138,106,88,.22)';for(let k=0;k<3;k++)g.fillRect(X+2+k*5,Y+5+((tx+k)&1),3,1)}}   // l'Ombre : des côtes sous la peau
  else{spDessus(g,X,Y,P,!o);g.fillStyle=o?'#3a141a':spVar(P.mur,-.06);const b=(a,c,d,e)=>g.fillRect(a,c,d,e);
   if(T(tx,ty-1)!==VIDE)b(X,Y,TU,3);if(T(tx-1,ty)!==VIDE)b(X,Y,3,TU);if(T(tx+1,ty)!==VIDE)b(X+13,Y,3,TU);
   g.fillStyle=P.encre;if(T(tx,ty-1)!==VIDE)b(X,Y+3,TU,1);if(T(tx-1,ty)!==VIDE)b(X+3,Y,1,TU);if(T(tx+1,ty)!==VIDE)b(X+12,Y,1,TU)}
  return}
 if(t===PAVE||t===TERRE&&0){// pavés : rangées décalées, pierres arrondies, joints doux
  g.fillStyle=P.paveJ;g.fillRect(X,Y,TU,TU);
  for(let r=flo(Y/8)-1;r<=flo((Y+TU)/8);r++){const y0=r*8,dec=(r&1)*7+flo(hash(r,5)*5);
   for(let c=flo((X-dec)/14)-1;c<=flo((X+TU-dec)/14)+1;c++){const x0=c*14+dec,h=hash(c,r),w=10+flo(h*4);
    const a=max(x0+.6,X),b=min(x0+w+2.4,X+TU),yy=max(y0+.6,Y),yb=min(y0+7.4,Y+TU);if(b<=a||yb<=yy)continue;
    g.save();g.beginPath();g.rect(X,Y,TU,TU);g.clip();g.fillStyle=spVar(P.pave,(h-.5)*.07+lo(x0,y0));g.beginPath();g.roundRect(x0+.6,y0+.6,w+1.8,6.8,2.4);g.fill();
    g.fillStyle=o?'rgba(0,0,0,.18)':'rgba(120,90,60,.13)';g.fillRect(x0+1.5,y0+5.8,w,1.4);   // le bas de la pierre, à l'ombre
    if(o&&h>.56){g.strokeStyle=P.veine;g.lineWidth=.7;g.beginPath();g.moveTo(x0+2,y0+2+h*3);g.quadraticCurveTo(x0+w*.5,y0+h*6,x0+w,y0+3);g.stroke()}
    g.restore()}}
  return}
 if(t===DALLE||t===SCEAU){const sc=t===SCEAU,F=sc?P.sceau:P.dalle,J=sc?P.sceauJ:P.dalleJ;
  g.fillStyle=J;g.fillRect(X,Y,TU,TU);
  const cw=sc?24:16,ch=sc?12:16;
  for(let yy=flo(Y/ch)*ch;yy<Y+TU;yy+=ch)for(let xx=flo(X/cw)*cw;xx<X+TU;xx+=cw){const h=hash(xx/cw|0,yy/ch|0);
   g.save();g.beginPath();g.rect(X,Y,TU,TU);g.clip();g.fillStyle=spVar(F,(h-.5)*.06+lo(xx,yy));g.beginPath();g.roundRect(xx+.7,yy+.7,cw-1.4,ch-1.4,1.6);g.fill();
   g.fillStyle=o?'rgba(255,200,180,.05)':'rgba(255,255,255,.22)';g.fillRect(xx+1.5,yy+1.2,cw-4,1);
   if(h>.86){g.strokeStyle=o?P.veine:'rgba(90,70,50,.28)';g.lineWidth=.6;g.beginPath();g.moveTo(xx+2+h*5,yy+2);g.lineTo(xx+cw*.5,yy+ch*.45);g.lineTo(xx+cw-3,yy+ch-3-h*3);g.stroke()}
   else if(o&&h<.4){g.strokeStyle=P.veine;g.lineWidth=.7;g.beginPath();g.moveTo(xx+1,yy+ch*h*4);g.bezierCurveTo(xx+cw*.3,yy+ch*.2,xx+cw*.6,yy+ch*.9,xx+cw-1,yy+ch*.5);g.stroke()}
   g.restore()}
  if(sc)spSceau(g,P,o,X,Y);
  if(T(tx,ty-1)===VIDE){const q=g.createLinearGradient(0,Y,0,Y+6);q.addColorStop(0,o?'rgba(0,0,0,.55)':'rgba(70,50,40,.32)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(X,Y,TU,6)}
  return}
 if(t===BOIS){g.fillStyle=P.boisJ;g.fillRect(X,Y,TU,TU);
  for(let x=flo(X/11)*11;x<X+TU;x+=11){const h=hash(x/11|0,ty);g.save();g.beginPath();g.rect(X,Y,TU,TU);g.clip();g.fillStyle=spVar(P.bois,(h-.5)*.08);g.fillRect(x+.8,Y,9.6,TU);g.fillStyle=o?'rgba(0,0,0,.2)':'rgba(255,240,210,.18)';g.fillRect(x+.8,Y,9.6,1.2);g.restore()}
  if(T(tx,ty-1)===VIDE){g.fillStyle=o?'rgba(0,0,0,.4)':'rgba(70,50,40,.25)';g.fillRect(X,Y,TU,3)}
  return}
 if(t===HERBE){g.fillStyle=P.herbe;g.fillRect(X,Y,TU,TU);if(!o)for(let k=0;k<2;k++){const h=hash(X+k,Y);g.fillStyle=spVar(P.herbe,h>.5?.08:-.06);g.beginPath();g.ellipse(X+h*16,Y+hash(Y,X+k)*16,4+h*4,2.5+h*2,0,0,TAU);g.fill()}return}
 if(t===TERRE){g.fillStyle=P.terre;g.fillRect(X,Y,TU,TU);const h=hash(X,Y);g.fillStyle=spVar(P.terre,-.05);g.beginPath();g.ellipse(X+h*16,Y+8,5,2,0,0,TAU);g.fill();return}}
// le parvis du sceau : ses cercles d'or, au trait (ils disent où se tient la Dame)
function spSceau(g,P,o,X,Y){const cx=BOSSC.x,cy=BOSSC.y;g.save();g.beginPath();g.rect(X,Y,TU,TU);g.clip();g.translate(cx,cy);g.scale(1,1/1.25);
 g.strokeStyle=P.or;g.lineWidth=2;for(const r of[118,46]){g.beginPath();g.arc(0,0,r,0,TAU);g.stroke()}g.lineWidth=1;g.beginPath();g.arc(0,0,108,0,TAU);g.stroke();
 g.lineWidth=6;g.globalAlpha=.5;for(let k=0;k<36;k+=2){g.beginPath();g.arc(0,0,104,k*PI/18,(k+1)*PI/18);g.stroke()}g.globalAlpha=1;
 g.lineWidth=.6;for(let k=0;k<8;k++){const a=k*PI/4+PI/8;g.beginPath();g.moveTo(cos(a)*50,sin(a)*50);g.lineTo(cos(a)*100,sin(a)*100);g.stroke()}
 g.fillStyle=o?'#2a0a10':'#f6eedc';g.beginPath();g.arc(0,0,38,PI/2,PI*1.5);g.fill();g.fillStyle=o?'#120408':'#3a4a78';g.beginPath();g.arc(0,0,38,-PI/2,PI/2);g.fill();
 g.fillStyle=o?'#120408':'#3a4a78';g.beginPath();g.arc(-16,0,8,0,TAU);g.fill();g.fillStyle=o?'#2a0a10':'#f6eedc';g.beginPath();g.arc(16,0,8,0,TAU);g.fill();
 g.strokeStyle=P.or;g.lineWidth=1.4;g.beginPath();g.arc(0,0,40,0,TAU);g.stroke();g.restore()}
// ---------- les maisons du nord : même gabarit (portes, fenêtres, poteaux : les lumières et les yeux restent à leur place)
const SPTOIT=[['#5a6c94','#4a5a80','#7a8cb0'],['#a0644c','#8a5440','#bc8066'],['#4e8478','#3e6e64','#6e9e90']],SPTOITD=[['#6a7088','#5c627a','#7e849a'],['#94705e','#866252','#a8826e'],['#64807a','#56726c','#78948c']];
function spMaison(g,M,o){const m=M.m,w=m.c.width,rh=96,v=M.v,R=o?['#2a1220','#1c0a16','#3e1a2c']:SPTOIT[v%3],enc=o?'rgba(4,1,3,.75)':'rgba(52,36,28,.6)';
 g.lineJoin='round';
 // le toit : un trapèze, des rangs de tuiles à peine marqués, la faîtière
 g.beginPath();g.moveTo(9,1);g.lineTo(w-9,1);g.lineTo(w,rh-2);g.lineTo(0,rh-2);g.closePath();g.fillStyle=R[0];g.fill();
 for(let y=7;y<rh-3;y+=6){const ins=(1-y/rh)*9;g.fillStyle=y%12===1?R[2]:R[1];g.globalAlpha=.35;g.fillRect(ins,y,w-ins*2,1.6);g.globalAlpha=1}
 const q=g.createLinearGradient(0,0,0,rh);q.addColorStop(0,o?'rgba(0,0,0,.4)':'rgba(255,250,235,.16)');q.addColorStop(1,'rgba(0,0,0,.18)');g.fillStyle=q;g.beginPath();g.moveTo(9,1);g.lineTo(w-9,1);g.lineTo(w,rh-2);g.lineTo(0,rh-2);g.closePath();g.fill();
 g.strokeStyle=enc;g.lineWidth=1;g.stroke();g.fillStyle=o?'#0e0408':R[1];g.fillRect(7,0,w-14,3);g.fillStyle=o?'#7a1a24':'#2a2420';g.fillRect(0,rh-3,w,2);
 // la façade
 g.fillStyle=o?'#5a2228':'#f0e5cf';g.fillRect(0,rh,w,64);
 if(o){for(let k=0;k<6;k++){const x=hash(k,v)*w;g.strokeStyle='rgba(120,24,36,.6)';g.lineWidth=.8;g.beginPath();g.moveTo(x,rh+2);g.bezierCurveTo(x+6,rh+18,x-8,rh+34,x+3,rh+56);g.stroke()}}
 g.fillStyle=o?'#3a1018':'#e2d4b8';g.fillRect(0,rh,w,9);
 g.fillStyle=o?'#8a6a58':'#8a6040';g.fillRect(0,rh+11,w,3);g.fillStyle=enc;g.fillRect(0,rh+14,w,.8);
 for(let i=0;i<=m.np;i++){const px=min(w-3,rond(i*(w-3)/m.np));g.fillStyle=o?'#b49a7c':'#9a6c44';g.fillRect(px,rh,3,64);g.fillStyle=enc;g.fillRect(px+3,rh,.7,64);if(o)for(let y=rh+3;y<160;y+=5){g.fillStyle='#6a4a40';g.fillRect(px-1,y,5,1)}}
 // fenêtres : papier et croisillons (Jour), paupières closes (Ombre)
 for(const f of m.wins){if(o){g.fillStyle='#7a3036';g.beginPath();g.ellipse(f.x+f.w/2,f.y+f.h/2,f.w/2,f.h/2-1,0,0,TAU);g.fill();g.strokeStyle='#100206';g.lineWidth=1;g.beginPath();g.moveTo(f.x+1,f.y+f.h/2+1);g.quadraticCurveTo(f.x+f.w/2,f.y+f.h/2+4,f.x+f.w-1,f.y+f.h/2+1);g.stroke();continue}
  g.fillStyle='#fbf3df';g.fillRect(f.x,f.y,f.w,f.h);g.strokeStyle='rgba(140,104,70,.55)';g.lineWidth=.6;g.beginPath();for(let x=f.x+5;x<f.x+f.w-1;x+=5){g.moveTo(x,f.y);g.lineTo(x,f.y+f.h)}for(let y=f.y+7;y<f.y+f.h-1;y+=7){g.moveTo(f.x,y);g.lineTo(f.x+f.w,y)}g.stroke();
  g.strokeStyle='#7a5434';g.lineWidth=1.2;g.strokeRect(f.x,f.y,f.w,f.h);g.fillStyle='#8a6040';g.fillRect(f.x-1,f.y+f.h,f.w+2,2.5)}
 // la porte : un rideau (noren) sur l'ombre de l'entrée ; côté Ombre, une gueule
 const dx=m.dx,KJ=['#c0404a','#4a78b8','#4a9a64','#8a64b8','#c8902c'][v%5];
 g.fillStyle=o?'#0a0206':'#4a3428';g.fillRect(dx,rh+22,18,130-rh);
 if(o){g.fillStyle='#e0cca8';for(let k=0;k<6;k++){g.beginPath();g.moveTo(dx+k*3,rh+22);g.lineTo(dx+k*3+3,rh+22);g.lineTo(dx+k*3+1.5,rh+27+(k*5+v)%3);g.fill();g.beginPath();g.moveTo(dx+k*3,152);g.lineTo(dx+k*3+3,152);g.lineTo(dx+k*3+1.5,148-(k+v)%3);g.fill()}}
 else{g.fillStyle=KJ;g.fillRect(dx-1,rh+20,20,13);g.fillStyle='rgba(0,0,0,.15)';g.fillRect(dx-1,rh+30,20,3);g.fillStyle='#4a3428';for(let k=1;k<3;k++)g.fillRect(dx-1+k*6.7,rh+24,1,9);g.fillStyle='#fff6e0';g.beginPath();g.arc(dx+9,rh+26,2.2,0,TAU);g.fill()}
 g.strokeStyle=enc;g.lineWidth=.9;g.strokeRect(dx,rh+22,18,130-rh);
 // le soubassement
 g.fillStyle=o?'#2a0e12':'#a07a52';g.fillRect(0,148,w,12);g.fillStyle=enc;g.fillRect(0,148,w,.8);g.strokeStyle=enc;g.lineWidth=1;g.strokeRect(.5,rh,w-1,64)}
function spMaisons(gj,gn,ge,by){const BX=32,BW=992,BH=160;
 // le fond derrière les toits (les coins des trapèzes) : la verdure des jardins (Jour), le noir (Ombre)
 gj.fillStyle=SPJ.dessus;gj.fillRect(BX,by-BH,BW,BH-64);gn.fillStyle=SPO.dessus;gn.fillRect(BX,by-BH,BW,BH-64);if(ge)ge.clearRect(BX,by-BH,BW,BH);
 gj.fillStyle='#2a2018';gj.fillRect(480,by-BH,48,BH-64);gn.fillStyle='#050206';gn.fillRect(480,by-BH,48,BH-64);
 const band=mkCv(BW,BH),bx=band.getContext('2d');
 for(const M of MAISONS){gj.save();gj.translate(M.x0,by-BH);spMaison(gj,M,0);gj.restore();bx.save();bx.translate(M.x0-BX,0);spMaison(bx,M,1);bx.restore()}
 // les enseignes
 for(const e of ENSEIGNES){const L=e.t.length*8+3;gj.fillStyle='#8a2a22';gj.fillRect(e.x-1,e.y-2,9,L);gj.fillStyle='#f6ecd6';gj.fillRect(e.x,e.y-1,7,L-2);for(let i=0;i<e.t.length;i++)drawT(gj,e.t[i],e.x+3.5,e.y+i*8,'#3a1418',{al:'c',ol:''});
  bx.fillStyle='#12040a';bx.fillRect(e.x-1-BX,e.y-2-(by-BH),9,L);bx.strokeStyle='#8a6a58';bx.lineWidth=1;bx.strokeRect(e.x-.5-BX,e.y-1.5-(by-BH),8,L-1)}
 // l'Ombre : la rangée entière se tord d'un seul tenant (même torsion qu'avant : les yeux et les gouttes y sont accrochés)
 const src=new Uint32Array(bx.getImageData(0,0,BW,BH).data.buffer),im=gn.getImageData(BX,by-BH,BW,BH),d=new Uint32Array(im.data.buffer);
 for(let y=0;y<BH;y++)for(let x=0;x<BW;x++){const X=BX+x,c=src[clamp(y-TY(X,y),0,BH-1)*BW+clamp(x-TX(X,y),0,BW-1)];if(c>>>24)d[y*BW+x]=c}
 gn.putImageData(im,BX,by-BH)}
// ---------- les toits du premier plan (on passe derrière)
function spToitsDevant(){if(!DEVANT||!DEVANTO)return;
 for(const[cv,o]of[[DEVANT,0],[DEVANTO,1]]){const g=cv.getContext('2d');g.clearRect(0,0,cv.width,cv.height);let xx=24,v=0;
  for(const w of[120,96,136,104,88,128,112,96,120]){const R=o?['#2a1220','#1c0a16','#3e1a2c']:SPTOITD[(v+1)%3],enc=o?'rgba(4,1,3,.8)':'rgba(52,36,28,.6)';
   g.save();g.translate(xx,4);g.beginPath();g.moveTo(6,0);g.lineTo(w-6,0);g.lineTo(w,8);g.lineTo(w,72);g.lineTo(0,72);g.lineTo(0,8);g.closePath();g.fillStyle=R[0];g.fill();
   g.save();g.clip();for(let y=6;y<72;y+=6){g.fillStyle=y%12?R[1]:R[2];g.globalAlpha=.4;g.fillRect(0,y,w,1.6)}g.globalAlpha=1;
   const q=g.createLinearGradient(0,0,0,72);q.addColorStop(0,o?'rgba(0,0,0,0)':'rgba(255,250,235,.18)');q.addColorStop(1,'rgba(0,0,0,.3)');g.fillStyle=q;g.fillRect(0,0,w,72);g.restore();
   g.fillStyle=o?'#7a1a24':R[1];g.fillRect(0,22,w,4);g.fillStyle=o?'#d8c8a0':'#e8dcc0';if(o)for(let x=4;x<w-4;x+=9){g.beginPath();g.moveTo(x,26);g.lineTo(x+3,26);g.lineTo(x+1.5,30);g.fill()}
   g.strokeStyle=enc;g.lineWidth=1;g.beginPath();g.moveTo(6,0);g.lineTo(w-6,0);g.lineTo(w,8);g.lineTo(w,72);g.moveTo(0,72);g.lineTo(0,8);g.lineTo(6,0);g.stroke();g.restore();
   g.fillStyle=o?'#0a0406':'#7a9a6a';g.fillRect(xx+w,4,6,72);xx+=w+6;v++}}}
// la palissade de la ruelle : planches à bouts arrondis, deux traverses, l'avis cloué (même gabarit 48×34, origine en bas à gauche)
function spPalissade(){const c=mkCv(48,34),g=c.getContext('2d');g.lineJoin='round';
 for(let i=0;i<6;i++){const x=i*8,top=2+((i*5)%3);g.beginPath();g.moveTo(x+.5,32);g.lineTo(x+.5,top+3);g.quadraticCurveTo(x+4,top-1,x+7.5,top+3);g.lineTo(x+7.5,32);g.closePath();
  g.fillStyle=spVar('#b88c5c',(hash(i,9)-.5)*.12);g.fill();g.strokeStyle='rgba(52,36,28,.7)';g.lineWidth=.8;g.stroke()}
 for(const y of[12,24]){g.fillStyle='#8a6440';g.fillRect(0,y,48,2.5);g.fillStyle='rgba(52,36,28,.5)';g.fillRect(0,y+2.5,48,.7)}
 g.fillStyle='#f4ead2';g.fillRect(16,8,15,12);g.strokeStyle='rgba(52,36,28,.6)';g.strokeRect(16.5,8.5,14,11);g.fillStyle='rgba(60,40,30,.55)';for(let k=0;k<3;k++)g.fillRect(18.5,11+k*2.6,10-k*2,.8);
 DEC.palissade={c,ox:0,oy:32}}
