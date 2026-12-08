// ====================================================================
// KAGÉ — 15 RENDU DE LA SCÈNE (toile #c, en pixels du monde)
// Ordre : sol peint → marques au sol → ombres portées → êtres et objets triés
// par profondeur → premier plan (toits, guirlandes, linge) → particules opaques
// → carte de lumière (multiplication) + reflets → tout ce qui brille (flammes,
// fenêtres, tirs, lames, étincelles) → pluie et brume.
// Caméra : suit le héros, regarde un peu vers la visée, recule quand ça chauffe.
// ====================================================================
let CX=0,CY=0,CXMIN=0;   // CXMIN < 0 : dans la rue, la vue peut déborder à gauche de la carte (07/12, tour 2)
const DL=[];let nD=0;
const VOILEJ={sat:.4,con:.22,lum:.04,k:-1};   // voile du décor côté Jour (29/11) : désaturation, contraste resserré, un rien plus clair
// ---------- ZOOM AUTOMATIQUE (29/11, Tony : « C'est ça, zoom auto », « sur un téléphone ce sera mieux pour éviter les balles »)
// Rapproché quand c'est calme, en duel ou face à un gros ; recul calculé sur la menace réelle : les balles
// dangereuses (pas celles de la couleur du héros, qu'il traverse) proches et qui approchent, leur étendue, leur
// nombre, la foule proche. Plafond = une balle ne descend jamais sous SEUILPX à l'écran ; ressort amorti,
// hystérésis (on recule tout de suite, on ne se rapproche qu'après un calme qui dure).
// ZOOM = largeur du monde vue / largeur de l'écran en pixels d'interface : plus grand = plus loin.
//  réglage      valeur  rôle
//  proche       0,95    plancher : le plus près (calme, duel, gros démon seul)
//  Z0           1,10    vue « normale » (02-ecran-entrees.js), atteinte dès 5 démons proches
//  dur          1,60    plafond absolu (ZMAX) : coût du rendu, lecture des personnages (héros ≈ 50 px à l'écran)
//  seuilPx      7,5     diamètre minimal d'une balle à l'écran, en px CSS (téléphone 844×390 : 2,24, donc c'est « dur » qui décide ; il ne joue que sur un petit écran)
//  diamBalle    8,4     diamètre du cœur coloré d'une balle peinte (px du monde, PBAL r = 4,2)
//  rx, ry       200,120 ellipse de menace autour du point de touche (px du monde)
//  marge        22      marge gardée autour de la balle menaçante la plus éloignée
//  nPlein       5       balles menaçantes pour que leur étendue compte entièrement (en dessous : en partie)
//  nDense       40      balles menaçantes pour le recul « densité » plein
//  foule        1→5→16  démons proches (170 px) : de « proche » (0-1) à Z0 (5), puis jusqu'à +0,22 (16)
//  ecart        0,06    écart de cible sous lequel on ne bouge pas
//  tenue        1,3 s   calme qui doit durer avant de se rapprocher
//  kOut, kIn    14, 3,5 raideur du ressort pour reculer (≈0,5 s) et pour se rapprocher (≈1,1 s), amorti critique
const ZR={proche:.95,dur:ZMAX,seuilPx:7.5,diamBalle:8.4,rx:200,ry:120,marge:22,nPlein:5,nDense:40,foule0:1,foule1:5,foule2:16,ecart:.06,tenue:1.3,kOut:14,kIn:3.5};
const ZC={c:Z0,v:0,attente:0,cible:Z0,menace:0,lk:1,cx:0,cy:0,w:0};   // état du zoom (rendu seulement, jamais dans G)
// ?zoom=0 : zoom fixe à Z0 (l'ancienne caméra, la même partie que le robot d'avant) ; ?zoom=1.3 : fixe à cette valeur (mesures)
const ZFIXE=Q.has('zoom')?(+Q.get('zoom')||Z0):0;
function zPlafond(){return min(G.mode?ZESS:ZR.dur,SCL*ZR.diamBalle/ZR.seuilPx)}
function cibleZoom(h,cm){if(ZFIXE){ZC.menace=0;return ZFIXE}const hx=h.x,hy=h.y-11,rx=ZR.rx,ry=ZR.ry,fur=h.furT>0,lx=cm.lx||0,ly=cm.ly||0;
 // boîte à garder dans le cadre, relative au point de touche : le héros, son avance, les balles qui menacent, les gros proches
 let x0=min(0,lx),x1=max(0,lx),y0=min(0,ly),y1=max(0,ly),n=0;
 // les balles qui menacent : dans l'ellipse, dangereuses (pas de la couleur du héros), et qui approchent (ou déjà tout près)
 for(let i=0;i<nT;i++){const c=bC[i];if(c!==2&&(fur||c===h.omb))continue;const dx=bX[i]-hx,dy=bY[i]-hy;if((dx*dx)/(rx*rx)+(dy*dy)/(ry*ry)>1)continue;
  if(dx*bVX[i]+dy*bVY[i]>0&&dx*dx+dy*dy>55*55)continue;n++;if(dx<x0)x0=dx;else if(dx>x1)x1=dx;if(dy<y0)y0=dy;else if(dy>y1)y1=dy}
 // démons proches (la foule) ; les gros, mini-boss et la Dame proches doivent tenir entiers dans le cadre
 let m=0,g=0,gx0=0,gx1=0,gy0=0,gy1=0;
 for(const e of ENN){if(e.mort||!e.actif)continue;const dx=e.x-hx,dy=e.y-hy;if(dx*dx+dy*dy>170*170)continue;m++;
  if(e.gros||e.mini||e.ty>=8){g=1;const hc=(e.hc||20)*(e.sc||1)+12,r=(e.r||8)+6;gx0=min(gx0,dx-r);gx1=max(gx1,dx+r);gy0=min(gy0,dy-hc);gy1=max(gy1,dy+6)}}
 const mg=ZR.marge,wB=clamp(n/ZR.nPlein,0,1),boite=(a,b,c,d)=>max((b-a+2*mg)/W,(d-c+2*mg)/H);
 let z=lerp(ZR.proche,Z0,clamp((m-ZR.foule0)/(ZR.foule1-ZR.foule0),0,1))+.22*clamp((m-ZR.foule1)/(ZR.foule2-ZR.foule1),0,1);
 // le cadre se centre en partie sur la boîte (au lieu de reculer des deux côtés) : moins de recul pour la même menace
 let cx=0,cy=0,w=0;
 if(n>0){z=max(z,lerp(z,boite(x0,x1,y0,y1),wB));cx=(x0+x1)/2;cy=(y0+y1)/2;w=wB}
 if(g){const a=min(gx0,n?x0:0),b=max(gx1,n?x1:0),c=min(gy0,n?y0:0),d=max(gy1,n?y1:0);z=max(z,boite(a,b,c,d));cx=(a+b)/2;cy=(c+d)/2;w=max(w,.7)}
 if(n>8)z=max(z,Z0+(ZR.dur-Z0)*clamp((n-8)/(ZR.nDense-8),0,1));   // densité : au-delà de 8 balles menaçantes, recul progressif jusqu'à « dur »
 if(G.dame&&!G.fait.boss)z=max(z,Z0*1.22);
 const kc=.06;ZC.cx+=(cx-ZC.cx)*kc;ZC.cy+=(cy-ZC.cy)*kc;ZC.w+=(w-ZC.w)*kc;
 ZC.menace=n;ZC.lk+=((1-.55*clamp(n/8,0,1))-ZC.lk)*.08;return clamp(z,ZR.proche,zPlafond())}
