// ====================================================================
// KAGÉ — 15 PEINT : ce qui se joue, dessiné peint sur la toile #p (au-dessus de la scène)
// La scène (#c) garde le décor, la lumière, le mobilier, les habitants et les effets ; elle ne
// dessine plus le héros, les démons, leurs morts, les morceaux, les tirs ennemis, les gouttes de
// sang ni les coups (crochets « PON() » dans 15-rendu.js, 13-maree.js, 08-effets.js).
// Ordre ici : ombres douces → gouttes de sang → êtres triés par profondeur (démons, morceaux,
// héros cerné avec son anneau) → sang en vol → coups → tirs ennemis (tout en dernier) → point de touche.
// Repère : pixels du monde relatifs à la caméra (x-CX, y-CY), comme 15-rendu.js, mis à l'échelle PR.
// ====================================================================
const PON=()=>PEINT&&PPRET;
// ---------- 08/12 : le Rônin de braise et les démons r4 (03-braise.js) remplacent la marionnette et les démons Gemini ; ?braise=0 rend l'ancien dessin
const BRON=Q.get('braise')!=='0';let RONIN=null,PBT=-1;
const pNet=(g,k)=>{g.imageSmoothingEnabled=k*PR<1.95};   // moins de 2 px d'écran par px de trame : lissé ; au-delà : pixels nets
// 09/12 : rien ne doit ressembler à une balle — sang et morceaux = taches plates brun-bordeaux, sans reflet ni contour, ni rondes ni en losange
let PTACHE=null;
function pTache(){if(PTACHE)return PTACHE;PTACHE=[];for(const c of['#5c1a22','#47201c']){const cv=mkCv(48,24),x=cv.getContext('2d');x.fillStyle=c;x.beginPath();
  const P=[[2,13],[9,7],[17,9],[22,3],[29,8],[40,6],[46,12],[38,16],[41,21],[30,18],[21,22],[14,17],[6,19]];x.moveTo(P[0][0],P[0][1]);for(let i=1;i<=P.length;i++){const a=P[i%P.length],b=P[(i+1)%P.length];x.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}x.closePath();x.fill();PTACHE.push(cv)}return PTACHE}
function pRonin(g,h){if(G.etat==='titre')return;   /* tour 4 : pas de héros sous le texte de l'écran-titre */
 if(!RONIN){BRAISE.regle(PHP);RONIN=BRAISE.rNouveau(h)}const r=RONIN;BRAISE.rMaj(r,h,G.t);
 const jr=ENV.k<.5,S=(h.grosT>0?1.45:1)*(1+clamp((ZOOM/Z0-1)*.8,0,.26)),hx=h.x-CX,hy=h.y-CY,k=PHP/BRAISE.HPX*S;
 // anneau au sol (blanc qui clignote tant qu'il est invulnérable : plus aucune transparence sur le héros) ; halo de furie
 if(!h.mort){const inv=h.inv>0&&h.roulT<=0&&(G.n&4);g.save();g.translate(hx,hy);g.scale(1,.42);g.lineWidth=2.4;g.strokeStyle=jr?'rgba(26,16,36,.55)':'rgba(10,4,16,.6)';g.beginPath();g.arc(0,0,12*S,0,TAU);g.stroke();g.lineWidth=1.6;g.setLineDash([3,2]);g.lineDashOffset=-G.t*9;g.strokeStyle=inv?'#ffffff':PMAG;g.beginPath();g.arc(0,0,12*S,0,TAU);g.stroke();g.setLineDash([]);g.restore()}
 if(h.furT>0){g.globalCompositeOperation='lighter';g.globalAlpha=.4+.06*sin(G.t*5);const rr_=30*S;g.drawImage(PHALOF,hx-rr_,hy-PHP*.55*S-rr_,rr_*2,rr_*2);g.globalAlpha=1;g.globalCompositeOperation='source-over'}
 let couv=0;if(!h.mort)for(const e of ENN){if(e.mort||e.ty>=8||!e.actif)continue;const dx=e.x-h.x,dy=e.y-h.y;if(dx*dx+dy*dy*1.6<26*26&&++couv>=2)break}   // tour 3 : deux démons collés → liseré clair, la silhouette reste lisible
 pNet(g,k);BRAISE.rDessin(g,r,hx,hy,k,couv>=2?1.6:ev(h.x,h.y)?1.15:0);   /* tour 4 : en Ombre (sol rouge), liseré clair permanent, plus fin */g.imageSmoothingEnabled=true;
 if(h.an==='dort'){g.fillStyle='#e8e0ff';g.font='700 5px system-ui,sans-serif';const u=(G.t*.8)%1;g.globalAlpha=1-u;g.fillText('z',hx+6+u*4,hy-PHP*.6-u*8);g.globalAlpha=1}}
// démons : la case d'atlas préparée par peintRendu (BRAISE.dPrep), posée aux pieds
function pDemonB(g,e){const d=BRAISE.dPret(e);if(!d)return false;const dor=!e.actif&&e.os,x=e.x-CX,y=e.y-CY-(e.vol?volH(e):0),kx=d.k*(d.plat?1.25:1),ky=d.k*(d.plat?.62:1);
 g.globalAlpha=dor?.22+.06*sin(G.t*2+e.x):1;g.save();g.translate(x,y);pNet(g,d.k);BRAISE.dTuile(g,d,kx,ky);g.restore();g.globalAlpha=1;g.imageSmoothingEnabled=true;
 const hp=d.H;if(e.deco==='bouclier'){const bx=x+cos(e.sa)*hp*.42,by=y-hp*.45+sin(e.sa)*2;g.save();g.translate(bx,by);g.rotate(e.sa+PI/2);g.fillStyle='#6e4a1c';g.strokeStyle='#1a1008';g.lineWidth=.9;g.beginPath();g.ellipse(0,0,hp*.24,hp*.3,0,0,TAU);g.fill();g.stroke();g.strokeStyle='#d0d0dc';g.lineWidth=.8;g.beginPath();g.ellipse(0,0,hp*.17,hp*.23,0,0,TAU);g.stroke();g.restore()}
 if(d.ty<5&&(e.deco==='couronne'||e.sil==='kami')){const haut=d.bb[1]>=0?(BRAISE.DOY-d.bb[2])*ky:hp;g.save();g.translate(x,y);pDecoTete(g,e,hp,haut);g.restore()}
 return true}
