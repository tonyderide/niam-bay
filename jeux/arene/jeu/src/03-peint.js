// ====================================================================
// KAGÉ — 03 PEINT : préparation du rendu peint (images Gemini du prototype proto-peint/)
// Le héros (marionnettes A et B), les démons et les tirs ne sont plus des pixels : ils sont
// dessinés sur la toile #p, à la résolution de l'écran, par 15-peint.js. Ici : chargement des
// images (data URI WebP de 03-peint-donnees.js), réduction à la taille d'affichage, teintes,
// morceaux pour le gore, et la traduction des 48 poses du héros (heroPose, 3D) en angles de
// marionnette. Rien ici ne touche à la simulation : ?auto=1 garde exactement la même partie.
// ====================================================================
const PIM={};let PPRET=false,PR0=1,PR=1;
const PHP=34;                      // hauteur du héros peint, en pixels du monde (le héros en pixels mesurait ≈ 27)
const PU=PHP/22.7;                 // pixels du monde par unité de pose (heroPose : sommet de la tête ≈ 22,7)
let PHERO=(Q.get('heros')||'A').toUpperCase()==='B'?'B':'A';
try{if(!Q.has('heros')&&!ESSAI&&localStorage.getItem('kage-heros')==='B')PHERO='B'}catch(_){}
function changeHeros(){PHERO=PHERO==='A'?'B':'A';try{if(!ESSAI)localStorage.setItem('kage-heros',PHERO)}catch(_){}}
function peintCharge(){if(!PEINT)return Promise.resolve();
 return Promise.all(Object.entries(PASSETS).map(([k,a])=>new Promise(ok=>{const i=new Image();i.onload=()=>{PIM[k]=i;ok()};i.onerror=()=>ok();i.src=a.s})))}
// ---------- petites toiles
let pgr=0x9E3779B9;function prnd(){pgr^=pgr<<13;pgr^=pgr>>>17;pgr^=pgr<<5;return(pgr>>>0)/4294967296}   // hasard à part : ne dérange ni rnd() ni rv()
function pReduit(src,w,h){w=max(1,Math.ceil(w));h=max(1,Math.ceil(h));let s=src,sw=src.width,sh=src.height;
 while(sw*.5>w*1.02&&sh*.5>1){const c=mkCv(Math.ceil(sw*.5),Math.ceil(sh*.5)),x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(s,0,0,c.width,c.height);s=c;sw=c.width;sh=c.height}
 const c=mkCv(w,h),x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(s,0,0,w,h);return c}
function pTeinte(c,coul,mode){const s=mkCv(c.width,c.height),x=s.getContext('2d');x.drawImage(c,0,0);x.globalCompositeOperation=mode||'source-atop';x.fillStyle=coul;x.fillRect(0,0,s.width,s.height);
 if(mode){x.globalCompositeOperation='destination-in';x.drawImage(c,0,0)}return s}
// ---------- marionnettes : chaque vue = pièces {c (Jour), o (Ombre), w,h,ax,ay,tx,ty} en pixels du monde
const PV={};
const PORD={AF:['jambeG','jambeD','torse','brasG','brasD','tete'],AP:['jambes','torse','tete'],AQ:['jambeG','jambeD','torse','tete'],AK:['jambeG','jambeD','torse','tete'],
 BF:['jambeG','jambeD','pans','torse','brasG','brasD','tete','masque','chapeau']};