function majZoom(dt){const h=G.h,cible=cibleZoom(h,G.cam);ZC.cible=cible;
 // hystérésis : plus loin = tout de suite (sécurité) ; plus près = seulement après ZR.tenue s de calme
 if(cible>ZC.c+ZR.ecart*.5){ZC.c=cible;ZC.attente=0}
 else if(cible<ZC.c-ZR.ecart){ZC.attente+=dt;if(ZC.attente>ZR.tenue){ZC.c=max(cible,ZC.c-ZR.ecart*2);ZC.attente=ZR.tenue*.7}}   // on se rapproche par marches douces
 else ZC.attente=max(0,ZC.attente-dt*2);
 // ressort amorti critique : raide pour reculer, souple pour se rapprocher
 const k=ZC.c>ZOOM?ZR.kOut:ZR.kIn;ZC.v+=(k*(ZC.c-ZOOM)-2*Math.sqrt(k)*ZC.v)*dt;ZOOM+=ZC.v*dt;
 ZOOM=clamp(ZOOM,ZR.proche-.02,ZMAX);appliqueZoom()}
function majCamera(dt){const h=G.h,cm=G.cam;
 majZoom(dt);
 // la caméra suit le héros en continu, avec une avance douce vers où il va et où il vise : on voit arriver les tirs
 const I=h.inp||inp,m=hyp(I.mx||0,I.my||0),vise=I.tir||h.atkT>0,ax=m>.2?I.mx/max(1,m):0,ay=m>.2?I.my/max(1,m):0;
 const lk=ZC.lk,lxT=(ax*VW*.13+cos(h.aim)*(vise?VW*.07:VW*.03))*lk,lyT=(ay*VH*.12+sin(h.aim)*(vise?VH*.07:VH*.03))*lk;   // sous un rideau, l'avance se raccourcit : les balles des deux côtés restent dans le cadre
 if(cm.lx===undefined){cm.lx=lxT;cm.ly=lyT}const kl=1-Math.exp(-dt*2.6);cm.lx+=(lxT-cm.lx)*kl;cm.ly+=(lyT-cm.ly)*kl;
 let fx=h.x+lerp(cm.lx,ZC.cx,ZC.w*.85),fy=h.y-14+lerp(cm.ly,ZC.cy+3,ZC.w*.85);const dm=G.dame;if(dm&&!dm.fini){fx=lerp(fx,dm.x,.25);fy=lerp(fy,dm.y-50,.3)}   // sous la menace, le cadre glisse vers la boîte héros + balles
 const tx_=fx-VW/2,ty_=fy-VH/2,k=1-Math.exp(-dt*(dm?4:7.5));cm.x+=(tx_-cm.x)*k;cm.y+=(ty_-cm.y)*k;
 if(G.zone.id==='rue'&&!G.mode&&h.x<64*TU)cm.y=min(cm.y,33*TU+24-VH);   // dans la rue, la caméra ne descend pas sous le trottoir : les toits du premier plan ne mangent plus un tiers de l'écran
 CXMIN=G.zone.id==='rue'&&!G.mode&&G.etat!=='titre'?-rond(VW*.2):0;cm.x=clamp(cm.x,CXMIN,PW-VW);cm.y=clamp(cm.y,0,PH-VH);majCadre(dt)}   // rue : le héros au bord ouest de la carte n'est plus collé au bord de l'écran, sous le pouce gauche
// la salle où l'on est reste en pleine lumière ; ce qui est au-delà de ses murs est assombri (glisse en 0,3 s d'une salle à l'autre)
const CADRE={x0:0,y0:0,x1:0,y1:0,a:0,z:null},BBOX={};
function bboxZone(z){if(BBOX[z.id])return BBOX[z.id];let a=1e9,b=1e9,c=-1,d=-1;for(let ty=z.y0;ty<=z.y1;ty++)for(let tx=z.x0;tx<=z.x1;tx++){if(tx<0||ty<0||tx>=MW||ty>=MH||tu[ty*MW+tx]===VIDE||zoneDe(tx*TU+8,ty*TU+8)!==z)continue;a=min(a,tx);b=min(b,ty);c=max(c,tx);d=max(d,ty)}
 return BBOX[z.id]={x0:a*TU-6,y0:b*TU-TU-10,x1:(c+1)*TU+6,y1:(d+1)*TU+8}}
function majCadre(dt){const z=G.zone,on=!z.ext&&!G.mode,B=bboxZone(z),k=1-Math.exp(-dt*11);
 if(CADRE.z===null){Object.assign(CADRE,B);CADRE.z=z.id;CADRE.a=on?1:0;return}CADRE.z=z.id;
 CADRE.x0+=(B.x0-CADRE.x0)*k;CADRE.y0+=(B.y0-CADRE.y0)*k;CADRE.x1+=(B.x1-CADRE.x1)*k;CADRE.y1+=(B.y1-CADRE.y1)*k;CADRE.a+=((on?1:0)-CADRE.a)*k}
function dessineCadre(g){if(CADRE.a<.02)return;g.globalCompositeOperation='source-over';const x0=rond(CADRE.x0-CX),y0=rond(CADRE.y0-CY),x1=rond(CADRE.x1-CX),y1=rond(CADRE.y1-CY);
 g.globalAlpha=CADRE.a*(ENV.k>.5?.62:.58);g.fillStyle=ENV.k>.5?'#05030a':'#140c10';
 if(y0>0)g.fillRect(0,0,VW,y0);if(y1<VH)g.fillRect(0,y1,VW,VH-y1);const a=max(0,y0),b=min(VH,y1);if(b>a){if(x0>0)g.fillRect(0,a,x0,b-a);if(x1<VW)g.fillRect(x1,a,VW-x1,b-a)}g.globalAlpha=1}