// morts : celles du jeu (une par arme) rejouées sur le démon tramé ; le katana le tranche (mort propre à l'espèce, retramée)
function pMortB(g,e){const d=BRAISE.dPret(e);if(!d)return false;const q=e.mortT,k=e.mort,x=e.x-CX,y=e.y-CY,hp=d.H;g.save();pNet(g,d.k);
 if(k==='tranche')g.translate(x,y);
 else if(k==='vole'){g.translate(x,y-hp*.5);g.rotate(e.rot);g.translate(0,hp*.5)}
 else if(k==='tete'){if(q<1)g.translate(x+((G.n&4)?.6:-.6),y-abs(sin(q*18))*2);else{g.translate(x,y);g.rotate((e.face||1)*PI/2*min(1,(q-1)/.25)*.9)}g.beginPath();g.rect(-hp*2,-hp*.6,hp*4,hp*1.2);g.clip()}
 else if(k==='cloue'){g.translate(x,y-(e.colle?5:0));g.rotate(e.colle?.25*(e.face>0?-1:1):0)}
 else if(k==='ballon'){const kq=max(.15,1-q/.75);g.translate(x,y);g.scale(kq,kq*.6+.4)}
 else g.translate(x+((G.n&2)?1.5:-1.5),y-abs(sin(q*38))*2.5);
 BRAISE.dTuile(g,d,d.k,d.k);g.restore();g.imageSmoothingEnabled=true;return true}
// au sol, sous les êtres : portail d'apparition (grand, avec colonne de lumière et onde, pour les tireurs d'élite et les mini-boss), flèches de menace
function pFleche(g,x0,y0,x1,y1,c,o,w){const a=atan2(y1-y0,x1-x0),t=w*2.6;for(let p=0;p<2;p++){g.strokeStyle=p?c:o;g.lineWidth=p?w:w+1.7;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.moveTo(x1-cos(a-.55)*t,y1-sin(a-.55)*t);g.lineTo(x1,y1);g.lineTo(x1-cos(a+.55)*t,y1-sin(a+.55)*t);g.stroke()}}
function pSol(g,h){g.lineCap='round';g.lineJoin='round';
 for(let i=0;i<nPL;i++){if(PL[i].k!==0)continue;const e=PL[i].o;if(e.mort||(!e.actif&&e.os))continue;const d=BRAISE.dPret(e);if(!d)continue;const x=e.x-CX,y=e.y-CY,gd=d.ty>=5||e.mini;
  if(e.st==='nait'){const q=clamp(1-e.t/(d.T0||.5),0,1),k=sin(q*PI),R=(3+e.r*(gd?1.25:.9))*Math.sqrt(k);
   if(R>1){g.fillStyle=gd?'#ff4a6a':'#7a2cb8';g.beginPath();g.ellipse(x,y,R+.9,(R+.9)*.45,0,0,TAU);g.fill();g.fillStyle='#14061c';g.beginPath();g.ellipse(x,y,R,R*.45,0,0,TAU);g.fill();g.fillStyle='#3a1050';g.fillRect(x-R*.5,y-.4,R,.8)}
   if(gd){const a=.55*k,w=R*(1.1-.5*q),gr=g.createLinearGradient(0,y-95,0,y);gr.addColorStop(0,'rgba(255,70,100,0)');gr.addColorStop(1,d.ty===6?'rgba(255,220,140,'+a+')':'rgba(255,70,100,'+a+')');g.globalCompositeOperation='lighter';g.fillStyle=gr;g.fillRect(x-w,y-95,w*2,95);g.globalCompositeOperation='source-over';
    g.strokeStyle=d.ty===6?'#ffd86a':ev(e.x,e.y)?'#fff4d8':'#ff4a6a';g.lineWidth=1.2;g.setLineDash([4,3]);g.lineDashOffset=G.t*30;g.beginPath();g.ellipse(x,y,(R+6)*(1.6-.6*q),(R+6)*(1.6-.6*q)*.45,0,0,TAU);g.stroke();g.setLineDash([])}}
  else if(gd&&d.entT>0){const u=1-d.entT/.7,R=e.r*(1.2+u*3.2);g.globalAlpha=1-u;g.strokeStyle='#14061c';g.lineWidth=3.4;g.beginPath();g.ellipse(x,y,R,R*.45,0,0,TAU);g.stroke();g.strokeStyle=d.ty===6?'#ffd86a':'#ffffff';g.lineWidth=1.8;g.beginPath();g.ellipse(x,y,R,R*.45,0,0,TAU);g.stroke();g.globalAlpha=1}
  if(d.st==='ant'&&!e.ia){const q=clamp(1-d.t/d.T,0,1),eo=ev(e.x,e.y),bl=q>.66&&((G.n>>2)&1),c=bl?'#ffffff':eo?'#fff08a':'#ff2a3a',o=eo?'#14000a':'#1a0006';
   if(d.ty===0){const dx=h.x-e.x,dy=h.y-e.y,l=hyp(dx,dy)||1,L=min(l-7,44)*(.35+.65*q);if(L>6)pFleche(g,x+dx/l*5,y+dy/l*5,x+dx/l*(5+L),y+dy/l*(5+L),c,o,1.5)}
   else if(d.ty===3&&d.mode==='charge'){const l=hyp(e.vx,e.vy)||1,L=44+92*q;pFleche(g,x+e.vx/l*10,y+e.vy/l*10,x+e.vx/l*L,y+e.vy/l*L,c,o,2.6)}}}}
// par-dessus les tirs : le « ! » de menace (grand, cerné), dont le point a la couleur du tir qui va partir (rouge = contact)
function pSignes(g){const h=G.h,L=PSG;let n=0,pres=0;
 for(let i=0;i<nPL;i++){if(PL[i].k!==0)continue;const e=PL[i].o;if(e.mort||!e.actif)continue;const d=BRAISE.dPret(e);if(!d||d.st!=='ant')continue;if(n>=L.length)L.push({e:null,d:null,q:0,p:0});const o=L[n++];o.e=e;o.d=d;o.q=clamp(1-d.t/d.T,0,1);o.p=hyp(e.x-h.x,e.y-h.y)<32?1:0}
 // tour 3 : près du héros (32 px), deux « ! » au plus — ceux qui vont frapper le plus tôt — et poussés vers l'extérieur
 for(let a=0;a<n;a++){const o=L[a];if(!o.p)continue;let rg=0;for(let b=0;b<n;b++)if(b!==a&&L[b].p&&(L[b].q>o.q||L[b].q===o.q&&b<a))rg++;if(rg>=2)o.p=2}
 for(let a=0;a<n;a++){const o=L[a];if(o.p===2)continue;const e=o.e,d=o.d,q=o.q,s=(d.ty>=5||e.gros?1.5:d.ty===0?.8:1.2)*max(1,ZOOM/Z0),eo=ev(e.x,e.y);
  let x=e.x-CX,top=e.y-CY-(e.vol?volH(e):0)-(d.bb[1]>=0?(BRAISE.DOY-d.bb[2])*d.k*(d.plat?.62:1):d.H)-2.5-(q<.15?1.5:0);
  {const ux=x*W/VW,uy=top*H/VH;if(uy<TXH+26&&abs(ux-W/2)<115||G.note.vie>0&&uy>H-34&&abs(ux-W/2)<150)continue}
  if(o.p){const dx=e.x-h.x,dy=e.y-h.y,l=hyp(dx,dy)||1;x+=dx/l*12;top+=dy/l*8;if(abs(x-(h.x-CX))<15)x=h.x-CX+(dx>=0?15:-15);if(top>h.y-CY-PHP-4&&top<h.y-CY+6&&abs(x-(h.x-CX))<18)x=h.x-CX+(dx>=0?19:-19)}
  const ct=d.ty===0||d.ty===6||(d.ty===3&&d.mode==='charge'),dot=ct?'#ff2a3a':e.ia?'#ffffff':(d.ty===1?PCYAN:PVERT),fl=q>.6&&((G.n>>2)&1);
  // cerne selon le monde : sombre en Jour ; en Ombre (sol rouge) un filet clair autour du cerne noir, et le clignotement passe au jaune pâle
  if(eo){g.fillStyle='#fff4d8';g.fillRect(x-2.4*s,top-14.1*s,4.8*s,10*s);g.fillRect(x-2.9*s,top-5.1*s,5.8*s,5.8*s)}
  g.fillStyle=eo?'#0a0208':'#3a0008';g.fillRect(x-1.7*s,top-13.4*s,3.4*s,8.6*s);g.fillRect(x-2.2*s,top-4.4*s,4.4*s,4.4*s);
  g.fillStyle=fl?(eo?'#fff08a':'#ff2a3a'):'#ffffff';g.fillRect(x-1.1*s,top-12.8*s,2.2*s,7.4*s);g.fillStyle=dot;g.fillRect(x-1.6*s,top-3.8*s,3.2*s,3.2*s);g.fillStyle='#ffffff';g.fillRect(x-1.6*s,top-3.8*s,.9*s,.9*s)}}