const PMAIN={AF:[45,140],BF:[38,270]};
const PMAG='#ff3cd8';   // la couleur du héros (liseré, anneau) : ni cyan ni chartreuse (tirs), ni rouge (sang, danger), ni or (Jour), ni violet (Ombre)   // main droite (pixels source, depuis l'attache du bras)
function prepRigs(){
 for(const[id,r]of Object.entries(PRIGS)){let top=0;for(const p of Object.values(r.p))if(!/katana|kunai|chapeau/.test(p.i))top=min(top,p.ty-p.ay);
  const k=PHP/-top,v={id,k,p:{}};
  for(const[n,p]of Object.entries(r.p)){const a=PASSETS[p.i],im=PIM[p.i];if(!im)continue;const c=pReduit(im,a.w*k*PR0,a.h*k*PR0);
   const P_={c,o:pTeinte(c,'rgba(70,30,90,.32)','multiply'),w:a.w*k,h:a.h*k,ax:p.ax*k,ay:p.ay*k,tx:p.tx*k,ty:p.ty*k};
   if(!/katana|kunai/.test(p.i)){const ot=.8,op=Math.ceil(ot*PR0),mk_=(col,op)=>{const s=pTeinte(c,col),o=mkCv(c.width+op*2,c.height+op*2),x=o.getContext('2d');
     for(let i=0;i<12;i++){const a_=i/12*TAU;x.drawImage(s,op+cos(a_)*op,op+sin(a_)*op)}return o};   // contour cuit une fois : le héros cerné ne coûte qu'un second dessin
    P_.sd=mk_('#1a1024',op);P_.sl=mk_('#f4ecff',op);P_.ot=op/PR0;
    const om=Math.ceil(2*PR0);P_.sm=mk_(PMAG,om);P_.om=om/PR0}   // 29/11 : liseré magenta épais, une couleur que rien d'autre n'a (le héros d'abord)
   v.p[n]=P_}
  PV[id]=v}
 for(const id of['AP','AQ','AK'])if(PV[id]&&PV.AF)PV[id].p.kunai=PV.AF.p.kunai;
 for(const id of['AF','AP','AQ','AK'])if(PV[id]&&PV.BF)PV[id].p.katana=PV.BF.p.katana}
// ---------- poses : heroPose (3D, 48 animations) → angles des pièces dans le repère de la vue
// secteurs de 45° : 0 E, 1 SE, 2 S, 3 SO, 4 O, 5 NO, 6 N, 7 NE ; [vue, miroir] (null = garder le miroir précédent)
const PVUE_A=[['AP',1],['AF',1],['AF',0],['AF',-1],['AP',-1],['AQ',1],['AK',0],['AQ',-1]];
const PNOM={AF:PI/4,AP:0,AQ:-3*PI/4,AK:-PI/2,BF:PI/2-.45};   // angle de regard de chaque vue (non retournée)
const PPC=new Map();
function projette(p,a){const fx=cos(a),fy=sin(a);return[p[0]*fx-p[1]*fy,(p[0]*fy+p[1]*fx)*.62-p[2]]}
function pRepos(){return{hip:[0,0,7],ch:[0,0,11.5],hd:[0,0,18.2],fL:[0,-2.5,1.3],fR:[0,2.5,1.3],hL:[.5,-5.2,8.5],hR:[.8,5.2,8.5]}}
function os2(P,a){const X=p=>projette(p,a),r={};
 r.hip=X(P.hip);r.ch=X(P.ch);r.hd=X(P.hd);
 for(const sd of[-1,1]){const f=sd<0?P.fL:P.fR,hh=[P.hip[0],sd*1.9,P.hip[2]],ha=sd<0?P.hL:P.hR,sh=[P.ch[0],sd*3.9,P.ch[2]+1];
  r['h'+sd]=X(hh);r['f'+sd]=X(f);r['s'+sd]=X(sh);r['m'+sd]=X(ha)}
 return r}