function centreCamera(){const h=G.h;ZC.c=ZOOM;ZC.v=0;ZC.attente=0;ZC.cx=ZC.cy=ZC.w=0;appliqueZoom();CADRE.z=null;G.cam.lx=undefined;G.cam.x=clamp(h.x-VW/2,0,PW-VW);G.cam.y=clamp(h.y-14-VH/2,0,PH-VH)}
function img(g,s,x,y,miroir,v){const c=v?variant(s,miroir?'f'+v:v):miroir?variant(s,'f'):s.c;g.drawImage(c,rond(x-CX-(miroir?s.c.width-s.ox:s.ox)),rond(y-CY-s.oy))}
function dessineEtre(g,o){const k=o.k,h=G.h,t=G.t;
 if(k==='prop'){if(o.casse||o.pdCache&&PDON())return;if(o.pd&&PDON())return;img(g,o.so&&ev(o.x,o.y)?o.so:o.s,o.x,o.y);return}
 if(k==='main'){if(ev(o.x,o.y))dessineMain(g,o);return}
 if(k==='heros'){if(PON())return;const s=heroImage(h),cl=h.inv>0&&!h.mort&&h.jeuT<=0&&h.roulT<=0&&(G.n&2);
  // contour : sombre côté Jour, clair côté Ombre ; on retrouve le héros même noyé dans la foule et le sang
  if(!h.mort&&!G.mode)return;   // partie principale : le héros est dessiné après la lumière (heroDevant), cerné
  g.globalAlpha=cl?.45:1;if(h.grosT>0){const ax=rond(h.x-CX),ay=rond(h.y-CY),S=1.45;g.setTransform(S,0,0,S,(1-S)*ax,(1-S)*ay);img(g,s,h.x,h.y);g.setTransform(1,0,0,1,0,0)}else img(g,s,h.x,h.y);g.globalAlpha=1;return}
 if(k==='dem'){if(o.ty>=8){if(o.ty===9)dessineDame(g,o);else if(!(PON()&&BRON))dessineNid(g,o);return}   /* tour 4 : le nid est dessiné net sur #p (15-peint.js) */const s=demImage(o),m=o.face<0,D=DEM[o.ty];
  if(PON()&&pType(o))return;   // démon peint : dessiné sur #p (15-peint.js)
  if(o.mort){dessineMort(g,o);return}
  if(!o.actif&&o.os){g.globalAlpha=.2+.06*sin(t*2+o.x);img(g,s,o.x,o.y,m,'s');g.globalAlpha=1;g.fillStyle=o.col?'#b48cff':'#ffd24a';if(sin(t*1.3+o.x)>-.6){g.fillRect(rond(o.x-CX-2),rond(o.y-CY-o.hc-2),1,1);g.fillRect(rond(o.x-CX+2),rond(o.y-CY-o.hc-2),1,1)}return}
  if(o.st==='nait'){g.globalAlpha=clamp(1-o.t/.5,.1,1)}
  envDemon(g,o,s,m);
  const bl=blessure(o),by=bl===2&&o.st==='marche'&&sin(o.af*10)>0?1:0,vx=o.st==='vomi'?((G.n&2)?1:-1):0;
  const vy_=o.vol?-volH(o):0;img(g,s,o.x+vx+(o.st==='ant'&&o.ty===3?((G.n&2)?1:-1):0),o.y+by+vy_,m,bl?'b'+bl:0);if(o.tint||o.deco||o.elite)decoDemon(g,o,s,m);if(o.flash>0){g.globalAlpha=.6;img(g,s,o.x,o.y+by+vy_,m,'w')}g.globalAlpha=1;return}
 if(k==='pnj'){if(PDON())return;const an=o.st==='marche'?'marche':o.st==='parle'?'parle':'attente',s=civSpr(o.v,an,an==='marche'?flo(o.af*7)%4:flo(o.af*2.5)&1);
  if(ev(o.x,o.y)){const sd=h.x<o.x?-1:1;img(g,civOSpr(o.v,flo(t*1.6+o.x*.1)&3,sd*o.face,h.y<o.y-26?-1:h.y>o.y+26?1:0),o.x+(hash(flo(t*9),o.x)>.93?1:0),o.y,o.face<0)}else img(g,civJSpr(o.v,an,an==='marche'?flo(o.af*7)%4:flo(o.af*2.5)&1),o.x,o.y,o.face<0);return}   // côté Ombre : la tête se retourne pour suivre le héros
 if(k==='chat'){dessineChat(g,o);return}
 if(k==='oiseau'){if(o.st===2)return;const s=sp('oi'+(o.z>0?'v':'p')+(flo(o.af*(o.z>0?14:5))&1),()=>mkOiseau(o.z>0?'vol':'pic',flo(o.af*(o.z>0?14:5))&1));img(g,s,o.x,o.y-o.z,o.face<0);return}
 if(k==='rat'){img(g,sp('rat'+(flo(o.af*12)&1),()=>mkRat(flo(o.af*12)&1)),o.x,o.y,o.face<0);return}
 if(k==='coffre'){if(o.omb&&!h.omb){return}if(o.pd&&PDON())return;const s=DEC['coffre'+(o.omb?'S':'')+(o.ouv?'O':'')];img(g,s,o.x,o.y);if(o.chJ&&!o.ouv&&!G.mode&&!ev(o.x,o.y))chainesLumiere(g,o);return}
 if(k==='dj'){dessineDJ(g,o);return}
 if(k==='inter'){img(g,DEC[o.on?'inter1':'inter0'],o.x,o.y);return}
 if(k==='porte'){const p=o.p,s=DEC[p.sp];if(p===PORTES.palis||p===PORTES.papier){if(h.omb){g.globalAlpha=.16;img(g,s,p.x0*TU,(p.y1+1)*TU,0,'e');g.globalAlpha=1}else img(g,s,p.x0*TU,(p.y1+1)*TU)}else if(!p.ouv)img(g,s,p.x0*TU,(p.y1+1)*TU);return}
 if(k==='butin'){const b=o.b,x=b.x,y=b.y-b.z-(b.k==='med'?0:2+sin(b.af*4)*1.5);
  if(b.k==='med'){const cv_=chaineVal(h),tier=cv_>=32?3:cv_>=8?2:cv_>=2?1:0;if(b.vie<1&&(G.n&2))return;img(g,sp('m'+tier+(flo(b.af*10)&3),()=>mkMedaille(tier,flo(b.af*10)&3)),x,y)}
  else if(b.k==='bonus')return;else if(b.k==='coeur')img(g,DEC.coeur,x,y);else if(b.k==='cle')img(g,DEC.cle,x,y);else img(g,ICO[BUTIN[b.v].ico],x,y);return}
 if(k==='morc'){const m=o.m;if(m.pk&&PON())return;img(g,imgMorc(m),m.x,m.y-m.z)}}