const PSG=[];
// ---------- quel démon Gemini pour quel démon du jeu
function pType(e){if(e.ty>=8)return null;if(e.elite)return'ombre';const s=e.sil;
 if(s==='eclair')return'onigiri';if(s==='kami'||s==='roi')return'tofu';if(s==='volant')return'lanterne';if(s==='mammouth'||s==='rampant'||s==='glouton')return'brute';
 return['tofu','lanterne','parapluie','brute','cloche'][e.ty]}
// taille peinte (hauteur, pixels du monde), en fraction du héros peint ; les grands (tireurs d'élite, mini-boss, variantes « gros ») gardent leur facteur
const PHT=new WeakMap(),PKT={tofu:.5,onigiri:.44,lanterne:.46,parapluie:.66,brute:.84,ombre:.78,cloche:.9};
const PKS={mammouth:1.08,glouton:1.04,rampant:.8,roi:1.9,eclair:.9,kami:1};
function pHaut(e,t){let v=PHT.get(e);if(v)return v;v=PHP*(PKT[t]||.6)*(e.sil?(PKS[e.sil]||1):e.gros?(e.sc||2)*(e.elite?.75:.8):1);PHT.set(e,v);return v}
// ---------- les morceaux (MORC) d'un démon peint : 11-demons.js pose MPK pendant tue / eclate / majMort
let MPK=null;
{const enrobe=f=>function(e){const av=MPK;if(PEINT&&e&&e.ty<8){const t=pType(e);MPK=t?{t,hp:pHaut(e,t)}:null}try{return f.apply(this,arguments)}finally{MPK=av}};
 tue=enrobe(tue);eclate=enrobe(eclate);majMort=enrobe(majMort)}
// un morceau peint garde la taille du morceau en pixels qu'il remplace (pas plus de fouillis qu'avant) ; les corps couchés (moitié, corps sans tête) sont la vraie moitié peinte
function pGib(m){const T=PDT[m.pk.t];if(!T)return null;if(m.couche)return m.pi&1?T.bas:T.corps;return T.gib[m.pi%T.gib.length]}
function pGibTaille(m,p){if(m.couche)return m.pk.hp;const s=m.s&&m.s.c?max(m.s.c.width,m.s.c.height):6;return min(m.pk.hp,s*1.3/max(p.w,p.h))}
function pPoseMorceau(m){const p=pGib(m);if(!p)return false;const k=pGibTaille(m,p);if(BRON){const w=clamp(max(p.w,p.h)*k*.9,3,11),ci=(m.y>>3)*HMW+(m.x>>3);if(G.mode||SGD[ci]>=16)return true;SGD[ci]+=3;   /* tour 4 : en essai, les morceaux ne restent pas au sol */solx.globalAlpha=G.mode?.2:.3;solx.drawImage(pTache()[1],m.x-w/2,m.y-1-w*.25,w,w*.5);solx.globalAlpha=1;return true}solx.save();solx.globalAlpha=.3;solx.translate(m.x,m.y-1);solx.rotate(m.rot||0);solx.drawImage(p.c,-p.w*k/2,-p.h*k/2,p.w*k,p.h*k);solx.restore();return true}
// ---------- état du rendu peint (jamais dans G : la sauvegarde et la simulation l'ignorent)
const PHS={f:1,ech:null,lx:0,ly:0,t:-1,hs:0};let PSH=null;
function prepHeroToile(){
 PSH=mkCv(64,32);const x=PSH.getContext('2d'),g=x.createRadialGradient(32,16,2,32,16,30);g.addColorStop(0,'rgba(10,6,4,.5)');g.addColorStop(1,'rgba(10,6,4,0)');x.setTransform(1,0,0,.5,0,8);x.fillStyle=g;x.fillRect(0,-16,64,64)}
// ---------- marionnette
function pArme(x,k,a,kl,v,omb){x.save();x.rotate(a);
 if(k==='katana'){const p=v.p.katana;if(p){x.scale(kl*.85,.85);x.drawImage(omb?p.o:p.c,-p.ax,-p.ay,p.w,p.h)}}
 else if(k==='sulf'){const L=10*kl;x.fillStyle='#1c1a22';x.beginPath();x.rect(-1.5,-1.4,L,2.8);x.fill();x.fillStyle='#5a5866';x.fillRect(0,-.9,L-2.5,.8);x.fillStyle='#b08a3a';x.fillRect(L*.55,-1.6,1.1,3.2)}
 else if(k==='chaine'){const L=6*kl;x.strokeStyle='#3a3e4c';x.lineWidth=1.3;x.setLineDash([1.4,.9]);x.beginPath();x.moveTo(0,0);x.lineTo(L,0);x.stroke();x.setLineDash([]);x.fillStyle='#d0d6e4';x.beginPath();x.arc(L,0,1.3,0,TAU);x.fill()}
 else if(k==='etoile'){x.fillStyle='#d8dee8';x.strokeStyle='#22202a';x.lineWidth=.6;x.beginPath();for(let i=0;i<8;i++){const r=i&1?.9:2.6,b=i/8*TAU;x.lineTo(cos(b)*r+1,sin(b)*r)}x.closePath();x.fill();x.stroke()}
 x.restore()}