const ang=(a,b)=>atan2(b[1]-a[1],b[0]-a[0]),lon=(a,b)=>hyp(b[0]-a[0],b[1]-a[1]);
function poseP(type,an,fr,dir,mv){const key=type+an+'|'+fr+'|'+dir+'|'+mv;let q=PPC.get(key);if(q)return q;
 const P=heroPose(an,fr,mv),aD=dir*PI/4+P.hda;let v,f;
 if(type==='B'){v='BF';const c=cos(aD);f=abs(c)>.2?(c<0?-1:1):0}
 else{const s=((rond(aD/(PI/4))%8)+8)%8;[v,f]=PVUE_A[s]}
 const aN=PNOM[v]-(type==='A'?P.hda*.6:0),R=os2(pRepos(),PNOM[v]),A=os2(P,aN);
 q={v,f,rt:{},kl:{},root:[(A.hip[0]-R.hip[0])*PU,(A.hip[1]-R.hip[1])*PU],tuck:P.tuck?P.ph:null,vide:!!P.vide,masque:P.masque?projette(P.masque,aN):null,flaque:P.flaque||0,
  coupe:!!P.coupe,obj:P.obj||0,zz:!!P.zz,eye:P.eye,sq:1,arme:null};
 // torse : direction hanche → poitrine ; tête : décalage poitrine → tête
 const dT=angDiff(ang(R.hip,R.ch),ang(A.hip,A.ch));q.rt.torse=dT;q.kl.torse=clamp(lon(A.hip,A.ch)/lon(R.hip,R.ch),.8,1.1);
 const ox=(A.hd[0]-A.ch[0])-(R.hd[0]-R.ch[0]),oy=(A.hd[1]-A.ch[1])-(R.hd[1]-R.ch[1]),c=cos(-dT),s=sin(-dT);q.hoff=[(ox*c-oy*s)*PU,(ox*s+oy*c)*PU];
 q.rt.tete=angDiff(ang(R.ch,R.hd),ang(A.ch,A.hd))*.5;
 // jambes et bras : la pièce de gauche à l'écran prend le membre qui se projette à gauche au repos
 const gch=R['f-1'][0]<R.f1[0]?-1:1,gb=R['m-1'][0]<R.m1[0]?-1:1;
 for(const[n,sd]of[['jambeG',gch],['jambeD',-gch]]){const dl=angDiff(ang(R['h'+sd],R['f'+sd]),ang(A['h'+sd],A['f'+sd]));q.rt[n]=dT+clamp(angDiff(dT,dl)*.72,-1.1,1.1);q.kl[n]=clamp(lon(A['h'+sd],A['f'+sd])/lon(R['h'+sd],R['f'+sd]),.55,1.2)}
 q.rt.jambes=(q.rt.jambeG+q.rt.jambeD)/2;q.kl.jambes=(q.kl.jambeG+q.kl.jambeD)/2;q.sk=clamp((q.rt.jambeG-q.rt.jambeD)*.5,-.45,.45);q.rt.pans=q.rt.jambes*.5;q.kl.pans=1;
 for(const[n,sd]of[['brasG',-1],['brasD',1]]){const l0=lon(R['s'+sd],R['m'+sd]),l1=lon(A['s'+sd],A['m'+sd]);
  q.rt[n]=l1<1.2?0:clamp(angDiff(dT,angDiff(ang(R['s'+sd],R['m'+sd]),ang(A['s'+sd],A['m'+sd])))*.7,-1.2,1.2);q.kl[n]=clamp(l1/l0,.7,1.15)}
 q.main=A.m1;
 if(P.arme){const g=P.hR,t=[g[0]+P.gt[0],g[1]+P.gt[1],g[2]+P.gt[2]],a=projette(g,aN),b=projette(t,aN),l3=hyp(P.gt[0],P.gt[1],P.gt[2])||1,l2=lon(a,b);
  q.arme={k:P.arme,a:l2<.8?PI*.35:ang(a,b),kl:clamp(l2/l3*1.25,.35,1),hx:(a[0]-R.hip[0])*PU,hy:(a[1]-R.hip[1])*PU+(R.hip[1])*PU}}
 // tête en bas (plantée sur la tête) : la marionnette tourne d'un bloc autour de la hanche
 if(abs(dT)>2.2){q.bloc=dT;q.rt.torse=0;q.hoff=[0,0];for(const n of['jambeG','jambeD','jambes','pans'])q.rt[n]=clamp(angDiff(dT,q.rt[n])*.5,-.8,.8);q.kl.jambeG=q.kl.jambeD=q.kl.jambes=1}
 if(P.flaque||an==='mort4'){q.sq=max(.12,(P.hd[2]-.6)/17.6)}
 if(PPC.size>4000)PPC.clear();PPC.set(key,q);return q}