// ---------- les mises à mort (l'image du moment du coup est dans o.sm, déjà retournée)
function dessineMort(g,o){const q=o.mortT,s=o.sm,k=o.mort;if(!s)return;
 if(k==='vole'){const c=cos(o.rot),sn=sin(o.rot);g.setTransform(c,sn,-sn,c,rond(o.x-CX),rond(o.y-CY-o.hc));g.drawImage(s.c,-s.ox,-s.oy+o.hc);g.setTransform(1,0,0,1,0,0)}
 else if(k==='tete'){const dc=decoupe(s,COU[o.ty]);if(q<1)img(g,dc.c,o.x+((G.n&4)?1:0),o.y-(abs(sin(q*18))*2|0));else{const a=(o.face||1)*PI/2*min(1,(q-1)/.25),c=cos(a),sn=sin(a);g.setTransform(c*ESC,sn*ESC,-sn*ESC,c*ESC,rond(o.x-CX),rond(o.y-CY));g.drawImage(dc.c.c,-dc.c.ox,-dc.c.oy);g.setTransform(1,0,0,1,0,0)}}
 else if(k==='tranche'){const sens=o.mdx<0?-1:1,mo=moities(s,sens),kq=min(1,q/.5),x0=rond(o.x-CX-s.ox),y0=rond(o.y-CY-s.oy);
  if(q>.85){const a=-sens*PI/2*.9*min(1,(q-.85)/.3),c=cos(a),sn=sin(a);g.setTransform(c,sn,-sn,c,rond(o.x-CX),rond(o.y-CY));g.drawImage(mo.b.c,-s.ox,-s.oy);g.setTransform(1,0,0,1,0,0)}else g.drawImage(mo.b.c,x0,y0);
  if(q<.5){g.drawImage(mo.a.c,x0+rond(sens*kq*kq*9),y0+rond(kq*kq*9*.4+kq*kq*kq*3));if(q<.1){g.fillStyle='#ffffff';const yl=mo.m;for(let i=-6;i<s.c.width+6;i++)g.fillRect(x0+i,y0+yl+rond((i-s.c.width/2)*mo.pente),1,1)}}}
 else if(k==='cloue'){img(g,s,o.x,o.y-(o.colle?5:0));if(o.colle)for(let j=0;j<3;j++)g.drawImage(ETOILE[j&3],rond(o.x-4+(j-1)*5-CX),rond(o.y-5-o.hc-4+j*3-CY))}
 else if(k==='ballon'){const kq=max(.15,1-q/.75),w=s.c.width*kq,hh=s.c.height*(kq*.6+.4);g.drawImage(s.c,rond(o.x-CX-w/2),rond(o.y-CY-hh),rond(w),rond(hh))}
 else{const j=(G.n&2)?2:-2,hop=abs(sin(q*38))*3|0;img(g,s,o.x+j,o.y-hop,0,'b3');if(G.n&4){g.globalAlpha=.5;img(g,s,o.x+j,o.y-hop,0,'w');g.globalAlpha=1}}}
function dessineDame(g,e){const s=dameImage(e),t=G.t;
 // fils et lanternes derrière elle
 for(const l of e.lant){if(!l.vie)continue;if(l.y<e.y-30){g.fillStyle='#1c1018';const n=8;for(let i=1;i<n;i++){const k=i/n;g.fillRect(rond(lerp(e.x,l.x,k)-CX),rond(lerp(e.y-108,l.y,k)+sin(k*PI)*5-CY),1,1)}img(g,sp('la'+(l.c?2:0)+'0',()=>mkLanterne(l.c?2:0,0)),l.x+sin(t*2+l.a)*1.5,l.y)}}
 if(e.mort){const k=min(1,e.mortT/2.6);img(g,s,e.x+((G.n&2)?2:-2)*(1-k),e.y,0,(G.n&4)?'w':0)}
 else if(e.st==='tombe'){const c=cos(1.2),sn=sin(1.2)*e.face;g.setTransform(c,sn,-sn,c,rond(e.x-CX),rond(e.y-CY-10));g.drawImage(s.c,-s.ox,-s.oy+10);g.setTransform(1,0,0,1,0,0)}
 else{img(g,s,e.x,e.y,e.face<0&&e.ph===2);if(e.flash>0&&(G.n&4)){g.globalAlpha=.14;img(g,s,e.x,e.y,e.face<0&&e.ph===2,'w');g.globalAlpha=1}}
 for(const l of e.lant){if(!l.vie||l.y<e.y-30)continue;img(g,sp('la'+(l.c?2:0)+'0',()=>mkLanterne(l.c?2:0,0)),l.x+sin(t*2+l.a)*1.5,l.y)}}