function pMarion(x,q,omb,typ,cont){const v=PV[q.v];if(!v)return;const ord=PORD[q.v],hp=v.p.torse,dos=q.v==='AQ'||q.v==='AK';
 x.save();if(q.f<0)x.scale(-1,1);
 if(q.coupe){x.beginPath();x.rect(-PHP*2,-PHP*3,PHP*4,PHP*3);x.clip()}
 if(q.tuck!==null){x.translate(0,-PHP*.36);x.rotate(q.tuck);x.scale(.84,.84);x.translate(0,PHP*.36)}
 if(q.sq!==1)x.scale(1+(1-q.sq)*.7,q.sq);
 x.translate(q.root[0],q.root[1]);
 if(q.bloc){const hp_=v.p.torse;x.translate(hp_.tx,hp_.ty);x.rotate(q.bloc);x.translate(-hp_.tx,-hp_.ty)}
 if(q.vide){const t=v.p.tete;if(t&&q.masque&&!cont){x.save();x.translate(q.masque[0]*PU-q.root[0],q.masque[1]*PU-q.root[1]);x.rotate(1.4);x.drawImage(t.c,-t.w/2,-t.h/2,t.w*.9,t.h*.9);x.restore()}x.restore();return}
 const tuckR=q.tuck!==null,armeLibre=q.arme&&!v.p.brasD;
 if(armeLibre&&dos&&!tuckR&&!cont){x.save();x.translate(q.arme.hx-q.root[0],q.arme.hy-q.root[1]);pArme(x,q.arme.k,q.arme.a,q.arme.kl,v,omb);x.restore()}   // de dos : l'arme passe derrière le corps
 for(const n of ord){
  if(n==='masque'&&!(typ==='B'&&omb))continue;if(n==='tete'&&typ==='B'&&omb)continue;
  const p=v.p[n];if(!p)continue;const img=cont?(cont===1?p.sd:cont===2?p.sl:p.sm):omb&&n!=='masque'?p.o:p.c,jambe=n==='jambeG'||n==='jambeD'||n==='jambes'||n==='pans';
  x.save();
  if(!jambe){x.translate(hp.tx,hp.ty);x.rotate(q.rt.torse);x.translate(-hp.tx,-hp.ty)}
  x.translate(p.tx,p.ty);
  if(n==='tete'||n==='masque'||n==='chapeau'){x.translate(q.hoff[0],q.hoff[1]);x.rotate(q.rt.tete)}
  if(n==='jambes'||n==='pans')x.transform(1,0,q.sk*(n==='pans'?.5:1),1,0,0);
  let r=tuckR&&n!=='torse'&&n!=='tete'?(n==='jambeG'||n==='brasD'?-.9:.9):(q.rt[n]||0);x.rotate(r);
  const kl=q.kl[n];if(kl&&kl!==1&&n!=='torse')x.scale(1,kl);
  if(cont){const o_=cont===3?p.om:p.ot;if(img)x.drawImage(img,-p.ax-o_,-p.ay-o_,p.w+o_*2,p.h+o_*2);x.restore();continue}
  x.drawImage(img,-p.ax,-p.ay,p.w,p.h);
  if(n==='brasD'&&q.arme&&!tuckR){const M=PMAIN[q.v],k=v.k*.5;x.translate(M[0]*k,M[1]*k);if(kl&&kl!==1)x.scale(1,1/kl);pArme(x,q.arme.k,q.arme.a-q.rt.torse-r,q.arme.kl,v,omb)}
  x.restore()}
 if(armeLibre&&!dos&&!tuckR&&!cont){x.save();x.translate(q.arme.hx-q.root[0],q.arme.hy-q.root[1]);pArme(x,q.arme.k,q.arme.a,q.arme.kl,v,omb);x.restore()}
 if(q.obj&&!cont){x.save();const M=q.main;x.translate(M[0]*PU-q.root[0],M[1]*PU-q.root[1]-3);const gr=x.createRadialGradient(0,0,1,0,0,9);gr.addColorStop(0,q.obj===2?'rgba(255,200,120,.9)':'rgba(255,240,170,.9)');gr.addColorStop(1,'rgba(255,200,80,0)');x.fillStyle=gr;x.fillRect(-9,-9,18,18);
  x.fillStyle=q.obj===2?'#e8742a':'#ffd24a';x.strokeStyle='#2a1406';x.lineWidth=.8;x.beginPath();x.ellipse(0,0,2.6,3.4,0,0,TAU);x.fill();x.stroke();x.restore()}
 x.restore()}
// point d'attache de l'écharpe (bas de la tête), en pixels du monde relatifs aux pieds
function pCou(q){const v=PV[q.v];if(!v||!v.p.tete)return[0,-PHP*.75];const hp=v.p.torse,t=v.p.tete,c=cos(q.rt.torse),s=sin(q.rt.torse);
 let dx=t.tx+q.hoff[0]-hp.tx,dy=t.ty+q.hoff[1]-hp.ty+2;const x=hp.tx+dx*c-dy*s+q.root[0],y=hp.ty+dx*s+dy*c+q.root[1];return[x*q.f,y]}
function pEcharpe(h,ax,ay,dt,vx,vy){if(!PHS.ech){PHS.ech=[];for(let i=0;i<10;i++)PHS.ech.push({x:ax,y:ay,px:ax,py:ay})}
 const c=PHS.ech,L=2.1,K=.5;c[0].x=ax;c[0].y=ay;c[0].px=ax;c[0].py=ay;
 if(dt<=0||dt>.2){if(dt>.2)for(const p of c){p.x=p.px=ax;p.y=p.py=ay}return}
 const sg=PHS.f>0?-1:1,wx=-vx*.7+sg*26*K,wy=-vy*.5+14*K,n=hyp(wx,wy)||1;
 for(let i=1;i<c.length;i++){const p=c[i],qx=(p.x-p.px)*.93,qy=(p.y-p.py)*.93,fl=sin(G.t*7-i*.9)*(34*K+hyp(vx,vy)*.3);
  p.px=p.x;p.py=p.y;p.x+=qx+(wx+(-wy/n)*fl)*dt*dt*6;p.y+=qy+(wy+(wx/n)*fl)*dt*dt*6}
 for(let it=0;it<3;it++)for(let i=1;i<c.length;i++){const a=c[i-1],b=c[i],dx=b.x-a.x,dy=b.y-a.y,d=hyp(dx,dy)||1,k=(d-L)/d;
  if(i===1){b.x-=dx*k;b.y-=dy*k}else{a.x+=dx*k*.5;a.y+=dy*k*.5;b.x-=dx*k*.5;b.y-=dy*k*.5}}}