// ---------- démons : les sept démons Gemini, chacun préparé à sa plus grande taille d'usage
// les types du jeu → images (docs/demandes : tofu, onigiri = rapides, lanterne = volants, brute = goulu/mammouth, parapluie, ombre = tireurs d'élite, cloche = mini-boss)
const PDH={tofu:56,onigiri:24,lanterne:30,parapluie:74,brute:52,ombre:66,cloche:66};   // hauteur de préparation (pixels du monde)
const PDT={};
function pMorceaux(c,n){let polys=[[[0,0],[c.width,0],[c.width,c.height],[0,c.height]]];
 const aire=p=>{let s=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];s+=a[0]*b[1]-b[0]*a[1]}return abs(s/2)};
 const coupe=(p,nx,ny,d,sg)=>{const o=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],da=(a[0]*nx+a[1]*ny-d)*sg,db=(b[0]*nx+b[1]*ny-d)*sg;if(da>=0)o.push(a);if(da*db<0){const t=da/(da-db);o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}return o};
 while(polys.length<n){polys.sort((a,b)=>aire(b)-aire(a));const p=polys.shift();let cx=0,cy=0;p.forEach(q=>{cx+=q[0];cy+=q[1]});cx/=p.length;cy/=p.length;
  const an=prnd()*PI,nx=cos(an),ny=sin(an),d=cx*nx+cy*ny+(prnd()-.5)*c.width*.06;polys.push(coupe(p,nx,ny,d,1),coupe(p,nx,ny,d,-1))}
 return polys.map(p=>pPiece(c,p))}
function pPiece(c,p){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;p.forEach(q=>{x0=min(x0,q[0]);y0=min(y0,q[1]);x1=max(x1,q[0]);y1=max(y1,q[1])});
 const m=mkCv(x1-x0+2,y1-y0+2),x=m.getContext('2d');x.translate(-x0+1,-y0+1);x.beginPath();p.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.closePath();
 x.save();x.clip();x.drawImage(c,0,0);x.restore();x.globalCompositeOperation='source-atop';x.strokeStyle='#6a0a10';x.lineWidth=max(2,c.height*.05);x.stroke();x.strokeStyle='rgba(200,50,50,.8)';x.lineWidth=max(1,c.height*.015);x.stroke();
 return{c:m,cx:(x0+x1)/2/c.height,cy:(y0+y1)/2/c.height,w:m.width/c.height,h:m.height/c.height,x0:(x0-1)/c.height,y0:(y0-1)/c.height}}   // tailles en fraction de la hauteur du démon
function prepDemons(){for(const[n,hh]of Object.entries(PDH)){const d=PDEM[n],im=PIM[d&&d.i];if(!im)continue;
  const k=hh/d.h,c=pReduit(im,d.w*k*PR0,d.h*k*PR0),W_=c.width,H_=c.height;
  const T={c,w:d.w/d.h,blanc:pTeinte(c,'#ffffff'),o:pTeinte(c,'rgba(120,20,40,.22)','multiply'),b1:pTeinte(c,'rgba(150,10,20,.22)','multiply'),b2:pTeinte(c,'rgba(130,0,10,.42)','multiply'),
   gib:pMorceaux(c,7).concat(pMorceaux(c,6))};
  // la coupe du katana (un peu penchée) et le cou (tête arrachée)
  const yc=H_*.5;T.haut=pPiece(c,[[0,0],[W_,0],[W_,yc-H_*.06],[0,yc+H_*.06]]);T.bas=pPiece(c,[[0,yc+H_*.06],[W_,yc-H_*.06],[W_,H_],[0,H_]]);T.coupe=.5;
  const yk=H_*.4;T.corps=pPiece(c,[[0,yk],[W_,yk],[W_,H_],[0,H_]]);
  PDT[n]=T}}