function pousse(o,y){if(nD>=DL.length)DL.push({o:null,y:0});const d=DL[nD++];d.o=o;d.y=y}
const PROX={};Object.keys(PORTES).forEach(k=>PROX[k]={k:'porte',p:PORTES[k]});
const BUT_PX=reserve(170,()=>({k:'butin',b:null})),MORC_PX=reserve(140,()=>({k:'morc',m:null}));
// ?perf=1 : temps par étape du rendu (somme sur les images de la mesure)
const PQON=Q.has('perf'),PQT={};let PQ0=0;function PQ(k){if(!PQON)return;const t=performance.now();PQT[k]=(PQT[k]||0)+t-PQ0;PQ0=t}
function rendu(){if(PQON)PQ0=performance.now();const g=ctx,h=G.h,t=G.t,n=G.n,ext=G.zone.ext;
 const sk=G.secousse,sx=sk>.3?rond((hash(n,1)-.5)*2*sk):0,sy=sk>.3?rond((hash(n,2)-.5)*2*sk):0;
 CX=clamp(rond(G.cam.x)+sx,CXMIN,PW-VW);CY=clamp(rond(G.cam.y)+sy,0,PH-VH);
 majEnvers();collecteLumieres();dessineLM(CX,CY);
 g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';
 solFond(g);
 PQ('sol');
 const x0=CX-40,x1=CX+VW+40,y0=CY-20,y1=CY+VH+60;
 envSol(g,x0,x1,y0,y1);jourSol(g,x0,x1,y0,y1);donjonSol(g,x0,x1,y0,y1);
 // --- au sol : eau qui scintille, ronds de pluie, marque de couleur sous chaque démon, annonce de charge
 for(let ty_=max(0,CY>>4);ty_<=min(MH-1,(CY+VH)>>4);ty_++)for(let tx_=max(0,CX>>4);tx_<=min(MW-1,(CX+VW)>>4);tx_++)if(tu[ty_*MW+tx_]===EAU){const q=flo(t*3+hash(tx_,ty_)*9),eo=ev(tx_*TU,ty_*TU);g.fillStyle=eo?'#c41c22':'#b0f4f0';
   g.fillRect(tx_*TU-CX+flo(hash(tx_+q,ty_)*13),ty_*TU-CY+6+flo(hash(tx_,ty_+q)*9),3,1);g.fillStyle=eo?'#ff7a6a':'#ffffff';g.fillRect(tx_*TU-CX+flo(hash(tx_+q*3,ty_+1)*14),ty_*TU-CY+6+flo(hash(tx_+2,ty_+q)*9),1,1)}
 for(const p of PART){if(p.vie<=0||p.k!=='eclab'||ev(p.x,p.y)||(p.vx===0&&p.vz===0&&p.z===0))continue;const q=1-p.vie/p.max,x=rond(p.x-CX),y=rond(p.y-p.z-CY);g.fillStyle=p.c;g.globalAlpha=.5*(1-q);if(p.z>0||p.vz>0){g.fillRect(x,y,1,1)}else{const r=1+flo(q*3);g.fillRect(x-r,y,1,1);g.fillRect(x+r,y,1,1);g.fillRect(x,y-max(1,r>>1),1,1)}}
 for(const e of EMP){if(e.vie<=0||e.x<x0||e.x>x1||e.y<y0||e.y>y1)continue;g.globalAlpha=min(1,e.vie/e.max*1.8)*(.6+.4*e.f)*(G.mode?1:.5+.5*ENV.k);const x=rond(e.x-CX),y=rond(e.y-CY),ax=rond(e.ux*2),ay=rond(e.uy*2);g.fillStyle=SGC[2];g.fillRect(x,y,2,2);g.fillRect(x-ax,y-ay,1,1);g.fillStyle=SGC[3];g.fillRect(x+ax,y+ay,1,1);g.fillRect(x+ax+rond(e.uy),y+ay-rond(e.ux),1,1)}
 g.globalAlpha=1;
 if(!G.mode){g.fillStyle=ENV.k>.5?'#05020a':'#2a2030';g.globalAlpha=ENV.k>.5?.16:.26;g.fillRect(0,0,VW,VH);g.globalAlpha=1}   // le sol et ses marques passent un cran en dessous de ce qui se joue (29/11)
 for(const e of ENN){if(e.mort||!e.actif||e.x<x0||e.x>x1||e.y<y0||e.y>y1)continue;
  if(e.elite){g.fillStyle='#ff3020';g.globalAlpha=.6+.3*sin(t*9);const rx=e.r+6,ry=rond(rx*.45),ex=rond(e.x-CX),ey=rond(e.y-CY);for(let a=0;a<24;a++){const an=a/24*TAU-t*2;g.fillRect(ex+rond(cos(an)*rx),ey+rond(sin(an)*ry),2,2)}}
  g.fillStyle=PEINT?(e.col?'#a8e040':'#48d8e8'):(e.col?'#9040e0':'#ffd24a');g.globalAlpha=.5+.15*sin(t*6+e.x);const rx=e.r+3,ry=rond(rx*.45),ex=rond(e.x-CX),ey=rond(e.y-CY);
  for(let a=0;a<16;a++){const an=a/16*TAU+t*(e.col?1:-1);g.fillRect(ex+rond(cos(an)*rx),ey+rond(sin(an)*ry),a&1?2:1,1)}
  if(e.ty===3&&e.st==='ant'){g.fillStyle='#ff3020';g.globalAlpha=.35+.3*(1-e.t/.75);for(let i=14;i<150;i+=5)g.fillRect(rond(e.x+e.vx*i-CX),rond(e.y+e.vy*i-CY),2,2)}
  g.globalAlpha=1}
 PQ('marques');
 // --- ombres portées
 const pon=PON();
 if(!pon&&(!h.mort||h.mortT<.4))ombrePortee(g,h,heroImage(h),0,rond(h.x-CX),rond(h.y-CY));
 for(const e of ENN){if(e.x<x0||e.x>x1||e.y<y0||e.y>y1||(e.mort&&e.ty!==9)||e.ty===8||e.gros)continue;if(e.os&&!e.actif)continue;if(pon&&pType(e))continue;const s=e.ty===9?dameImage(e):demImage(e);ombrePortee(g,e,s,e.face<0&&e.ty!==9,rond(e.x-CX),rond(e.y-CY))}
 if(!PDON())for(const p of PNJ){if(p.x<x0||p.x>x1||ev(p.x,p.y))continue;ombrePortee(g,p,civSpr(p.v,'attente',0),p.face<0,rond(p.x-CX),rond(p.y-CY))}
 envOmbres(g,x0,x1,y0,y1);
 PQ('ombres');
 // --- liste triée par profondeur
 nD=0;
 const pdo=PDON();for(const p of props)if(p.x>x0&&p.x<x1&&p.y>y0&&p.y<y1&&!(pdo&&(p.pd||p.pdCache)))pousse(p,p.y);
 if(!pdo)for(const p of PNJ)if(p.x>x0&&p.x<x1&&p.y>y0&&p.y<y1)pousse(p,p.y);
 for(const c of CHATS)if(!c.toit&&!(c.pq&&G.chat>=3&&PDON())&&c.x>x0&&c.x<x1&&c.y>y0&&c.y<y1)pousse(c,c.y);
 for(const o of OISEAUX)if(o.z<=0&&o.x>x0&&o.x<x1)pousse(o,o.y);
 for(const r of RATS)if(r.x>x0&&r.x<x1&&r.y>y0&&r.y<y1)pousse(r,r.y);
 for(const e of ENN)if(e.x>x0-60&&e.x<x1+60&&e.y>y0-20&&e.y<y1+110)pousse(e,e.y);
 for(const c of COFFRES)pousse(c,c.y);pousse(INTER,INTER.y);for(const k in PROX){const p=PROX[k].p;pousse(PROX[k],(p.y1+1)*TU-(p.y1>p.y0?10:2))}
 for(let i=0;i<170;i++){const b=BUTINS[i];if(b.vie>0&&b.x>x0&&b.x<x1){BUT_PX[i].b=b;pousse(BUT_PX[i],b.y)}}
 for(let i=0;i<140;i++){const m=MORC[i];if(m.vie>0&&m.x>x0&&m.x<x1&&m.y>y0&&m.y<y1+40){MORC_PX[i].m=m;pousse(MORC_PX[i],m.y)}}
 if(ENV.act||ENV.to)for(const m of MAINS)if(m.x>x0&&m.x<x1&&m.y>y0&&m.y<y1+30)pousse(m,m.y-2);
 pousseDonjon(x0,x1,y0,y1);
 pousse(h,h.y);
 for(let i=1;i<nD;i++){const d=DL[i],y=d.y,o=d.o;let j=i-1;while(j>=0&&DL[j].y>y){DL[j+1].o=DL[j].o;DL[j+1].y=DL[j].y;j--}DL[j+1].o=o;DL[j+1].y=y}
 for(let i=0;i<nD;i++){const o=DL[i].o;if(o.gros)grosTransform(g,o);dessineEtre(g,o);if(o.gros){ESC=1;g.setTransform(1,0,0,1,0,0)}}

 PQ('etres');
 // --- premier plan : toits du sud, chats perchés, guirlandes, linge, linteau du torii, oiseaux en vol
 if(CY+VH>32*TU+4&&CX<64*TU){if(ENV.act||!ENV.to)g.drawImage(DEVANT,-CX,32*TU+4-CY);if(ENV.act||ENV.to){if(ENV.act){g.save();g.beginPath();if(!ENV.to)g.rect(0,0,VW,VH);g.ellipse(ENV.x-CX,ENV.y-CY,ENV.r,ENV.r*.8,0,0,TAU);g.clip(ENV.to?'nonzero':'evenodd')}g.drawImage(DEVANTO,-CX,32*TU+4-CY);if(ENV.act)g.restore()}}
 for(const c of CHATS)if(c.toit&&c.x>x0&&c.x<x1)dessineChat(g,c);
 if(CX<66*TU){
  for(const L of LINGES){if(L.x1<x0||L.x0>x1)continue;g.fillStyle='#0c0a14';g.fillRect(L.x0-CX,rond(L.y-L.h-CY),L.x1-L.x0,1);const eo=ev((L.x0+L.x1)/2,L.y);for(let i=0;i<L.n;i++){const fr=flo(t*(eo?2.5:5)+i*1.3)&3,c=(i+L.n)%5;img(g,eo?sp('pe'+c+fr,()=>mkPeau(c,fr)):lingeJ(c,fr),lerp(L.x0,L.x1,(i+.5)/L.n),L.y-L.h+1)}}   // côté Ombre : des peaux
  if(!PDON())img(g,ev(64*TU+2,25*TU)?DECO.toriiH:DEC.toriiH,64*TU+2,24*TU-46);if(ENV.act||ENV.to)envDevant(g,x0,x1)}
 for(const o of OISEAUX)if(o.z>0&&o.st!==2&&o.x>x0&&o.x<x1)dessineEtre(g,o);
 PQ('devant');
 // --- particules opaques
 for(const p of PART){if(p.vie<=0)continue;const k=p.k;if(k==='etin'||k==='braise'||k==='esprit'||k==='eclab'||k==='sang')continue;const x=rond(p.x-CX),y=rond(p.y-p.z-CY);if(x<-4||y<-4||x>VW+4||y>VH+4)continue;
  if(k==='fum'){g.globalAlpha=.34*min(1,p.vie/p.max*2);g.fillStyle=p.c;const s=p.t+flo((1-p.vie/p.max)*3);g.fillRect(x-(s>>1),y-(s>>1),s,s);g.globalAlpha=1}
  else if(k==='feuille'){g.fillStyle=p.c;g.fillRect(x+rond(sin(p.vie*7)*1.5),y,p.t,1)}
  else{g.fillStyle=p.c;g.fillRect(x,y,p.t,p.t)}}
 // ombre des tirs au sol (aide à lire la profondeur)
 g.fillStyle='rgba(4,2,12,.4)';for(let i=0;i<nT;i++)g.fillRect(rond(bX[i]-CX)-1,rond(bY[i]-CY)+8,3,1);
 PQ('particules');
 // --- lumière : multiplication par la carte, reflets des flaques, léger voile
 const lw=VW*LMK*SK,lh=VH*LMK*SK,lis=g.imageSmoothingEnabled;g.imageSmoothingEnabled=true;g.globalCompositeOperation='multiply';g.drawImage(LM,0,0,lw,lh,0,0,VW,VH);
 g.globalCompositeOperation='lighter';g.globalAlpha=.12+.48*ENV.k;g.drawImage(RF,0,0,VW*SK,VH*SK,0,0,VW,VH);if(ENV.k>.05){g.globalAlpha=.02+.12*ENV.k;g.drawImage(LM,0,0,lw,lh,0,0,VW,VH)}g.imageSmoothingEnabled=lis;g.globalAlpha=1;   // côté Jour ce voile (2 %) ne se voyait pas : une composition plein écran de moins

 // côté Jour, le décor en pixels (sol, mobilier, passants : tout ce qui reste sur #c) passe un cran sous ce qui se joue (peint sur #p) :
 // moins saturé, contraste resserré (29/11 : « trop chargé » au Jour). Filtre CSS de la toile #c (fait par le navigateur, rien à
 // peindre en plus), dosé par le côté (ENV.k), par paliers de 5 % ; l'Ombre garde ses valeurs.
 if(PEINT){const kj=G.mode||PDON()?0:rond((1-ENV.k)*20)/20;if(kj!==VOILEJ.k){VOILEJ.k=kj;cv.style.filter=kj>0?'saturate('+(1-VOILEJ.sat*kj).toFixed(2)+') contrast('+(1-VOILEJ.con*kj).toFixed(2)+') brightness('+(1+VOILEJ.lum*kj).toFixed(2)+')':'none'}}
 dessineCadre(g);
 PQ('lumiere');
 // --- ce qui brille (additif)
 jourLueurs(g,x0,x1,y0,y1);
 g.globalAlpha=1;g.globalCompositeOperation='source-over';
 envLueurs(g,x0,x1,y0,y1);
 if(CX<66*TU){
  for(const gu of GUIR){if(gu.x1<x0||gu.x0>x1)continue;const eo=ev((gu.x0+gu.x1)/2,(gu.y0+gu.y1)/2);g.fillStyle=eo?'#5a2a34':'#6a6488';if(!G.mode)g.globalAlpha=.3;for(let i=0;i<=110;i+=2){if(eo&&(i&3)===3)continue;const k=i/110;g.fillRect(rond(lerp(gu.x0,gu.x1,k)-CX),rond(lerp(gu.y0,gu.y1,k)-gu.h+sin(k*PI)*10-CY),1,1)}
   if(!G.mode)g.globalAlpha=eo?.3:.38;   // guirlandes : du décor, nettement sous ce qui se joue (29/11 bis : à 60 % elles se confondaient avec les tirs)
   for(const l of gu.lan){if(ev(l.x,l.y)){const x=l.x+sin(t*1.1+l.ph)*2.2;img(g,sp('lo'+l.c,()=>mkLantO(l.c)),x,l.y-l.h);g.fillStyle=(flo(t*9+l.ph)&1)?'#ff5a1c':'#ffb02e';g.fillRect(rond(x-CX)+((flo(t*6+l.ph)&1)?0:-1),rond(l.y-l.h-CY)-2-(flo(t*11+l.ph)&1),1,2)}
    else img(g,sp('la'+l.c+'0',()=>mkLanterne(l.c,0)),l.x+sin(t*1.7+l.ph)*1.6,l.y-l.h)}g.globalAlpha=1}
 }
 for(const q of TORCHES){if(q.x<x0||q.x>x1||q.y<y0||q.y>y1+30)continue;const eo=ev(q.x,q.y);if(q.lant){g.globalCompositeOperation='lighter';g.globalAlpha=.55+.1*sin(t*9+q.x);g.drawImage(LS[eo?'sang':'chaud'],q.x-9-CX,q.y-q.h-9-CY,18,18);g.globalAlpha=1;g.globalCompositeOperation='source-over';
   if(eo){const x=rond(q.x-CX),y=rond(q.y-q.h-CY);g.fillStyle=(flo(t*8+q.x)&1)?'#ffb02e':'#ff3020';g.fillRect(x-3,y-2,2,2);g.fillRect(x+1,y-2,2,2);g.fillStyle='#ff5a1c';g.fillRect(x-3+(flo(t*7)&1),y-4-(flo(t*5+q.x)&1),1,2);g.fillRect(x+2-(flo(t*6)&1),y-4-(flo(t*4+q.x)&1),1,2)}   // les orbites du crâne brûlent
   else for(let i=0;i<2;i++){const a=t*(2.3+i)+q.x+i*2;g.fillStyle='#e8e0c0';g.fillRect(rond(q.x+cos(a)*(7+i*3)-CX),rond(q.y-q.h+sin(a*1.3)*5-CY),1,1)}}
  else if(!(q.gros&&PDON())){const f=eo?FLAM[2][(flo(t*10+q.x)&3)]:FLAMJ[flo(t*10+q.x)&3];g.drawImage(f.c,rond(q.x-CX-f.ox),rond(q.y-q.h-CY-f.oy)+(q.gros?0:4))}}
 if(CY<12*TU)for(let i=0;i<2;i++){const lx=(27.5+i*8)*TU,ly=8*TU-26;if(!ev(lx,ly))continue;const f=FLAM[2][flo(t*10+lx)&3];g.drawImage(f.c,rond(lx-CX-f.ox),rond(ly-CY-f.oy)+8)}
 if(G.dame){const e=G.dame;if(e.ph===2&&!e.fini&&e.st!=='tombe'){for(let i=-1;i<=1;i++){const f=FLAM[0][(flo(t*12)+i)&3];g.drawImage(f.c,rond(e.x+i*9-CX-f.ox),rond(e.y-112-abs(i)*-4-CY-f.oy))}}}
 donjonBrille(g,x0,x1,y0,y1);
 PQ('brille');
 // tirs du héros
 const evB=!G.mode&&CA('broyeuse'),evE=!G.mode&&CA('pluieEt');   // évolutions : balles rouges épaisses, étoiles auréolées
 for(const s of HT){if(s.vie<=0)continue;const x=rond(s.x-CX),y=rond(s.y-CY);if(s.k&&evB){g.fillStyle='#ff2040';g.fillRect(x-2,y-2,4,4)}else if(!s.k&&evE){g.globalCompositeOperation='lighter';g.globalAlpha=.5;g.drawImage(LS.or,x-8,y-8,16,16);g.globalAlpha=1;g.globalCompositeOperation='source-over'}if(s.k){const d=hyp(s.vx,s.vy);g.globalAlpha=.75;g.fillStyle='#4a8ab0';g.fillRect(x-rond(s.vx/d*5),y-rond(s.vy/d*5),1,1);g.fillStyle='#a8e4f4';g.fillRect(x-rond(s.vx/d*2.5),y-rond(s.vy/d*2.5),1,1);g.fillStyle='#e8fcff';g.fillRect(x,y,2,1);g.globalAlpha=1}   // balles du héros : pâles, fines, jamais or ni violet (29/11 bis : on les prenait pour des tirs ennemis)
  else g.drawImage(ETOILE[flo(s.vie*30)&3],x-4,y-4)}
 for(const f of FUS)if(f.vie>0)img(g,sp('la'+f.c+'0',()=>mkLanterne(f.c,0)),f.x,f.y-f.z+6);
 // le sang en vol reste vif, même dans l'Ombre (dessin animé : il doit se voir)
 if(!pon)for(const p of PART){if(p.vie<=0||p.k!=='sang')continue;const x=rond(p.x-CX),y=rond(p.y-p.z-CY);if(x<-4||y<-4||x>VW+4||y>VH+4)continue;g.fillStyle=p.c;g.fillRect(x,y,p.t,p.t+(p.vz<-60?1:0))}
 if(G.mode)dessineEssai(g);else dessineSang(g);
 if(!pon)dessineArme(g,h);
 // étincelles, braises, esprits, anneaux
 for(const p of PART){if(p.vie<=0)continue;const k=p.k;if(k!=='etin'&&k!=='braise'&&k!=='esprit')continue;const x=rond(p.x-CX),y=rond(p.y-p.z-CY);g.globalAlpha=k==='esprit'?.6*sin(PI*p.vie/p.max):min(1,p.vie/p.max*2);g.fillStyle=p.c;g.fillRect(x,y,p.t,p.t)}
 g.globalAlpha=1;
 for(const a of ANN){if(a.vie<=0)continue;const q=1-a.vie/a.max,r=lerp(a.r0,a.r1,1-(1-q)*(1-q)),m=max(10,flo(r*.9));g.fillStyle=a.c;g.globalAlpha=1-q;for(let i=0;i<m;i++){const an=i/m*TAU;g.fillRect(rond(a.x+cos(an)*r-CX),rond(a.y+sin(an)*r*.7-CY),q<.5?2:1,q<.5?2:1)}}
 g.globalAlpha=1;
 if(!h.mort&&!G.mode&&!pon)heroDevant(g,h,t);
 // la zone de touche : un point blanc cerclé, toujours visible
 if(!h.mort&&!pon){const x=rond(h.x-CX),y=rond(h.y-11-CY),c=h.furT>0?'#ffb02e':h.omb?'#5af0ff':'#ff3020';{g.fillStyle=ENV.to?'#05040c':'#2a0c18';g.fillRect(x-2,y-3,5,7);g.fillRect(x-3,y-2,7,5)}g.fillStyle=c;g.fillRect(x-1,y-2,3,5);g.fillRect(x-2,y-1,5,3);g.fillStyle='#ffffff';g.fillRect(x-1,y-1,3,3);if(ZOOM<Z0*1.12){g.fillStyle=c;g.fillRect(x-1,y-1,1,1);g.fillRect(x+1,y-1,1,1);g.fillRect(x-1,y+1,1,1);g.fillRect(x+1,y+1,1,1)}}
 PQ('etincelles');
 // tirs ennemis : toujours pleins feux, dessinés en tout dernier (rien ne passe devant) ; côté Jour une ombre sombre les détache du sol clair
 const tJ=!ENV.to&&!pon;if(tJ){g.fillStyle='#1a1024';g.globalAlpha=.42;for(let i=0;i<nT;i++){const x=rond(bX[i]-CX),y=rond(bY[i]-CY);if(x<-8||y<-8||x>VW+8||y>VH+8)continue;g.fillRect(x-5,y-3,10,6);g.fillRect(x-3,y-5,6,10)}g.globalAlpha=1}
 if(!pon)for(let i=0;i<nT;i++){const x=rond(bX[i]-CX),y=rond(bY[i]-CY);if(x<-8||y<-8||x>VW+8||y>VH+8)continue;const c=bC[i];
  if(ENV.to){if(c===0)g.drawImage(TIRCO,x-4,y-4);else if(c===1)g.drawImage(TIRSO[(rond(atan2(bVY[i],bVX[i])/TAU*16)+16)&15],x-6,y-6);else g.drawImage(TIRRO,x-6,y-6)}   // côté Ombre : un liseré noir, ils restent découpés sur le rouge
  else if(c===0)g.drawImage(TIRCJ,x-4,y-4);else if(c===1)g.drawImage(TIRSJ[(rond(atan2(bVY[i],bVX[i])/TAU*16)+16)&15],x-6,y-6);else g.drawImage(TIRRJ,x-6,y-6);   // côté Jour : cernés de sombre, ils se découpent sur la pierre claire
  if(c===2){if(n&2){g.fillStyle='#ffffff';g.fillRect(x-1,y-1,3,3)}}}
 PQ('tirs');
 // --- pluie (dehors), brume
 if(ENV.act||!ENV.to)jourCiel(g,ext);envCiel(g,ext);envOnde(g);
 g.globalCompositeOperation='lighter';const ko=ENV.k;
 for(let i=0;i<7;i++){const fx=((hash(i,31)*PW*1.0+t*(6+i*2))%(VW+300))-150,r=90+hash(i,41)*70;
  if(ko>.02){const fy=VH*(.58+hash(i,37)*.42)+sin(t*.3+i)*8-((CY*.6)%30);g.globalAlpha=(.1+.05*ENV.coeur)*ko;g.drawImage(LS.sang,fx-r*1.2,fy-r*.2,r*2.4,r*.4)}}   // côté Ombre : une brume basse qui rougeoie
 g.globalAlpha=1;g.globalCompositeOperation='source-over';jourRayons(g,ext,1-ko);PQ('ciel');
 if(pon)peintRendu();else if(PEINT){pvx.setTransform(1,0,0,1,0,0);pvx.clearRect(0,0,pv.width,pv.height)}PQ('peint')}