function pEcharpeDessin(x,ox,oy,omb,S){S=S||1;const c0=PHS.ech;if(!c0)return;const gch=[],drt=[],c=[],t=G.t;
 for(let i=0;i<c0.length;i++){const a=c0[max(0,i-1)],b=c0[min(c0.length-1,i+1)],dx=b.x-a.x,dy=b.y-a.y,d=hyp(dx,dy)||1,o=sin(t*8-i*.95)*i*.25;c.push({x:(c0[i].x-ox-dy/d*o)/S,y:(c0[i].y-oy+dx/d*o)/S})}
 for(let i=0;i<c.length;i++){const a=c[max(0,i-1)],b=c[min(c.length-1,i+1)],dx=b.x-a.x,dy=b.y-a.y,d=hyp(dx,dy)||1,w=lerp(1.5,.45,i/(c.length-1))*(1+.2*sin(t*9-i));
  gch.push([c[i].x-dy/d*w,c[i].y+dx/d*w]);drt.push([c[i].x+dy/d*w,c[i].y-dx/d*w])}
 x.beginPath();x.moveTo(gch[0][0],gch[0][1]);for(let i=1;i<gch.length;i++)x.lineTo(gch[i][0],gch[i][1]);for(let i=drt.length-1;i>=0;i--)x.lineTo(drt[i][0],drt[i][1]);x.closePath();
 x.fillStyle=omb?'#5a1630':'#c0432a';x.fill();x.lineWidth=.6;x.strokeStyle='#2b120c';x.stroke();
 x.beginPath();x.moveTo(c[0].x,c[0].y);for(let i=1;i<c.length-2;i++)x.lineTo(c[i].x+.3,c[i].y-.5);x.strokeStyle=omb?'rgba(220,90,150,.45)':'rgba(250,150,100,.55)';x.lineWidth=.5;x.stroke()}
// ---------- le héros : marionnette dans une petite toile, cernée (sombre en Jour, claire en Ombre), anneau sous les pieds
function pHeros(g,h){if(BRON)return pRonin(g,h);const an=ANIMS[h.an]?h.an:h.jeuT>0&&ANIMS[h.jeu]?h.jeu:'attente',A=ANIMS[an],f=flo(h.af*A.fps),fr=A.once?min(A.n-1,f):f%A.n,mv=h.mv&&ATKMV[an]?1:0;
 const q=poseP(PHERO,an,fr,h.dir,mv);if(q.f!==0)PHS.f=q.f;const qq=q.f===0?Object.assign({},q,{f:PHS.f}):q;
 const omb=h.furT>0?((G.n>>2)&1):h.omb,jr=ENV.k<.5,S=(h.grosT>0?1.45:1)*(1+clamp((ZOOM/Z0-1)*.8,0,.26)),hx=h.x-CX,hy=h.y-CY;
 // vitesse vue par le rendu (pour l'écharpe)
 const dt=PHS.t<0?0:G.t-PHS.t,vx=dt>0?(h.x-PHS.lx)/dt:0,vy=dt>0?(h.y-PHS.ly)/dt:0;PHS.t=G.t;PHS.lx=h.x;PHS.ly=h.y;
 const cou=pCou(qq);if(PHERO==='A')pEcharpe(h,h.x+cou[0]*S,h.y+cou[1]*S,dt,clamp(vx,-300,300),clamp(vy,-300,300));
 // anneau et halo
 if(!h.mort){g.save();g.translate(hx,hy);g.scale(1,.42);g.lineWidth=2.4;g.strokeStyle=jr?'rgba(26,16,36,.55)':'rgba(10,4,16,.6)';g.beginPath();g.arc(0,0,12*S,0,TAU);g.stroke();g.lineWidth=1.6;g.setLineDash([3,2]);g.lineDashOffset=-G.t*9;g.strokeStyle=PMAG;g.beginPath();g.arc(0,0,12*S,0,TAU);g.stroke();g.setLineDash([]);g.restore()}
 if(!jr||h.furT>0){g.globalCompositeOperation='lighter';g.globalAlpha=.4+.06*sin(G.t*5);const Hh=h.furT>0?PHALOF:PHALO,r=30*S;g.drawImage(Hh,hx-r,hy-PHP*.55*S-r,r*2,r*2);g.globalAlpha=1;g.globalCompositeOperation='source-over'}
 // la marionnette, dessinée deux fois : contour cuit (sombre en Jour, clair en Ombre) puis les pièces
 const cl=h.inv>0&&!h.mort&&h.jeuT<=0&&h.roulT<=0&&(G.n&2),dos=q.v==='AQ'||q.v==='AK',fl=(h.jeu==='touche'||h.jeu==='toucheLourd')&&h.jeuT>.2&&(G.n&2);
 g.save();g.translate(hx,hy);g.scale(S,S);
 g.globalAlpha=cl?.3:.8+.12*sin(G.t*6);pMarion(g,qq,omb,PHERO,3);   // liseré magenta (29/11)
 g.globalAlpha=cl?.35:.95;pMarion(g,qq,omb,PHERO,fl?2:jr?1:2);
 g.globalAlpha=cl?.5:1;
 if(PHERO==='A'&&!dos&&!h.mort)pEcharpeDessin(g,h.x,h.y,omb,S);
 pMarion(g,qq,omb,PHERO,0);
 if(PHERO==='A'&&dos&&!h.mort)pEcharpeDessin(g,h.x,h.y,omb,S);
 if(q.flaque){g.fillStyle=omb?'rgba(20,6,26,.55)':'rgba(30,40,70,.5)';g.beginPath();g.ellipse(0,0,3+11*q.flaque,1.5+4*q.flaque,0,0,TAU);g.fill()}
 if(q.zz){g.fillStyle='#e8e0ff';g.font='700 5px system-ui,sans-serif';const k=(G.t*.8)%1;g.globalAlpha=1-k;g.fillText('z',6+k*4,-PHP*.6-k*8)}
 g.restore();
 g.globalAlpha=1}
// ---------- démons
function pDecoTete(g,e,hp,haut){const t=G.t;
 if(e.deco==='couronne'||e.elite||e.sil==='roi'){const c=e.elite?'#e84030':'#ffcc3a',w=max(7,hp*.28),y=-haut-1;g.fillStyle=c;g.strokeStyle='#2a1406';g.lineWidth=.8;g.beginPath();
  g.moveTo(-w/2,y);g.lineTo(-w/2,y-w*.35);g.lineTo(-w/4,y-w*.18);g.lineTo(0,y-w*.5);g.lineTo(w/4,y-w*.18);g.lineTo(w/2,y-w*.35);g.lineTo(w/2,y);g.closePath();g.fill();g.stroke();
  g.fillStyle=(G.n&8)?'#ffffff':'#ff5a8a';g.beginPath();g.arc(0,y-w*.12,w*.07,0,TAU);g.fill()}
 else if(e.sil==='kami'){const y=-haut;g.strokeStyle='#3a2a14';g.lineWidth=.9;g.beginPath();g.moveTo(0,y+1);g.quadraticCurveTo(2,y-3,1,y-5);g.stroke();g.fillStyle=(G.n&2)?'#ffe46a':'#ff5a1c';g.beginPath();g.arc(1,y-5.5,1.4+(G.n&1)*.4,0,TAU);g.fill()}}