// ---------- tirs : ronds peints (cyan = Jour, chartreuse = Ombre), le rouge en losange ; contour sombre, cœur blanc
const PCYAN='#4ff3ff',PVERT='#c8ff3a';const PBAL=[];let PGOUT=null,PHALO=null,PHALOF=null,PAURA=null;
function prepBalles(){const s=PR0,r=4.2;
 const f=(coul,halo,los)=>{const n=Math.ceil(r*2.7*2*s),c=mkCv(n,n),x=c.getContext('2d'),m=n/2/s;x.scale(s,s);
  const gr=x.createRadialGradient(m,m,r*.6,m,m,r*2.7);gr.addColorStop(0,halo);gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.beginPath();x.arc(m,m,r*2.7,0,TAU);x.fill();
  const forme=(rr_)=>{x.beginPath();if(los){x.moveTo(m,m-rr_*1.25);x.lineTo(m+rr_*1.05,m);x.lineTo(m,m+rr_*1.25);x.lineTo(m-rr_*1.05,m);x.closePath()}else x.arc(m,m,rr_,0,TAU)};
  x.fillStyle='#071018';forme(r+1.05);x.fill();x.fillStyle=coul;forme(r);x.fill();
  const g2=x.createRadialGradient(m-r*.2,m-r*.25,0,m,m,r*.8);g2.addColorStop(0,'#ffffff');g2.addColorStop(.55,'#f6ffff');g2.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g2;forme(r*.72);x.fill();
  // version « traversable » : la couleur du héros, sans halo, plus pâle
  const p=mkCv(n,n),y=p.getContext('2d');y.scale(s,s);y.globalAlpha=.5;y.fillStyle='#071018';y.beginPath();y.arc(m,m,r*.75+.8,0,TAU);y.fill();y.fillStyle=coul;y.beginPath();y.arc(m,m,r*.75,0,TAU);y.fill();
  return{c,p,t:n/s}};
 PBAL[0]=f(PCYAN,'rgba(60,230,255,.55)');PBAL[1]=f(PVERT,'rgba(190,255,60,.55)');PBAL[2]=f('#ff3048','rgba(255,40,70,.5)',1);
 const gs=s;PGOUT=mkCv(14*gs,18*gs);let x=PGOUT.getContext('2d');x.scale(gs,gs);
 x.beginPath();x.moveTo(7,1);x.bezierCurveTo(9,6,13,9,13,12);x.arc(7,12,6,0,PI);x.bezierCurveTo(1,9,5,6,7,1);x.closePath();x.fillStyle='#6e0f1c';x.fill();x.lineWidth=1.3;x.strokeStyle='#e08a92';x.stroke();   // tour 3 : liseré clair, visible aussi sur le sol rouge sombre de l'Ombre   // 07/12 (tour 2) : bordeaux mat, sans reflet : le rouge vif reste aux losanges qui touchent toujours
 x.fillStyle='rgba(190,70,80,.45)';x.beginPath();x.ellipse(5.5,11.5,1,1.5,.4,0,TAU);x.fill();
 const halo=(c0)=>{const c=mkCv(64,64),x=c.getContext('2d'),g=x.createRadialGradient(32,32,3,32,32,32);g.addColorStop(0,c0);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return c};
 PHALO=halo('rgba(150,60,255,.55)');PHALOF=halo('rgba(255,140,40,.55)');PAURA=halo('rgba(200,20,40,.45)')}