// ---------- la chaîne-fouet et les coups de katana, dessinés par-dessus (ils brillent)
function dessineArme(g,h){const s=h.sw;if(s.t>=s.d+.06||!s.arme)return;const p=min(1,s.t/s.d),x0=h.x+cos(s.a)*4,y0=h.y-12;
 if(s.arme==='chaine'){const R=ARMES.chaine.portee,e=p<.5?2*p*p:1-2*(1-p)*(1-p),ang=s.a-s.sens*1.3+s.sens*2.6*e,lag=1.3*sin(p*PI);
  g.globalAlpha=.3;g.fillStyle='#d0ecf5';for(let k=0;k<14;k++){const a=ang-s.sens*k*.07*(1+lag);g.fillRect(rond(x0+cos(a)*R-CX),rond(y0+sin(a)*R*.72-CY),2,2)}g.globalAlpha=1;
  for(let i=1;i<=16;i++){const k=i/16,a=ang-s.sens*lag*k*k,r=R*k*(0.55+.45*sin(min(1,p*1.6)*PI/2)),x=rond(x0+cos(a)*r-CX),y=rond(y0+sin(a)*r*.72-CY);const fl=!G.mode&&CA('fleau');g.fillStyle=i&1?(fl?'#ff6070':'#c0c8d8'):(fl?'#802030':'#4a5068');g.fillRect(x,y,fl?3:2,fl?3:2);
if(i===16){g.fillStyle='#ffffff';g.fillRect(x-1,y-1,3,3);g.fillStyle='#ffd24a';g.fillRect(x,y,1,1)}}}
 else{const mu=!G.mode&&CA('muramasa'),R=ARMES.katana.portee*(mu?1.3:1),c=s.c===2,col=mu?(c?'#ffb0c0':'#ff3050'):c?'#ffe46a':'#d0ecf5',a0=s.a-s.sens*1.05,a1=a0+s.sens*2.1*min(1,p*1.5),nb=c?26:20;
  for(let i=0;i<nb;i++){const k=i/(nb-1),a=lerp(a0,a1,k),w=sin(k*PI),al=k*(1-p*.7);if(al<.08)continue;g.globalAlpha=min(1,al*1.4);
   for(let j=0;j<=(c?4:3)*w;j++){const r=R-j*1.6+(c?4:0);g.fillStyle=j===0?'#ffffff':col;g.fillRect(rond(x0+cos(a)*r-CX),rond(y0+sin(a)*r*.72-CY),2,2)}}
  g.globalAlpha=1}}