function pDemon(g,e){if(BRON)return pDemonB(g,e);const t=pType(e),T=PDT[t];if(!T)return false;const hp=pHaut(e,t),w=hp*T.w;
 let sx=1,sy=1,rot=0,dx=0,dy=0,al=1;const ph=e.af*7+e.x*.01,st=e.st;
 if(t==='tofu'){const s=sin(ph*1.3);sy=s>0?1+.1*s:1-.13*min(1,-s*2);dy=-max(0,s)*hp*.12}
 else if(t==='onigiri'){rot=sin(ph*1.6)*.14;sy=1+abs(sin(ph*1.6))*.06}
 else if(t==='lanterne'){sx=1+sin(ph*2.2)*.07;rot=sin(ph*.6)*.08;dy=-(e.vol?volH(e):5+sin(G.t*4+e.x)*2)}
 else if(t==='brute'){sy=1+sin(ph*.7)*.03;if(e.sil==='rampant'){sy*=.5;sx*=1.35+sin(ph*2)*.08}}
 else if(t==='cloche'){rot=sin(ph*.35)*.07;sy=1+sin(ph*.7)*.03}
 else{sy=1+sin(ph*.8)*.04;rot=sin(ph*.5)*.05}
 if(st==='ant'){dx=(G.n&2)?1:-1;sx*=1.08;sy*=.93}else if(st==='tir'||st==='crache'){const k=abs(sin(e.af*12));sx*=1+.06*k;sy*=1-.04*k}
 else if(st==='peur'){dx=((G.n>>1)&1)?.8:-.8;rot+=.08}else if(st==='vomi'){dx=(G.n&2)?1:-1;rot+=.12}else if(st==='dos'){rot*=.3}
 if(st==='nait'){const u=clamp(1-e.t/.5,.05,1);sy*=u;sx*=2-u;al=clamp(1-e.t/.5,.1,1)}
 const eo=ev(e.x,e.y),dor=!e.actif&&e.os;if(dor)al=.22+.06*sin(G.t*2+e.x);
 sx/=Math.sqrt(sy);const mir=e.face>0?-1:1,x=e.x-CX+dx,y=e.y-CY+dy;
 if(eo&&!dor){g.globalCompositeOperation='lighter';g.globalAlpha=.22+.08*sin(G.t*3+e.x);const r=hp*.7;g.drawImage(PAURA,x-r,y-hp*.5-r,r*2,r*2);g.globalCompositeOperation='source-over'}
 g.globalAlpha=al;g.save();g.translate(x,y);g.rotate(rot);g.scale(mir*sx,sy);
 const bl=blessure(e),im=eo?T.o:bl===2?T.b2:bl===1?T.b1:T.c;g.drawImage(im,-w/2,-hp,w,hp);
 if(e.flash>0){g.globalAlpha=.7*al;g.drawImage(T.blanc,-w/2,-hp,w,hp)}
 g.restore();g.globalAlpha=1;
 if(e.deco==='bouclier'){const bx=x+cos(e.sa)*hp*.42,by=y-hp*.45+sin(e.sa)*2;g.save();g.translate(bx,by);g.rotate(e.sa+PI/2);g.fillStyle='#6e4a1c';g.strokeStyle='#1a1008';g.lineWidth=.9;g.beginPath();g.ellipse(0,0,hp*.24,hp*.3,0,0,TAU);g.fill();g.stroke();g.strokeStyle='#d0d0dc';g.lineWidth=.8;g.beginPath();g.ellipse(0,0,hp*.17,hp*.23,0,0,TAU);g.stroke();g.restore()}
 g.save();g.translate(x,y);pDecoTete(g,e,hp,hp*sy*.98);g.restore();
 return true}
// les morts : la même image peinte, coupée, retournée, dégonflée ; les morceaux qui volent viennent de morceau() (MORC, ci-dessous)
function pMort(g,e){if(BRON)return pMortB(g,e);const t=pType(e),T=PDT[t];if(!T)return false;const hp=pHaut(e,t),w=hp*T.w,q=e.mortT,k=e.mort,mir=e.face>0?-1:1,x=e.x-CX,y=e.y-CY;
 const piece=(p,ox,oy,r)=>{g.save();g.translate(x+ox,y+oy);g.rotate(r||0);g.scale(mir,1);g.drawImage(p.c,(p.x0-T.w/2)*hp,(p.y0-1)*hp,p.w*hp,p.h*hp);g.restore()};
 if(k==='vole'){g.save();g.translate(x,y-hp*.5);g.rotate(e.rot);g.scale(mir,1);g.drawImage(T.b2,-w/2,-hp/2,w,hp);g.restore()}
 else if(k==='tete'){if(q<1)piece(T.corps,(G.n&4)?.6:-.6,-abs(sin(q*18))*2,0);else piece(T.corps,0,0,(e.face||1)*PI/2*min(1,(q-1)/.25)*.9)}
 else if(k==='tranche'){const sens=e.mdx<0?-1:1,kq=min(1,q/.5);piece(T.bas,0,0,q>.85?-sens*PI/2*.9*min(1,(q-.85)/.3):0);
  if(q<.5){piece(T.haut,sens*kq*kq*hp*.5,kq*kq*hp*.22+kq*kq*kq*hp*.15,sens*kq*.6);if(q<.1){g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=1.2;g.beginPath();g.moveTo(x-w*.7,y-hp*.5+w*.04);g.lineTo(x+w*.7,y-hp*.5-w*.04);g.stroke()}}}
 else if(k==='cloue'){g.save();g.translate(x,y-(e.colle?5:0));g.rotate(e.colle?.25*mir:0);g.scale(mir,1);g.drawImage(T.b1,-w/2,-hp,w,hp);g.restore()}
 else if(k==='ballon'){const kq=max(.15,1-q/.75),ww=w*kq,hh=hp*(kq*.6+.4);g.save();g.translate(x,y);g.scale(mir,1);g.drawImage(T.c,-ww/2,-hh,ww,hh);g.restore()}
 else{const j=(G.n&2)?1.5:-1.5,hop=abs(sin(q*38))*2.5;g.save();g.translate(x+j,y-hop);g.scale(mir,1);g.drawImage(T.b2,-w/2,-hp,w,hp);if(G.n&4){g.globalAlpha=.5;g.drawImage(T.blanc,-w/2,-hp,w,hp);g.globalAlpha=1}g.restore()}
 return true}