function prepPeint(){if(!PEINT)return;PR0=(H*SCL/rond(H*Z0))*DPRP*1.3;   // préparé un peu plus grand que la vue normale (le héros grossit quand la caméra recule)
 prepRigs();prepDemons();prepBalles();prepDecor();PPC.clear();PPRET=true}
// ---------- le décor « peint » : les calques fixes (sol Jour, sol Ombre, calque de chair, toits du premier plan)
// passent une fois au chargement dans un filtre de Kuwahara (aplats, bords gardés : les joints d'un pixel et
// les petits motifs disparaissent), puis sont désaturés et moins contrastés. La toile #c est ensuite lissée par
// le navigateur au lieu d'être agrandie au plus proche voisin : le décor se lit comme une peinture calme.
function kuwahara(cv,sat,con,mid){const w=cv.width,h=cv.height,g=cv.getContext('2d'),B=96;
 for(let y0=0;y0<h;y0+=B){const ya=max(0,y0-2),yb=min(h,y0+B+2),sh=yb-ya,N=w*sh,im=g.getImageData(0,ya,w,sh),d=im.data;
  const C=[new Float32Array(N),new Float32Array(N),new Float32Array(N),new Float32Array(N),new Float32Array(N),new Float32Array(N)],T=new Float32Array(N);
  for(let i=0,j=0;i<N;i++,j+=4){const a=d[j+3]/255,r=d[j]*a,gg=d[j+1]*a,b=d[j+2]*a,l=.3*r+.59*gg+.11*b;C[0][i]=r;C[1][i]=gg;C[2][i]=b;C[3][i]=d[j+3];C[4][i]=l;C[5][i]=l*l}
  for(const A of C){for(let y=0;y<sh;y++){const o=y*w;for(let x=0;x<w;x++)T[o+x]=A[o+(x>0?x-1:0)]+A[o+x]+A[o+(x<w-1?x+1:x)]}
   for(let y=0;y<sh;y++){const o=y*w,u=(y>0?y-1:0)*w,dn=(y<sh-1?y+1:y)*w;for(let x=0;x<w;x++)A[o+x]=T[u+x]+T[o+x]+T[dn+x]}}
  const Y0=y0-ya,Y1=min(sh,Y0+B);
  for(let y=Y0;y<Y1;y++){const ym=y>0?y-1:0,yp=y<sh-1?y+1:y;for(let x=0;x<w;x++){const xm=x>0?x-1:0,xp=x<w-1?x+1:x;let best=-1,bv=1e18;
    for(const q of[ym*w+xm,ym*w+xp,yp*w+xm,yp*w+xp]){const m=C[4][q],v=C[5][q]*9-m*m;if(v<bv){bv=v;best=q}}
    const j=(y*w+x)*4,a=C[3][best]/9;if(a<1){d[j+3]=0;continue}const k=255/a;let r=C[0][best]/9*k,gg=C[1][best]/9*k,b=C[2][best]/9*k;
    const l=.3*r+.59*gg+.11*b;r=l+(r-l)*sat;gg=l+(gg-l)*sat;b=l+(b-l)*sat;if(con!==1){r=mid+(r-mid)*con;gg=mid+(gg-mid)*con;b=mid+(b-mid)*con}
    d[j]=r;d[j+1]=gg;d[j+2]=b;d[j+3]=a}}
  g.putImageData(im,0,ya+Y0,0,Y0,w,Y1-Y0)}}
function peintDecor(){if(!PEINT)return;const t0=performance.now();
 kuwahara(SOLJ,1,1,0);kuwahara(SOLN,1,1,0);kuwahara(SOLJ,.82,.84,150);kuwahara(SOLN,.8,.86,60);if(ENVC)kuwahara(ENVC,.85,1,0);if(DEVANT)kuwahara(DEVANT,.8,.9,120);if(DEVANTO)kuwahara(DEVANTO,.8,.9,60);
 window.__decor=rond(performance.now()-t0)}