// partie principale : le héros passe après la lumière, avec un anneau sous les pieds et un contour
// (sombre en Jour, clair en Ombre) ; on le retrouve même au milieu de cinquante démons et du sang
function heroDevant(g,h,t){const s=heroImage(h),cl=h.inv>0&&h.jeuT<=0&&h.roulT<=0&&(G.n&2),hx=rond(h.x-CX),hy=rond(h.y-CY),jr=ENV.k<.5;
 if(!jr){g.globalCompositeOperation='lighter';g.globalAlpha=.32+.06*sin(t*5);g.drawImage(LS.violet,hx-26,hy-40,52,52);g.globalAlpha=1;g.globalCompositeOperation='source-over'}
 for(let a=0;a<22;a++){const an=a/22*TAU-t*2;g.fillStyle=jr?(a&1?'#2a1830':'#ffd24a'):(a&1?'#ffffff':'#5af0ff');g.fillRect(hx+rond(cos(an)*11),hy+rond(sin(an)*5),2,1)}
 const S=(h.grosT>0?1.45:1)*(1+clamp((ZOOM/Z0-1)*.8,0,.26));if(S!==1)g.setTransform(S,0,0,S,(1-S)*hx,(1-S)*hy);
 const v=jr?'s':'w';g.globalAlpha=cl?.35:.9;img(g,s,h.x-1,h.y,0,v);img(g,s,h.x+1,h.y,0,v);img(g,s,h.x,h.y-1,0,v);img(g,s,h.x,h.y+1,0,v);
 g.globalAlpha=cl?.5:1;img(g,s,h.x,h.y);g.globalAlpha=1;if(S!==1)g.setTransform(1,0,0,1,0,0)}