function pMorc(g,m){const p=pGib(m);if(!p)return;const k=pGibTaille(m,p);g.save();g.globalAlpha=(m.z>0?1:ev(m.x,m.y)?clamp(m.vie/2.5,.45,1)*.62:clamp((m.vie-2)/3,.18,.8));g.translate(m.x-CX,m.y-m.z-CY-2);g.rotate(m.rot||0);if(BRON){g.restore();const w=clamp(max(p.w,p.h)*k*.9,3,11),al=m.z>0?(G.mode?.45:.8):G.mode?0:clamp((m.vie-2.5)/3,0,.5);if(al>.02){g.globalAlpha=al;g.drawImage(pTache()[1],m.x-CX-w/2,m.y-(m.z>0?m.z:0)-CY-w*.25,w,w*.5);g.globalAlpha=1}return}   /* 08/12 : morceaux de chair en aplats (plus de bouts d'images Gemini) */g.drawImage(p.c,-p.w*k/2,-p.h*k/2,p.w*k,p.h*k);g.restore()}   // au sol côté Jour : pâlis vite, jamais un tapis (29/11)
// ---------- les coups du héros (arcs lisses)
function pCoups(g,h){const s=h.sw;if(s.t>=s.d+.06||!s.arme)return;const p=min(1,s.t/s.d),x0=h.x+cos(s.a)*4-CX,y0=h.y-12-CY;
 g.save();g.lineCap='round';
 if(s.arme==='chaine'){const R=ARMES.chaine.portee,e=p<.5?2*p*p:1-2*(1-p)*(1-p),an=s.a-s.sens*1.3+s.sens*2.6*e,lag=1.3*sin(p*PI),fl=!G.mode&&CA('fleau');
  g.beginPath();for(let i=0;i<=16;i++){const k=i/16,a=an-s.sens*lag*k*k,r=R*k*(.55+.45*sin(min(1,p*1.6)*PI/2)),x=x0+cos(a)*r,y=y0+sin(a)*r*.72;i?g.lineTo(x,y):g.moveTo(x,y)}
  g.strokeStyle=fl?'#6a1828':'#2e3242';g.lineWidth=2.2;g.stroke();g.strokeStyle=fl?'#ff6070':'#c8d0e0';g.lineWidth=1;g.setLineDash([1.6,1.2]);g.stroke();g.setLineDash([]);
  const a=an-s.sens*lag,r=R*(.55+.45*sin(min(1,p*1.6)*PI/2));g.fillStyle='#ffffff';g.beginPath();g.arc(x0+cos(a)*r,y0+sin(a)*r*.72,1.8,0,TAU);g.fill()}
 else{const mu=!G.mode&&CA('muramasa'),R=ARMES.katana.portee*(mu?1.3:1),c=s.c===2,col=mu?(c?'255,176,192':'255,48,80'):c?'255,228,106':'214,236,248',a0=s.a-s.sens*1.05,a1=a0+s.sens*2.1*min(1,p*1.5),n=14;
  for(let i=0;i<n;i++){const k0=i/n,k1=(i+1)/n,al=k1*(1-p*.75);if(al<.05)continue;const b0=lerp(a0,a1,k0),b1=lerp(a0,a1,k1),wv=sin(k1*PI)*(c?5:3.6)+.6;
   g.beginPath();g.ellipse(x0,y0,R,R*.72,0,min(b0,b1),max(b0,b1));g.strokeStyle='rgba('+col+','+(al*.55).toFixed(3)+')';g.lineWidth=wv;g.stroke();
   g.beginPath();g.ellipse(x0,y0,R+wv*.3,(R+wv*.3)*.72,0,min(b0,b1),max(b0,b1));g.strokeStyle='rgba(255,255,255,'+min(1,al*1.2).toFixed(3)+')';g.lineWidth=.9;g.stroke()}}
 g.restore()}
// ---------- tout le dessin peint de l'image
const PL=[];let nPL=0,PDENSE=0;
function pPousse(y,k,o){if(nPL>=PL.length)PL.push({y:0,k:0,o:null});const d=PL[nPL++];d.y=y;d.k=k;d.o=o}
function peintRendu(){const g=pvx,h=G.h;PR=(H*SCL/VH)*DPRP;
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,pv.width,pv.height);if(!PPRET)return;if(MONTRE==='peint'){plancheP(g);return}
 g.setTransform(PR,0,0,PR,0,0);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='low';
 const x0=CX-60,x1=CX+VW+60,y0=CY-30,y1=CY+VH+80;
 // la liste : démons peints (vivants ou mourants), morceaux peints, le héros
 nPL=0;
 for(const e of ENN){if(e.x<x0||e.x>x1||e.y<y0||e.y>y1+40||e.ty>=8)continue;if(!pType(e))continue;pPousse(e.y,0,e)}
 for(let i=0;i<MORC.length;i++){const m=MORC[i];if(m.vie>0&&m.pk&&m.x>x0&&m.x<x1&&m.y>y0&&m.y<y1+40)pPousse(m.y,1,m)}
 if(PDPRET){for(const p of props)if(p.pd&&!p.casse&&p.x>x0-40&&p.x<x1+40&&p.y>y0&&p.y<y1+60)pPousse(p.y,3,p);
  for(const p of PNJ)if(p.x>x0&&p.x<x1&&p.y>y0&&p.y<y1+40)pPousse(p.y,4,p);
  for(const c of COFFRES)if(c.pd&&!(c.omb&&!h.omb)&&c.x>x0&&c.x<x1&&c.y>y0&&c.y<y1+30)pPousse(c.y,5,c)}
 pPousse(h.y,2,h);
 for(let i=1;i<nPL;i++){const d=PL[i],y=d.y,k=d.k,o=d.o;let j=i-1;while(j>=0&&PL[j].y>y){PL[j+1].y=PL[j].y;PL[j+1].k=PL[j].k;PL[j+1].o=PL[j].o;j--}PL[j+1].y=y;PL[j+1].k=k;PL[j+1].o=o}
 // 08/12 : les démons visibles sont retramés avant tout dessin (une case d'atlas chacun)
 if(BRON){BRAISE.regle(PHP);BRAISE.dDebut(G.t,G.n,h);const dtR=PBT<0?0:clamp(G.t-PBT,0,.1);PBT=G.t;let nv=0,j=0;for(let i=0;i<nPL;i++)if(PL[i].k===0)nv++;for(let i=0;i<nPL;i++){const d=PL[i];if(d.k===0)BRAISE.dPrep(d.o,h,dtR,ev(d.o.x,d.o.y)?1:0,nv,j++)}}
 PQ('p-liste');
 // ombres douces
 for(let i=0;i<nPL;i++){const d=PL[i];if(d.k===1)continue;const o=d.o;let r;if(d.k>=3){if(d.k===4)r=4.6;else{const s=o.pd.j;r=min(s.w*.5,26)}pdOmbre(g,o,r);continue}if(d.k===2){if(o.mort&&o.mortT>.6)continue;r=PHP*.42}else{if(o.mort||(!o.actif&&o.os))continue;if(BRON){if(o.st==='nait')continue;r=max(4,o.r*(o.ty===1?.8:1.05))}else{const t=pType(o);r=pHaut(o,t)*PDT[t].w*.42*(t==='lanterne'?.7:1)}}
  g.drawImage(PSH,o.x-CX-r,o.y-CY-r*.38,r*2,r*.76)}
 if(BRON)pSol(g,h);
 // gouttes de sang à ramasser (bordeaux mat, plus petites : jamais confondues avec un losange rouge)
 if(!G.mode)for(let i=0;i<nSG;i++){if(sgV[i]<1.6&&((G.n>>2)&1))continue;const x=sgX[i]-CX,y=sgY[i]-sgZ[i]-CY-(sgZ[i]>0?0:abs(sin(G.t*5+i))*1.5);if(x<-6||y<-10||x>VW+6||y>VH+8)continue;const b=sgQ[i]>1.2?1.15:.85;if(BRON){const yy=sgY[i]-sgZ[i]-CY;g.globalAlpha=.9;g.drawImage(pTache()[0],x-5.5*b,yy-2.6*b,11*b,5.2*b);g.globalAlpha=1}else g.drawImage(PGOUT,x-3.5*b,y-9*b,7*b,9*b)}
 if(BRON)for(const e of ENN){if(e.ty!==8||e.x<x0-60||e.x>x1+60||e.y<y0||e.y>y1+120)continue;const dx=h.x-e.x,dy=h.y-e.y;g.imageSmoothingEnabled=false;g.save();g.globalAlpha=abs(dx)<36&&dy>-96&&dy<22?.38:1;dessineNid(g,e);g.restore();g.globalAlpha=1;g.imageSmoothingEnabled=true}   // tour 4 : le nid, pixels nets, presque transparent quand le héros est dessous
 for(let i=0;i<nPL;i++){const d=PL[i];if(d.k===0){const e=d.o;if(e.mort)pMort(g,e);else pDemon(g,e)}else if(d.k===1)pMorc(g,d.o);else if(d.k===3)pdMeuble(g,d.o);else if(d.k===4)pdPnj(g,d.o);else if(d.k===5)pdCoffre(g,d.o)}
 PQ('p-etres');
 // sang en vol
 g.fillStyle='#b0101c';for(const p of PART){if(p.vie<=0||p.k!=='sang')continue;const x=p.x-CX,y=p.y-p.z-CY;if(x<-4||y<-4||x>VW+4||y>VH+4)continue;if(BRON){if(G.mode&&p.z<=.5)continue;const w=(p.t*.7+.7)*(G.mode?.6:1);g.fillStyle='#5c1a22';g.fillRect(x-w,y-w*.3,w*2,w*.6);continue}g.fillStyle=p.c;g.beginPath();g.arc(x,y,p.t*.32+.25,0,TAU);g.fill()}
 if(!h.mort)pCoups(g,h);
 // tirs ennemis : par-dessus tout ; ceux de la couleur du héros (qu'il traverse) sont pâles et sans halo
 let dn=0;const hx=h.x,hy=h.y-11;
 for(let i=0;i<nT;i++){const x=bX[i]-CX,y=bY[i]-CY;if(x<-10||y<-10||x>VW+10||y>VH+10)continue;const c=bC[i],B=PBAL[c],tr=c!==2&&(h.furT>0||c===h.omb),tt=B.t*(tr?.85:1);
  g.drawImage(tr?B.p:B.c,x-tt/2,y-tt/2,tt,tt);if(!tr){const dx=bX[i]-hx,dy=bY[i]-hy;if(dx*dx+dy*dy<85*85)dn++}}
 if(BRON)pSignes(g);   // 08/12 : les signes de menace passent au-dessus des tirs
 PQ('p-tirs');
 pHeros(g,h);
 // le meuble devant le héros est repassé à moitié transparent : il le cache sans le perdre
 if(!h.mort)for(let i=0;i<nPL;i++){const d=PL[i];if(d.k!==3&&d.k!==5)continue;const o=d.o;if(o.y<=h.y||o.y-h.y>70)continue;const s=d.k===5?o.pd.j:o.pd.j;if(abs(o.x-h.x)>s.w*.55+6||o.y-s.ay>h.y-2)continue;if(d.k===5)pdCoffre(g,o,.5);else pdMeuble(g,o,.5)}
 PQ('p-heros');   // 29/11 : le héros passe devant tout, même les tirs (ordre de lecture : héros, balles, démons) ; seul le point de touche est au-dessus
 // point de touche (la vraie zone : 3 px) : il apparaît quand le rideau se resserre
 PDENSE+=(clamp((dn-4)/8,0,1)-PDENSE)*.15;
 if(!h.mort&&PDENSE>.03){const x=hx-CX,y=hy-CY,k=max(1,ZOOM/Z0);g.globalAlpha=PDENSE;g.fillStyle='#14081c';g.beginPath();g.arc(x,y,2.6*k,0,TAU);g.fill();g.fillStyle=h.omb?'#e8d8ff':'#ff3a30';g.beginPath();g.arc(x,y,1.9*k,0,TAU);g.fill();g.fillStyle='#ffffff';g.beginPath();g.arc(x,y,1.05*k,0,TAU);g.fill();g.globalAlpha=1}   // même taille à l'écran quel que soit le zoom
 {const c=G.coup,u=c&&!G.mode?G.t-c.t:9;if(u<.7){const dx=c.x-hx,dy=c.y-hy,d=hyp(dx,dy)||1,L=min(d-6,46),ux=dx/d,uy=dy/d,x0=hx-CX+ux*8,y0=hy-CY+uy*8,x1=x0+ux*L,y1=y0+uy*L;   // 07/12 (tour 2) : à chaque cœur perdu, un trait de 0,7 s vers ce qui a frappé
  g.globalAlpha=1-u/.7;g.strokeStyle='#14081c';g.lineWidth=3.2;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();g.strokeStyle='#ff4030';g.lineWidth=1.6;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.lineTo(x1-ux*5-uy*3.5,y1-uy*5+ux*3.5);g.moveTo(x1,y1);g.lineTo(x1-ux*5+uy*3.5,y1-uy*5-ux*3.5);g.stroke();g.globalAlpha=1}}
 g.setTransform(1,0,0,1,0,0)}
// ---------- ?montre=peint : la marionnette dans les 48 animations (&page=0..3, &dir=0..7, &heros=B, &ombre=1)
function plancheP(g){ui.style.display='none';const L=Object.keys(ANIMS),pg=+(Q.get('page')||0),dir=+(Q.get('dir')||1),rows=L.slice(pg*12,pg*12+12),cw=pv.width/9,rh=pv.height/12,k=rh/(PHP*1.45);
 g.setTransform(1,0,0,1,0,0);g.fillStyle='#8a8478';g.fillRect(0,0,pv.width,pv.height);g.font=(rh*.2|0)+'px system-ui';
 rows.forEach((an,j)=>{const A=ANIMS[an];g.setTransform(1,0,0,1,0,0);g.fillStyle='#fff';g.fillText(an,4,rh*(j+.5));
  for(let i=0;i<8;i++){const fr=flo(i*A.n/8),q=poseP(PHERO,an,fr,dir,0),qq=q.f===0?Object.assign({},q,{f:1}):q;g.setTransform(k,0,0,k,cw*(i+1.5),rh*(j+.95));pMarion(g,qq,OMBRE0?1:0,PHERO)}});
 g.setTransform(1,0,0,1,0,0)}
