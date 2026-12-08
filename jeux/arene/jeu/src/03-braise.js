// ====================================================================
// KAGÉ — 03 BRAISE (08/12/2026) : le héros « Rônin de braise » et les 7 démons r4, tramés à chaque image
// Code repris tel quel des prototypes validés : protos/fluide/index.html (= v4-r6, héros, 106 animations) et
// protos/fluide/demons.html (= demons-r4 : lignes 62-725 héros, 900-903, 1098-1218 trameur des démons, 1313-1534 espèces).
// Tout vit dans une portée fermée (BRAISE) : les noms courts des protos (G, rnd, hash, ball, seg…) ne touchent pas ceux du jeu,
// et le hasard d'ici (clignements, petits gestes) n'est pas celui de la simulation. La « colle » en bas de fichier est le seul
// endroit écrit pour le jeu : correspondance des animations et des démons, atlas, retouches. Dessin : 15-peint.js.
// Changements par rapport aux protos (relevé des juges) : liserés des démons différenciés (DRIM), goulu cracheur à cheminées
// dorsales (silhouette distincte en noir), atlas de 64 cases gardées d'une image à l'autre.
// ====================================================================
const BRAISE=(()=>{
const Q=new URLSearchParams(''),OMBRE=false,MONDEFIXE=false,AUTO=false,MONTRE='',MANUEL=false,PAGE=1;
function max_(a,b){return a>b?a:b}
const PI=Math.PI,TAU=PI*2,sin=Math.sin,cos=Math.cos,abs=Math.abs,min=Math.min,max=Math.max,hyp=Math.hypot,atan2=Math.atan2,flo=Math.floor,sqrt=Math.sqrt,rond=Math.round;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,lisse=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
function angDiff(a,b){return((b-a+PI)%TAU+TAU)%TAU-PI}
let graine=((+Q.get('graine')||7)*2654435761)>>>0;
function rnd(){graine|=0;graine=graine+0x6D2B79F5|0;let t=Math.imul(graine^graine>>>15,1|graine);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
const rr=(a,b)=>a+rnd()*(b-a);
function hash(x,y){let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296}
function vnoise(x,y){const xi=flo(x),yi=flo(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);return lerp(lerp(hash(xi,yi),hash(xi+1,yi),u),lerp(hash(xi,yi+1),hash(xi+1,yi+1),u),v)}
function mkCv(w,h){const c=document.createElement('canvas');c.width=max(1,w|0);c.height=max(1,h|0);return c}
function hx(h){const n=parseInt(h,16);return(0xff000000|(n&255)<<16|n&0xff00|n>>16&255)>>>0}   // RRGGBB → ABGR (petit-boutiste)
function mixC(a,b,t){const f=(s)=>rond(((a>>>s)&255)*(1-t)+((b>>>s)&255)*t);return(0xff000000|f(16)<<16|f(8)<<8|f(0))>>>0}
const STEP=1/60,K=1.55;
// CAMÉRA : écrasement du sol (v1 .62), part de la hauteur dans la profondeur, hauteur de vol des balles (poitrine),
// vitesse verticale (le sol plus écrasé : on parcourt moins de pixels en montant/descendant)
const FY=.48,DZ=.22,BZ=40,VYK=.75;


// ===================== PALETTES DU HÉROS v4 — « Le Rônin de braise » : kasa noir, corps charbon, bandes d'os, cape rouge→or, lame chauffée à blanc.
// Aucune teinte froide sur lui (le cyan et le vert sont réservés aux balles). Mêmes couleurs dans les deux mondes ; l'Ombre éclaircit un peu le charbon.
const R_SKIN=0,R_BODY=1,R_BONE=2,R_RED=3,R_PANT=4,R_HOOD=5,R_EMB=6,R_STEEL=7,R_GOLD=8,R_SOLE=9,R_BLADE=10,R_FACE=11,R_FOUL=12,R_CPA=13,R_CPB=14,R_CPC=15,NR=16;
const RAMPJ=['7a4a3a b07858 d8a880 f0d0a8','111116 1a1a21 26262e 393942','6a6458 a8a090 d8d0c0 f4f0e4','5a1218 9a1c1c d83a24 f0602a','0c0c11 15161c 202128 30323b',
 '08080c 121218 1c1c26 2c2c3a','c8401a f0701e ffa030 ffd860','14101a 241c2a 3a2c3a 5a4450','6a4a10 9a7018 e0b030 ffe070','2a1410 5a2414 c8501e ff9030','ff8a2a ffc850 fff4c0 ffffff','040406 08080c 0e0e14 16161e','3a0a10 56101a 701418 8a1a1c',
 '400c10 6e1418 941c1c c83030','a8401a d0601e f08a2a ffd34a','e0a030 ffd34a fff0a0 fff8d0'];   // r5 : cape de la planche B — racine cramoisie → rouge vif → orange → or, pointes jaune pâle (mêmes tons en Ombre)
const RAMPO=RAMPJ.slice();RAMPO[1]='15151b 222229 32323c 4a4a56';RAMPO[4]='101016 1b1c24 292b34 3d3f4a';RAMPO[5]='0a0a10 16161e 22222e 34344a';
const TABJ=new Uint32Array(NR*4),TABO=new Uint32Array(NR*4),TABW=new Uint32Array(NR*4);
RAMPJ.forEach((s,r)=>s.split(' ').forEach((c,i)=>{TABJ[r*4+i]=hx(c);TABW[r*4+i]=hx(i>=2?'ffffff':i===1?'ffc8bc':'ff8a78')}));
RAMPO.forEach((s,r)=>s.split(' ').forEach((c,i)=>TABO[r*4+i]=hx(c)));
const SOMBRE=new Uint8Array(NR);SOMBRE[R_BODY]=SOMBRE[R_PANT]=SOMBRE[R_HOOD]=SOMBRE[R_STEEL]=1;   // masses sombres : reçoivent le liseré de braise (haut-gauche)
// contours : Jour = trait sombre + liseré de braise intérieur ; Ombre = liseré de braise tout autour puis anneau noir. La lame a toujours un halo de braise.
const OUTJ=hx('1a1024'),OUTO=hx('f0701e'),OUT2=hx('05030c'),RIMJ=hx('f0701e'),GLO=[hx('ff7a1e'),hx('ffb030'),hx('ffe070')],PMAG='#ff3cd8';
const EYE0=hx('a8301a'),EYE1=hx('ff8a2a'),EYE2=hx('ffe070'),EYE3=hx('fff2b0'),NOIR=hx('040406'),SILH=hx('1a1220'),ARC0=hx('fffbe8'),ARC1=hx('ffb347'),ARC2=hx('e8542a'),BRA=[hx('fff0a0'),hx('ffa030'),hx('c8401a')];
const BLC=hx('2a0e0a'),BLO=hx('ff9a2a'),BLW=hx('fff0b0');const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);

// ===================== TRAMEUR : boules et capsules posées pixel par pixel avec tampon de profondeur
// v2 : U 2,4 → 3,84 (héros 1,6× plus grand) ; toile 208×184
const SW=184,SH=168,SOX=92,SOY=136,U=2.8,NPX=SW*SH;   // v4 : U 2,8 — le kasa ajoute sa pointe, la hauteur à l'écran reste ≈ 68 px
const DEP=new Float32Array(NPX),COL=new Int16Array(NPX),PRT=new Uint8Array(NPX),MSK=new Uint8Array(NPX);
function shade(nx,ny,nz){const l=-nx*.45-ny*.55+nz*.7;return l>.6?3:l>.18?2:l>-.28?1:0}
function ball(cx,cy,cd,rx,ry,ramp,pt,ya,yb){
 let y0=max(0,flo(cy-ry)),y1=min(SH-1,Math.ceil(cy+ry));if(ya!==undefined){y0=max(y0,Math.ceil(ya));y1=min(y1,flo(yb))}
 const x0=max(0,flo(cx-rx)),x1=min(SW-1,Math.ceil(cx+rx)),rz=min(rx,ry),r4=ramp*4;
 for(let y=y0;y<=y1;y++){const ny=(y+.5-cy)/ry,ny2=ny*ny;if(ny2>=1)continue;
  for(let x=x0;x<=x1;x++){const nx=(x+.5-cx)/rx,q=nx*nx+ny2;if(q>=1)continue;const nz=sqrt(1-q),d=cd+nz*rz,i=y*SW+x;if(d<=DEP[i])continue;DEP[i]=d;COL[i]=r4+shade(nx,ny,nz);PRT[i]=pt}}}
function seg(ax,ay,ad,bx,by,bd,ra,rb,ramp,pt,fs){
 const r=max(ra,rb),x0=max(0,flo(min(ax,bx)-r)),x1=min(SW-1,Math.ceil(max(ax,bx)+r)),y0=max(0,flo(min(ay,by)-r)),y1=min(SH-1,Math.ceil(max(ay,by)+r));
 const dx=bx-ax,dy=by-ay,L2=dx*dx+dy*dy||1e-6,r4=ramp*4,fix=fs!==undefined;
 for(let y=y0;y<=y1;y++){const py=y+.5-ay;
  for(let x=x0;x<=x1;x++){const px=x+.5-ax;let t=(px*dx+py*dy)/L2;t=t<0?0:t>1?1:t;const ex=px-t*dx,ey=py-t*dy,rr_=ra+(rb-ra)*t,q=(ex*ex+ey*ey)/(rr_*rr_);if(q>=1)continue;
   const nz=sqrt(1-q),d=ad+(bd-ad)*t+nz*rr_,i=y*SW+x;if(d<=DEP[i])continue;DEP[i]=d;COL[i]=r4+(fix?fs:shade(ex/rr_,ey/rr_,nz));PRT[i]=pt}}}
// kasa : cône (empilement d'ellipses qui rétrécissent du bord vers la pointe), orienté selon l'axe du chapeau à l'écran
function cone(bx,by,bd,R,ry,ax,ay,pt){let dx=ax-bx,dy=ay-by,len=hyp(dx,dy);if(len<.01){dx=0;dy=-1;len=.01}else{dx/=len;dy/=len}
 const e=R+2,x0=max(0,flo(min(bx,ax)-e)),x1=min(SW-1,Math.ceil(max(bx,ax)+e)),y0=max(0,flo(min(by,ay)-e)),y1=min(SH-1,Math.ceil(max(by,ay)+e)),DY=len/ry,hd=R_HOOD*4,gd=R_GOLD*4;
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const px=x+.5-bx,py=y+.5-by,u=(py*dx-px*dy)/R;if(u*u>=1)continue;const v=(px*dx+py*dy)/ry;
  let t=-1;for(let k=27;k>=0;k--){const tt=k/28,w=1-tt,q=v-tt*DY;if(u*u+q*q<=w*w){t=tt;break}}
  if(t<0)continue;const i=y*SW+x,d=bd+t*len*.4;if(d<=DEP[i]&&PRT[i]!==13)continue;DEP[i]=d;PRT[i]=pt;const ul=u/(1-t);
  COL[i]=t<.075?gd+(ul>.5?1:ul<-.55?3:2):t<.15?hd:hd+(ul<-.3?3:ul<.35?2:1)}}

// ===================== POSES : paramètres (unités du corps v1), images clés, Catmull-Rom
// v4 : + HATF/HATS (inclinaison du kasa avant/côté), ROLS (tonneau latéral) ; BLADE vaut 1 par défaut (nodachi toujours en main), 0 = au fourreau
const HZ=0,HS=1,LE=2,TW=3,CZ=4,NOD=5,FLf=6,FLs=7,FLz=8,FRf=9,FRs=10,FRz=11,HLf=12,HLs=13,HLz=14,HRf=15,HRs=16,HRz=17,ROLL=18,TUCK=19,HYAW=20,BLADE=21,BYAW=22,BPIT=23,SQ=24,SPIN=25,LIFT=26,FALL=27,KNO=28,HATF=29,HATS=30,ROLS=31,NP=32;
const NOMS={HZ,HS,LE,TW,CZ,NOD,FLf,FLs,FLz,FRf,FRs,FRz,HLf,HLs,HLz,HRf,HRs,HRz,ROLL,TUCK,HYAW,BLADE,BYAW,BPIT,SQ,SPIN,LIFT,FALL,KNO,HATF,HATS,ROLS};
const BASE=new Float32Array(NP);Object.assign(BASE,{[HZ]:8.5,[LE]:.05,[FLf]:.4,[FLs]:-2.3,[FLz]:.9,[FRf]:-.4,[FRs]:2.3,[FRz]:.9,[HLf]:.5,[HLs]:-4.1,[HLz]:7.3,[HRf]:.6,[HRs]:4.1,[HRz]:7.3,[BLADE]:1,[BYAW]:.5,[BPIT]:-.62});
const KEYS=(l,base)=>l.map(d=>{const k=new Float32Array(base||BASE);for(const n in d){if(!(n in NOMS))throw new Error('paramètre inconnu '+n);k[NOMS[n]]=d[n]}return k});
const DK=l=>KEYS(l,new Float32Array(NP));   // images clés additives (écarts)
const KB=(b,l)=>KEYS(l.map(d=>Object.assign({},b,d)));
const O=Object.assign;
function MIR(keys){return keys.map(a=>{const k=new Float32Array(a);k[FLf]=a[FRf];k[FLs]=-a[FRs];k[FLz]=a[FRz];k[FRf]=a[FLf];k[FRs]=-a[FLs];k[FRz]=a[FLz];
 k[HLf]=a[HRf];k[HLs]=-a[HRs];k[HLz]=a[HRz];k[HRf]=a[HLf];k[HRs]=-a[HLs];k[HRz]=a[HLz];for(const p of[HS,TW,HATS,HYAW])k[p]=-a[p];return k})}
// ---------- ATTENTES (cycles)
const ATB={FLs:-3.1,FRs:2.9,FLf:1.3,FRf:-1.1,TW:.32,HS:.3,HZ:8.15,HRf:.2,HRs:4.9,HRz:7.6,BYAW:1.0,BPIT:-.55,HLf:1.0,HLs:-3.6,HLz:8.6,HYAW:-.25,LE:.08};   // campé de trois quarts, appuis écartés, lame basse sur le côté
const A_ATT=KB(ATB,[{},{CZ:.22,HS:.42,HLz:8.8,HRz:7.75},{CZ:.5,HS:.55,HZ:8.25,HLz:9.0,HRz:7.95,NOD:-.07,HATF:-.04},{CZ:.58,HS:.48,HLz:9.1,HRz:8.05,NOD:-.09,HYAW:-.05},{CZ:.36,HS:.28,HLz:8.8,HRz:7.8,HYAW:-.12,HATF:.03},{CZ:.1,HS:.16,NOD:.04}]);
const A_ESS=KB({LE:.78,HZ:7.1,NOD:-.3,HLf:2.9,HLs:-2.1,HLz:5.4,HRf:2.9,HRs:2.1,HRz:5.4,FLf:1.0,FRf:-.4,FLs:-3.2,FRs:3.2,BYAW:.9,BPIT:-.4},[{CZ:0,LE:.84,NOD:-.2},{CZ:.75,LE:.66,HZ:7.3,NOD:-.55,HATF:-.1},{CZ:.8,LE:.64,HZ:7.32,NOD:-.52},{CZ:.1,LE:.82,NOD:-.22,HATF:.1}]);
const A_ASSIS=KB({HZ:1.9,FLf:1.9,FLs:1.0,FLz:.75,FRf:1.5,FRs:-1.0,FRz:1.0,KNO:1,LE:.1,HLf:2.1,HLs:-3.1,HLz:9.0,HRf:2.1,HRs:3.1,HRz:9.0,BYAW:1.3,BPIT:0},[{CZ:.05},{CZ:.32,NOD:-.06,HZ:1.95,HATF:.06}]);
const A_SEIZA=KB({HZ:2.5,FLf:-2.8,FLs:-1.5,FLz:.8,FRf:-2.8,FRs:1.5,FRz:.8,LE:.03,HLf:1.9,HLs:-2.0,HLz:9.3,HRf:.4,HRs:5.0,HRz:11.6,BYAW:0,BPIT:1.5,NOD:.22,HATF:.22},[{CZ:.05},{CZ:.34,NOD:.27,HRz:11.75}]);
const GRD={HRf:3.0,HRs:.9,HRz:10.2,HLf:2.3,HLs:-.5,HLz:9.6,BYAW:.1,BPIT:.45,LE:.14,HZ:7.9,FLf:1.6,FRf:-1.4,FLs:-2.6,FRs:2.6,TW:.12};
const A_GARDE=KB(GRD,[{CZ:0},{CZ:.3,HRz:10.4,BPIT:.5,HS:.15},{CZ:.42,HS:.25,HZ:7.8,BPIT:.47},{CZ:.12,HS:-.12,BPIT:.42}]);
const A_BLESSE=KB({LE:.5,HZ:7.6,NOD:-.1,HLf:1.9,HLs:.6,HLz:10.4,HRf:1.6,HRs:3.4,HRz:9.6,BYAW:.2,BPIT:-1.2,FLs:-2.9,FRs:2.7,FLf:.9,FRf:-.7,HATF:.25,HS:-.3,TW:-.12},[{CZ:0},{CZ:.5,LE:.44,HZ:7.72,HATF:.2},{CZ:.6,LE:.42,HS:-.12,HZ:7.7},{CZ:.15,LE:.5,HATF:.28}]);
const A_VENT=KB({HLf:3.0,HLs:-2.5,HLz:18.9,LE:.22,NOD:.25,HATF:.3,HZ:8.0,FLs:-3.0,FRs:3.0,FLf:1.2,FRf:-1.0,TW:-.25,HS:-.3,HRs:4.6,BYAW:.9},[{CZ:0},{CZ:.3,LE:.28,HATS:.12,HLz:19.1},{CZ:.4,LE:.18,HATS:-.1,HS:-.15},{CZ:.1,LE:.26,HATS:.08}]);
const A_MUR=KB({LE:.75,HZ:7.4,HLf:4.6,HLs:-2.0,HLz:13.2,HRf:4.2,HRs:2.8,HRz:12.2,BYAW:1.5,BPIT:.9,NOD:.3,HATF:.2},[{FLf:1.6,FRf:-3.4},{FLf:.2,FRf:-1.8,FRz:1.9,HZ:7.6,HS:-.3},{FLf:-3.4,FRf:1.6},{FLf:-1.8,FRf:.2,FLz:1.9,HZ:7.6,HS:.3}]);
// ---------- ALLURES : marche, course, sprint (8 images, mêmes appuis : 0 et 4) ; pas chassés (vers la droite, miroir à gauche)
const WLf=[2.2,1.5,.4,-.8,-2.0,-1.4,.5,1.8],WLz=[.9,.9,.9,1.0,1.5,2.1,1.8,1.2];
const A_MARCHE=KEYS(WLf.map((f,i)=>{const j=(i+4)&7;return{FLf:f,FLz:WLz[i],FLs:-2.0,FRf:WLf[j],FRz:WLz[j],FRs:2.0,HZ:[8.42,8.3,8.55,8.66][i&3],HS:(i<4?1:-1)*[.12,.2,.1,0][i&3],LE:.1,NOD:-.02,TW:f*.04,
 HLf:-f*.42,HRf:-WLf[j]*.2+.4,HLs:-3.9,HRs:4.0,HLz:7.4,HRz:7.5,HATF:[.03,-.02,-.04,.02][i&3]}}));
const RLf=[4.6,2.8,.6,-1.8,-4.0,-2.6,1.2,3.8],RLz=[.9,.9,.9,1.3,2.5,4.0,3.4,1.8];
const A_COURSE=KEYS(RLf.map((f,i)=>{const j=(i+4)&7;return{FLf:f,FLz:min(2.2,RLz[i]),FLs:-2.25,FRf:RLf[j],FRz:min(2.2,RLz[j]),FRs:2.25,HZ:[8.25,7.75,8.35,9.05][i&3],SQ:[.03,.075,.02,0][i&3],HS:(i<4?1:-1)*[.15,.25,.1,-.05][i&3],
 LE:[.32,.35,.31,.27][i&3],NOD:[-.1,-.05,-.08,-.13][i&3],TW:f*.05,HLf:-f*.8,HLs:-3.7+max(0,-f)*.45,HLz:9.2+abs(RLf[j])*.12,HRf:-1.2-RLf[j]*.5,HRs:3.9,HRz:9.0+abs(f)*.08,BYAW:2.55+.14*sin(i/8*TAU),BPIT:-.22+.12*cos(i/8*TAU),HATF:[.08,.14,.04,-.06][i&3]}}));
const SLf=[5.4,3.3,.6,-2.3,-4.8,-3.3,1.4,4.4],SLz=[.9,.9,1.0,1.7,3.4,5.0,4.2,2.2];
const A_SPRINT=KEYS(SLf.map((f,i)=>{const j=(i+4)&7;return{FLf:f,FLz:SLz[i],FLs:-1.5,FRf:SLf[j],FRz:SLz[j],FRs:1.5,HZ:[8.0,7.5,8.25,9.3][i&3],SQ:[.04,.09,.02,0][i&3],HS:(i<4?1:-1)*[.12,.2,.08,0][i&3],
 LE:[.62,.68,.6,.56][i&3],NOD:-.34,TW:f*.04,HLf:-3.6,HLs:-3.2,HLz:9.9+[.0,.3,.1,-.2][i&3],HRf:-3.0,HRs:3.5,HRz:9.6+[.1,-.2,.0,.3][i&3],BYAW:2.9,BPIT:.08+[.0,.06,.02,-.05][i&3],HATF:[.2,.28,.16,.1][i&3]}}));
const CHo=[1,.5,0,-.5,-1,-.5,0,.5],CHz=[0,0,0,0,0,1.3,1.7,1.0];
const A_CHAS=KEYS(CHo.map((o,i)=>{const j=(i+4)&7;return{FRs:2.5+o*1.8,FRz:.9+CHz[i],FRf:.3,FLs:-2.5+CHo[j]*1.8,FLz:.9+CHz[j],FLf:-.3,HZ:[8.0,8.25,8.45,8.2][i&3],HS:.25*sin(i/8*TAU),LE:.12,TW:-.15}}));
const GARDE=O(new Float32Array(BASE),{[HRf]:2.8,[HRs]:1.4,[HRz]:10.0,[HLf]:2.2,[HLs]:-.7,[HLz]:9.6,[LE]:.14,[TW]:.1,[BYAW]:.15,[BPIT]:.42});
// ---------- ESQUIVES (la rotation est continue, calculée à part : rk/rs/rn dans ACTS)
const RB={FLf:1.6,FLz:2.2,FRf:2.2,FRz:2.6,HLf:3.2,HLs:-2.2,HLz:7.2,HRf:3.2,HRs:2.2,HRz:7.2,LE:.6,NOD:.3,SQ:0,BYAW:2.9,BPIT:.15};
const A_ROUL=KB(RB,[{TUCK:.35,HZ:7,LIFT:0},{TUCK:.85,HZ:6.2,LIFT:.6},{TUCK:1,LIFT:1.4},{TUCK:1,LIFT:1.8},{TUCK:1,LIFT:1.6},{TUCK:1,LIFT:1.1},{TUCK:.85,LIFT:.5},{TUCK:.45,HZ:7.4,LIFT:0}]);
const A_ROULAR=KEYS([{HZ:6.6,SQ:.1,LE:-.2,HLf:-1,HLs:-4.6,HLz:10,HRf:-1,HRs:4.6,HRz:10,BYAW:1.6,BPIT:.3},{TUCK:.2,LIFT:1.8,LE:-.6,HLf:-2.4,HLs:-3,HLz:19,HRf:-2.4,HRs:3,HRz:19,BYAW:2.8,BPIT:.8,FLz:2,FRz:1.6,HATF:-.4},
 {TUCK:.55,LIFT:3.4,HLf:-1,HLs:-3,HLz:17,HRf:-1,HRs:3.4,HRz:17,BYAW:2.4,BPIT:.6,FLf:2.4,FRf:2,FLz:3,FRz:3.4},{TUCK:.7,LIFT:3.8,FLf:2.6,FRf:2.2,FLz:3,FRz:3.4,HLz:9,HRz:9,BYAW:1.8,BPIT:.2},
 {TUCK:.55,LIFT:2.8,FLf:1,FRf:.4,HLs:-5,HRs:5,HLz:10,HRz:10,BYAW:1.6,BPIT:.2},{TUCK:.25,LIFT:1.2,HLs:-5.6,HRs:5.6,HLz:10.5,HRz:10.5,BYAW:1.6,BPIT:.1},{HZ:6.4,SQ:.1,LE:.3,LIFT:0,HLs:-4.6,HRs:4.8,HLz:8,HRz:8.4,BYAW:1.3,BPIT:-.2}]);
const A_ROUE=KEYS([{HZ:7.4,HS:1,HLf:0,HLs:-5,HLz:12,HRf:0,HRs:5.4,HRz:13,BYAW:1.57,BPIT:.3,LE:.05},{TUCK:.15,LIFT:1.6,HLf:0,HLs:-4.4,HLz:19.5,HRf:0,HRs:4.4,HRz:19.5,BYAW:1.57,BPIT:1.1,FLs:-4.2,FRs:4.2,FLz:1.6,FRz:1.6,LE:.02},
 {TUCK:.2,LIFT:2.6,HLs:-4.6,HLz:20,HRs:4.6,HRz:20,BYAW:1.57,BPIT:1.2,FLs:-4.6,FRs:4.6,FLz:1.2,FRz:1.2,HLf:0,HRf:0,LE:0},{TUCK:.2,LIFT:2.8,HLs:-4.6,HLz:20,HRs:4.6,HRz:20,BYAW:1.57,BPIT:1.2,FLs:-4.6,FRs:4.6,HLf:0,HRf:0,LE:0},
 {TUCK:.15,LIFT:1.8,HLs:-4.8,HLz:19,HRs:4.8,HRz:19,BYAW:1.57,BPIT:1.0,FLs:-4.2,FRs:4.2,HLf:0,HRf:0,LE:0},{HZ:7.0,SQ:.08,LIFT:0,HS:-.8,HLs:-5,HLz:9.6,HRs:5,HRz:10,BYAW:1.4,BPIT:0,LE:.2}]);
const A_PLONGE=KEYS([{HZ:6.8,LE:.7,SQ:.08,HLf:-2,HLs:-3.6,HLz:9,HRf:-2,HRs:3.8,HRz:9,BYAW:2.9,BPIT:.1,FLf:2.6,FRf:-2.4},{LIFT:2.2,LE:1.25,HZ:8.4,HLf:5,HLs:-1.6,HLz:17,HRf:5,HRs:2,HRz:16.6,BYAW:.2,BPIT:.9,FLf:-3.4,FRf:-4.2,FLz:2.6,FRz:3.2,NOD:-.5,HATF:-.3},
 {LIFT:2.9,LE:1.4,HZ:8.6,HLf:5.4,HLs:-1.4,HLz:16,HRf:5.4,HRs:1.8,HRz:15.6,BYAW:.2,BPIT:.8,FLf:-4,FRf:-4.6,FLz:3.4,FRz:3.8,NOD:-.4},O({TUCK:.8,LIFT:1.8},RB),O({TUCK:1,LIFT:1.3},RB),O({TUCK:1,LIFT:.9},RB),O({TUCK:.8,LIFT:.4},RB),O({TUCK:.45,HZ:7.2,LIFT:0},RB)]);
// ---------- COMBO A : 1 = armement vrillé + fente, coupe droite→gauche ; 2 = revers ; 3 = coup tournoyant
const A_K1=KEYS([{HRf:-1.4,HRs:4.6,HRz:11.6,BYAW:2.4,BPIT:.4,TW:.72,LE:0,HLf:1.6,HLs:-2.6,HLz:10,HZ:8.0,FLf:1.4,FRf:-.9,SQ:.04},
 {HRf:-.6,HRs:5.2,HRz:11.0,BYAW:2.0,BPIT:.3,TW:.62,LE:.08,HLf:1.2,HLs:-3,HLz:9.6,HZ:7.9,FLf:1.8,FRf:-1.2},
 {HRf:4.8,HRs:3.0,HRz:9.8,BYAW:.5,BPIT:0,TW:-.2,LE:.4,FLf:3.6,FRf:-2.6,HLf:-1.2,HLs:-4.4,HLz:8.6,HZ:7.2,SQ:.06,HATF:.15},
 {HRf:5.4,HRs:-1.6,HRz:9.2,BYAW:-.8,BPIT:-.05,TW:-.6,LE:.42,FLf:3.6,FRf:-2.7,HLf:-2.2,HLs:-4.4,HLz:8.4,HZ:7.1},
 {HRf:3.6,HRs:-4.2,HRz:8.6,BYAW:-1.55,BPIT:-.15,TW:-.7,LE:.34,FLf:3.4,FRf:-2.5,HLf:-2.2,HLs:-4.4,HLz:8.2,HZ:7.3},
 {HRf:2.0,HRs:-4.4,HRz:8.2,BYAW:-1.85,BPIT:-.2,TW:-.55,LE:.25,FLf:2.8,FRf:-2,HLf:-1.4,HLs:-4.3,HLz:7.9,HZ:7.6}]);
const A_K2=KEYS([{HRf:1.2,HRs:-3.6,HRz:10.4,BYAW:-2.3,BPIT:.35,TW:-.75,LE:.2,FLf:2.4,FRf:-1.4,HLf:-1.4,HLs:-4.2,HLz:8.8,HZ:7.6},
 {HRf:.6,HRs:-3.0,HRz:10.8,BYAW:-2.6,BPIT:.4,TW:-.85,LE:.18,FLf:1.6,FRf:-.8,HLf:-1.4,HLs:-4.2,HLz:8.8,HZ:7.8},
 {HRf:4.6,HRs:-1.0,HRz:9.8,BYAW:-.6,BPIT:.05,TW:-.1,LE:.38,FRf:3.6,FLf:-2.4,HLf:-1.6,HLs:-4.4,HLz:9.0,HZ:7.2,SQ:.06,HATF:.15},
 {HRf:4.4,HRs:3.4,HRz:9.4,BYAW:1.0,BPIT:0,TW:.55,LE:.4,FRf:3.7,FLf:-2.6,HLf:-1.8,HLs:-4.4,HLz:8.8,HZ:7.1},
 {HRf:2.2,HRs:5.0,HRz:9.0,BYAW:2.0,BPIT:-.1,TW:.72,LE:.3,FRf:3.4,FLf:-2.4,HLf:-1.4,HLs:-4.3,HLz:8.4,HZ:7.3},
 {HRf:1.0,HRs:4.8,HRz:8.6,BYAW:2.4,BPIT:-.2,TW:.6,LE:.22,FRf:2.6,FLf:-1.8,HLf:-1,HLs:-4.2,HLz:8,HZ:7.7}]);
const K3B={HRf:.8,HRs:6.0,HRz:11.2,BYAW:1.5,BPIT:0,TW:.1,HLf:0,HLs:-5.8,HLz:11,FLz:1.8,FRz:1.4,LE:.05};
const A_K3=KEYS([{HRf:1.0,HRs:4.2,HRz:10,BYAW:1.9,BPIT:.2,TW:.6,HZ:7.2,SQ:.08,HLf:.6,HLs:-4,HLz:9.6,LE:.2,SPIN:-.35},
 O({SPIN:.9,HZ:8.6,LIFT:.7},K3B),O({SPIN:2.5,HZ:8.8,LIFT:1.2},K3B),O({SPIN:4.1,HZ:8.8,LIFT:1.1},K3B),O({SPIN:5.6,HZ:8.5,LIFT:.5},K3B),
 {SPIN:TAU,HZ:7.1,LIFT:0,SQ:.09,HRf:3.6,HRs:3.0,HRz:9.0,BYAW:.6,BPIT:-.25,LE:.4,FLf:2.6,FRf:-2.0,HLf:-1.4,HLs:-4.3,HLz:8.2},
 {SPIN:TAU,HZ:7.5,HRf:3.0,HRs:3.2,HRz:8.6,BYAW:.4,BPIT:-.3,LE:.3,FLf:2.4,FRf:-1.8,HLf:-1.2,HLs:-4.2,HLz:8}]);
// ---------- COMBO B : 4 = estoc, 5 = coupe montante, 6 = coup plongeant sauté
const A_K4=KEYS([{HRf:-2.2,HRs:2.6,HRz:11.4,BYAW:.05,BPIT:.02,TW:.6,LE:-.05,HLf:3.4,HLs:-1.2,HLz:11.5,HZ:7.9,FLf:-.6,FRf:-1.6},
 {HRf:-2.8,HRs:2.4,HRz:11.6,BYAW:.05,BPIT:.02,TW:.7,LE:-.1,HLf:3.8,HLs:-1,HLz:11.8,HZ:7.7,FLf:-.4,FRf:-1.8},
 {HRf:6.2,HRs:.8,HRz:11.6,BYAW:0,BPIT:0,TW:-.5,LE:.5,FLf:4.4,FRf:-3.2,HLf:-2.4,HLs:-3.6,HLz:9.6,HZ:6.8,SQ:.06,HATF:.2},
 {HRf:6.4,HRs:.6,HRz:11.4,BYAW:0,BPIT:-.03,TW:-.55,LE:.52,FLf:4.4,FRf:-3.3,HLf:-2.6,HLs:-3.6,HLz:9.4,HZ:6.8},
 {HRf:4.2,HRs:1.6,HRz:10.4,BYAW:.2,BPIT:-.2,TW:-.3,LE:.35,FLf:3.4,FRf:-2.4,HLf:-1.6,HLs:-4,HLz:8.8,HZ:7.3},{HRf:2.4,HRs:3,HRz:9,BYAW:.4,BPIT:-.45,TW:-.1,LE:.2,FLf:2,FRf:-1.4,HZ:7.8}]);
const A_K5=KEYS([{HRf:1.2,HRs:-2.6,HRz:6.4,BYAW:-.9,BPIT:-.7,TW:-.6,LE:.45,HZ:6.6,FLf:2.2,FRf:-1.6,SQ:.07,HLf:.8,HLs:-3.4,HLz:7},
 {HRf:1.0,HRs:-2.8,HRz:6.2,BYAW:-1.0,BPIT:-.75,TW:-.7,LE:.48,HZ:6.4,FLf:2.2,FRf:-1.6,HLf:.8,HLs:-3.4,HLz:7},
 {HRf:5.0,HRs:.6,HRz:11,BYAW:0,BPIT:.2,TW:0,LE:.2,HZ:8,FLf:3,FRf:-2.2,HLf:-1,HLs:-4.2,HLz:8.6},
 {HRf:3.4,HRs:2.6,HRz:17.5,BYAW:.3,BPIT:1.15,TW:.4,LE:-.12,HZ:8.9,FLf:2.6,FRf:-2,HLs:-4.6,HLz:9.4,HLf:-1,HATF:-.25,NOD:-.2},
 {HRf:1.4,HRs:3.4,HRz:18.6,BYAW:.8,BPIT:1.45,TW:.5,LE:-.18,HZ:8.8,HATF:-.3,NOD:-.25,HLs:-4.6,HLz:9.2},{HRf:1.2,HRs:3.8,HRz:13,BYAW:.8,BPIT:.6,HZ:8.2}]);
const A_K6=KEYS([{HZ:7,SQ:.1,HRf:-.6,HRs:2.4,HRz:14,BYAW:2.6,BPIT:.6,HLf:.2,HLs:-2,HLz:13.6,LE:.1},
 {LIFT:2.6,HZ:9.4,HRf:-1.6,HRs:1.4,HRz:20.6,BYAW:3.0,BPIT:.9,HLf:-1,HLs:-1.2,HLz:20.2,LE:-.3,FLz:2.6,FRz:3.2,FLf:1.6,FRf:-1.4,NOD:-.3,HATF:-.3},
 {LIFT:3.2,HRf:.4,HRs:1,HRz:21.4,BYAW:.2,BPIT:1.5,HLf:.2,HLs:-.8,HLz:21,LE:-.2,FLz:3,FRz:3.4,HZ:9.2,FLf:1,FRf:-1.6},
 {LIFT:1.2,HRf:5,HRs:.6,HRz:12,BYAW:0,BPIT:.1,HLf:4.4,HLs:-.4,HLz:11.4,LE:.5,HZ:7.6,FLf:2.6,FRf:-1.8},
 {LIFT:0,HRf:5,HRs:.4,HRz:6.4,BYAW:0,BPIT:-.5,HLf:4.2,HLs:-.5,HLz:6.4,LE:.8,HZ:5.6,SQ:.12,FLf:3.2,FRf:-2.6,NOD:.2,HATF:.4},
 {HRf:5,HRs:.4,HRz:6.4,BYAW:0,BPIT:-.5,HLf:4.2,HLs:-.5,HLz:6.4,LE:.78,HZ:5.8,FLf:3.2,FRf:-2.6,NOD:.2,HATF:.3},{HZ:7.4,LE:.3,HRf:3,HRs:2.4,HRz:8.4,BPIT:-.5,FLf:2,FRf:-1.4}]);
// ---------- COUPS DE SITUATION : en course, bas (sortie de roulade), en reculant, sauté (sortie de bascule)
const A_KDASH=KEYS([{HRf:-1.8,HRs:3.8,HRz:9.6,BYAW:2.9,BPIT:.1,TW:.8,LE:.55,HZ:7.2,FLf:3.4,FRf:-3,HLf:2.6,HLs:-2,HLz:10.6,HATF:.2},
 {HRf:-2.2,HRs:4.0,HRz:9.8,BYAW:2.8,BPIT:.1,TW:.85,LE:.6,HZ:7.0,FLf:3.8,FRf:-3.2,HLf:2.8,HLs:-2,HLz:10.6,HATF:.25},
 {HRf:5.2,HRs:1.8,HRz:9.4,BYAW:.4,BPIT:0,TW:-.3,LE:.6,HZ:6.6,FLf:4.6,FRf:-3.6,SQ:.06,HLf:-1.6,HLs:-4.2,HLz:9},
 {HRf:3.8,HRs:-3.4,HRz:9,BYAW:-1.4,BPIT:.05,TW:-.8,LE:.55,HZ:6.6,FLf:4.6,FRf:-3.8,HLf:-2.4,HLs:-4.4,HLz:9},
 {HRf:1.2,HRs:-4.6,HRz:9.6,BYAW:-2.4,BPIT:.15,TW:-.9,LE:.4,HZ:6.9,FLf:4,FRf:-3.2,HLf:-2,HLs:-4.6,HLz:9},{HRf:.6,HRs:-4.2,HRz:9,BYAW:-2.6,BPIT:0,TW:-.6,LE:.3,HZ:7.4,FLf:2.8,FRf:-2}]);
const KBS={HZ:4.4,LE:.35,FLf:3.2,FLs:-2.6,FRf:-3,FRs:2.8,HATF:.2};
const A_KBAS=KB(KBS,[{HRf:-1.6,HRs:5,HRz:6.4,BYAW:2.5,BPIT:-.1,TW:.8,HLf:2.2,HLs:-2.2,HLz:5.4},{HRf:-.6,HRs:5.6,HRz:6.2,BYAW:2.1,BPIT:-.12,TW:.7,HLf:2.2,HLs:-2.2,HLz:5.4},
 {HRf:5,HRs:2.4,HRz:5.8,BYAW:.4,BPIT:-.15,TW:-.2,HLf:-1,HLs:-4.2,HLz:5.4,SQ:.05},{HRf:4.6,HRs:-2.6,HRz:5.8,BYAW:-1,BPIT:-.15,TW:-.7,HLf:-2,HLs:-4.4,HLz:5.6},
 {HRf:2,HRs:-4.8,HRz:6,BYAW:-2,BPIT:-.1,TW:-.8,HLf:-2,HLs:-4.4,HLz:5.6},{HZ:6.6,HRf:1.6,HRs:-3.6,HRz:7,BYAW:-1.6,BPIT:-.3,TW:-.4,LE:.25}]);
const A_KRECUL=KEYS([{HZ:7.6,LE:.3,HRf:2.4,HRs:-2.4,HRz:8.4,BYAW:-1.6,BPIT:-.3,TW:-.6,FLf:1.6,FRf:-1.2},
 {LIFT:.9,HZ:8.8,LE:-.25,HRf:4.6,HRs:1.2,HRz:11.6,BYAW:.2,BPIT:.3,TW:.1,FLf:2.6,FRf:.8,FLz:1.8,FRz:2.2,HLs:-5,HLz:10.5,HLf:-1.5,HATF:-.2},
 {LIFT:1.1,HZ:8.8,LE:-.35,HRf:2,HRs:4.8,HRz:13.6,BYAW:1.6,BPIT:.6,TW:.7,FLf:2.4,FRf:1,FLz:2,FRz:2.4,HATF:-.3,HLs:-5,HLz:10.5,HLf:-1.5},
 {LIFT:.3,LE:-.15,HRf:.6,HRs:5,HRz:12.4,BYAW:2.1,BPIT:.5,TW:.7,HZ:8,FLf:1.4,FRf:-.6},{HZ:7,SQ:.08,LE:.2,HRf:1,HRs:4.4,HRz:9.4,BYAW:1.4,BPIT:-.2,FLf:.6,FRf:-1.6,HATF:.2},{}]);
const KSB={BYAW:0,BPIT:1.2,HRf:1,HRs:1.4,HRz:19,HLf:.8,HLs:-1,HLz:18.6,TUCK:.3,FLf:1.6,FRf:1.2,FLz:2.6,FRz:3,LE:.3};
const A_KSAUT=KEYS([{HZ:6.8,SQ:.1,HRf:0,HRs:2,HRz:16,BYAW:2.4,BPIT:.8,HLf:0,HLs:-1.6,HLz:15.6,LE:.2},O({LIFT:2.2},KSB),O({LIFT:3.4},KSB),O({LIFT:3.4},KSB),O({LIFT:1.8},KSB),
 {LIFT:0,HZ:5.8,SQ:.12,LE:.7,HRf:5,HRs:.5,HRz:6.6,BYAW:0,BPIT:-.5,HLf:4.2,HLs:-.5,HLz:6.6,FLf:3,FRf:-2.6,HATF:.35},{HZ:7.2,LE:.35,HRf:3.4,HRs:2,HRz:8.4,BPIT:-.5,FLf:2.2,FRf:-1.6}]);
// ---------- CHARGE (tenue, tremble), grande coupe chargée, tornade
const CHB={HZ:6.4,LE:.3,TW:.85,FLf:2.6,FLs:-3,FRf:-2.8,FRs:3,HRf:-2.4,HRs:4,HRz:9,BYAW:2.9,BPIT:.15,HLf:-1.2,HLs:2.2,HLz:9.6,NOD:.1,HATF:.2};
const A_CHARGE=KB(CHB,[{},{HZ:6.3,CZ:.25,TW:.9},{HZ:6.2,CZ:.1,TW:.95,LE:.34,HATF:.26}]);
const A_KCH1=KEYS([CHB,{HRf:5.6,HRs:2.6,HRz:10,BYAW:.5,BPIT:0,TW:-.2,LE:.5,HZ:6.4,FLf:4.4,FRf:-3.4,SQ:.07,HLf:-1,HLs:-4.4,HLz:9,HATF:.2},
 {HRf:5,HRs:-2.8,HRz:9.8,BYAW:-1.0,BPIT:0,TW:-.7,LE:.5,HZ:6.3,FLf:4.6,FRf:-3.6,HLf:-2.2,HLs:-4.6,HLz:9},{HRf:1.6,HRs:-5.2,HRz:9.6,BYAW:-2.3,BPIT:.05,TW:-1.0,LE:.4,HZ:6.4,FLf:4.6,FRf:-3.6,HLf:-2.4,HLs:-4.6,HLz:9},
 {HRf:-1,HRs:-4.6,HRz:10.4,BYAW:-3.0,BPIT:.1,TW:-1.1,LE:.3,HZ:6.8,FLf:4.2,FRf:-3.2,HLf:-2,HLs:-4.4,HLz:9},{HRf:-1,HRs:-4.4,HRz:10.2,BYAW:-3.0,BPIT:.08,TW:-1.05,LE:.28,HZ:6.9,FLf:4,FRf:-3},{HRf:1,HRs:-3,HRz:8.6,BYAW:-1.8,BPIT:-.3,TW:-.4,LE:.2,HZ:7.6,FLf:2.4,FRf:-1.8}]);
const A_KCH2=KEYS([O({},CHB,{SPIN:-.4}),O({SPIN:1.6,HZ:8.4,LIFT:.6},K3B),O({SPIN:4.4,HZ:8.8,LIFT:1.4},K3B),O({SPIN:7.4,HZ:9,LIFT:2.2,HRz:13,BPIT:.2},K3B),O({SPIN:10.2,HZ:8.8,LIFT:1.8,HRz:14,BPIT:.3},K3B),
 {SPIN:2*TAU,HZ:5.8,LIFT:0,SQ:.12,HRf:4.6,HRs:1,HRz:6.6,BYAW:.1,BPIT:-.45,LE:.7,FLf:3.2,FRf:-2.6,HLf:-1.6,HLs:-4.6,HLz:7,HATF:.35},{SPIN:2*TAU,HZ:6.2,HRf:4.4,HRs:1.2,HRz:6.8,BYAW:.1,BPIT:-.45,LE:.6,FLf:3.2,FRf:-2.6},{SPIN:2*TAU,HZ:7.4,HRf:3,HRs:2.6,HRz:8.4,BYAW:.4,BPIT:-.5,LE:.3,FLf:2.2,FRf:-1.6}]);
// ---------- IAÏ : garde au fourreau, dégainé éclair, chiburi (égoutte la lame), nôtô (rengaine)
const IAB={BLADE:0,HZ:6.2,LE:.42,TW:-.5,FLf:3,FLs:-2.2,FRf:-3,FRs:2.6,HRf:2.3,HRs:-1.7,HRz:9.7,HLf:.4,HLs:-2.8,HLz:9.2,NOD:.15,HATF:.3,HS:-.3};
const A_IAIG=KB(IAB,[{},{CZ:.25,HZ:6.25},{CZ:.3,HZ:6.15,HATF:.34}]);
const A_IAIC=KEYS([IAB,{HRf:5.4,HRs:3.4,HRz:11,BYAW:.9,BPIT:.2,TW:.5,LE:.55,HZ:6.2,FLf:4.6,FRf:-3.8,HLf:-.6,HLs:-3.2,HLz:9.2,HATF:.25},
 {HRf:2.6,HRs:6,HRz:12.4,BYAW:1.9,BPIT:.3,TW:.9,LE:.5,HZ:6.3,FLf:4.6,FRf:-3.8,HLf:-.6,HLs:-3.4,HLz:9.2},{HRf:2.2,HRs:6.2,HRz:12.6,BYAW:2.0,BPIT:.32,TW:.92,LE:.5,HZ:6.3,FLf:4.6,FRf:-3.8,HLf:-.6,HLs:-3.4,HLz:9.2},
 {HRf:2.2,HRs:6.2,HRz:12.6,BYAW:2.0,BPIT:.32,TW:.9,LE:.48,HZ:6.4,FLf:4.6,FRf:-3.8,HLf:-.6,HLs:-3.4,HLz:9.2},{HRf:1.4,HRs:5,HRz:12.8,BYAW:1.4,BPIT:.5,TW:.5,LE:.3,HZ:7.2,FLf:3,FRf:-2.4}]);
const A_CHIB=KEYS([{HRf:1,HRs:4.6,HRz:13,BYAW:1.2,BPIT:.5,HZ:8,TW:.3},{HRf:1.2,HRs:4.8,HRz:13.6,BYAW:1.3,BPIT:.7,HZ:8.2,TW:.35},{HRf:1.6,HRs:5.4,HRz:7.6,BYAW:1.0,BPIT:-.6,HZ:7.9,LE:.08,TW:.2,HATF:.12},{HRf:1.4,HRs:5.0,HRz:7.8,BYAW:.9,BPIT:-.62,HZ:8.1},{}]);
const NOT1={HRf:2.6,HRs:-.6,HRz:11.4,BYAW:-2.6,BPIT:-.2,HLf:1.2,HLs:-2.6,HLz:9.4,TW:-.3,NOD:.25},NOT2={BLADE:0,HRf:2.1,HRs:-1.9,HRz:9.6,HLf:.6,HLs:-2.8,HLz:9.2,NOD:.35,HATF:.25,TW:-.2};
// ---------- PARADE, parade réussie (recul), riposte ; shuriken (bras armé) et shuriken en revers (main gauche)
const PAR={HRf:3.2,HRs:-.6,HRz:12.6,BYAW:-1.2,BPIT:1.2,HLf:3.2,HLs:-1.6,HLz:15.5,LE:.1,HZ:7.6,TW:-.2,FLf:1.8,FRf:-1.6,FLs:-2.8,FRs:2.8,NOD:.1};
const A_PARADE=KEYS([{},PAR,O({},PAR,{HZ:7.5,HRz:12.8}),PAR,{}]);
const A_PAROK=KEYS([PAR,{LE:-.25,HZ:7.2,HRf:2.2,HRs:-.2,HRz:13.4,BYAW:-1.0,BPIT:1.3,HLf:2.2,HLs:-1.4,HLz:16,FLf:.6,FRf:-2.4,SQ:.07,HATF:-.3},{LE:-.1,HZ:7.5,HRf:2.6,HRs:-.2,HRz:13,BYAW:-1.0,BPIT:1.25,HLf:2.6,HLs:-1.4,HLz:15.6,FLf:1,FRf:-2},{}]);
const A_RIPOSTE=KEYS([{HRf:1,HRs:1.6,HRz:19.5,BYAW:.4,BPIT:1.3,TW:.3,LE:-.1,HZ:8.6,HLf:.8,HLs:-.6,HLz:19,HATF:-.2},{HRf:5.2,HRs:.4,HRz:10,BYAW:-.1,BPIT:-.1,TW:-.3,LE:.5,HZ:6.8,FLf:4,FRf:-3,SQ:.07,HLf:4.4,HLs:-.6,HLz:9.6,HATF:.3},
 {HRf:3.6,HRs:-2.4,HRz:6.6,BYAW:-.8,BPIT:-.6,TW:-.6,LE:.55,HZ:6.6,FLf:4,FRf:-3,HLf:-1.6,HLs:-4.4,HLz:8},{HRf:3.4,HRs:-2.6,HRz:6.6,BYAW:-.9,BPIT:-.6,TW:-.6,LE:.52,HZ:6.7,FLf:4,FRf:-3,HLf:-1.6,HLs:-4.4,HLz:8},{}]);
const A_SHU=KEYS([{HLf:-2.4,HLs:-3.8,HLz:11.6,TW:-.6,LE:-.02,FRf:1.4,FLf:-1.0,HZ:8.2},{HLf:-3.2,HLs:-3.4,HLz:12.4,TW:-.78,LE:-.05,FRf:1.8,FLf:-1.2,HZ:8.0},
 {HLf:4.8,HLs:-.9,HLz:10.6,TW:.45,LE:.34,FRf:2.4,FLf:-1.8,HZ:7.6,SQ:.05,HATF:.15},{HLf:3.4,HLs:1.6,HLz:8.4,TW:.6,LE:.3,FRf:2.2,FLf:-1.6,HZ:7.8},{HLf:1.0,HLs:-3.8,HLz:8.0,TW:.1,LE:.12}]);
const A_SHUREV=KEYS([{HLf:1.6,HLs:2.2,HLz:12.6,TW:.7,LE:.1,HZ:8},{HLf:1.2,HLs:2.8,HLz:12.8,TW:.85,LE:.08,HZ:7.9},{HLf:4.6,HLs:-3.4,HLz:11.4,TW:-.5,LE:.3,HZ:7.6,FRf:2.2,FLf:-1.6,SQ:.05},{HLf:2.6,HLs:-5.4,HLz:10,TW:-.6,LE:.25,HZ:7.8},{}]);
// ---------- BASCULE Jour↔Ombre (saut vrillé), bascule en course (salto), entrée en scène
const A_BASC=KEYS([{SPIN:0},{SPIN:.6,HZ:6.9,SQ:.1,HLz:8.6,HRz:8.6,HLf:1.4,HRf:1.4,LE:.3},
 {SPIN:2.0,HZ:9.8,LIFT:2.6,HLf:0,HLs:-6.8,HLz:16.5,HRf:0,HRs:6.8,HRz:16.5,BYAW:1.57,BPIT:.5,FLz:2.6,FRz:2.0,LE:-.1,NOD:-.25},
 {SPIN:3.6,HZ:10,LIFT:3.4,HLs:-7.2,HLz:15,HRs:7.2,HRz:15,BYAW:1.57,BPIT:.3,FLz:3,FRz:2.6,NOD:-.2},{SPIN:5.0,HZ:9.4,LIFT:1.8,HLs:-6.4,HLz:12,HRs:6.4,HRz:12,BYAW:1.57,BPIT:.1,FLz:1.6,FRz:1.8},
 {SPIN:TAU,HZ:6.8,LIFT:0,SQ:.12,HLf:1.8,HLs:-3.6,HLz:7.4,HRf:1.8,HRs:3.6,HRz:7.4,LE:.35,HATF:.3},{SPIN:TAU,HZ:8.2,SQ:.02}]);
const A_BASCC=KEYS([{HZ:6.8,SQ:.1,LE:.5,HLf:-2,HRf:-2},O({LIFT:2.4,TUCK:.55},RB),O({LIFT:3.6,TUCK:.8},RB),O({LIFT:3.6,TUCK:.8},RB),O({LIFT:2.2,TUCK:.55},RB),{LIFT:0,HZ:6.4,SQ:.12,LE:.5,FLf:2.6,FRf:-2,HLs:-4.6,HRs:4.8,HLz:8.6,HRz:8.6,HATF:.3},{HZ:7.8,LE:.3}]);
const A_ENTREE=KEYS([{LIFT:17,HZ:8.8,HLs:-6,HLz:13,HRs:6,HRz:14,BYAW:1.4,BPIT:.6,FLz:2.4,FRz:1.6,HATF:-.3,NOD:.2},{LIFT:9,HZ:8.8,HLs:-6.2,HLz:14.5,HRs:6,HRz:15,BYAW:1.4,BPIT:.7,FLz:2.6,FRz:1.8,HATF:-.35,NOD:.2},
 {LIFT:2,HZ:8.4,HLs:-6.2,HLz:15,HRs:6,HRz:15,BYAW:1.4,BPIT:.7,FLz:1.6,FRz:1.2,HATF:-.3},{LIFT:0,HZ:4.6,SQ:.14,LE:.5,HLf:2.6,HLs:-2.4,HLz:4.4,HRf:-.6,HRs:5.4,HRz:9,BYAW:2,BPIT:.2,FLf:2.6,FRf:-2.4,NOD:.4,HATF:.4},
 {HZ:4.7,LE:.5,HLf:2.6,HLs:-2.4,HLz:4.5,HRf:-.6,HRs:5.4,HRz:9,BYAW:2,BPIT:.2,FLf:2.6,FRf:-2.4,NOD:.35,HATF:.36},{HZ:4.8,LE:.46,HLf:2.6,HLs:-2.4,HLz:4.7,HRf:-.6,HRs:5.4,HRz:9,BYAW:2,BPIT:.2,FLf:2.6,FRf:-2.4,NOD:.1,HATF:.1},{HZ:7,LE:.2,FLf:1.6,FRf:-1.2},{}]);
// ---------- TOUCHÉ selon la direction du coup, genou à terre (dernier point de vie), étourdi (deux coups d'affilée)
const A_TOUCHE=KEYS([{},{LE:-.42,NOD:-.75,HZ:8.0,TW:.25,HLf:-1.4,HLs:-5.6,HLz:10.6,HRf:-1.0,HRs:5.8,HRz:11,BYAW:1.2,BPIT:.5,FLf:1.8,FRf:-1.4,SQ:.05,HATF:-.5},
 {LE:-.28,NOD:-.45,HZ:7.9,TW:.15,HLf:-.8,HLs:-5.0,HLz:9.4,HRf:-.6,HRs:5.0,HRz:9.6,BYAW:1.0,BPIT:.2,FLf:1.6,FRf:-1.2,HATF:-.2},{LE:.12,NOD:-.05,HZ:8.2,HATF:.15},{}]);
const A_TOUCHED=KEYS([{},{LE:.7,NOD:.6,HZ:7.6,HLf:3.4,HLs:-4,HLz:11,HRf:3.4,HRs:4.2,HRz:11,BYAW:.6,BPIT:.2,FLf:2.8,FRf:-.6,SQ:.05,HATF:.6},{LE:.5,NOD:.35,HZ:7.4,FLf:3,FRf:.8,HLf:3,HLs:-3.6,HLz:9,HRf:3,HRs:4,HRz:9,HATF:.3},{LE:.15,HZ:8,HATF:-.1},{}]);
const A_TOUCHEG=KEYS([{},{HS:1.8,TW:.5,LE:.05,NOD:-.2,HATS:.6,HZ:7.8,HLf:.4,HLs:-5.8,HLz:12.4,HRf:.6,HRs:5.6,HRz:8,BYAW:1.4,BPIT:-.2,FRs:3.6,FLs:-.8,FLz:2.2,SQ:.05},{HS:1.2,HATS:.3,FRs:3.4,FLs:-1.4,HZ:7.7,HLs:-5,HLz:10,TW:.3},{HS:.3,HATS:-.15},{}]);
const A_TOUCHEDR=MIR(A_TOUCHEG);
const GEN={HZ:4.2,LE:.45,FLf:2.4,FRf:-2.6,HRf:2.6,HRs:2.2,HRz:10.4,BYAW:.1,BPIT:-1.3,HLf:1.6,HLs:.4,HLz:8.4,NOD:.5,HATF:.4};
const A_TOUCHEGEN=KEYS([{},{LE:-.3,NOD:-.6,HZ:7.6,HLs:-5.4,HLz:10,HRs:5.4,HRz:10,HATF:-.4,SQ:.05},GEN,O({},GEN,{CZ:.5,LE:.4}),O({},GEN,{CZ:.1,LE:.47}),O({},GEN,{HZ:5.6,LE:.38,NOD:.2}),{HZ:7.6,LE:.2}]);
const A_ETOURDI=KEYS([{},{HS:1,LE:-.15,HATS:.4,NOD:-.2,HLs:-5.4,HLz:9.5,HRs:5.2,HZ:8.1},{HS:-1.1,LE:.2,HATS:-.4,NOD:.2,FLz:1.6,HZ:7.9},{HS:.9,LE:-.1,HATS:.3,FRz:1.5,HLs:-5,HLz:9,HZ:8},{HS:-.6,LE:.12,HATS:-.2,NOD:.1},{HS:.3,HATS:.1},{}]);
// ---------- CHUTES (3) et RELÈVES (3) — chaque chute enchaîne sur sa relève
const COU={HZ:8.2,FALL:1.55,NOD:-.1,FLf:.6,FRf:.2,HLs:-6.2,HLz:9,HRs:6,HRz:9.2,BYAW:1.5,BPIT:0};
const A_MORT=KEYS([{LE:-.35,NOD:-.6,HZ:8.1,HLs:-5.4,HLz:10.4,HLf:-1,HRs:5.6,HRz:10.6,HRf:-1,HATF:-.5},{HZ:6.4,LE:-.3,FALL:.2,NOD:-.5,FLf:1.6,FRf:.8,HLs:-5.8,HLz:11.5,HRs:5.8,HRz:11.5,BYAW:1.5,BPIT:.3,HATF:-.4},
 {HZ:6.6,FALL:.8,NOD:-.4,FLf:1.8,FRf:1.2,FLz:1.4,HLs:-6.2,HLz:12,HRs:6.2,HRz:12,BYAW:1.5,BPIT:.2},{HZ:8.0,FALL:1.42,NOD:-.25,FLf:1.0,FRf:.4,FLz:2.2,FRz:1.4,HLs:-6.4,HLz:10,HRs:6.4,HRz:10,BYAW:1.5,BPIT:0},COU,COU]);
const A_REL=KEYS([COU,O({},COU,{FALL:1.5,NOD:.15}),{HZ:6.2,FALL:1.0,LE:.4,NOD:.2,FLf:2.4,FRf:1.6,FLz:1.6,HLf:-3,HLs:-3.4,HLz:6.0,HRf:-3,HRs:3.4,HRz:6,BYAW:1.4,BPIT:0},
 {HZ:5.0,FALL:.15,LE:.5,FLf:2.6,FRf:-2.6,FRz:1.2,HLf:2.2,HLs:-2.4,HLz:7.6,HRf:.6,HRs:3.6,HRz:7.2},{HZ:7.6,LE:.3,FLf:1.6,FRf:-1.0},{}]);
const VEN={HZ:8.2,FALL:-1.5,NOD:.2,FLf:-.6,FRf:-.2,HLf:2,HLs:-4.6,HLz:12,HRf:2,HRs:5,HRz:12,BYAW:.8,BPIT:0,HATF:.3};
const A_MORTAV=KEYS([{LE:.5,NOD:.5,HZ:7.6,HATF:.5,HLf:2,HRf:2},{HZ:3.2,LE:.3,FLf:-2.4,FRf:-2.6,FLz:.8,FRz:.8,HLs:-3.4,HLz:6,HRs:3.6,HRz:6,BPIT:-.4,NOD:.6,HATF:.4},
 {HZ:3,LE:.6,FLf:-2.4,FRf:-2.6,FLz:.8,FRz:.8,HLs:-3.4,HLz:6,HRs:3.8,HRz:6,NOD:.8,HATF:.6},O({},VEN,{FALL:-1.0,HZ:6}),VEN,VEN]);
const SWD={HRf:3,HRs:1.6,HRz:12.4,BYAW:0,BPIT:-1.35,HLf:3,HLs:.6,HLz:11.6};
const A_RELEP=KEYS([VEN,O({},VEN,{HZ:8,NOD:-.1}),O({HZ:3.2,FALL:-.5,LE:.5,FLf:-2.4,FRf:-2.6,HATF:.4,NOD:.3},SWD,{HRz:9.4,HLz:6,HLs:-1}),O({HZ:4.4,LE:.5,FLf:2.4,FRf:-2.6,NOD:.4,HATF:.4},SWD,{HRz:11}),
 O({HZ:5.4,LE:.45,FLf:2.4,FRf:-2.4,NOD:.3,HATF:.3},SWD),O({HZ:7,LE:.3,FLf:1.8,FRf:-1.4,NOD:.1},SWD,{HRz:12.6}),{HZ:8.1,LE:.1},{}]);
const A_MORTVR=KEYS([{SPIN:.8,HS:.5,LE:-.2,HLs:-6,HLz:12,HRs:6,HRz:13,BYAW:1.5,BPIT:.2,HZ:8.4,HATS:.4},{SPIN:3.4,HZ:7.4,LE:.1,HLs:-6,HLz:11,HRs:6,HRz:11,BYAW:1.5,BPIT:0,HATS:-.3,FLz:1.6},
 {SPIN:5.6,HZ:4,LE:.25,FLf:-2.2,FRf:2,HLs:-5,HLz:8,HRs:5,HRz:8,BYAW:1.5,BPIT:-.2,NOD:.4},O({SPIN:TAU},COU,{FALL:.9,HZ:5}),O({SPIN:TAU},COU),O({SPIN:TAU},COU)]);
const A_RELKIP=KEYS([COU,O({},COU,{FLz:5.6,FRz:6,FLf:3,FRf:3,HLf:-2.6,HLs:-3,HLz:8,HRf:-2.6,HRs:3.2,HRz:8}),O({},COU,{FLz:7,FRz:7.4,FLf:4.4,FRf:4.4,HLf:-3,HLs:-2.6,HLz:7,HRf:-3,HRs:2.8,HRz:7,HZ:8.6}),
 {LIFT:2.4,FALL:.5,HZ:7.6,TUCK:.3,FLf:2.4,FRf:2,FLz:1.4,FRz:1.6,HLs:-5,HLz:11,HRs:5,HRz:11,BYAW:1.5,BPIT:.3,LE:.3},{LIFT:.6,HZ:6.6,LE:.4,FLf:1.6,FRf:-1,HLs:-5,HLz:10,HRs:5,HRz:10,BYAW:1.4,BPIT:.1},{HZ:5.8,SQ:.12,LE:.45,FLf:1.8,FRf:-1.4,HATF:.3},{HZ:7.8,LE:.2},{}]);
// ---------- VICTOIRES (4)
const VICF={HRf:.8,HRs:2.6,HRz:20.4,BYAW:.2,BPIT:1.45,HLf:.7,HLs:-3.6,HLz:7.6,LE:-.08,NOD:-.25,FLs:-3.0,FRs:3.0,HZ:8.3,TW:.05,HATF:-.25};
const A_VICT=KEYS([{},{HZ:7.4,TW:.6,LE:.25,HRf:-1.2,HRs:4.2,HRz:8.4,BYAW:2.8,BPIT:-.4,HLf:1.2,HLs:-3,HLz:9.4,SQ:.06},{HRf:3.6,HRs:2.0,HRz:13,BYAW:.3,BPIT:.9,TW:-.1,LE:0,HZ:8.6,HLf:.7,HLs:-3.6,HLz:8},VICF,O({},VICF,{CZ:.25})]);
const V2F=O({},NOT2,{HLf:3.0,HLs:-2.4,HLz:18.8,HATF:.5,NOD:.35,LE:.05,HZ:8.3});
const A_VICT2=KEYS([{},{HRf:1.2,HRs:4.8,HRz:13.6,BYAW:1.3,BPIT:.7,HZ:8.2,TW:.35},{HRf:1.6,HRs:5.4,HRz:7.6,BYAW:1.0,BPIT:-.6,HZ:7.9,TW:.2},NOT1,O({},NOT1,{HRf:3.4,HRs:-1.2,HRz:10.4,BYAW:-2.75,BPIT:-.3}),NOT2,O({},NOT2,{HLf:3.0,HLs:-2.4,HLz:18.8}),V2F,O({},V2F,{CZ:.25})]);
const V3F=O({},SWD,{HRf:2.6,HRs:1.8,HRz:12.2,HLf:.4,HLs:-3,HLz:21.2,LE:-.1,NOD:-.3,HATF:-.3,HZ:8.4,FLs:-3,FRs:3});
const A_VICT3=KEYS([{},{HRf:2.6,HRs:1.8,HRz:16,BYAW:0,BPIT:-1.35,HZ:8.6},O({},SWD,{HRf:2.6,HRs:1.8,HRz:11.6,HZ:7.6,SQ:.06,LE:.2}),O({},V3F,{HLz:14,HLf:2}),V3F,O({},V3F,{CZ:.3,HLz:21.6})]);
const V4F={SPIN:TAU,HZ:4.4,LE:.3,FLf:2.6,FRf:-2.6,HRf:1,HRs:5.6,HRz:10.6,BYAW:1.57,BPIT:.25,HLf:2.4,HLs:-1.6,HLz:5.6,NOD:.3,HATF:.4};
const A_VICT4=KEYS([{},{HZ:6.6,SQ:.12,LE:.3,HLz:8.6,HRz:8.6},{SPIN:1.6,LIFT:3,HZ:9.6,HLf:0,HLs:-4,HLz:21,HRf:0,HRs:4,HRz:21,BYAW:1.2,BPIT:1.3,FLz:2.6,FRz:3.2,NOD:-.3,HATF:-.3},{SPIN:4.4,LIFT:3.6,HZ:9.6,HLf:0,HLs:-4.4,HLz:21,HRf:0,HRs:4.4,HRz:21,BYAW:1.2,BPIT:1.3,FLz:3.2,FRz:2.6,NOD:-.3},
 O({},V4F,{SQ:.12,HZ:4.0}),V4F,O({},V4F,{CZ:.25,NOD:.1,HATF:.1})]);
// ---------- PROVOCATIONS (6)
const P1={HLf:4.6,HLs:-1.6,HLz:12.4,LE:-.06,HS:.3,TW:-.2,NOD:-.12,HATF:-.12,HRs:4.6,BYAW:1.0};
const A_PROV1=KEYS([{},P1,O({},P1,{HLf:3.4,HLz:13.4}),P1,O({},P1,{HLf:3.4,HLz:13.4}),P1,{}]);
const P2={HRf:5.6,HRs:1.2,HRz:14.2,BYAW:-.06,BPIT:0,TW:-.4,LE:.1,HLf:-1,HLs:-3.2,HLz:9.6,HATS:-.25,NOD:.1,FLf:2.4,FRf:-1.8,HZ:8};
const A_PROV2=KEYS([{},O({},P2,{HRf:2,HRz:13,BPIT:.6}),P2,O({},P2,{BPIT:.03,HRz:14.3}),P2,O({},P2,{BPIT:-.03}),{}]);
const P3={HLf:3.0,HLs:-2.4,HLz:18.9,HS:-.3,NOD:.1};
const A_PROV3=KEYS([{},P3,O({},P3,{HATF:.35,NOD:.28}),O({},P3,{HATF:.05}),O({},P3,{HATF:.35,NOD:.28}),O({},P3,{HATF:.05}),{}]);
const P4={HRf:.6,HRs:2.8,HRz:15.6,BYAW:2.9,BPIT:.25,LE:-.05,HS:.4,HLf:.8,HLs:-3,HLz:9.6,HATS:.15,FLs:-3,FRs:2.8};
const A_PROV4=KEYS([{},{HRf:3.2,HRs:2.6,HRz:11,BYAW:.35,BPIT:0,HZ:8},{HRf:3.2,HRs:2.6,HRz:10.8,BYAW:.35,BPIT:3.14},{HRf:3.2,HRs:2.6,HRz:11,BYAW:.35,BPIT:6.28},{HRf:2,HRs:2.8,HRz:14,BYAW:1.6,BPIT:6.9},O({},P4,{BPIT:6.53}),O({},P4,{BPIT:6.53,CZ:.3}),O({},P4,{BPIT:6.53}),{BPIT:5.66}]);
const P5={SPIN:PI,HYAW:2.2,NOD:-.1,HS:.3,HLf:.8,HLs:-3,HLz:9.6,HRf:.6,HRs:2.8,HRz:15.6,BYAW:2.9,BPIT:.25,HATS:-.2};
const A_PROV5=KEYS([{},{SPIN:1.6,HZ:8.2,FLz:1.4},P5,O({},P5,{CZ:.3,HYAW:2.3}),P5,{SPIN:4.8,HZ:8.2,FRz:1.4},{SPIN:TAU}]);
const P6={HLf:.8,HLs:-3,HLz:9.6,HRf:.8,HRs:3.2,HRz:9.6,BYAW:1.3,BPIT:-.6,LE:-.22,NOD:-.4,HATF:-.3,FLs:-3,FRs:3};
const A_PROV6=KEYS([{},P6,O({},P6,{CZ:.7,HZ:8.7,NOD:-.5}),P6,O({},P6,{CZ:.7,HZ:8.7,NOD:-.5}),P6,O({},P6,{CZ:.7,HZ:8.7,NOD:-.5}),P6,{}]);
// ---------- TRANSITIONS additives (écarts) : démarrage, réceptions, passage au sprint, arrêt, virage, pivot sur place, frôlé, frisson, choc contre un mur
const D_DEM=DK([{},{HZ:-.7,LE:-.15,SQ:.07,HLf:-.8,HRf:-.8,HATF:-.2},{HZ:-.2,LE:.3,HLf:.6,HRf:.6,HATF:.2},{}]);
const D_REC=DK([{HZ:-1.6,LE:.45,SQ:.1,HLz:-1.5,HRz:-1.5,HLf:.8,HRf:.8,NOD:.15,HATF:.3},{HZ:-.8,LE:.25,SQ:.04,HATF:-.1},{}]);
const D_RECGL=DK([{HZ:-2.4,LE:.6,SQ:.1,FLf:2.4,FRf:-2.2,HLf:2,HLz:-3,HLs:1,HATF:.4},{HZ:-2.0,LE:.5,FLf:2.2,FRf:-1.8,HLf:1.6,HLz:-2.4,HATF:.3},{HZ:-.8,LE:.2,FLf:.8,FRf:-.6},{}]);
const D_RECAR=DK([{HZ:-1.8,LE:-.25,SQ:.1,FLf:-1.6,FRf:1.2,HLs:-1.5,HRs:1.5,HLz:2,HRz:2,HATF:-.35},{HZ:-.8,LE:-.1,HATF:.15,HLs:-.6,HRs:.6},{}]);
const D_ACC=DK([{},{HZ:-1.0,LE:.4,SQ:.08,HATF:.3,HLf:-1.5,HRf:-1},{HZ:.3,LE:.2,HATF:-.2},{}]);
const D_ARR=DK([{},{HZ:-.7,LE:-.2,HATF:-.25,HLf:1.2,HRf:.8,HLz:1,HLs:-.6},{HZ:.2,LE:.08,HATF:.14},{}]);
const D_VIR=DK([{},{HZ:-.9,HS:1.3,TW:.45,LE:.15,HATS:.3,HLs:-1.6,HLz:1.6},{HZ:-.3,HS:.5,TW:.15,HATS:-.15},{}]);
const D_TOUR=DK([{},{HZ:-.5,FLz:1.6,TW:.5,HS:.5,HATS:.2},{HZ:-.25,FRz:1.4,TW:-.2,HS:-.3,HATS:-.1},{}]);
const D_FROLE=DK([{},{HS:1.7,LE:-.2,NOD:.5,HATF:.35,HATS:.5,HZ:-.9,SQ:.06,TW:.3,HLz:2.6,HLs:-1,HRz:1.2},{HS:1.1,LE:-.1,NOD:.3,HATS:.25,HZ:-.5,HLz:1.2},{}]);
const D_FRIS=DK([{},{CZ:.7,HZ:.4,HATF:-.2,HLs:-1.4,HRs:1.2,HLz:1,HS:.35},{CZ:-.3,HATS:.25,HS:-.35},{CZ:.4,HATS:-.25,HS:.3},{HS:-.12},{}]);
const D_CHOC=DK([{},{LE:-.55,HZ:-.9,NOD:-.5,HATF:-.6,HLs:-2,HRs:1.8,HLz:3.4,HRz:2.6,HLf:1.5,SQ:.08,FLf:-1.2},{LE:-.2,HATF:.3,HZ:-.4,HLz:1.2},{}]);
// ---------- FREINAGES, DEMI-TOUR
const A_FREIN=KEYS([{HZ:7.6,LE:-.3,FLf:3.2,FLz:.9,FRf:-1.6,FRz:1.2,HLf:1.8,HLs:-4.6,HLz:9.6,HRf:1.4,HRs:4.8,HRz:10,SQ:.05,TW:.15,HATF:-.3},
 {HZ:7.4,LE:-.36,FLf:3.5,FLz:.9,FRf:-1.8,FRz:1.1,HLf:2.0,HLs:-4.8,HLz:9.9,HRf:1.6,HRs:5.0,HRz:10.2,TW:.2,SQ:.06,HATF:-.2},{HZ:7.8,LE:-.1,FLf:2.0,FRf:-.8,HLz:8.4,HRz:8.6,HATF:.15},{}]);
const FG={HZ:5.2,LE:-.3,TW:.9,FLf:4.4,FLs:-1.2,FRf:-3,FRs:2.6,HLf:2.4,HLs:-4.4,HLz:5.4,HRf:-1.6,HRs:5,HRz:9.6,BYAW:2.2,BPIT:-.3,HATF:-.2,NOD:.2};
const A_FREING=KEYS([{HZ:7,LE:-.2,TW:.5,FLf:3.6,FRf:-2},FG,O({},FG,{HZ:5.0,HLz:5.2}),O({},FG,{HZ:5.1}),{HZ:6.8,LE:.1,TW:.3,FLf:2.4,FRf:-1.4},{}]);
const A_PIVOT=KEYS([{HZ:7.4,LE:.35,FLf:2.4,FLs:-3.2,FRf:-1.8,FRs:2.8,HLs:-5.6,HLz:9.6,HRs:5.6,HRz:9.6,TW:.5,SQ:.06,HATS:.3},
 {HZ:7.2,LE:.42,FLf:-1.2,FLs:-3.0,FRf:2.2,FRs:3.0,HLs:-5.2,HLz:9.4,HRs:5.4,HRz:9.4,TW:-.35,HATS:-.2},{HZ:7.9,LE:.3},{}]);
// ---------- PETITS GESTES D'ATTENTE (25)
const LK1={HYAW:1.15,TW:.42,NOD:-.16,LE:-.06,HS:-.5,FLs:-2.9,FRs:2.9,HLf:3.0,HLs:-2.5,HLz:18.9,HATF:-.2},LK2={HYAW:-1.15,TW:-.42,NOD:-.16,LE:-.06,HS:.5,FLs:-2.9,FRs:2.9,HLf:3.0,HLs:-2.5,HLz:18.9,HATF:-.2};
const A_ILOOK=KEYS([{},LK1,O({},LK1,{HYAW:1.25,NOD:-.2}),{HYAW:0,NOD:.05,LE:.08},LK2,O({},LK2,{HYAW:-1.25,NOD:-.2}),{}]);
const A_ICAPE=KEYS([{},{HLf:-1.2,HLs:-3.6,HLz:13.6,NOD:.2,LE:.08,TW:-.3,HYAW:-.5},{HLf:-2.4,HLs:-5.2,HLz:15.6,TW:-.4,HYAW:-.6},{HLf:-1.2,HLs:-3.6,HLz:13.2,TW:-.3,HYAW:-.5},{HLf:-2.6,HLs:-5.4,HLz:16.4,TW:-.45,HYAW:-.6,HS:.3},{HLf:-.6,HLs:-4.4,HLz:10,TW:-.1},{}]);
const IKB={HRf:3.2,HRs:2.6,HRz:11.0,BYAW:.35,HZ:7.6,FLs:-3.4,FRs:3.4,FLf:.9,FRf:-.6,LE:.22,TW:.25,HLf:-.4,HLs:-4.6,HLz:9.6,NOD:.1};
const A_IKAT=KEYS([{},O({BPIT:0},IKB),O({BPIT:1.57,HRz:10.8},IKB),O({BPIT:3.14,HRz:10.2},IKB),O({BPIT:4.71,HRz:10.8},IKB),O({BPIT:6.28,HRz:10.2},IKB),O({BPIT:7.85,HRz:10.6},IKB),O({BPIT:9.42,HRz:10.4},IKB),O({BPIT:11.6,HRz:10},IKB),{BPIT:11.95}]);
const A_IETI=KEYS([{},{HLf:.2,HLs:-1.0,HLz:21.4,HRf:.2,HRs:1.0,HRz:21.4,BYAW:1.57,BPIT:.1,LE:-.3,NOD:-.5,CZ:.6,HZ:9.3,FLz:1.5,FRz:1.5,HATF:-.3},{HLf:.2,HLs:1.2,HLz:20.6,HRf:.2,HRs:3.4,HRz:19.2,BYAW:1.57,BPIT:-.2,HS:1.3,LE:-.2,NOD:-.4,CZ:.5,HZ:8.9,HATS:.3},
 {HLf:.2,HLs:-3.4,HLz:19.2,HRf:.2,HRs:-1.2,HRz:20.6,BYAW:1.57,BPIT:.4,HS:-1.3,LE:-.2,NOD:-.4,CZ:.5,HZ:8.9,HATS:-.3},{HLs:-5.0,HLz:6.8,HRs:5.0,HRz:6.8,CZ:.0,NOD:.15,LE:.15},{}]);
const CHP={HLf:3.0,HLs:-2.5,HLz:18.9,NOD:.1};
const A_ICHAP=KEYS([{},CHP,O({},CHP,{HATF:.3,NOD:.2}),O({},CHP,{HATF:-.18,HATS:.22}),O({},CHP,{HATF:.12,HATS:-.12}),O({},CHP,{HATF:.02}),{}]);
const A_ICHAPBAS=KEYS([{},O({},CHP,{HLs:-1.4,HLf:3.4}),O({},CHP,{HLs:-1.4,HLf:3.6,HLz:18.2,HATF:.55,NOD:.3,LE:.08}),O({},CHP,{HLs:-1.4,HLf:3.6,HLz:18.2,HATF:.55,NOD:.32,LE:.08,CZ:.3}),{HATF:.5,NOD:.3,LE:.08,HLf:1,HLz:11},{HATF:.48,NOD:.3,LE:.08,CZ:.3},{HATF:.2,NOD:.1},{}]);
const ILA={HRf:3.2,HRs:1,HRz:14.5,BYAW:-1.3,BPIT:.35,NOD:.2,HLf:3.4,HLs:-2.2,HLz:15.4,HATF:.1};
const A_ILAME=KEYS([{},O({HYAW:.3},ILA),O({HYAW:-.35,BPIT:.5,NOD:.25},ILA),O({HYAW:-.5,BPIT:.5,HLs:-3.4,HLz:16.2},ILA),O({HYAW:.3,BPIT:.3},ILA),{}]);
const ISO={HRf:3,HRs:1.4,HRz:16.2,BYAW:-1.45,BPIT:.06,LE:.25,NOD:.3,HLf:.6,HLs:-3.4,HLz:8.6,HATF:.15};
const A_ISOUFFLE=KEYS([{},ISO,O({CZ:.8},ISO),O({CZ:-.1,LE:.34,NOD:.36},ISO),O({CZ:.8},ISO),O({CZ:-.1,LE:.34,NOD:.36},ISO),ISO,{}]);
const IES={HRf:2.6,HRs:2.6,HRz:11.4,BYAW:-1.57,BPIT:.08,NOD:.3,TW:.15,HATF:.12};
const A_IESSUIE=KEYS([{},O({HLf:2.8,HLs:1.2,HLz:11.6},IES),O({HLf:2.8,HLs:-4.6,HLz:12},IES),O({HLf:3.4,HLs:1.2,HLz:11.8},IES),O({HLf:2.8,HLs:-5,HLz:12.2},IES),O({HLf:1.5,HLs:-4.8,HLz:10},IES),{}]);
const IEP={HRf:.6,HRs:2.8,HRz:15.6,BYAW:2.9,BPIT:.25,LE:-.05,HS:.4,HLf:.8,HLs:-3,HLz:9.6,HATS:.12};
const A_IEPAULE=KEYS([{},O({},IEP,{HRz:13,BPIT:.8,BYAW:1.8}),IEP,O({},IEP,{CZ:.3,HS:.6}),O({},IEP,{HS:.2,HYAW:.4}),O({},IEP,{CZ:.3,HS:.5,HYAW:-.3}),IEP,{}]);
const IPL=O({LE:.25,HZ:8.2,NOD:.2,HATF:.15},SWD,{HLf:3,HLs:1.0,HLz:13.4,HRz:13});
const A_IPLANTE=KEYS([{},{HRf:3,HRs:1.6,HRz:16,BYAW:0,BPIT:-1.35},O({},SWD,{HRz:12.4,HZ:8,SQ:.04}),IPL,O({},IPL,{CZ:.35,LE:.2}),O({},IPL,{HS:.4}),O({},IPL,{CZ:.35,LE:.2}),O({},SWD,{HRz:14}),{}]);
const A_ICOU=KEYS([{},{HATS:.5,HYAW:.35,NOD:.1,HS:.2},{HATS:.6,HYAW:.4,NOD:.12,HS:.2},{HATS:0},{HATS:-.5,HYAW:-.35,NOD:.1,HS:-.2},{HATS:-.6,HYAW:-.4,NOD:.12,HS:-.2},{}]);
const A_IEPAULES=KEYS([{},{CZ:.9,HLz:8.8,HRz:8.6,HLf:-1.2,HRf:-.8},{CZ:.3,HLf:-1.8,HRf:-1.4,HLz:7.6,LE:-.1},{CZ:.9,HLf:1.0,HRf:1.2,HLz:8.6,HRz:8.4},{CZ:0,LE:.05},{CZ:.9,HLz:8.8,HRz:8.6,HLf:-1.2,HRf:-.8},{CZ:.1,HLf:-1.4,LE:-.06},{}]);
const IPI={HLf:.8,HLs:-3,HLz:9.6,HS:-.5,TW:.1,HATS:-.1,FRf:1.4,FRs:2.8};
const A_IPIED=KEYS([{},IPI,O({FRz:2.2},IPI),IPI,O({FRz:2.2},IPI),IPI,O({FRz:2.2},IPI),O({HYAW:.5},IPI),O({FRz:2.2,HYAW:.5},IPI),IPI,{}]);
const IAC={HZ:3.4,LE:.5,KNO:.6,HLf:3.4,HLs:-1.6,HLz:5.4,NOD:.4,FLs:-3,FRs:3,HATF:.3,HRf:1.6,HRs:3.6,HRz:8,BYAW:1.2,BPIT:0};
const A_IACCROUPI=KEYS([{},{HZ:6,LE:.3,KNO:.3},IAC,O({},IAC,{HLf:4.2,HLs:-.6}),O({},IAC,{HLf:3.2,HLs:-2.2}),O({},IAC,{HLf:3,HLs:-1.4,HLz:8,NOD:.1}),{HZ:6.4,LE:.3,KNO:.3},{}]);
const IBA={LE:-.2,NOD:-.5,HLf:2.3,HLs:-.5,HLz:16.9,CZ:.8,HATF:-.3,HZ:8.7};
const A_IBAILLE=KEYS([{},{CZ:.4,NOD:-.2,HLf:1.6,HLs:-2,HLz:12},IBA,O({},IBA,{CZ:1,NOD:-.6,HZ:8.8}),IBA,{CZ:0,NOD:.2,LE:.12,HLz:8},{}]);
const IPO={TW:.25,HYAW:.6,NOD:.25,HATS:.15,HRs:4.4};
const A_IPOUSSIERE=KEYS([{},O({HLf:1.4,HLs:1.6,HLz:14.8},IPO),O({HLf:1.2,HLs:2.8,HLz:14},IPO),O({HLf:1.4,HLs:1.6,HLz:14.8},IPO),O({HLf:1.2,HLs:2.8,HLz:14},IPO),O({HLf:1.4,HLs:1.6,HLz:14.8},IPO),O({HLf:1.2,HLs:2.8,HLz:14},IPO),{}]);
const ICI={HLf:3.0,HLs:-2.5,HLz:19.3,HATF:-.5,NOD:-.6,LE:-.15,CZ:.2};
const A_ICIEL=KEYS([{},CHP,ICI,O({},ICI,{HYAW:.4,CZ:.4}),O({},ICI,{HYAW:-.4}),ICI,{}]);
const A_IPOIDS=KEYS([{},{HS:1.1,HZ:8.3,FLz:1.3,FLf:.9,TW:.1,HATS:.1,HLf:.8,HLs:-3,HLz:9.6},{HS:1.2,HZ:8.3,FLz:1.3,FLf:.9,TW:.1,HATS:.12,HLf:.8,HLs:-3,HLz:9.6,CZ:.3},{HS:0},{HS:-1.1,HZ:8.3,FRz:1.3,FRf:.9,TW:-.1,HATS:-.1},{HS:-1.2,HZ:8.3,FRz:1.3,FRf:.9,TW:-.1,HATS:-.12,CZ:.3},{}]);
const A_IFOURREAU=KEYS([{},NOT1,O({},NOT1,{HRf:3.4,HRs:-1.2,HRz:10.4,BYAW:-2.75,BPIT:-.3}),NOT2,O({},NOT2,{CZ:.3}),NOT2,O({},NOT1,{BLADE:1,HRf:3.6,HRs:-.8,HRz:10.6,BYAW:-2.7,BPIT:-.25}),{HRf:4.4,HRs:2,HRz:11.6,BYAW:.6,BPIT:.2,TW:.3},{}]);
const ISA={LE:.9,NOD:.3,HZ:8.2,HLf:.6,HLs:-3,HLz:8,HRz:7.6,BPIT:-.3,BYAW:1.4,HATF:.2};
const A_ISALUT=KEYS([{},{LE:.4,NOD:.2},ISA,O({},ISA,{LE:.94}),ISA,{LE:.3},{}]);
const A_ISAUTILLE=KEYS([{},{HZ:7.6,SQ:.08},{LIFT:1.1,HZ:8.8,FLz:1.4,FRz:1.4,HLz:8.4,HRz:8.4,HATF:-.1},{HZ:7.6,SQ:.08,HATF:.15},{LIFT:1.1,HZ:8.8,FLz:1.4,FRz:1.4,HLz:8.4,HRz:8.4,HATF:-.1},{HZ:7.6,SQ:.08,HATF:.15},{LIFT:1.3,HZ:8.9,FLz:1.6,FRz:1.6,HLz:8.6,HRz:8.6,HATF:-.12},{HZ:7.4,SQ:.1,HATF:.2},{}]);
const IFE={HZ:5,FLf:4.6,FRf:-4.4,LE:.2,HLf:.8,HLs:-3,HLz:9.6,HRs:4.6,BYAW:1.2};
const A_IFENTE=KEYS([{},IFE,O({},IFE,{HZ:4.6}),IFE,{HZ:8},O({},IFE,{FLf:-4.4,FRf:4.6}),O({},IFE,{FLf:-4.4,FRf:4.6,HZ:4.6}),O({},IFE,{FLf:-4.4,FRf:4.6}),{}]);
const IGR={HLf:-1.5,HLs:-1.5,HLz:17.3,HYAW:.3,NOD:.22,HATF:.3,HS:.3};
const A_IGRATTE=KEYS([{},IGR,O({},IGR,{HLz:16.5,HLs:-1.9}),IGR,O({},IGR,{HLz:16.5,HLs:-1.9}),IGR,O({},IGR,{HLz:16.5,HLs:-1.9}),{}]);
const KT1={HRf:.4,HRs:1.2,HRz:21,BYAW:2.9,BPIT:.5,HLf:.4,HLs:-.8,HLz:20.6,LE:-.12,HZ:8.7,FLf:1.4,FRf:-1.4,HATF:-.15},KT2={HRf:5,HRs:.6,HRz:11.6,BYAW:0,BPIT:.06,HLf:4.2,HLs:-.4,HLz:11,LE:.3,HZ:7.4,FLf:2.6,FRf:-2,HATF:.15};
const A_IKATA=KEYS([{},O({},GRD),KT1,O({},KT1,{CZ:.4}),KT2,O({},KT2,{CZ:.2}),KT1,KT2,O({},GRD),{}]);
function cr(p0,p1,p2,p3,t){const t2=t*t,t3=t2*t;return .5*(2*p1+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t2+(-p0+3*p1-3*p2+p3)*t3)}
function sample(keys,u,loop,out){const n=keys.length;let i=flo(u),f=u-i;
 const g=j=>loop?keys[((j%n)+n)%n]:keys[clamp(j,0,n-1)];const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);for(let k=0;k<NP;k++)out[k]=cr(a[k],b[k],c[k],d[k],f)}
// ACTIONS : k images clés, d durée, m mode (full = tout le corps ; haut = haut du corps, jambes si arrêté), i/o entrée/sortie,
// arc {t:'h' horizontal|'v' vertical|'e' estoc|'o' onde au sol, s sens, a0..a1 fenêtre, w ouverture}, lib = moment où l'on peut enchaîner,
// v/kk = frein au déplacement, f = geste interruptible, vis = se tourne vers la visée, nx = coup suivant du combo, suite = action enchaînée,
// rk/rs/rn/r0/r1 = rotation continue (roulades), tout = tranche tout autour, mort = chute/relève
const AH=(s,w)=>({t:'h',s,a0:.25,a1:.92,w:w||1.35});
const ACTS={
 roul:{k:A_ROUL,d:.38,m:'full',i:.08,o:.1,rk:ROLL,rs:1,rn:6,fin:'rec'},roulAr:{k:A_ROULAR,d:.38,m:'full',i:.08,o:.1,rk:ROLL,rs:-1,rn:0,r0:.12,r1:.85,fin:'recAr'},
 roulLat:{k:A_ROUE,d:.38,m:'full',i:.08,o:.1,rk:ROLS,rs:1,rn:0,r0:.08,r1:.9,fin:'rec'},roulPl:{k:A_PLONGE,d:.38,m:'full',i:.06,o:.1,rk:ROLL,rs:1,rn:6,r0:.4,r1:.95,fin:'recGl'},
 k1:{k:A_K1,d:.32,m:'haut',i:.07,o:.18,arc:AH(-1),lib:.5,v:.5,vis:1,nx:'k2'},k2:{k:A_K2,d:.32,m:'haut',i:.07,o:.18,arc:AH(1),lib:.5,v:.5,vis:1,nx:'k3'},
 k3:{k:A_K3,d:.46,m:'full',i:.06,o:.14,arc:{t:'h',s:1,a0:.1,a1:.86,w:2.7},lib:.8,v:.3,vis:1,tout:1,nx:'k4'},
 k4:{k:A_K4,d:.32,m:'haut',i:.07,o:.18,arc:{t:'e',s:1,a0:.3,a1:.8},lib:.5,v:.5,vis:1,nx:'k5'},k5:{k:A_K5,d:.32,m:'haut',i:.07,o:.18,arc:{t:'v',s:1,a0:.25,a1:.9,w:1.5},lib:.5,v:.5,vis:1,nx:'k6'},
 k6:{k:A_K6,d:.46,m:'full',i:.06,o:.14,arc:{t:'v',s:-1,a0:.3,a1:.8,w:1.6,o:.52},lib:.8,v:.3,vis:1,tout:1,nx:'k1'},
 kDash:{k:A_KDASH,d:.32,m:'full',i:.07,o:.18,arc:AH(-1,1.6),lib:.5,v:.5,vis:1,nx:'k2'},kBas:{k:A_KBAS,d:.32,m:'full',i:.06,o:.18,arc:AH(-1,1.7),lib:.5,v:.5,vis:1,nx:'k2'},
 kRecul:{k:A_KRECUL,d:.32,m:'full',i:.07,o:.16,arc:AH(1),lib:.5,v:.5,vis:1,nx:'k1'},kSaut:{k:A_KSAUT,d:.46,m:'full',i:.06,o:.14,arc:{t:'v',s:-1,a0:.12,a1:.82,w:1.8,o:.6},lib:.8,v:.3,vis:1,tout:1,nx:'k1',rk:ROLL,rs:1,rn:0,r0:.1,r1:.66},
 charge:{k:A_CHARGE,d:.5,m:'full',i:.12,o:0,loop:1,v:.35,vis:1},kCh1:{k:A_KCH1,d:.46,m:'full',i:.03,o:.16,arc:{t:'h',s:-1,a0:.1,a1:.8,w:2.5},lib:.8,v:.3,vis:1,tout:1,suite:'chiburi'},
 kCh2:{k:A_KCH2,d:.74,m:'full',i:.03,o:.14,arc:{t:'h',s:1,a0:.08,a1:.72,w:2.7,o:.66},lib:.85,v:.3,vis:1,tout:1},
 yaiG:{k:A_IAIG,d:.9,m:'full',i:.14,o:0,loop:1,v:.2,vis:1},yaiC:{k:A_IAIC,d:.42,m:'full',i:.02,o:.14,arc:{t:'h',s:1,a0:.1,a1:.7,w:2.2},lib:.85,v:.2,vis:1,suite:'chiburi'},
 chiburi:{k:A_CHIB,d:.42,m:'haut',i:.1,o:.25,lib:.3,v:.6},
 parade:{k:A_PARADE,d:.4,m:'haut',i:.12,o:.2,lib:.75,v:.3,vis:1},parOK:{k:A_PAROK,d:.3,m:'full',i:.03,o:.3,lib:.2,v:.2,vis:1},
 riposte:{k:A_RIPOSTE,d:.34,m:'full',i:.05,o:.2,arc:{t:'v',s:-1,a0:.15,a1:.8,w:1.7},lib:.6,v:.4,vis:1,nx:'k2'},
 shu:{k:A_SHU,d:.32,m:'haut',i:.08,o:.22,lib:.6,v:.5,vis:1},shuRev:{k:A_SHUREV,d:.32,m:'haut',i:.08,o:.22,lib:.6,v:.5,vis:1},
 basc:{k:A_BASC,d:.5,m:'full',i:.06,o:.08,lib:.7,v:.6},bascC:{k:A_BASCC,d:.5,m:'full',i:.06,o:.08,lib:.7,v:.9,rk:ROLL,rs:1,rn:0,r0:.1,r1:.8},
 entree:{k:A_ENTREE,d:1.1,m:'full',i:.001,o:.15,v:0},
 touche:{k:A_TOUCHE,d:.42,m:'full',i:.04,o:.3,lib:.5,v:.25,kk:5},toucheD:{k:A_TOUCHED,d:.42,m:'full',i:.04,o:.3,lib:.5,v:.25,kk:5},
 toucheG:{k:A_TOUCHEG,d:.42,m:'full',i:.04,o:.3,lib:.5,v:.25,kk:5},toucheDr:{k:A_TOUCHEDR,d:.42,m:'full',i:.04,o:.3,lib:.5,v:.25,kk:5},
 toucheGen:{k:A_TOUCHEGEN,d:.8,m:'full',i:.03,o:.15,lib:.6,v:.25,kk:5},etourdi:{k:A_ETOURDI,d:.7,m:'full',i:.04,o:.2,lib:.5,v:.25,kk:5},
 mort:{k:A_MORT,d:1.25,m:'full',i:.03,o:0,v:0,kk:6,mort:1,suite:'rel'},rel:{k:A_REL,d:1.15,m:'full',i:.001,o:.06,v:0,kk:6,mort:1},
 mortAv:{k:A_MORTAV,d:1.25,m:'full',i:.03,o:0,v:0,kk:6,mort:1,suite:'relEp'},relEp:{k:A_RELEP,d:1.3,m:'full',i:.001,o:.06,v:0,kk:6,mort:1},
 mortVr:{k:A_MORTVR,d:1.25,m:'full',i:.03,o:0,v:0,kk:6,mort:1,suite:'relKip'},relKip:{k:A_RELKIP,d:1.0,m:'full',i:.001,o:.06,v:0,kk:6,mort:1},
 vict:{k:A_VICT,d:1.2,m:'full',i:.1,o:0,hold:1,f:1,v:0},vict2:{k:A_VICT2,d:2.4,m:'full',i:.06,o:0,hold:1,f:1,v:0},vict3:{k:A_VICT3,d:1.5,m:'full',i:.08,o:0,hold:1,f:1,v:0},vict4:{k:A_VICT4,d:1.5,m:'full',i:.06,o:0,hold:1,f:1,v:0},
 prov1:{k:A_PROV1,d:1.5,m:'full',i:.1,o:.12,f:1},prov2:{k:A_PROV2,d:1.7,m:'full',i:.1,o:.12,f:1},prov3:{k:A_PROV3,d:1.4,m:'full',i:.1,o:.12,f:1},
 prov4:{k:A_PROV4,d:2.4,m:'full',i:.08,o:.1,f:1},prov5:{k:A_PROV5,d:2.2,m:'full',i:.08,o:.06,f:1},prov6:{k:A_PROV6,d:2.0,m:'full',i:.1,o:.12,f:1},
 frein:{k:A_FREIN,d:.38,m:'full',i:.1,o:.3,lib:0,v:0,kk:3.2},freinG:{k:A_FREING,d:.58,m:'full',i:.1,o:.25,lib:0,v:0,kk:2.6},pivot:{k:A_PIVOT,d:.28,m:'full',i:.12,o:.3,lib:0,kk:9},
 iLook:{k:A_ILOOK,d:2.4},iCape:{k:A_ICAPE,d:1.9},iKat:{k:A_IKAT,d:2.6},iEti:{k:A_IETI,d:2.6},iChap:{k:A_ICHAP,d:1.9},iChapBas:{k:A_ICHAPBAS,d:2.6},iLame:{k:A_ILAME,d:2.6},iSouffle:{k:A_ISOUFFLE,d:2.4},
 iEssuie:{k:A_IESSUIE,d:2.2},iEpaule:{k:A_IEPAULE,d:3.0},iPlante:{k:A_IPLANTE,d:3.2},iCou:{k:A_ICOU,d:1.9},iEpaules:{k:A_IEPAULES,d:2.2},iPied:{k:A_IPIED,d:2.4},iAccroupi:{k:A_IACCROUPI,d:2.8},
 iBaille:{k:A_IBAILLE,d:2.4},iPoussiere:{k:A_IPOUSSIERE,d:1.9},iCiel:{k:A_ICIEL,d:2.6},iPoids:{k:A_IPOIDS,d:3.0},iFourreau:{k:A_IFOURREAU,d:3.2},iSalut:{k:A_ISALUT,d:2.0},iSautille:{k:A_ISAUTILLE,d:1.7},
 iFente:{k:A_IFENTE,d:3.0},iGratte:{k:A_IGRATTE,d:1.9},iKata:{k:A_IKATA,d:3.4}};
const VARS=[];for(const n in ACTS){const D=ACTS[n];if(n[0]==='i'){D.m='full';D.i=D.i||.1;D.o=D.o||.12;D.f=1;D.lib=0;VARS.push(n)}if(D.f)D.lib=0}
const VICTS=['vict','vict2','vict3','vict4'],PROVS=['prov1','prov2','prov3','prov4','prov5','prov6'];
const FXS={dem:{k:D_DEM,d:.2},rec:{k:D_REC,d:.24},recGl:{k:D_RECGL,d:.36},recAr:{k:D_RECAR,d:.28},acc:{k:D_ACC,d:.3},arr:{k:D_ARR,d:.3},vir:{k:D_VIR,d:.28},tour:{k:D_TOUR,d:.28},frole:{k:D_FROLE,d:.36},fris:{k:D_FRIS,d:.34},choc:{k:D_CHOC,d:.3}};
const SIGNES=[HS,TW,HATS,HYAW];
const PL1=new Float32Array(NP),PL2=new Float32Array(NP),PL3=new Float32Array(NP),PA=new Float32Array(NP),PF=new Float32Array(NP);
const HAUT=[HLf,HLs,HLz,HRf,HRs,HRz,TW,LE,NOD,BLADE,BYAW,BPIT,HYAW,CZ,HATF,HATS],JAMBES=[FLf,FLs,FLz,FRf,FRs,FRz,HZ,SQ,HS];
function miroir(P){let a=P[FLf],b=P[FLs],c=P[FLz];P[FLf]=P[FRf];P[FLs]=-P[FRs];P[FLz]=P[FRz];P[FRf]=a;P[FRs]=-b;P[FRz]=c;P[HS]=-P[HS];P[TW]=-P[TW]}
const CYC=[37,78,95];   // longueur d'un cycle (px parcourus) : marche, course, sprint — les pieds ne glissent pas
function gaitW(g){return g<1?[1-lisse(.45,.9,g),lisse(.45,.9,g),0]:[0,1-lisse(1.05,1.32,g),lisse(1.05,1.32,g)]}
function allure(out,ph,g){const w=gaitW(g);out.fill(0);for(const[keys,wi]of[[A_MARCHE,w[0]],[A_COURSE,w[1]],[A_SPRINT,w[2]]]){if(wi<=0)continue;sample(keys,ph,true,PA);for(let k=0;k<NP;k++)out[k]+=PA[k]*wi}}

// ---------- v4-r2 : poses-clés exagérées pour les animations que les juges confondaient (lisibles sur une seule image)
{const R=(n,l)=>{ACTS[n].k=KEYS(l)},CO={HATS:.8,HYAW:.55,HS:1.4,LE:.12,HLf:-1.2,HLs:-1.6,HLz:17.9,TW:.55,HZ:8.0,NOD:.25};
 R('iCou',[{},CO,O({},CO,{HATS:.95,CZ:.3}),{HLf:-1.2,HLs:-1.6,HLz:17.9},O({},CO,{HATS:-.8,HYAW:-.55,HS:-.9,TW:-.35}),O({},CO,{HATS:-.95,HYAW:-.6,HS:-.9,TW:-.35,CZ:.3}),{}]);
 R('iEpaules',[{},{HLf:-3,HLs:-4.6,HLz:13,HRf:-3,HRs:4.8,HRz:13,BYAW:1.57,BPIT:.9,CZ:.9,LE:-.28,HATF:-.2},{HLf:0,HLs:-4,HLz:20.5,HRf:0,HRs:4,HRz:20.5,BYAW:1.57,BPIT:1.4,CZ:.6,LE:-.1,HZ:8.9},
  {HLf:4.4,HLs:-3.6,HLz:14,HRf:4.4,HRs:3.6,HRz:14,BYAW:.4,BPIT:.3,LE:.3,HATF:.2},{HLf:-3,HLs:-4.6,HLz:13,HRf:-3,HRs:4.8,HRz:13,BYAW:1.57,BPIT:.9,CZ:.9,LE:-.28},{HLf:0,HLs:-4,HLz:20.5,HRf:0,HRs:4,HRz:20.5,BYAW:1.57,BPIT:1.4,HZ:8.9},{}]);
 const PL=O({LE:.5,HZ:7.7,NOD:.3,HATF:.2,HS:1.1,FRf:.8,FRs:-.6,FRz:1.2},SWD,{HRf:3.4,HRs:.2,HLf:3.4,HLs:.2,HLz:13.6,HRz:13.2});
 R('iPlante',[{},{HRf:3.2,HRs:.6,HRz:17,BYAW:0,BPIT:-1.35},O({},SWD,{HRf:3.4,HRs:.2,HRz:12.4,HZ:7.8,SQ:.06}),PL,O({},PL,{CZ:.4,LE:.44}),O({},PL,{HYAW:.7}),O({},PL,{CZ:.4,HYAW:-.5}),O({},SWD,{HRz:14}),{}]);
 const PO={TW:.65,HYAW:.9,NOD:.3,HATS:.3,LE:.3,HS:-.7,HRs:4.8,HRz:8.6,BYAW:1.2};
 R('iPoussiere',[{},O({HLf:1.6,HLs:1.4,HLz:15.4},PO),O({HLf:1.2,HLs:3.4,HLz:13.4},PO),O({HLf:1.6,HLs:1.4,HLz:15.4},PO),O({HLf:1.2,HLs:3.4,HLz:13.4},PO),O({HLf:1.6,HLs:1.4,HLz:15.4},PO),O({HLf:1.2,HLs:3.4,HLz:13.4},PO),{}]);
 const CI={HLf:3.2,HLs:-2.6,HLz:19.8,HATF:-.75,NOD:-.7,LE:-.38,CZ:.3,HZ:8.9,HRs:5,HRz:8.4};
 R('iCiel',[{},{HLf:3.0,HLs:-2.5,HLz:19.2,NOD:.1},CI,O({},CI,{HYAW:.6,CZ:.5}),O({},CI,{HYAW:-.6}),CI,{}]);
 const PW={HS:1.9,HZ:8.0,FLz:1.7,FLf:1.4,FLs:-4.0,TW:.3,HATS:.3,HLf:.8,HLs:-3,HLz:9.8,LE:-.05};
 R('iPoids',[{},PW,O({},PW,{CZ:.4,HS:2.0}),{HS:0},O({},PW,{HS:-1.9,FLz:.9,FLf:.4,FLs:-2.3,FRz:1.7,FRf:1.4,FRs:4.0,TW:-.3,HATS:-.3}),O({},PW,{HS:-2.0,FLz:.9,FLf:.4,FLs:-2.3,FRz:1.7,FRf:1.4,FRs:4.0,TW:-.3,HATS:-.3,CZ:.4}),{}]);
 const FE={HZ:4.3,FLf:5,FRf:-4.8,LE:.25,TW:.6,HLf:1,HLs:-2.4,HLz:20,HRs:5,HRz:9,BYAW:1.4,BPIT:0,HATF:.15};
 R('iFente',[{},FE,O({},FE,{HZ:3.9,CZ:.3}),FE,{HZ:8},O({},FE,{FLf:-4.8,FRf:5,TW:-.6}),O({},FE,{FLf:-4.8,FRf:5,TW:-.6,HZ:3.9,CZ:.3}),O({},FE,{FLf:-4.8,FRf:5,TW:-.6}),{}]);
 const GR={HLf:-1.6,HLs:-1.4,HLz:17.8,HYAW:.4,NOD:.3,HATF:.6,HS:.8,LE:.15,TW:-.3,FLz:1.4,FLs:-3};
 R('iGratte',[{},GR,O({},GR,{HLz:17.0,HLs:-2,HATF:.45}),GR,O({},GR,{HLz:17.0,HLs:-2,HATF:.45}),GR,O({},GR,{HLz:17.0,HLs:-2,HATF:.45}),{}]);
 const TF={LE:-.75,NOD:-.9,HZ:7.5,TW:.25,HLf:2.6,HLs:-5,HLz:14.4,HRf:2,HRs:5.4,HRz:14.8,BYAW:1.0,BPIT:.9,FLf:2.8,FRf:-2.2,FLz:1.5,SQ:.06,HATF:-.9};
 R('touche',[{},TF,O({},TF,{LE:-.7,HZ:7.4,FLz:.9}),{LE:-.3,NOD:-.4,HZ:7.9,HLs:-5,HLz:9.6,HRs:5,HRz:9.8,HATF:-.2,FLf:1.6,FRf:-1.2},{LE:.12,HATF:.15},{}]);
 const P6b={HLf:.9,HLs:-3,HLz:9.8,HRf:.9,HRs:3.2,HRz:9.8,BYAW:1.3,BPIT:-.6,LE:-.45,NOD:-.6,HATF:-.6,FLs:-3.6,FRs:3.6,HZ:8.2};
 R('prov6',[{},P6b,O({},P6b,{CZ:1,HZ:8.8,LE:-.5}),P6b,O({},P6b,{CZ:1,HZ:8.8,LE:-.5}),P6b,O({},P6b,{CZ:1,HZ:8.8,LE:-.5}),P6b,{}]);
 const P4b={HRf:.6,HRs:2.8,HRz:15.6,BYAW:2.9,BPIT:6.53,LE:-.08,HS:.9,HLf:5,HLs:-1.6,HLz:13.6,HATS:.25,FLs:-3.6,FRs:3.2,TW:-.3};
 R('prov4',[{},{HRf:3.2,HRs:2.6,HRz:11,BYAW:.35,BPIT:0,HZ:8},{HRf:3.2,HRs:2.6,HRz:10.8,BYAW:.35,BPIT:3.14},{HRf:3.2,HRs:2.6,HRz:11,BYAW:.35,BPIT:6.28},{HRf:2,HRs:2.8,HRz:14,BYAW:1.6,BPIT:6.9},P4b,O({},P4b,{CZ:.3,HLz:14.2}),P4b,{BPIT:5.66}]);
 FXS.rec={k:DK([{HZ:-3.4,LE:.6,SQ:.12,HLf:2.6,HLs:1.2,HLz:-5.2,HRs:1.2,HRz:1.5,NOD:.3,HATF:.4,FLs:-.8,FRs:.8},{HZ:-2.6,LE:.45,HLf:2.2,HLz:-4,HATF:.2,SQ:.06},{HZ:-.8,LE:.2},{}]),d:.3};
 FXS.recGl={k:DK([{HZ:-3.6,LE:-.45,SQ:.1,FLf:4.6,FRf:-1.4,FRz:.6,HLf:-2.6,HLs:-1,HLz:-4.6,HRf:-2,HRs:1.6,HRz:2.6,HATF:-.3,TW:.5},{HZ:-3.4,LE:-.4,FLf:4.4,FRf:-1.2,HLf:-2.4,HLz:-4.4,HRf:-2,HRs:1.6,HRz:2.4,HATF:-.2,TW:.5},{HZ:-1.2,LE:.1,FLf:1.6,FRf:-.6,TW:.2},{}]),d:.42};
 FXS.recAr={k:DK([{HZ:-1.6,LE:-.55,SQ:.1,FLf:-.6,FRf:-3.6,FRz:.8,HLf:1,HLs:-2.6,HLz:7,HRf:1,HRs:2.6,HRz:8,HATF:-.55,NOD:-.3},{HZ:-1.0,LE:-.3,FRf:-2.4,HLs:-2.4,HLz:3,HRs:2.2,HRz:4,HATF:.25},{HZ:-.4,LE:.1,HATF:.1},{}]),d:.34}}

// ---------- v4-r3 : coups reçus lisibles par direction ; poses où la lame est volontairement dans l'axe (pas de garde automatique)
{const R=(n,l)=>{ACTS[n].k=KEYS(l)};
 const TD={LE:1.0,NOD:.7,HZ:6.6,HLf:4.6,HLs:-3.4,HLz:8.6,HRf:4.6,HRs:3.6,HRz:8.6,BYAW:.5,BPIT:-.2,FLf:3.4,FRf:-.4,FRz:1.6,SQ:.06,HATF:.8};
 R('toucheD',[{},TD,O({},TD,{HZ:6.4,LE:.95}),{LE:.5,NOD:.3,HZ:7.4,FLf:3,FRf:.8,HLf:3,HLs:-3.6,HLz:9,HRf:3,HRs:4,HRz:9,HATF:.3},{LE:.15,HZ:8,HATF:-.1},{}]);
 const TG={HS:2.7,TW:.7,LE:.1,NOD:-.25,HATS:.95,HZ:7.3,HLf:.2,HLs:-6.2,HLz:15,HRf:.6,HRs:5.8,HRz:7.4,BYAW:1.5,BPIT:-.3,FRs:4.6,FRf:.4,FLs:.4,FLz:3.0,SQ:.05};
 const TGk=KEYS([{},TG,O({},TG,{HS:2.5,FLz:2.6}),{HS:1.2,HATS:.3,FRs:3.4,FLs:-1.4,HZ:7.7,HLs:-5,HLz:10,TW:.3},{HS:.3,HATS:-.15},{}]);ACTS.toucheG.k=TGk;ACTS.toucheDr.k=MIR(TGk);
 const LKa={HYAW:1.3,TW:.6,NOD:-.16,LE:-.08,HS:-.9,FLs:-3.2,FRs:3.2,HLf:3.2,HLs:-2.4,HLz:19.2,HATF:-.25,HZ:8.7},LKb=O({},LKa,{HYAW:-1.3,TW:-.6,HS:.9});
 R('iLook',[{},LKa,O({},LKa,{HYAW:1.45,NOD:-.2,CZ:.3}),{HYAW:0,NOD:.05,LE:.2,HZ:8},LKb,O({},LKb,{HYAW:-1.45,NOD:-.2,CZ:.3}),{}]);
 const CH2={HLf:3.2,HLs:-2.4,HLz:19.2,NOD:.1,HS:-.4,HZ:8.3};
 R('iChap',[{},CH2,O({},CH2,{HATF:.5,NOD:.3,LE:.15}),O({},CH2,{HATF:-.4,HATS:.4,LE:-.1}),O({},CH2,{HATF:.2,HATS:-.4}),O({},CH2,{HATF:.02}),{}]);

 // r6 : signature propre à chaque petit geste (position du sabre et appui), tenue sur toutes les poses intermédiaires — lisibles sur une image fixe
 {const SIG={iPoussiere:{HRf:1.2,HRs:3.4,HRz:15.5,BYAW:3.0,BPIT:.9,HS:-.9},iPoids:{HRf:-1.6,HRs:3.2,HRz:8.6,BYAW:3.14,BPIT:.12,TW:.35},
   iSautille:{HRf:1.4,HRs:4,HRz:14.5,BYAW:1.4,BPIT:1.35},iPied:{HRf:3.3,HRs:.9,HRz:9.4,BYAW:.1,BPIT:-.8,TW:-.35,LE:.25},iGratte:{HRf:.4,HRs:3.7,HRz:10.6,BYAW:2.9,BPIT:-.12},
   iCou:{HRf:.2,HRs:4.8,HRz:8.4,BYAW:2.3,BPIT:-.55},iCiel:{HRf:-.6,HRs:3,HRz:16.5,BYAW:-1.4,BPIT:.15},iChap:{HRf:3,HRs:2.6,HRz:11.6,BYAW:.2,BPIT:.05},
   iLook:{HRf:2.4,HRs:2.4,HRz:12.6,BYAW:.6,BPIT:.75,LE:.2},iChapBas:{HRf:2.2,HRs:-.4,HRz:10.6,BYAW:-1.2,BPIT:-.3},iBaille:{HRf:-.4,HRs:4.4,HRz:9.4,BYAW:2.6,BPIT:-.6,HS:.8},
   iAccroupi:{BYAW:1.8,BPIT:-.2},iEti:{BYAW:1.57,BPIT:1.45}};
  for(const n in SIG){if(!ACTS[n])continue;const ks=ACTS[n].k;for(let i=1;i<ks.length-1;i++)for(const p in SIG[n])ks[i][NOMS[p]]=SIG[n][p]}}
 for(const n of['k4','iKat','prov2','prov4','iSouffle','iLame','iEssuie','iFourreau','vict2','iPlante','vict3','relEp','iKata','parade','parOK','vict','iEpaule','prov5','iSalut','charge','yaiC','chiburi'])ACTS[n].sg=1}

// ===================== SQUELETTE : paramètres → articulations (corps : f devant, s droite, z haut) → pixels
const J_HIP=0,J_CH=1,J_NK=2,J_HD=3,J_SL=4,J_SR=5,J_EL=6,J_ER=7,J_AL=8,J_AR=9,J_PL=10,J_PR=11,J_KL=12,J_KR=13,J_FL=14,J_FR=15,J_TL=16,J_TR=17,J_BH=18,J_BT=19,J_MK=20,J_YL=21,J_YR=22,
 J_NB=23,J_HA=24,J_SA=25,J_SB=26,J_SAS=27,J_KN=28,J_WA=29,J_BD=30,J_CL=31,J_CR=32,J_SH=33,NJ=34;
const JB=new Float64Array(NJ*3),JX=new Float64Array(NJ),JY=new Float64Array(NJ),JD=new Float64Array(NJ);
function setJ(j,f,s,z){JB[j*3]=f;JB[j*3+1]=s;JB[j*3+2]=z}
function rel(j,o,tw,f,s,z){const c=cos(tw),sn=sin(tw);setJ(j,JB[o*3]+f*c-s*sn,JB[o*3+1]+f*sn+s*c,JB[o*3+2]+z)}
function ik(a,b,m,L,bf,bs,bz){const ax=JB[a*3],ay=JB[a*3+1],az=JB[a*3+2];let dx=JB[b*3]-ax,dy=JB[b*3+1]-ay,dz=JB[b*3+2]-az,d=sqrt(dx*dx+dy*dy+dz*dz)||1e-6;
 if(d>2*L*.995){const k=2*L*.995/d;dx*=k;dy*=k;dz*=k;setJ(b,ax+dx,ay+dy,az+dz);d=2*L*.995}
 const ux=dx/d,uy=dy/d,uz=dz/d,p=bf*ux+bs*uy+bz*uz,hx_=bf-p*ux,hy_=bs-p*uy,hz_=bz-p*uz,hl=sqrt(hx_*hx_+hy_*hy_+hz_*hz_)||1e-6,h=sqrt(max(0,L*L-d*d/4));
 setJ(m,ax+dx/2+hx_/hl*h,ay+dy/2+hy_/hl*h,az+dz/2+hz_/hl*h)}
// v4 : silhouette plus trapue (hakama), tête plus petite coiffée du kasa, nodachi de 14,6 unités
const LK=.96,FK=1.1,TOR=4.9,NEK=2.1,HEDL=2.9,LEGL=4.55*LK,ARML=3.45,BLL=14.6,HATR=7.8,HATH=3.1;
function squelette(P,A,lat){
 const sq=P[SQ],hz=P[HZ]*LK,le=P[LE],tw=P[TW],hy=P[HYAW];
 setJ(J_HIP,0,P[HS],hz);
 setJ(J_CH,sin(le)*TOR,P[HS]*.4,hz+cos(le)*TOR*(1-sq*.7)+P[CZ]);
 setJ(J_NK,JB[3]+sin(le)*NEK,JB[4],JB[5]+cos(le)*NEK);
 const na=le+P[NOD];setJ(J_HD,JB[6]+sin(na)*HEDL,JB[7],JB[8]+cos(na)*HEDL);
 rel(J_MK,J_HD,hy,.5,0,-.1);rel(J_YL,J_HD,hy,2.5,-.5,-.8);rel(J_YR,J_HD,hy,2.5,.5,-.8);
 {const ha=clamp(na*.55+P[HATF],-.61,.3),hs=clamp(P[HATS],-.7,.7),af=sin(ha),as=sin(hs),az=sqrt(max(.04,1-af*af-as*as));
  rel(J_BD,J_HD,hy,af*2.0,as*2.0,az*2.0);rel(J_HA,J_HD,hy,af*(2.0+HATH),as*(2.0+HATH),az*(2.0+HATH))}
 rel(J_SL,J_CH,tw,-.2,-2.7,.5);rel(J_SR,J_CH,tw,-.2,2.7,.5);rel(J_CL,J_CH,tw,-2.1,-2.2,.8);rel(J_CR,J_CH,tw,-2.1,2.2,.8);
 rel(J_PL,J_HIP,-tw*.5,0,-1.45,-.5);rel(J_PR,J_HIP,-tw*.5,0,1.45,-.5);
 rel(J_WA,J_HIP,-tw*.5,.1,0,1.4);rel(J_SAS,J_HIP,-tw*.5,2.1,-.8,1.35);
 rel(J_SA,J_HIP,-tw*.5,1.0,-2.5,1.3);rel(J_SB,J_HIP,-tw*.5,-6.0,-3.4,3.0);rel(J_SH,J_HIP,-tw*.5,3.5,-2.15,.65);
 rel(J_NB,J_NK,0,-1.5,0,-.3);rel(J_KN,J_NK,hy*.6,1.3,0,-1.2);
 setJ(J_AL,P[HLf],P[HLs]*.92,hz+P[HLz]-8.9);setJ(J_AR,P[HRf],P[HRs]*.92,hz+P[HRz]-8.9);
 setJ(J_FL,P[FLf]*FK,P[FLs]*.95,P[FLz]*LK);setJ(J_FR,P[FRf]*FK,P[FRs]*.95,P[FRz]*LK);
 const kn=P[KNO];ik(J_PL,J_FL,J_KL,LEGL,1-kn,-kn,.15);ik(J_PR,J_FR,J_KR,LEGL,1-kn,kn,.15);
 ik(J_SL,J_AL,J_EL,ARML,-1,-.6,-.3);ik(J_SR,J_AR,J_ER,ARML,-1,.6,-.3);
 rel(J_TL,J_FL,0,1.4,0,-.45);rel(J_TR,J_FR,0,1.4,0,-.45);
 // nodachi : direction (lacet, tangage) ; la pointe ne s'enfonce jamais dans le sol
 {const by=P[BYAW],bp=P[BPIT],a=J_AR*3;let ux=cos(by)*cos(bp),uy=sin(by)*cos(bp),uz=sin(bp);
  if(JB[a+2]+uz*BLL<.5){const nz=clamp((.5-JB[a+2])/BLL,-1,1),hh=hyp(ux,uy),k=sqrt(1-nz*nz);if(hh<1e-3){ux=k;uy=0}else{ux*=k/hh;uy*=k/hh}uz=nz}
  setJ(J_BH,JB[a]-ux*2.4,JB[a+1]-uy*2.4,JB[a+2]-uz*2.4);setJ(J_BT,JB[a]+ux*BLL,JB[a+1]+uy*BLL,JB[a+2]+uz*BLL)}
 // roulade (ROLL : en avant, ROLS : tonneau latéral) : repli autour du ventre et rotation
 const tk=P[TUCK],ro=P[ROLL],rs=P[ROLS];
 if(tk>0||ro!==0||rs!==0){const pz=6.1,c=cos(ro),s=sin(ro),c2=cos(rs),s2=sin(rs),k=1-.56*tk;let mz=1e9;
  for(let j=0;j<NJ;j++){const o=j*3;let f=JB[o]*k,z=(JB[o+2]-pz)*k,sd=JB[o+1]*(1-.2*tk);const z1=-f*s+z*c;JB[o]=f*c+z*s;JB[o+1]=sd*c2+z1*s2;JB[o+2]=pz*(1-.25*tk)+(-sd*s2+z1*c2);if(JB[o+2]<mz&&j<J_BH)mz=JB[o+2]}
  if(mz<.6)for(let j=0;j<NJ;j++)JB[j*3+2]+=.6-mz;
  {const a=J_AR*3,b=J_BT*3,ca=cos(A),sa=sin(A);const bf_=-(RDIR[0]*ca+RDIR[1]*sa),bs_=-(-RDIR[0]*sa+RDIR[1]*ca);let df=bf_*.5+bs_*.87,ds=-bf_*.87+bs_*.5,dz=-.22;const l=hyp(df,ds,dz)||1;df/=l;ds/=l;dz/=l;   // r4 : lame plaquée le long du corps, en traîne opposée au sens de la roulade
   const L=BLL*.82;JB[b]=JB[a]+df*L;JB[b+1]=JB[a+1]+ds*L;JB[b+2]=max(.5,JB[a+2]+dz*L);const c=J_BH*3;JB[c]=JB[a]-df*2.4;JB[c+1]=JB[a+1]-ds*2.4;JB[c+2]=JB[a+2]-dz*2.4}}   // la lame garde sa longueur pendant la roulade
 // r4 : le kasa ne bascule jamais à plus de ~35° de la verticale (roulade, réceptions, touchés) — sauf chutes
 if(abs(P[FALL])<.3&&P[TUCK]<.3){const b=J_BD*3,a=J_HA*3,x=JB[a]-JB[b],y=JB[a+1]-JB[b+1],z=JB[a+2]-JB[b+2],l=hyp(x,y,z)||1;if(z/l<.82){const hl=hyp(x,y)||1e-6;JB[a]=JB[b]+x/hl*l*.574;JB[a+1]=JB[b+1]+y/hl*l*.574;JB[a+2]=JB[b+2]+l*.82}}
 // chute : rotation autour des pieds (FALL > 0 : sur le dos, < 0 : face contre terre)
 const fa=P[FALL];
 if(abs(fa)>.001){const c=cos(fa),s=sin(fa);let mz=1e9;for(let j=0;j<NJ;j++){const o=j*3,f=JB[o],z=JB[o+2];JB[o]=f*c-z*s;JB[o+2]=f*s+z*c;if(JB[o+2]<mz&&j<J_BH)mz=JB[o+2]}
  const lv=(.9-mz)*min(1,abs(fa)*2);for(let j=0;j<NJ;j++){JB[j*3+2]+=lv;JB[j*3]+=fa*3.2}}
 // inclinaison dans les virages, lévitation, projection caméra basse
 const lf=P[LIFT],AA=A+P[SPIN],cA=cos(AA),sA=sin(AA);
 for(let j=0;j<NJ;j++){const o=j*3,z=JB[o+2]+lf,s=JB[o+1]+lat*z*.075,f=JB[o],wx=f*cA-s*sA,wy=f*sA+s*cA;JX[j]=SOX+wx*U;JY[j]=SOY+wy*U*FY-z*U;JD[j]=wy*U+z*U*DZ}
 // garde de lame : si le nodachi pointe dans l'axe de vue (longueur à l'écran < ~30 px), il pivote vers une garde basse en diagonale sur le côté
 if(GARDE_LAME&&P[BLADE]>.5&&tk<=0&&abs(fa)<.01&&ro===0&&rs===0){const a=J_AR,b=J_BT,len=hyp(JX[b]-JX[a],(JY[b]-JY[a])*(abs(JX[a]-JX[J_HIP])>9?1:.45)),t=1-lisse(15,31,len);   // main devant le corps : une lame verticale compte pour moitié (elle se perd dans la silhouette)
  if(t>.001){const o=a*3,q=b*3,f=JB[q]-JB[o],s=JB[q+1]-JB[o+1];let wx=(f*cA-s*sA)/BLL,wy=(f*sA+s*cA)/BLL,wz=(JB[q+2]-JB[o+2])/BLL;
   const sd=JX[a]>=JX[J_HIP]?1:-1,nz=clamp((.6-JB[o+2])/BLL,-.72,-.2),hh=sqrt(1-nz*nz);wx+=(sd*hh*.97-wx)*t;wy+=(hh*.24-wy)*t;wz+=(nz-wz)*t;const l=hyp(wx,wy,wz)||1;wx/=l;wy/=l;wz/=l;
   if(JB[o+2]+wz*BLL<.5){wz=(.5-JB[o+2])/BLL;const k=sqrt(max(0,1-wz*wz))/(hyp(wx,wy)||1);wx*=k;wy*=k}
   for(const[j,L]of[[b,BLL],[J_BH,-2.4]]){const jf=JB[o]+(wx*cA+wy*sA)*L,js=JB[o+1]+(-wx*sA+wy*cA)*L,jz=JB[o+2]+wz*L;setJ(j,jf,js,jz);const z=jz+lf,s2=js+lat*z*.075,X=jf*cA-s2*sA,Y=jf*sA+s2*cA;JX[j]=SOX+X*U;JY[j]=SOY+Y*U*FY-z*U;JD[j]=Y*U+z*U*DZ}}}
  // r4 : la lame n'est jamais dans l'axe de la caméra (écart minimal 35°) : plus de moignon en armé de coupe, de dos
 if(P[BLADE]>.5){const a=J_AR,b=J_BT,o=a*3,q=b*3,f=JB[q]-JB[o],s=JB[q+1]-JB[o+1],BL_=hyp(f,s,JB[q+2]-JB[o+2])||BLL;let wx=(f*cA-s*sA)/BL_,wy=(f*sA+s*cA)/BL_,wz=(JB[q+2]-JB[o+2])/BL_;
  const vn=hyp(1,FY),vy=1/vn,vz=FY/vn,dv=wy*vy+wz*vz,C35=.819;
  if(abs(dv)>C35){let px=wx,py=wy-dv*vy,pz=wz-dv*vz,pl=hyp(px,py,pz);if(pl<1e-3){px=JX[a]>=JX[J_HIP]?1:-1;py=pz=0;pl=1}px/=pl;py/=pl;pz/=pl;const sg=dv>0?1:-1;
   wx=px*.574;wy=sg*vy*C35+py*.574;wz=sg*vz*C35+pz*.574;
   if(JB[o+2]+wz*BL_<.5){wz=(.5-JB[o+2])/BL_;const k=sqrt(max(0,1-wz*wz))/(hyp(wx,wy)||1);wx*=k;wy*=k}
   for(const[j,L]of[[b,BL_],[J_BH,-2.4]]){const jf=JB[o]+(wx*cA+wy*sA)*L,js=JB[o+1]+(-wx*sA+wy*cA)*L,jz=JB[o+2]+wz*L;setJ(j,jf,js,jz);const z=jz+lf,s2=js+lat*z*.075,X=jf*cA-s2*sA,Y=jf*sA+s2*cA;JX[j]=SOX+X*U;JY[j]=SOY+Y*U*FY-z*U;JD[j]=Y*U+z*U*DZ}}}
 return AA}
let GARDE_LAME=true;const RDIR=[0,1];
const B=(j,rx,ry,ramp,pt,bias)=>ball(JX[j],JY[j],JD[j]+(bias||0),rx*U,ry*U,ramp,pt);
const S_=(a,b,ra,rb,ramp,pt,fs)=>seg(JX[a],JY[a],JD[a],JX[b],JY[b],JD[b],ra*U,rb*U,ramp,pt,fs);
function Sm(a,b,t,ra,rb,ramp,pt){const x=lerp(JX[a],JX[b],t),y=lerp(JY[a],JY[b],t),d=lerp(JD[a],JD[b],t);seg(JX[a],JY[a],JD[a],x,y,d,ra*U,rb*U,ramp,pt)}
function Sm2(a,b,t,ra,rb,ramp,pt){const x=lerp(JX[a],JX[b],t),y=lerp(JY[a],JY[b],t),d=lerp(JD[a],JD[b],t);seg(x,y,d,JX[b],JY[b],JD[b],ra*U,rb*U,ramp,pt)}

// ===================== HÉROS
const NCP=10,CPL=[3.3,3.7,3.3],CPX=new Float32Array(3*NCP),CPY=new Float32Array(3*NCP),CPD=new Float32Array(3*NCP);
function nouveauHeros(x,y){const h={x,y,vx:0,vy:0,pvx:0,pvy:0,a:PI/2,omb:0,act:'',actT:0,actD:0,ph:0,ti:0,lat:0,w:0,g:0,mvA:PI/2,cdR:0,cdB:0,cdS:0,rdx:0,rdy:1,wipe:1,wDe:0,
 inv:0,flash:0,blink:3,bl:0,aim:PI/2,aimT:0,sq2:0,pdense:0,inplace:false,runT:0,pm:0,lt:0,fw:1,gd:0,idleT:0,varT:0,sit:0,ess:0,lastHit:-99,kBuf:0,kFin:-9,kDer:'',fx:'',fxT:0,fxS:1,
 pivA:0,shuF:false,tug:0,noVar:false,noSit:false,
 hf:0,hfv:0,hs:0,hsv:0,gust:0,bl2:0,gc:0,gh:0,mur:0,murT:0,look:0,lookT:0,sitK:0,sitL:false,cbt:0,chT:0,rSg:1,shuN:0,vicN:0,provN:0,mortN:0,roulFin:-9,frT:0,virT:0,derVar:'',
 forceBl:0,forceGust:0,forceMur:0,forceCbt:0,forceLook:undefined,forceSit:undefined,
 sx:x,sy:y,sa:PI/2,sph:0,sti:0,slat:0,sw:0,sg:0,sat:0,sfx:0,slt:0,sfw:1,sgd:0,ssit:0,sess:0,swp:1,shf:0,shs:0,sgust:0,sbl2:0,sgc:0,sgh:0,smur:0,slook:0,
 an:[[-4,-2,44],[-4,-2,46],[-4,-2,44]],tip:[0,0,10],ghosts:[],gT:0,img:null};
 const ch=n=>({n,X:new Float32Array(n),Y:new Float32Array(n),Z:new Float32Array(n),VX:new Float32Array(n),VY:new Float32Array(n),VZ:new Float32Array(n),RX:new Float32Array(n),RY:new Float32Array(n),RZ:new Float32Array(n)});
 h.c1=ch(NCP);h.c2=ch(NCP);h.c3=ch(NCP);[h.c1,h.c2,h.c3].forEach((c,k)=>{for(let i=0;i<c.n;i++){c.X[i]=c.VX[i]=c.RX[i]=x+(k-1)*5;c.Y[i]=c.VY[i]=c.RY[i]=y-3;c.Z[i]=c.VZ[i]=c.RZ[i]=44-i*4}});
 return h}
function snap(h){h.sx=h.x;h.sy=h.y;h.sa=h.a;h.sph=h.ph;h.sti=h.ti;h.slat=h.lat;h.sw=h.w;h.sg=h.g;h.sat=h.actT;h.sfx=h.fxT;h.slt=h.lt;h.sfw=h.fw;h.sgd=h.gd;h.ssit=h.sit;h.sess=h.ess;h.swp=h.wipe;
 h.shf=h.hf;h.shs=h.hs;h.sgust=h.gust;h.sbl2=h.bl2;h.sgc=h.gc;h.sgh=h.gh;h.smur=h.mur;h.slook=h.look;
 for(const c of[h.c1,h.c2,h.c3]){c.RX.set(c.X);c.RY.set(c.Y);c.RZ.set(c.Z)}}
function action(h,a){h.act=a;h.actT=0;h.sat=0;h.actD=ACTS[a].d;h.actN=(h.actN|0)+1}
function effet(h,f,s){h.fx=f;h.fxT=0;h.sfx=0;h.fxS=s||1}
// chaînes verlet (cape : trois lés) — monde : X,Y au sol (écran), Z hauteur
function chaine(c,ax,ay,az,L,grav,h,vent,ond,lx,ly){lx=lx||0;ly=ly||0;const n=c.n,ox=h.inplace?-h.vx*STEP:0,oy=h.inplace?-h.vy*STEP:0,mort=estMort(h.act);
 for(let i=1;i<n;i++){const x=c.X[i],y=c.Y[i],z=c.Z[i];const vx=(x-c.VX[i])*.93,vy=(y-c.VY[i])*.93,vz=(z-c.VZ[i])*.93;c.VX[i]=x+ox;c.VY[i]=y+oy;c.VZ[i]=z;
  const w=vent*(.5+.5*sin(h.ti*3.1+i*.7)),o=ond*sin(h.ti*7-i*1.1)*i/n;const q=i/n;c.X[i]=x+vx+ox+w*.6+o*.12+lx*q;c.Y[i]=y+vy+oy-w*.25+ly*q;c.Z[i]=z+vz-grav+w*.3*sin(h.ti*5+i)+o*.1}
 {const jx=ax-c.X[0],jy=ay-c.Y[0],jz=az-c.Z[0];if(jx*jx+jy*jy+jz*jz>36)for(let i=1;i<n;i++){c.X[i]+=jx;c.Y[i]+=jy;c.Z[i]+=jz;c.VX[i]+=jx;c.VY[i]+=jy;c.VZ[i]+=jz;c.RX[i]+=jx;c.RY[i]+=jy;c.RZ[i]+=jz}}   // l'ancre a sauté (saut, roulade) : toute la chaîne suit, la cape ne se détache pas
 c.X[0]=ax;c.Y[0]=ay;c.Z[0]=az;c.VX[0]=ax;c.VY[0]=ay;c.VZ[0]=az;
 for(let it=0;it<4;it++){for(let i=1;i<n;i++){const dx=c.X[i]-c.X[i-1],dy=(c.Y[i]-c.Y[i-1])/FY,dz=c.Z[i]-c.Z[i-1],d=sqrt(dx*dx+dy*dy+dz*dz)||1e-6,k=(d-L)/d,w=i===1?1:.5;
   c.X[i]-=dx*k*w;c.Y[i]-=dy*FY*k*w;c.Z[i]-=dz*k*w;if(i>1){c.X[i-1]+=dx*k*.5;c.Y[i-1]+=dy*FY*k*.5;c.Z[i-1]+=dz*k*.5}}
  for(let i=2;i<n;i++){const dx=c.X[i]-c.X[i-2],dy=(c.Y[i]-c.Y[i-2])/FY,dz=c.Z[i]-c.Z[i-2],d=sqrt(dx*dx+dy*dy+dz*dz)||1e-6,m=1.55*L;if(d<m){const k=(m-d)/d*.5;c.X[i]+=dx*k;c.Y[i]+=dy*FY*k;c.Z[i]+=dz*k}}   // limite de courbure
  for(let i=1;i<n;i++){if(c.Z[i]<1)c.Z[i]=1;if(c.Z[i]>az+3)c.Z[i]-=(c.Z[i]-az-3)*.3;const dx=c.X[i]-h.x,dy=(c.Y[i]-h.y)/FY,d=sqrt(dx*dx+dy*dy);const rc=9.5+i*1.05;if(d<rc&&c.Z[i]<56&&!mort){const k=rc/(d||1e-3);c.X[i]=h.x+dx*k;c.Y[i]=h.y+dy*FY*k}}}}
function majSecondaire(h,dt){   // tout ce qui bouge sans images clés : clignement de l'œil, kasa (ressort), cape
 h.ti+=dt;h.blink-=dt;if(h.blink<0){h.bl=.11;h.blink=1.6+rnd()*3.4}if(h.bl>0)h.bl-=dt;
 h.sq2*=.82;
 const ca=cos(h.a),sa=sin(h.a),ax=(h.vx-h.pvx)/dt,ay=(h.vy-h.pvy)/VYK/dt;h.pvx=h.vx;h.pvy=h.vy;
 const tf=clamp(-(ax*ca+ay*sa)*.0005,-.45,.45)+sin(h.ti*1.7)*.03+h.gust*(.1*sin(h.ti*9)+.1),ts=clamp((ax*sa-ay*ca)*.0005,-.45,.45)+sin(h.ti*1.3+1)*.025+h.gust*.14*sin(h.ti*7.3);
 h.hfv+=((tf-h.hf)*170-h.hfv*13)*dt;h.hf+=h.hfv*dt;h.hsv+=((ts-h.hs)*170-h.hsv*13)*dt;h.hs+=h.hsv*dt;
 const vent=(.3+.1*sin(h.ti*.7))*(1+h.gust*5),ond=1.1+min(1.6,hyp(h.vx,h.vy)/90)+h.gust*1.5;
 if(h.tug>0){h.tug-=dt;const c=h.c1;for(let i=1;i<c.n;i++){c.Z[i]+=1.8*i/c.n;c.X[i]+=(i&1?1:-1)*.9}}
 const sp=estRoul(h.act)?0:hyp(h.vx,h.vy/VYK),kt=min(.42,sp/480),tx=sp>1?-h.vx/sp*kt:0,ty=sp>1?-h.vy/VYK/sp*kt*FY:0,gr=.19*(1-min(.55,sp/330)),lk=1+min(.3,sp/650);   // r6 : en course la cape s'étire en traîne horizontale (flamme)
 chaine(h.c1,h.x+h.an[0][0],h.y+h.an[0][1],h.an[0][2],CPL[0]*lk,gr,h,vent,ond,tx,ty);
 chaine(h.c2,h.x+h.an[1][0],h.y+h.an[1][1],h.an[1][2],CPL[1]*lk,gr,h,vent*.9,ond*.9,tx*1.1,ty*1.1);
 chaine(h.c3,h.x+h.an[2][0],h.y+h.an[2][1],h.an[2][2],CPL[2]*lk,gr,h,vent*1.1,ond,tx,ty)}

// ===================== POSE INTERPOLÉE (rendu)
function poseHeros(h,al,P){
 const L=(a,b)=>a+(b-a)*al,ph=L(h.sph,h.ph),ti=L(h.sti,h.ti),w=L(h.sw,h.w),g=L(h.sg,h.g),lt=L(h.slt,h.lt),fw=L(h.sfw,h.fw),gd=L(h.sgd,h.gd),sit=L(h.ssit,h.sit),ess=L(h.sess,h.ess),
  bl=L(h.sbl2,h.bl2),gc=L(h.sgc,h.gc),gh=L(h.sgh,h.gh),mur=L(h.smur,h.mur),gust=L(h.sgust,h.gust);
 // 1. base à l'arrêt : respiration, puis mélanges d'état (garde de combat, blessé, essoufflé, vent, assis / à genoux)
 sample(A_ATT,(ti*3.4)%6,true,PL1);
 PL1[CZ]+=sin(ti*2.3)*.34;PL1[HS]+=sin(ti*.9)*.55;PL1[TW]+=sin(ti*.9+.6)*.08;PL1[HATS]+=sin(ti*.9-.5)*.06;PL1[NOD]+=sin(ti*2.3-.4)*.06;PL1[HLs]+=sin(ti*.9)*.25;PL1[HRs]+=sin(ti*.9)*.25;   // r4 : souffle et transfert d'appui visibles
 PL1[HLz]+=sin(ti*2.3-.5)*.1;PL1[HRz]+=sin(ti*2.3-.6)*.1;PL1[BYAW]+=sin(ti*1.1)*.06;
 const mel=(keys,v,n,k)=>{if(k>.01){sample(keys,(ti*v)%n,true,PA);const e=lisse(0,1,k);for(let i=0;i<NP;i++)PL1[i]=lerp(PL1[i],PA[i],e)}};
 mel(A_GARDE,2.6,4,gc);mel(A_BLESSE,3.2,4,bl);mel(A_ESS,6.5,4,ess);mel(A_VENT,4,4,gh);mel(h.sitK?A_SEIZA:A_ASSIS,1.5,2,sit);
 // 2. allure (marche/course/sprint), recul (cycle inversé), pas chassés (miroir à gauche), boiterie, main au chapeau dans la rafale
 const php=((ph%8)+8)%8;
 if(w>.01){allure(PL2,fw>=-.1?php:8-php,g);if(fw<-.1)PL2[LE]=lerp(PL2[LE],-.04,min(1,-fw*1.5));
  const wl=lisse(.3,.85,abs(lt));if(wl>.01){sample(A_CHAS,php,true,PL3);if(lt<0)miroir(PL3);for(const k of JAMBES)PL2[k]=lerp(PL2[k],PL3[k],wl);PL2[TW]=lerp(PL2[TW],PL3[TW],wl);PL2[LE]=lerp(PL2[LE],.12,wl)}
  if(gd>.01)for(const k of HAUT)if(k!==NOD&&k!==HYAW&&k!==LE&&k!==HATF&&k!==HATS)PL2[k]=lerp(PL2[k],GARDE[k],gd);
  if(bl>.01){const s=sin(php/8*TAU);PL2[HS]+=.6*bl*s;PL2[HZ]-=bl*(.35+.45*max(0,s));PL2[LE]+=.22*bl;PL2[HATF]+=.15*bl;PL2[HLf]=lerp(PL2[HLf],1.9,bl);PL2[HLs]=lerp(PL2[HLs],.6,bl);PL2[HLz]=lerp(PL2[HLz],10.4,bl)}
  if(gust>.2){const e=lisse(.2,.7,gust);PL2[HLf]=lerp(PL2[HLf],3,e);PL2[HLs]=lerp(PL2[HLs],-2.5,e);PL2[HLz]=lerp(PL2[HLz],18.9,e);PL2[LE]+=.12*e;PL2[HATF]+=.2*e}}
 for(let k=0;k<NP;k++)P[k]=w>.01?lerp(PL1[k],PL2[k],w):PL1[k];
 if(mur>.01){sample(A_MUR,(ti*5)%4,true,PA);const e=lisse(0,1,mur);for(let k=0;k<NP;k++)P[k]=lerp(P[k],PA[k],e)}
 P[SQ]+=h.sq2;
 // 3. action en cours
 if(h.act){const D=ACTS[h.act],at=L(h.sat,h.actT),u=clamp(at/D.d,0,1),n=D.k.length;let e;
  if(D.loop){sample(D.k,(at/D.d*n)%n,true,PA);e=min(1,at/D.i)}else{sample(D.k,u*(n-1),false,PA);e=D.hold&&u>=1?1:min(1,u/D.i,D.o?(1-u)/D.o:1)}
  if(D.m==='full'){for(let k=0;k<NP;k++)P[k]=lerp(P[k],PA[k],e);P[SPIN]=PA[SPIN];P[FALL]=PA[FALL]}
  else{for(const k of HAUT)P[k]=lerp(P[k],PA[k],e);const el=e*(1-w*.75);for(const k of JAMBES)P[k]=lerp(P[k],PA[k],el)}
  if(D.rk!==undefined){const q=lisse(D.r0||0,D.r1||.92,u);P[D.rk]=D.rs*(D.rk===ROLS?h.rSg:1)*TAU*(D.rn?rond(q*D.rn)/D.rn:q);P[TUCK]=PA[TUCK]*min(1,e*1.5)}
  if(h.act==='charge'){const c=min(1,h.chT/.8);P[HS]+=sin(ti*70)*.08*c;P[CZ]+=sin(ti*53)*.1*c;P[HATS]+=sin(ti*61)*.04*c;P[BPIT]+=sin(ti*47)*.03*c}}
 if(h.fx){const F=FXS[h.fx],u=clamp(L(h.sfx,h.fxT)/F.d,0,1);sample(F.k,u*(F.k.length-1),false,PA);if(h.fxS<0)for(const k of SIGNES)PA[k]=-PA[k];for(let k=0;k<NP;k++)P[k]+=PA[k]}
 // le kasa suit avec retard ; la tête regarde vers la visée, sinon vers la balle la plus proche
 P[HATF]+=L(h.shf,h.hf);P[HATS]+=L(h.shs,h.hs);
 if(h.aimT>0&&!estMort(h.act))P[HYAW]+=clamp(angDiff(lerp(h.sa,h.sa+angDiff(h.sa,h.a),al),h.aim),-.7,.7)*.45;
 else if(!h.act||ACTS[h.act].f)P[HYAW]+=L(h.slook,h.look)*(1-w*.5);
 return lerp(h.slat,h.lat,al)}

// ===================== RENDU DU HÉROS : pose → trame → contours → œil de braise, braises, arc, point de touche
const BUFI=new Uint32Array(NPX);
function cape(h,al,hx_,hy_,ti,pb){const cs=[h.c1,h.c2,h.c3],n=NCP;
 for(let c=0;c<3;c++){const ch=cs[c],an=h.an[c];let ddx=0,ddy=0,ddz=0;
  {const X=lerp(ch.RX[0],ch.X[0],al)-hx_,Y=lerp(ch.RY[0],ch.Y[0],al)-hy_,Z=lerp(ch.RZ[0],ch.Z[0],al);ddx=an[0]-X;ddy=an[1]-Y;ddz=an[2]-Z}   // r5 : racine recalée sur l'épaule de la pose courante (jamais de cape qui flotte)
  for(let i=0;i<n;i++){const X=lerp(ch.RX[i],ch.X[i],al)-hx_+ddx,Y=lerp(ch.RY[i],ch.Y[i],al)-hy_+ddy,Z=max(0,lerp(ch.RZ[i],ch.Z[i],al)+ddz),k=c*n+i;CPX[k]=SOX+X;CPY[k]=SOY+Y-Z;CPD[k]=Y/FY+Z*DZ-pb}}
 for(let i=1;i<n;i++){const t=i/(n-1),r0=lerp(4.2,1.7,(i-1)/(n-1)),r1=lerp(4.2,1.7,t);
  for(let c=0;c<3;c++){const pli=c===1?1:0,k=c*n+i;   // r5 : 2 aplats par bande + un seul pli (lé du milieu), plus de bandes diagonales
   const ramp=t<.62?R_CPA:i<n-1?R_CPB:R_CPC,fs=t<.3?2-pli:t<.62?3-pli:i<n-1?(t<.85?2-pli:3-pli):1;
   seg(CPX[k-1],CPY[k-1],CPD[k-1],CPX[k],CPY[k],CPD[k],r0,r1,ramp,18,fs);
   if(c<2&&i<n-1)seg(CPX[k],CPY[k],CPD[k]-.02,CPX[k+n],CPY[k+n],CPD[k+n]-.02,r1*.92,r1*.92,ramp,18,t<.3?2:t<.62?3:t<.85?2:3)}}
 for(let c=0;c<3;c++){const k=c*n+n-1;ball(CPX[k],CPY[k],CPD[k]+.3,1.5,1.3,R_CPC,18)}   // pointes jaune pâle à l'ourlet
}
const vu15=k=>COL[k]>=0&&PRT[k]===15;let HATRY=4;const EYEPX=new Int32Array(40);let NEYE=0;
function arcLame(out,h,D,u,A){const R_=D.arc,cA=cos(A),sA=sin(A);
 const put=(x,y,c,dev)=>{x=rond(x);y=rond(y);if(x<1||y<1||x>=SW-1||y>=SH-1)return;const i=y*SW+x;if(MSK[i]===1&&!dev)return;out[i]=c};
 if(u>R_.a0&&(u<R_.a1||MONTRE==='anims')){const fade=MONTRE==='anims'?max(.55,1-max(0,u-(R_.a1-.3))/.3*.9):1-max(0,u-(R_.a1-.3))/.3*.9;   // r6 : au catalogue, l'arc reste affiché jusqu'à la fin du coup
  if(R_.t==='h'){const z0_=max(3,JB[J_AR*3+2]+PF[LIFT])*U,r0=9*U,r1=18.5*U,lead=A+PF[BYAW],trail=R_.w*fade*.85,sg=-R_.s;
   for(let y=max(0,SOY-z0_-r1*FY-2|0);y<min(SH,SOY-z0_+r1*FY+2);y++)for(let x=max(0,SOX-r1-2|0);x<min(SW,SOX+r1+2);x++){
    const wx=(x+.5-SOX),wy=(y+.5-SOY+z0_)/FY,r=hyp(wx,wy);if(r<r0||r>r1)continue;let t=angDiff(lead,atan2(wy,wx))*sg;if(t<0||t>trail)continue;
    const q=t/trail,th=(r1-r0)*Math.pow(1-q,.7),e=(r1-r)/(th||1);if(e>1)continue;const i=y*SW+x;if(MSK[i]===1&&wy<1.5*U&&e>.3)continue;out[i]=q>.9||e>.86?ARC2:e<.1||e>.55?ARC1:ARC0}}   // r5 : un seul croissant continu, épais en tête, effilé en queue
  else if(R_.t==='v'){const o=J_AR*3,f0=JB[o],s0=JB[o+1],z0=JB[o+2]+PF[LIFT],t3=J_BT*3,lead=atan2(JB[t3+2]-JB[o+2],JB[t3]-JB[o]),trail=R_.w*fade,dev=sA>-.2,r0=7.5,r1=BLL+1.4;
   for(let q=0;q<trail;q+=.02){const p=lead-R_.s*q,cp=cos(p),sp=sin(p),qq=q/trail;
    const rin=r1-(r1-r0)*Math.pow(1-qq,.7);for(let r=rin;r<=r1;r+=.25){const e=(r1-r)/((r1-rin)||1),f=f0+cp*r,z=z0+sp*r;if(z<0)continue;put(SOX+(f*cA-s0*sA)*U,SOY+(f*sA+s0*cA)*U*FY-z*U,qq>.9||e>.86?ARC2:e<.1||e>.55?ARC1:ARC0,dev)}}}
  else{const x0=JX[J_AR],y0=JY[J_AR],dx=JX[J_BT]-x0,dy=JY[J_BT]-y0,l=hyp(dx,dy)||1,nx=-dy/l,ny=dx/l,k1=1.1+.6*fade;
   for(let t=.25;t<k1;t+=.5/l)for(let w=-2;w<=2;w++){const aw=abs(w);if(aw&&t>k1-.16*aw)continue;put(x0+dx*t+nx*w,y0+dy*t+ny*w,aw===2?ARC2:aw===1&&t<.9?ARC1:ARC0,1)}}}
 // onde de choc au sol (coup plongeant, tornade)
 if(R_.o&&u>R_.o){const q=(u-R_.o)/(1-R_.o);if(q<1){const r=(6+q*12)*U,n=flo(r*7);for(let k=0;k<n;k++){if(q>.5&&((k>>2)+flo(q*9))&1)continue;const a=k/n*TAU;for(let d=0;d<(q<.4?3:2);d++)put(SOX+cos(a)*(r-d),SOY+sin(a)*(r-d)*FY,d===0?ARC2:q<.5?ARC0:ARC1,0)}}}}
function trameHeros(h,al,omb,wipe,oldOmb){
 DEP.fill(-1e9);COL.fill(-1);MSK.fill(0);
 const lat=poseHeros(h,al,PF),A0=h.sa+angDiff(h.sa,h.a)*al;
 GARDE_LAME=!(h.act&&(ACTS[h.act].arc||ACTS[h.act].sg));{const l=hyp(h.rdx,h.rdy)||1;RDIR[0]=h.rdx/l;RDIR[1]=h.rdy/l}
 const A=squelette(PF,A0,lat),cA=cos(A),sA=sin(A),ti=lerp(h.sti,h.ti,al),fr=G.n,lame=PF[BLADE]>.5;
 const anc=(j,a)=>{const o=j*3,f=JB[o],s=JB[o+1],z=JB[o+2]+PF[LIFT];a[0]=(f*cA-s*sA)*U;a[1]=(f*sA+s*cA)*U*FY;a[2]=z*U};
 if(estRoul(h.act)){anc(J_NB,h.an[0]);anc(J_NB,h.an[1]);anc(J_NB,h.an[2]);h.an[0][0]-=1.2;h.an[2][0]+=1.2}else{anc(J_CL,h.an[0]);anc(J_NB,h.an[1]);anc(J_CR,h.an[2])}anc(J_BT,h.tip);   // r4 : en roulade la cape part d'un seul point (une seule traîne)
 const boule=estRoul(h.act)&&PF[TUCK]>.7;   // r5 : cœur de la roulade = une boule dessinée (corps rond, ceinture, kasa qui roule), sans membres
 if(boule){const cx=lerp(JX[J_HIP],JX[J_CH],.5),cy=lerp(JY[J_HIP],JY[J_CH],.5),cd=lerp(JD[J_HIP],JD[J_CH],.5);ball(cx,cy,cd,4.1*U,3.7*U,R_CPA,18);   // le corps enroulé dans la cape rouge
  seg(cx-3.9*U,cy+.6*U,cd+.8*U,cx+3.9*U,cy-.6*U,cd+.8*U,.6*U,.6*U,R_CPB,18,3)}
 // jambes : hakama charbon, bandes molletières d'os, pied sombre, semelle de braise
 if(!boule)for(const[p,k,f,t,q1,q2]of[[J_PL,J_KL,J_FL,J_TL,1,2],[J_PR,J_KR,J_FR,J_TR,24,25]]){const fz=clamp((JD[f]-JD[J_HIP])/(5*U),-1,1),sf=1+.22*fz,sk=1+.1*fz;   // r4 : pied devant plus gros, pied derrière plus petit (raccourci)
  S_(p,k,1.85,1.4*sk,R_PANT,q1);S_(k,f,1.05*sk,.9*sf,R_PANT,q2);{const a=.28,b=.86;seg(lerp(JX[k],JX[f],a),lerp(JY[k],JY[f],a),lerp(JD[k],JD[f],a),lerp(JX[k],JX[f],b),lerp(JY[k],JY[f],b),lerp(JD[k],JD[f],b),1.28*sk*U,1.12*sf*U,R_BONE,q2)}   // r6 : molletières crème courtes (genou et cheville sombres)   // r5 : bandes de tibia crème du genou à la cheville
  S_(f,t,.76*sf,.62*sf,R_STEEL,q2);
  ball(lerp(JX[f],JX[t],.5),lerp(JY[f],JY[t],.5)+.8*U*sf,lerp(JD[f],JD[t],.5)-1,1.25*U*sf,.5*U*sf,R_SOLE,3)}
if(!boule){B(J_HIP,2.6,1.9,R_PANT,26);
 // torse charbon, ceinture rouge à boucle d'or, fourreau
 S_(J_HIP,J_CH,2.35,2.45,R_BODY,4);
 ball(JX[J_WA],JY[J_WA],JD[J_WA]+1.8*U,3.15*U,1.4*U,R_RED,5);B(J_SAS,.55,.55,R_GOLD,6,2.6*U);
 if(!lame){S_(J_SA,J_SB,.55,.45,R_STEEL,7);B(J_SA,.66,.66,R_GOLD,7,.3)}   // le fourreau n'apparaît que lame rengainée
 // bras : manche charbon, avant-bras bandé d'os, main
 {const bk=lisse(-.6,-1.8,JB[J_AL*3]-JB[J_CH*3])*7*U,bk2=lisse(-1.2,-2.4,JB[J_ER*3]-JB[J_CH*3])*5*U;JD[J_EL]-=bk;JD[J_AL]-=bk;JD[J_ER]-=bk2;   // r4 : bras gauche rejeté en arrière = derrière la cape
  for(const[s,e,a]of[[J_SL,J_EL,J_AL],[J_SR,J_ER,J_AR]]){B(s,1.25,1.25,R_BODY,8);Sm(s,e,.55,.95,.9,R_BODY,9);Sm2(s,e,.5,.9,.95,R_BONE,10);S_(e,a,.95,.8,R_BONE,10);B(a,.74,.74,R_SKIN,11)}JD[J_EL]+=bk;JD[J_AL]+=bk;JD[J_ER]+=bk2}}   // r5 : avant-bras crème jusqu'au milieu du bras
 // nodachi : poignée sombre, garde d'or, lame chauffée à blanc dont la chaleur court de la garde à la pointe
 if(lame){S_(J_BH,J_AR,.42,.42,R_STEEL,12);B(J_AR,.68,.68,R_GOLD,12,.4);
  const x0=JX[J_AR],y0=JY[J_AR],d0=JD[J_AR],x1=JX[J_BT],y1=JY[J_BT],d1=JD[J_BT],N=8,pu=flo(ti*14)%11;
  for(let k=0;k<N;k++){const a=k/N,b=(k+1)/N;seg(lerp(x0,x1,a),lerp(y0,y1,a),lerp(d0,d1,a)+.5,lerp(x0,x1,b),lerp(y0,y1,b),lerp(d0,d1,b)+.5,lerp(1.15,.8,a),lerp(1.15,.8,b),R_BLADE,13,k===0?1:k===pu||k===pu-1?2:3)}}
 else{S_(J_SA,J_SH,.42,.42,R_STEEL,12);B(J_SH,.5,.5,R_GOLD,12,.2)}
 // tête dans l'ombre, col et mentonnière rouges, kasa
 if(!boule){B(J_HD,2.6,2.6,R_HOOD,14);
 {const ey=(JY[J_YL]+JY[J_YR])/2+2.2;ball(JX[J_MK],JY[J_MK],JD[J_MK],2.5*U,2.5*U,R_FACE,15,-1e9,ey);ball(JX[J_MK],JY[J_MK],JD[J_MK],2.5*U,2.5*U,R_FOUL,21,ey+1e-3,1e9)}   // bande de foulard rouge sombre sur le bas du visage
 B(J_NK,1.9,1.2,R_FOUL,21,.3);S_(J_CL,J_CR,1.05,1.05,R_RED,17)}
 {const bx=JX[J_BD],by=JY[J_BD],ax=JX[J_HA],ay=JY[J_HA],R=HATR*U*(boule?.85:1),q=min(1,hyp(ax-bx,ay-by)/(HATH*U));HATRY=R*lerp(1,.27,q);cone(bx,by,JD[J_BD]+2.7*U,R,HATRY,ax,ay,16)}
 // cape (trois lés reliés)
 const hx_=lerp(h.sx,h.x,al),hy_=lerp(h.sy,h.y,al);
 cape(h,al,hx_,hy_,ti,max(0,sA)*9+(1-abs(sA))*16);   // de face, la cape passe derrière le torse
 // composition : palettes Jour/Ombre (bascule = trame de Bayer), ombrage aux jonctions, liseré de braise
 const T0=oldOmb?TABO:TABJ,T1=omb?TABO:TABJ,fl=h.flash>0&&((h.ti*30|0)&1),cl=h.inv>0&&h.flash<=0&&!estRoul(h.act)&&G.t-h.lastHit<1&&((h.ti*20|0)&1),ob=wipe>=.5?omb:oldOmb;
 const chg=h.act==='charge'?min(1,h.chT/.8):0,out=BUFI;out.fill(0);
 for(let y=1;y<SH-1;y++)for(let x=1;x<SW-1;x++){const i=y*SW+x,c=COL[i];if(c<0)continue;MSK[i]=1;let sh=c&3;
  const d=DEP[i]+2.4,p=PRT[i];
  if((COL[i-SW]>=0&&PRT[i-SW]!==p&&DEP[i-SW]>d)||(COL[i-1]>=0&&PRT[i-1]!==p&&DEP[i-1]>d)||(COL[i+1]>=0&&PRT[i+1]!==p&&DEP[i+1]>d)||(COL[i+SW]>=0&&PRT[i+SW]!==p&&DEP[i+SW]>d))sh=sh>1?sh-2:0;
  if((c>>2)===R_BONE&&sh>2)sh=2;   // r6 : crème en 2 tons, jamais blanc pur
  if(p===18&&(c>>2)!==R_CPC&&(COL[i-1]<0||COL[i+1]<0||COL[i-SW]<0||COL[i+SW]<0))sh=0;   // r4 : bord sombre de la cape (se détache des piliers rouges)
  else if((p===1||p===2)&&(PRT[i+1]===24||PRT[i+1]===25||PRT[i-1]===24||PRT[i-1]===25)&&COL[i+1]>=0&&COL[i-1]>=0){MSK[i]=1;out[i]=OUTJ;continue}   // r4 : 1 px sombre entre les deux jambes
  const T=wipe>=1||BAYER[(x&3)+(y&3)*4]<wipe?T1:T0;
  out[i]=fl?TABW[(c&~3)+min(3,sh+1)]:(!ob||chg>.99)&&SOMBRE[c>>2]&&(COL[i-1]<0||COL[i-SW]<0)?(chg>.99&&(fr&2)?GLO[2]:RIMJ):T[(c&~3)+sh]}
 const oc=cl?0xffffffff:ob?OUTO:OUTJ,gl=fr>>1;
 for(let y=1;y<SH-1;y++)for(let x=1;x<SW-1;x++){const i=y*SW+x;if(MSK[i])continue;const a=MSK[i-1]===1,b=MSK[i+1]===1,c=MSK[i-SW]===1,d=MSK[i+SW]===1;if(!(a||b||c||d))continue;
  if((a&&PRT[i-1]===13)||(b&&PRT[i+1]===13)||(c&&PRT[i-SW]===13)||(d&&PRT[i+SW]===13)){MSK[i]=4;out[i]=!ob&&chg<=.5?BLC:GLO[chg>.5?1+((x+y+gl)&1):((x+y*3+gl)%7<1?1:0)]}else{MSK[i]=2;out[i]=oc}}
 for(let y=1;y<SH-1;y++)for(let x=1;x<SW-1;x++){const i=y*SW+x;if(MSK[i])continue;const m=max(MSK[i-1],MSK[i+1],MSK[i-SW],MSK[i+SW]);
  if(m===4&&chg>.3){MSK[i]=3;out[i]=(x+y+gl)&1?GLO[0]:GLO[2]}}
 // nodachi « toujours visible » : cœur blanc, bord de braise, contour sombre, repeints par-dessus le corps et la cape — jamais par-dessus le kasa
 if(lame){const x0=JX[J_AR],y0=JY[J_AR],x1=JX[J_BT],y1=JY[J_BT],dx=x1-x0,dy=y1-y0,L2=dx*dx+dy*dy||1,bw=TABJ[R_BLADE*4+3],bg=TABJ[R_BLADE*4+1];
  const ya=max(1,flo(min(y0,y1)-4)),yb=min(SH-2,Math.ceil(max(y0,y1)+4)),xa=max(1,flo(min(x0,x1)-4)),xb=min(SW-2,Math.ceil(max(x0,x1)+4));
  const d0=JD[J_AR]+.5,d1=JD[J_BT]+.5,rl=estRoul(h.act),LP=sqrt(L2);
  for(let ps=0;ps<2;ps++)for(let y=ya;y<=yb;y++)for(let x=xa;x<=xb;x++){const i=y*SW+x;if(PRT[i]===16&&MSK[i]===1)continue;
   const px=x+.5-x0,py=y+.5-y0,t=clamp((px*dx+py*dy)/L2,0,1),d=hyp(px-t*dx,py-t*dy),r=lerp(1.15,.8,t);
   if(!rl&&MSK[i]===1&&PRT[i]!==13&&(t<.36&&DEP[i]>lerp(d0,d1,t)+1||(t<.18&&(PRT[i]===11||PRT[i]===12)))){if(ps===0&&PRT[i]===18&&abs(d-r)<.75)out[i]=BLC;continue}   // r5 : partie cachée = liseré sombre sur la cape   // r4 : le premier tiers respecte la profondeur (passe derrière la cape de dos) ; poing et garde jamais recouverts
   if(ps===0){if(d<r&&(!ob||!(MSK[i]===1&&PRT[i]===13))){out[i]=ob?(t<.1?bg:bw):t<.08?bg:((t*LP/2.5|0)+(d<r*.5?0:1))&1?BLO:BLW;MSK[i]=1;PRT[i]=13;COL[i]=R_BLADE*4+3}}   // r6 : de jour, lame rayée orange et blanc chaud (planche B)
   else if(MSK[i]===1&&PRT[i]!==13){if(d<r+1.05)out[i]=ob?GLO[0]:BLC;else if(ob&&d<r+2.1)out[i]=OUTJ}}}
 // braises qui montent de la lame (plus nombreuses en Ombre et pendant la charge)
 if(lame){const nb=chg>0?7:ob?4:3;for(let k=0;k<nb;k++){const tt=ti*(1.1+chg)+k*.37,p=tt%1,sd=flo(tt)*7+k,t=.3+.7*hash(sd,1),x=rond(lerp(JX[J_AR],JX[J_BT],t)+(hash(sd,2)-.5)*6+sin(p*9+k)*1.5),y=rond(lerp(JY[J_AR],JY[J_BT],t)-2-p*12);
   if(x>0&&y>0&&x<SW-1&&y<SH-1){const i=y*SW+x;if(!MSK[i])out[i]=BRA[p<.35?0:p<.7?1:2]}}}
 // souffle visible (essoufflé) : bouffées de vapeur en pixels pleins, par paliers
 if(h.ess>.35&&!h.act){const p=(ti*1.625)%1;if(p<.5){const fx=cos(A),fy=sin(A)*FY,d=3+p*16,cx=JX[J_MK]+fx*(d+2*U),cy=JY[J_MK]+fy*d-p*7+1.5*U,r=p<.18?1:p<.34?1.6:2,c=hx(p<.18?'ffffff':p<.34?'f2e8dc':'d2c4b4');
  for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++){if(x*x+y*y>r*r+.3)continue;const X=rond(cx+x),Y=rond(cy+y);if(X<1||Y<1||X>=SW-1||Y>=SH-1)continue;const k=Y*SW+X;if(!MSK[k]||MSK[k]===3)out[k]=c}}}
 // arc de la lame
 if(h.act&&ACTS[h.act].arc&&lame)arcLame(out,h,ACTS[h.act],clamp(lerp(h.sat,h.actT,al)/ACTS[h.act].d,0,1),A);
 // point de touche (là où passent les balles : poitrine) : petit joyau d'or OPAQUE, seulement quand le rideau se resserre
 if(h.pdense>.6){const c0=SOY-BZ,jd=hx('2a1408'),jg=hx('ffd86a');for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++){const d=abs(x)+abs(y);if(d<=2&&PRT[(c0+y)*SW+SOX+x]!==16)out[(c0+y)*SW+SOX+x]=d===0?0xffffffff:d===1?jg:jd}}
 // œil de braise et masque, peints en dernier
 NEYE=0;{const hw=A+PF[HYAW],fv=sin(hw),gx=cos(hw);   // r6 : visage de la planche B dans toutes les vues sauf le dos — œil de braise 2×1 + 1 px de lueur, tourné vers le regard, bandeau rouge 2 px sous l'œil
 if(fv>-.3&&!boule&&abs(PF[FALL])<.7&&!(estRoul(h.act)&&PF[TUCK]>.4)&&abs(PF[ROLS])<.3){
  const vis=k=>MSK[k]===1&&(PRT[k]===14||PRT[k]===15||PRT[k]===21),visB=k=>vis(k)||(MSK[k]===1&&(PRT[k]===17||PRT[k]===4)),up=JY[J_HA]<JY[J_BD]-4,sg=gx>=0?1:-1,f=hash(fr,7);
  let x0=rond(JX[J_HD]+gx*2.6*U*.5)-(sg<0?1:0),ex=-1,ey=-1;let y0=max(4,rond(min(JY[J_HA],JY[J_BD])));{const xc=rond(JX[J_HD]);while(y0<SH-8&&!(MSK[y0*SW+xc]===1&&PRT[y0*SW+xc]!==16&&PRT[y0*SW+xc]!==13)&&y0<JY[J_HD]+4*U)y0++}y0+=1;   // sous le bord du kasa
  for(let dy=0;dy<=5&&ex<0;dy++)for(let s=0;s<=4&&ex<0;s++){const x=x0-sg*s,y=y0+dy;if(x>3&&y>3&&x<SW-5&&y<SH-6&&vis(y*SW+x)&&vis(y*SW+x+1)){ex=x;ey=y}}
  if(ex>=0){const T=ob?TABO:TABJ,put=(x,y,c,e)=>{const k=y*SW+x;if(e?vis(k):visB(k)){out[k]=c;if(e&&NEYE<40)EYEPX[NEYE++]=k}};
   if(!fl){const bx=rond(JX[J_HD]+gx*1.2*U);for(let dx=-6;dx<=6;dx++){put(bx+dx,ey+2,T[R_RED*4+2],0);put(bx+dx,ey+3,T[R_RED*4+1],0)}}   // bandeau rouge du masque
   const lead=sg>0?ex+1:ex,back=sg>0?ex:ex+1;
   if(h.bl>0){put(ex,ey,EYE1,1);put(ex+1,ey,EYE1,1)}
   else{put(lead,ey,f<.15?EYE2:EYE3,1);put(back,ey,EYE2,1);
    if(abs(gx)<.45){put(ex,ey+1,EYE1,1);put(ex+1,ey+1,EYE1,1)}else put(back-sg,ey,EYE1,1);   // lueur : dessous de face, derrière de profil
    if(ob&&f<.5)put(lead+sg,ey,EYE0,1)}}}}
 return out}
// derrière un pilier : silhouette plate (aplat sombre, liseré de braise, œil et lame gardés clairs) — jamais de corps translucide
function silhouette(h){if(!h.cv2){h.cv2=mkCv(SW,SH);h.cx2=h.cv2.getContext('2d');h.im2=h.cx2.createImageData(SW,SH);h.d2=new Uint32Array(h.im2.data.buffer)}
 const d=h.d2,rim=OUTO;for(let i=0;i<NPX;i++){const m=MSK[i];d[i]=m===1?(PRT[i]===13?BUFI[i]:SILH):m===2||m===4?rim:0}
 for(let y=1;y<SH-1;y++)for(let x=1;x<SW-1;x++){const i=y*SW+x;if(MSK[i]===1&&PRT[i]!==13&&(MSK[i-1]!==1||MSK[i+1]!==1||MSK[i-SW]!==1||MSK[i+SW]!==1))d[i]=rim}
 for(let k=0;k<NEYE;k++)d[EYEPX[k]]=BUFI[EYEPX[k]];h.cx2.putImageData(h.im2,0,0)}
function silRim(h){if(!h.cv3){h.cv3=mkCv(SW,SH);h.cx3=h.cv3.getContext('2d');h.im3=h.cx3.createImageData(SW,SH);h.d3=new Uint32Array(h.im3.data.buffer)}const d=h.d3;for(let i=0;i<NPX;i++){const m=MSK[i];d[i]=m===2||m===4?OUTO:0}for(let k=0;k<NEYE;k++)d[EYEPX[k]]=BUFI[EYEPX[k]];h.cx3.putImageData(h.im3,0,0)}
function heroImg(h){if(!h.img){h.cv=mkCv(SW,SH);h.cx=h.cv.getContext('2d');h.img=h.cx.createImageData(SW,SH)}return h.img}
const G={t:0,n:0,h:null,cam:{x:0,y:0,px:0,py:0,tlx:0,tly:0},touches:0,coupes:0,hs:0,shk:0,gust:0,gT:11};
const SPEED=135,SPRINT=1.42;
const estRoul=a=>a==='roul'||a==='roulAr'||a==='roulLat'||a==='roulPl',estMort=a=>!!a&&ACTS[a].mort===1;
function libre(h){const a=h.act;if(!a)return true;const D=ACTS[a];return D.lib!==undefined&&h.actT/h.actD>=D.lib}
const DW=128,DH=128,DOX=64,DOY=116,DN=DW*DH;
const DDEP=new Float32Array(DN),DCOL=new Int16Array(DN),DPRT=new Uint8Array(DN),DMSK=new Uint8Array(DN),DOUT=new Uint32Array(DN);
const TDEP=new Float32Array(DN),TCOL=new Int16Array(DN),TPRT=new Uint8Array(DN);
let dX0=0,dX1=DW-1,dY0=0,dY1=DH-1,rX0=0,rX1=DW-1,rY0=0,rY1=DH-1;
const D_GLA=27,D_VFEU=25,D_IND=26,D_TOFU=0,D_CORNE=1,D_BOUCHE=2,D_DENT=3,D_LANGUE=4,D_PAP=5,D_BOIS=6,D_OR=7,D_PEB=8,D_RAY=9,D_PEAU=10,D_CHAIR=11,D_VENTRE=12,D_BRONZE=13,D_FER=14,D_NOIR=15,D_BLANC=16,D_ROUGE=17,D_MANT=18,D_SANG=19,D_FEU=20,D_CYAN=21,D_VERT=22,D_OEILR=23,D_CENDRE=24;
const DRAMP=[
 '6e6c68 9a968c c2bdb0 dcd8cc|4e5a70 76849c a0aec4 c6d2e4',   // tofu (gris-beige froid en Jour, gris-bleu en Ombre) (crème ; chair pâle en Ombre)
 '4a4234 847a62 bcb094 e6dcc0|4a3c2c 7e6c4e b29a72 dcc69a',   // cornes (os)
 '14040a 2a0812 44101c 621a28|120208 280610 420c1a 641426',   // bouche
 'a49c8a ccc4b0 e8e2d2 fffcf2|a89a78 ccbc96 e8dab8 fff2d4',   // dents, os
 '5a0c28 96183a d8304a f86a6a|5a0c28 96183a d8304a f86a6a',   // langue
 '726a62 9e968a c4bcac dcd4c4|8e7a76 b8a09a d8c4b8 f0e0d4',   // papier washi gris-crème du lampion
 '2a1a10 4a3020 6e4a2c 94683c|1e100c 3a2218 5a3624 7a4c30',   // bois
 '44445a 76768e aeaec4 e6e6f4|44445a 76768e aeaec4 e6e6f4',   // argent (couronne de Gérard, étoiles) : l'or est au héros
 '1e0e36 361a5e 522a86 7646b2|2c1446 4a2474 6c38a2 9662d0',   // toile du pébroc
 '321048 52206e 7a3aa0 a468cc|3e1654 662c86 8c4cb8 b880e0',   // rayures du pébroc
 '5e3424 8e5236 c07e54 e4a876|5a2a2e 884044 b06262 d48c86',   // peau (jambe)
 '361a1e 623034 8e5048 b87664|4a3426 7a5a44 a8866a d0b08e',   // chair du goulu (ocre pâle en Ombre)
 '7e5244 a87a62 cca284 e8c6a4|8a6e52 b4967a d8bc9c f0dcc0',   // ventre
 '1e302a 34524a 507a6a 7aa48e|1c2a26 304840 4c6c5e 6e9280',   // bronze vert-de-gris
 '100c14 201824 342834 504058|100c14 201824 342834 504058',   // fer
 '0a0a0e 141418 1e1e26 2c2c36|0a0a0e 141418 1e1e26 2c2c36',   // noir
 'b8b0a8 d8d0c8 f2eee6 ffffff|c8b8a8 e0d0c4 f4eae0 fffaf4',   // blanc de l'œil
 '4a0810 8c1418 d42a24 ff5a3a|4a0810 8c1418 d42a24 ff5a3a',   // rouge (couronne d'élite)
 '2e0822 4e1238 761c52 9c2c6c|2e0822 4e1238 761c52 9c2c6c',   // manteau de Gérard (lie-de-vin)
 '2e0206 5a0810 8e121c c42030|2e0206 5a0810 8e121c c42030',   // sang
 'c8401a f0701e ffa030 ffe28a|c8401a f0701e ffa030 ffe28a',   // feu
 '8a7aa8 d0c4f0 f2eeff ffffff|8a7aa8 d0c4f0 f2eeff ffffff',   // lueur de menace (blanc chauffé), jamais le cyan des balles
 '9a7ab0 dcc0f4 f6e8ff ffffff|9a7ab0 dcc0f4 f6e8ff ffffff',   // lueur de menace bis (blanc rosé), jamais le vert des balles
 '6a0a3a d01868 ff5a9a ffe0ec|6a0a3a d01868 ff5a9a ffe0ec',   // œil allumé (Ombre) : rose démoniaque, pas la braise du héros
 '1a1414 2e2624 4a3e3a 6a5e58|1a1414 2e2624 4a3e3a 6a5e58',  // cendre
 '4a1478 7a2cb8 a85ce8 dcaaff|4a1478 7a2cb8 a85ce8 dcaaff',   // flamme violette du lampion
 '141038 241c5e 362c88 4c40ac|1c1446 2c2270 3e3498 5a4cbc',  // indigo (rayures du lampion, corps de l'élite)
 '4a4630 76704c a49c70 c8c09a|4a4630 76704c a49c70 c8c09a'];  // glaire éteinte (goitre, bosse, ventre du goulu cracheur) : jamais le chartreuse vif des balles
const NDR=DRAMP.length,DTJ=new Uint32Array(NDR*4),DTO=new Uint32Array(NDR*4),DTW=new Uint32Array(NDR*4);
DRAMP.forEach((s,r)=>{const[a,b]=s.split('|');a.split(' ').forEach((c,i)=>{DTJ[r*4+i]=hx(c);DTW[r*4+i]=hx(i>=2?'ffffff':i===1?'ffd8d0':'ff9a8a')});b.split(' ').forEach((c,i)=>DTO[r*4+i]=hx(c))});
const DOUTJ=hx('1a1024'),DOUTO=hx('e2c2b0');   // contour : sombre en Jour ; os-chair pâle en Ombre (le héros a le liseré de braise, les démons le liseré de chair)
function dReset(){for(let y=rY0;y<=rY1;y++){const o=y*DW;DDEP.fill(-1e9,o+rX0,o+rX1+1);DCOL.fill(-1,o+rX0,o+rX1+1);DPRT.fill(0,o+rX0,o+rX1+1);DMSK.fill(0,o+rX0,o+rX1+1);DOUT.fill(0,o+rX0,o+rX1+1)}dX0=DW;dX1=-1;dY0=DH;dY1=-1}
function dbb(x0,x1,y0,y1){if(x0<dX0)dX0=x0;if(x1>dX1)dX1=x1;if(y0<dY0)dY0=y0;if(y1>dY1)dY1=y1}
function dBall(cx,cy,cd,rx,ry,r,pt,fs){if(rx<.3||ry<.3)return;const x0=max(1,flo(cx-rx)),x1=min(DW-2,Math.ceil(cx+rx)),y0=max(1,flo(cy-ry)),y1=min(DH-2,Math.ceil(cy+ry)),rz=min(rx,ry),r4=r*4;let any=0;
 for(let y=y0;y<=y1;y++){const ny=(y+.5-cy)/ry,ny2=ny*ny;if(ny2>=1)continue;
  for(let x=x0;x<=x1;x++){const nx=(x+.5-cx)/rx,q=nx*nx+ny2;if(q>=1)continue;const nz=sqrt(1-q),d=cd+nz*rz,i=y*DW+x;if(d<=DDEP[i])continue;DDEP[i]=d;DCOL[i]=r4+(fs===undefined?shade(nx,ny,nz):fs);DPRT[i]=pt;any=1}}
 if(any)dbb(x0,x1,y0,y1)}
function dSeg(ax,ay,ad,bx,by,bd,ra,rb,r,pt,fs){const R=max(ra,rb),x0=max(1,flo(min(ax,bx)-R)),x1=min(DW-2,Math.ceil(max(ax,bx)+R)),y0=max(1,flo(min(ay,by)-R)),y1=min(DH-2,Math.ceil(max(ay,by)+R));
 const dx=bx-ax,dy=by-ay,L2=dx*dx+dy*dy||1e-6,r4=r*4;let any=0;
 for(let y=y0;y<=y1;y++){const py=y+.5-ay;
  for(let x=x0;x<=x1;x++){const px=x+.5-ax;let t=(px*dx+py*dy)/L2;t=t<0?0:t>1?1:t;const ex=px-t*dx,ey=py-t*dy,rr_=ra+(rb-ra)*t,q=(ex*ex+ey*ey)/(rr_*rr_);if(q>=1)continue;
   const nz=sqrt(1-q),d=ad+(bd-ad)*t+nz*rr_,i=y*DW+x;if(d<=DDEP[i])continue;DDEP[i]=d;DCOL[i]=r4+(fs!==undefined?fs:shade(ex/rr_,ey/rr_,nz));DPRT[i]=pt;any=1}}
 if(any)dbb(x0,x1,y0,y1)}
const XS=new Float32Array(32);
function dPoly(P,cd,r,fs,pt){let a=1e9,b=-1e9,c=1e9,e=-1e9;const n=P.length>>1;for(let k=0;k<n;k++){const x=P[2*k],y=P[2*k+1];if(x<a)a=x;if(x>b)b=x;if(y<c)c=y;if(y>e)e=y}
 const x0=max(1,flo(a)),x1=min(DW-2,Math.ceil(b)),y0=max(1,flo(c)),y1=min(DH-2,Math.ceil(e)),v=r*4+fs;let any=0;
 for(let y=y0;y<=y1;y++){const py=y+.5;let m=0;
  for(let k=0,j=n-1;k<n;j=k++){const yi=P[2*k+1],yj=P[2*j+1];if((yi>py)!==(yj>py)&&m<32)XS[m++]=P[2*k]+(py-yi)/(yj-yi)*(P[2*j]-P[2*k])}
  if(m<2)continue;for(let p=1;p<m;p++){const t=XS[p];let q=p-1;while(q>=0&&XS[q]>t){XS[q+1]=XS[q];q--}XS[q+1]=t}
  for(let s=0;s+1<m;s+=2){const xa=max(x0,Math.ceil(XS[s]-.5)),xb=min(x1,flo(XS[s+1]-.5));for(let x=xa;x<=xb;x++){const i=y*DW+x;if(cd<=DDEP[i])continue;DDEP[i]=cd;DCOL[i]=v;DPRT[i]=pt;any=1}}}
 if(any)dbb(x0,x1,y0,y1)}
// tour de révolution vertical (cloche, ombrelle du pébroc) : rf(k) donne le rayon de la ligne k (0 en haut, 1 en bas) ; sk = inclinaison ; nst rayures qui tournent avec rot
function dLathe(cx,yt,H,cd,rf,sk,r1,r2,nst,rot,pt){const y0=max(1,flo(yt)),y1=min(DH-2,Math.ceil(yt+H));let bx0=DW,bx1=-1,any=0;
 for(let y=y0;y<=y1;y++){const k=(y+.5-yt)/H;if(k<0||k>1)continue;const r=rf(k);if(r<.45)continue;const xc=cx+sk*(y+.5-yt),xa=max(1,flo(xc-r)),xb=min(DW-2,Math.ceil(xc+r));if(xa<bx0)bx0=xa;if(xb>bx1)bx1=xb;
  for(let x=xa;x<=xb;x++){const nx=(x+.5-xc)/r;if(nx*nx>=1)continue;const nz=sqrt(1-nx*nx),d=cd+nz*r,i=y*DW+x;if(d<=DDEP[i])continue;
   let rp=r1;if(nst){const th=Math.asin(nx)+rot;rp=(flo(th/TAU*nst+1000)&1)?r2:r1}DDEP[i]=d;DCOL[i]=rp*4+shade(nx,(k-.55)*.9,nz);DPRT[i]=pt;any=1}}
 if(any)dbb(bx0,bx1,y0,y1)}
// détails peints sur le corps (yeux, bouche, veines) : même profondeur que le corps, couleur fixe, partie 99 (pas d'ombrage de jonction)
function dDot(x,y,r,s){x=flo(x);y=flo(y);if(x<1||y<1||x>=DW-1||y>=DH-1)return;const i=y*DW+x;if(DCOL[i]<0)return;DCOL[i]=r*4+s;DPRT[i]=99}
function dDotF(x,y,r,s,d){x=flo(x);y=flo(y);if(x<1||y<1||x>=DW-1||y>=DH-1)return;const i=y*DW+x;if(DCOL[i]<0){DDEP[i]=d===undefined?60:d;dbb(x,x,y,y)}DCOL[i]=r*4+s;DPRT[i]=99}
function dRect(x,y,w,h,r,s,f){for(let j=0;j<h;j++)for(let i=0;i<w;i++)(f?dDotF:dDot)(x+i,y+j,r,s)}
// œil : mode n normal, a fâché, x mort, p panique ; Jour = blanc à pupille, Ombre = braise allumée qui vacille ; lk = regard (-1..1)
function dOeil(x,y,big,lk,omb,mode,f){x=flo(x);y=flo(y);const P=f?dDotF:dDot;
 if(mode==='x'){P(x-1,y-1,D_NOIR,0);P(x+1,y-1,D_NOIR,0);P(x,y,D_NOIR,0);P(x-1,y+1,D_NOIR,0);P(x+1,y+1,D_NOIR,0);return}
 const fr=hash(G.n,x*7+y);
 if(omb){for(let j=0;j<=big;j++)for(let i=0;i<=big;i++)P(x+i,y+j,D_OEILR,(i+j===0||fr<.25&&i===big)?3:2);P(x+(lk>0?big+1:-1),y+big,D_OEILR,fr<.5?1:0);if(mode==='a')for(let i=-1;i<=big+1;i++)P(x+i,y-1-(i>big/2?1:0)*(lk>=0?0:1),D_NOIR,0);return}
 for(let j=0;j<=big;j++)for(let i=0;i<=big;i++)P(x+i,y+j,D_BLANC,3);
 if(mode==='p'){P(x+(fr<.5?0:big),y,D_NOIR,0)}else{const px=x+(lk>.3?big:lk<-.3?0:(big>>1)+(fr<.08?1:0)),py=y+(big>1?1:big);P(px,py,D_NOIR,0);if(big>1)P(px,py-1,D_NOIR,0)}
 if(mode==='a'){for(let i=-1;i<=big+1;i++)P(x+i,y-1-(i<(big>>1)?0:1),D_NOIR,0)}}
// composition : ombrage aux jonctions, palettes Jour/Ombre/éclair blanc, contour 1 px
const LRIM=hx('f4ecd8'),DRIM=[hx('8a4cd8'),hx('e0589a'),hx('4a52c0'),hx('e8a08a'),hx('d8b060'),hx('f4ecd8'),hx('d8d8ec')]   /* 08/12 : un liseré par famille — tofu violet, lampion rose, pébroc indigo, goulu chair, cloche laiton, élite ivoire, Gérard argent (avant : trois violets) */;let RIMC=0;
let FLRIM=0;
function dCompose(omb,fl,lrim){const T=fl?DTW:omb?DTO:DTJ,OC=FLRIM?0xffffffff:omb?DOUTO:DOUTJ;if(dX1<0)return;
 const x0=max(1,dX0),x1=min(DW-2,dX1),y0=max(1,dY0),y1=min(DH-2,dY1);
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*DW+x,c=DCOL[i];if(c<0)continue;DMSK[i]=1;let sh=c&3;const d=DDEP[i]+2,p=DPRT[i];
  if(p!==99&&((DCOL[i-DW]>=0&&DPRT[i-DW]!==p&&DPRT[i-DW]!==99&&DDEP[i-DW]>d)||(DCOL[i-1]>=0&&DPRT[i-1]!==p&&DPRT[i-1]!==99&&DDEP[i-1]>d)||(DCOL[i+1]>=0&&DPRT[i+1]!==p&&DPRT[i+1]!==99&&DDEP[i+1]>d)||(DCOL[i+DW]>=0&&DPRT[i+DW]!==p&&DPRT[i+DW]!==99&&DDEP[i+DW]>d)))sh=sh>1?sh-2:0;
  DOUT[i]=T[(c&~3)+sh]}
 const a0=max(1,x0-1),a1=min(DW-2,x1+1),b0=max(1,y0-1),b1=min(DH-2,y1+1);
 for(let y=b0;y<=b1;y++)for(let x=a0;x<=a1;x++){const i=y*DW+x;if(DMSK[i])continue;if(DMSK[i-1]===1||DMSK[i+1]===1||DMSK[i-DW]===1||DMSK[i+DW]===1){DMSK[i]=2;DOUT[i]=OC}}
 if(!fl&&RIMC)for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*DW+x;if(DMSK[i]===1&&DPRT[i]!==99&&(lrim?(DMSK[i-1]===2||DMSK[i+1]===2||DMSK[i-DW]===2):(DMSK[i-1]===2||DMSK[i-DW]===2)))DOUT[i]=lrim?LRIM:RIMC}
 dX0=a0;dX1=a1;dY0=b0;dY1=b1}
// mort : la lame coupe le démon en deux le long d'une droite ; les deux moitiés s'écartent, la coupe saigne
function dCut(cx,cy,ang,o1x,o1y,o2x,o2y,saigne){if(dX1<0)return;const nx=-sin(ang),ny=cos(ang),x0=dX0,x1=dX1,y0=dY0,y1=dY1;
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*DW+x;TCOL[i]=DCOL[i];TDEP[i]=DDEP[i];TPRT[i]=DPRT[i];DCOL[i]=-1;DDEP[i]=-1e9;DPRT[i]=0}
 const r1=rond(o1x),s1=rond(o1y),r2=rond(o2x),s2=rond(o2y);let bx0=DW,bx1=-1,by0=DH,by1=-1;
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*DW+x,c=TCOL[i];if(c<0)continue;const s=(x+.5-cx)*nx+(y+.5-cy)*ny,a=s>0,X=x+(a?r1:r2),Y=y+(a?s1:s2);if(X<1||Y<1||X>=DW-1||Y>=DH-1)continue;
  const j=Y*DW+X;if(TDEP[i]<=DDEP[j])continue;DDEP[j]=TDEP[i];DPRT[j]=TPRT[i];DCOL[j]=abs(s)<1.2&&saigne?D_SANG*4+2:abs(s)<2.6&&saigne&&hash(x,y)<.6?D_SANG*4+1:c;
  if(X<bx0)bx0=X;if(X>bx1)bx1=X;if(Y<by0)by0=Y;if(Y>by1)by1=Y}
 dX0=bx0;dX1=bx1;dY0=by0;dY1=by1}

// ---------- atlas : une case de 128×128 par démon affiché ; une seule mise à jour de la texture par image
const ATN=8,ATW=ATN*DW,ATH=8*DH,ATMAX=ATN*8,ATC=mkCv(ATW,ATH),ATX=ATC.getContext('2d'),ATI=ATX.createImageData(ATW,ATH),AT32=new Uint32Array(ATI.data.buffer);let ATU=0;const AOC=mkCv(ATW,ATH),AOX=AOC.getContext('2d'),AOI=AOX.createImageData(ATW,ATH),AO32=new Uint32Array(AOI.data.buffer);
const BL={yoff:0,clip:DH,diss:0,sh:0,xo:0,ysq:1,ex:0,ecx:DOX,ecy:DOY-20,ol:0},LASTBB=[0,0,0,0];
function blReset(){BL.yoff=0;BL.clip=DH;BL.diss=0;BL.sh=0;BL.xo=0;BL.ysq=1;BL.ex=0;BL.ol=0}
function dBlit(slot,flip){const sx=(slot%ATN)*DW,sy=flo(slot/ATN)*DH;for(let y=0;y<DH;y++){AT32.fill(0,(sy+y)*ATW+sx,(sy+y)*ATW+sx+DW);if(BL.ol)AO32.fill(0,(sy+y)*ATW+sx,(sy+y)*ATW+sx+DW)}
 rX0=max(0,dX0-1);rX1=min(DW-1,dX1+1);rY0=max(0,dY0-1);rY1=min(DH-1,dY1+1);if(dX1<0){rX0=rX1=rY0=rY1=0;LASTBB[0]=LASTBB[2]=0;LASTBB[1]=LASTBB[3]=-1;return}
 let b0=DW,b1=-1,c0=DH,c1=-1;
 for(let y=dY0;y<=dY1;y++)for(let x=dX0;x<=dX1;x++){const v=DOUT[y*DW+x];if(!v)continue;if(BL.diss>0&&BAYER[(x&3)+(y&3)*4]<BL.diss)continue;
  let X=x,Y=y;if(BL.ysq!==1)Y=DOY-(DOY-y)*BL.ysq;
  if(BL.ex>0){const j=.5+hash(x>>1,y>>1);X+=(x-BL.ecx)*BL.ex*j;Y+=(y-BL.ecy)*BL.ex*j+BL.ex*BL.ex*14}
  X=rond(X+BL.xo+BL.sh*(DOY-y));Y=rond(Y+BL.yoff);if(X<0||X>=DW||Y<0||Y>=DH||Y>BL.clip)continue;
  AT32[(sy+Y)*ATW+sx+(flip?DW-1-X:X)]=v;if(BL.ol&&DMSK[y*DW+x]===2)AO32[(sy+Y)*ATW+sx+(flip?DW-1-X:X)]=v;if(X<b0)b0=X;if(X>b1)b1=X;if(Y<c0)c0=Y;if(Y>c1)c1=Y}
 LASTBB[0]=b0;LASTBB[1]=b1;LASTBB[2]=c0;LASTBB[3]=c1}
function demRect(d,al){const x=rond(lerp(d.px,d.x,al)),y=rond(lerp(d.py,d.y,al)),z=rond(lerp(d.pz,d.z,al)),b=d.bb,L=x-(d.face<0?DW-1-DOX:DOX),T=y-DOY-z;
 return d.face<0?[L+DW-1-b[1],T+b[2],L+DW-b[0],T+b[3]+1]:[L+b[0],T+b[2],L+b[1]+1,T+b[3]+1]}

// ---------- les espèces
const DTY=[
 {nom:'TOFU MAUDIT',pv:8,r:8,h:26,part:10},
 {nom:'LAMPION',pv:20,r:9,h:42,part:11},
 {nom:'PÉBROC',pv:30,r:9,h:56,part:12},
 {nom:'GOULU',pv:70,r:16,h:44,part:13},
 {nom:'CLOCHE',pv:60,r:12,h:50,part:14},
 {nom:"LAMPION D'ÉLITE",pv:150,r:17,h:44,part:11,elite:1,sc:1.9},
 {nom:'GÉRARD, ROI DES TOFUS',pv:300,r:20,h:32,part:10,mini:1,sc:2.4}];
function prmDem(d,al){const P=PRM;P.tt=G.t+al*STEP+d.seed;P.q=d.T?clamp(1-(d.t-al*STEP)/d.T,0,1):0;P.hit=d.hitT>0?clamp(d.hitT/.24,0,1):0;P.mv=d.mv;P.af=d.af+al*STEP;P.blesse=d.pv<d.pvM*.5;return P}
const PRM={tt:0,q:0,hit:0,mv:0,af:0,omb:0,blesse:false,st:''};
// morts propres à chaque espèce : tofu coupé en dés, lampions qui brûlent et se froissent, ombrelle retournée qui bascule,
// goulu qui éclate, cloche fendue en deux (sans sang), Gérard décapité (le haut glisse et tombe)
const MORTK=['des','brule','retourne','eclate','fend','brule','decapite'];   // goulu cracheur : 'vide' (il se vide en glaire)
function brule(k,H){const yb=DOY-k*H*1.7;for(let y=dY0;y<=dY1;y++)for(let x=dX0;x<=dX1;x++){const i=y*DW+x;if(DCOL[i]<0)continue;const e=yb+(hash(x,7)-.5)*6;
 if(y>e+3)DCOL[i]=D_CENDRE*4+(hash(x,y)<.5?1:2);else if(y>e-1)DCOL[i]=(hash(x+G.n,y)<.6?D_VFEU*4+3:D_VFEU*4+2);DPRT[i]=99}}
function rasterDem(d,al,omb,slot){dReset();blReset();const P=prmDem(d,al),mort=d.st==='mort';P.omb=omb;P.st=mort?(d.mortStP||'marche'):d.st;if(!mort)d.mortStP=d.st;P.mort=mort?d.mortT:-1;
 if(mort&&d.mortT>.1)P.hit=0;
 DRAW[d.ty](d,P);
 const gros=d.ty>=3,flv=d.flash>0||(mort&&d.mortT<.1),fl=flv&&!gros;FLRIM=flv&&gros&&!d.chev?1:0;const H=DTY[d.ty].h*d.sc,cx=DOX,cy=DOY-H*.45,sd=(d.hdx*d.face>=0?1:-1);
 if(P.hit>.25&&!mort)for(let k=0;k<6;k++){dDot(cx+sd*(2+hash(k,d.seed|0)*8)*d.sc,cy-H*.2+hash(k+5,G.n>>3)*H*.5,D_SANG,k&1?3:2)}   // éclaboussure du coup
 if(mort&&d.mortT>=.1){const k=d.mortT-.1,m=d.ty===3&&d.var==='crache'?'vide':MORTK[d.ty];
  if(m==='vide'){for(let y=dY0;y<=dY1;y++)for(let x=dX0;x<=dX1;x++){const i=y*DW+x;if(DCOL[i]>=0&&hash(x,y*5)<k*1.6)DCOL[i]=D_GLA*4+(DCOL[i]&3)}BL.ysq=1-.78*lisse(.08,.75,k);BL.sh=.12*sin(k*24)*(1-k);BL.diss=clamp((d.mortT-.82)/.23,0,1)}
  if(m==='des'){const o=min(1,k*5)*(2.5+d.sc*2),f=lisse(0,.6,k)*(2+d.sc*1.5);dCut(cx,cy,PI/2+.12,-o,f*.3,o,f*.3,true);dCut(cx,cy-1,.08,0,f*.2,o*.4,-o*.5+f*1.6,true);BL.diss=clamp((d.mortT-.65)/.4,0,1)}
  else if(m==='brule'){brule(k,H);BL.ysq=1-.6*lisse(.2,.85,k);BL.sh=.08*sin(k*30)*(1-k);BL.diss=clamp((d.mortT-.78)/.27,0,1)}
  else if(m==='retourne'){BL.sh=sd*1.1*lisse(.12,.7,k);BL.ysq=1-.25*lisse(.3,.8,k);BL.diss=clamp((d.mortT-.72)/.33,0,1)}
  else if(m==='eclate'){if(k>.14){const o=lisse(.14,.5,k)*13,f=lisse(.2,.8,k)**2*10;dCut(cx,cy,0,0,o*.6+f,0,-o*.8+f*.5,true);dCut(cx,cy,PI/3,-o*.9,f*.3,o*.9,f*.3,true);dCut(cx,cy,2*PI/3,o*.7,f*.4,-o*.7,f*.4,true)}else BL.xo=(G.n&1?1:-1)*2;BL.diss=clamp((d.mortT-.68)/.37,0,1)}
  else if(m==='fend'){const o=lisse(0,.45,k)*5,f=lisse(.15,.7,k)*5;dCut(cx,cy,PI/2,-o,f,o,f,false);BL.sh=0;BL.diss=clamp((d.mortT-.72)/.33,0,1)}
  else if(m==='decapite'){const o=lisse(0,.65,k);dCut(cx,DOY-H*.55,0,0,0,sd*o*26,o*o*20,true);BL.diss=clamp((d.mortT-.72)/.33,0,1)}}
 if(d.st==='nait'){const q=clamp(1-(d.t-al*STEP)/d.T,0,1);BL.yoff=rond((1-lisse(.2,1,q))*H*.95);BL.clip=DOY+1;BL.sh=sin(q*22)*.06*(1-q)}
 if(d.st==='marche'&&P.mv>.25&&!mort){BL.sh=.07;BL.yoff=-rond(abs(sin(P.af*(d.ty===6?4:d.ty===0?8:7)))*(d.ty===0?6:2)*(d.ty>=5?1.5:1))}
 else if((d.st==='marche'||d.st==='sonne')&&!mort){const br=.5+.5*sin(P.tt*5.7);BL.ysq=1-2.2*br/H;BL.sh=.035*sin(P.tt*1.9)}   // souffle : 2 px sur ~1,1 s
 if(d.st==='ant'&&d.ty!==4)BL.sh=.07*sin((d.T-d.t)*17)*d.sc/(d.sc>1?1.6:1);
 if(P.hit>0&&!mort){BL.sh=.22*P.hit*sd;BL.xo=rond(2.5*d.sc*P.hit*sd);BL.ysq=1-.22*sin(P.hit*PI)}
 BL.ol=d.noye||d.chev?1:0;RIMC=DRIM[d.ty];
 if(d.ty===0&&d.st==='marche'&&P.mv<.25)BL.yoff=-rond(Math.pow(max(0,sin(P.tt*2.4)),8)*3);
 dCompose(omb,fl,d.ty===5);dBlit(slot,d.face<0);const b=d.bb;b[0]=LASTBB[0];b[1]=LASTBB[1];b[2]=LASTBB[2];b[3]=LASTBB[3]}
// regard : -1 (derrière) … 1 (devant), selon la position du héros
function regard(d){const h=G.h;if(!h||d.fixe)return sin(G.t*.9+d.seed)*.9;const dx=(h.x-d.x)*d.face;return clamp(dx/40,-1,1)}

const DRAW=[drTofu,drLamp,drPeb,drGoulu,drCloche,drLamp,drTofu];
// TOFU (et Gérard, ×2,4) : cube de tofu à cornes vu de trois quarts
function drTofu(d,P){const s=d.sc,omb=P.omb,roi=d.ty===6;let sq=.1*sin(P.tt*3.2),shv=0,ey='n',jmp=0;
 if(P.st==='marche'&&P.mv>.25){const a=sin(P.af*(roi?4:8));sq=a>0?-.16*a:.26*(-a)}
 if(P.st==='ant'){sq=.12+.42*lisse(0,.6,P.q);shv=P.q>.25?((G.n>>1)&1?1:-1)*(P.q>.7?1:.5)*min(2,s):0;ey='a'}
 if(P.st==='tir'){sq=-.32+.5*P.q*P.q;ey='a';jmp=1}
 if(d.land>0)sq=max(sq,.45*d.land/(roi?.28:.16));
 if(P.hit>0){sq=.34*sin(P.hit*13)*P.hit;ey='x'}
 const w=16*s*(1+sq*.35),hg=15*s*(1-sq*.45),sk=5*s,lg=(jmp?4:3)*s;
 const xb=DOX+shv-w/2-sk*.35,yb=DOY-lg,yt=yb-hg,x1=xb+w,sy=sk*.6;
 // pattes
 const pl=jmp?2*s:P.mv>.25?abs(sin(P.af*(roi?4:8)))*1.5*s:0;
 dSeg(xb+w*.28,yb-1,4,xb+w*.24-pl*.5,DOY-.5,4,1.5*s,1.3*s,D_NOIR,3);dSeg(x1-w*.2,yb-1,1,x1-w*.16+pl*.5,DOY-.5+(jmp?-s:0),1,1.4*s,1.2*s,D_NOIR,3);
 // manteau royal derrière (Gérard)
 if(roi){const fl=sin(P.tt*2.3)*2,cp=P.st==='tir'?-6:0;dPoly([xb+2,yt+3,xb-9-fl+cp,yb+1,xb+w*.55,yb+2,xb+w*.5,yt+2],2,D_MANT,1,7);dPoly([xb-9-fl+cp,yb+1,xb+w*.55,yb+2,xb+w*.5,yb-2,xb-6-fl+cp,yb-3],2.5,D_BLANC,2,7)}
 // le cube : face avant, côté, dessus
 dPoly([xb,yb,x1,yb,x1,yt,xb,yt],10,D_TOFU,2,1);dPoly([x1,yb,x1+sk,yb-sy,x1+sk,yt-sy,x1,yt],9,D_TOFU,1,1);dPoly([xb,yt,x1,yt,x1+sk,yt-sy,xb+sk,yt-sy],9,D_TOFU,3,1);
 // pores, veines (Ombre), arêtes douces
 for(let y=dY0;y<=dY1;y++)for(let x=dX0;x<=dX1;x++){const i=y*DW+x;if(DPRT[i]!==1)continue;const lx=flo(x-xb),ly=flo(y-yt+sy+2);const hs=hash(lx,ly);
  if(hs<.06)DCOL[i]=D_TOFU*4+max(0,(DCOL[i]&3)-1);
  if(omb&&!roi&&vnoise(lx*.23+d.seed,ly*.23)>.72&&vnoise(lx*.23+d.seed,ly*.23)<.75)DCOL[i]=D_SANG*4+2}
 // cornes (plus longues et recourbées en Ombre)
 const hk=(omb?1.45:1)*s,wob=sin(P.tt*3.3)*1.3*min(s,1.6);
 const hr=roi?1.45:s;dSeg(xb+3*s,yt-1,9,xb+1*s-wob,yt-6*hk,9,1.9*hr,1*hr,D_CORNE,4);dSeg(xb+1*s-wob,yt-6*hk,9,xb+2.6*s-wob,yt-9*hk,9,1*hr,.45*hr,D_CORNE,4);
 dSeg(x1+sk-2.5*s,yt-sy,8,x1+sk+1*s+wob,yt-sy-6*hk,8,1.9*hr,1*hr,D_CORNE,4);dSeg(x1+sk+1*s+wob,yt-sy-6*hk,8,x1+sk-.4*s+wob,yt-sy-9*hk,8,1*hr,.45*hr,D_CORNE,4);
 // couronne d'or (Gérard)
 if(roi){const cx=xb+w*.5+sk*.5,cy=yt-sy*.5-1,bw=w*.36,gl=(G.n>>2)&1;dPoly([cx-bw,cy,cx+bw,cy,cx+bw,cy-5,cx-bw,cy-5],11,D_OR,2,8);for(let k=-1;k<=1;k++){const px=cx+k*bw*.8;dPoly([px-3,cy-5,px+3,cy-5,px,cy-12-(k?0:2)],11,D_OR,3,8)}
  dRect(cx-1,cy-4,2,2,D_ROUGE,P.st==='ant'&&gl?3:2);dRect(cx-bw+3,cy-3,2,1,D_ROUGE,2);dRect(cx+bw-4,cy-3,2,1,D_ROUGE,2);if(P.st==='ant'&&gl){dDotF(cx,cy-15,D_BLANC,3);dDotF(cx-1,cy-14,D_OR,3);dDotF(cx+1,cy-14,D_OR,3)}
  // sceptre : une baguette surmontée d'un petit tofu doré
  const scx=x1+sk+3,scy=yb-hg*.3,lev=P.st==='ant'?-6*P.q:P.st==='tir'?-8:sin(P.tt*1.7);dSeg(x1+sk-2,yb-hg*.35,12,scx+2,scy-18+lev,12,1.1,1.1,D_BOIS,9);dBall(scx+2,scy-21+lev,12,3,3,D_OR,9)}
 // visage
 const fx=xb+w*.6,fy=yt+hg*.36,lk=regard(d),big=1;
 for(let y=dY0;y<=dY1;y++)for(let x=dX0;x<=dX1;x++){const i=y*DW+x,p=DPRT[i];if(p===1&&(DCOL[i]&3)===2){if(y>yb-hg*.22)DCOL[i]=D_TOFU*4+1;else if(y<=yt+.5)DCOL[i]=D_TOFU*4+3}
  if(roi&&p===4&&((y+flo(x*.3))%4===0))DCOL[i]=D_CORNE*4+max(0,(DCOL[i]&3)-1);if(roi&&p===7&&(DCOL[i]>>2)===D_MANT&&((x+flo(y*.5))%5===0))DCOL[i]=D_MANT*4;if(roi&&p===7&&(DCOL[i]>>2)===D_BLANC&&hash(x,y)<.12)DCOL[i]=D_NOIR*4}
 if(ey==='x'){dOeil(fx-4*s,fy,1,0,omb,'x');dOeil(fx+3*s,fy,1,0,omb,'x')}
 else if(P.st==='marche'&&(P.tt%2.6)<.13){for(let i=0;i<=big+1;i++){dDot(fx-4.5*s+i,fy+big,D_NOIR,0);dDot(fx+2.5*s+i,fy+big-.5,D_NOIR,0)}}
 else{const ex=P.st==='ant'?'a':ey;dOeil(fx-4.5*s,fy,big,lk,omb||(P.st==='ant'&&P.q>.55),ex);dOeil(fx+2.5*s,fy-.5,big,lk,omb||(P.st==='ant'&&P.q>.55),ex)}
 const my=flo(fy+4.2*s);
 if(roi){for(let i=-9;i<=9;i++){if(abs(i)<1)continue;dDot(fx-1+i,my-1-(abs(i)>6?1:0)-(abs(i)>8?1:0),D_NOIR,abs(i)>7?0:1)}for(const sg of[-1,1]){dDot(fx-1+sg*9,my-4,D_NOIR,0);dDot(fx-1+sg*8,my-4,D_NOIR,0)}   // moustache d'un pixel, pointes relevées
  for(const sg of[-1,1]){const ex_=fx+(sg<0?-4.5*s:2.5*s);dDot(ex_+2,fy-2,D_NOIR,0);dDot(ex_+1,fy-2,D_NOIR,0)}}
 if(omb||P.st==='ant'||P.st==='tir'){const mw=flo((omb?4.5:3)*s);for(let i=-mw;i<=mw;i++){dDot(fx-1+i,my,D_BOUCHE,0);dDot(fx-1+i,my+1,D_BOUCHE,1);if(omb&&(i&1))dDot(fx-1+i,my,D_DENT,3);if(omb&&i%3===0)dDot(fx-1+i,my+2,D_DENT,2)}
  if(omb&&hash(flo(P.tt*3),d.seed|0)<.5)dDot(fx-1+mw-1,my+2+((G.n>>3)&1),D_SANG,3)}
 else dRect(fx-1.5,my,3,1,D_BOUCHE,0);
 if(P.blesse)for(let k=0;k<5;k++)dDot(xb+hash(k,d.seed|0)*w,yt+hash(k+3,d.seed|0)*hg,D_SANG,k&1?2:1);
 if(P.st==='ant'&&P.q>.3&&hash(G.n,9)<.5)dDotF(xb-2-hash(G.n,3)*3,yt+2+hash(G.n,4)*4,D_BLANC,2,1)}   // gouttes d'effort
// LAMPION (et tireur d'élite ×1,9) : lanterne de papier qui flotte, un grand œil, une gueule déchirée qui s'allume
function drLamp(d,P){const s=d.sc,omb=P.omb,el=d.ty===5;let inf=0,shk=0,rec=0,mo=.28,glow=0;
 const bob=sin(P.tt*3.3)*1.4*s;
 if(P.st==='ant'){inf=lisse(0,1,P.q);shk=P.q>.35?((G.n>>1)&1?1:-1)*s*.8:0;mo=.25+.35*P.q;glow=P.q}
 if(P.st==='tir'){rec=-3.5*s*(1-P.q);mo=1-.4*P.q;glow=1-P.q*.7}
 if(P.hit>0)shk=sin(P.hit*20)*2*s;
 const hop=P.mv>.25?abs(sin(P.af*7))*3*s:0;
 const rx=(el?7.6:10+2.5*inf)*s+(el?inf*2:0),ry=(el?13.5:11.5+1.2*inf)*s,cx=DOX+shk+rec,cy=DOY-13*s-ry+bob-hop;
 // pieds qui pendent
 const sw=sin(P.tt*5)*s;dSeg(cx-3*s,cy+ry,-1,cx-4*s+sw,cy+ry+4*s,-1,.6*s,.6*s,D_BOIS,5,1);dSeg(cx+3*s,cy+ry,-1,cx+3*s-sw,cy+ry+4.5*s,-1,.6*s,.6*s,D_BOIS,5,1);
 dBall(cx-4*s+sw,cy+ry+5*s,-1,2.1*s,1.4*s,D_BOIS,5);dBall(cx+3*s-sw,cy+ry+5.5*s,1,2.1*s,1.4*s,D_BOIS,5);
 // corps
 dBall(cx,cy,0,rx,ry,el?D_IND:D_PAP,1);
 // côtes de papier, lumière intérieure qui vacille à chaque image, déchirures en Ombre
 const fl=.6+.4*hash(G.n,d.seed|0);
 for(let y=dY0;y<=dY1;y++)for(let x=dX0;x<=dX1;x++){const i=y*DW+x;if(DPRT[i]!==1)continue;const lx=x+.5-cx,ly=y+.5-cy,e=(lx/rx)**2+(ly/ry)**2;
  const v=(ly+lx*lx*.03/s+200)%(3.6*s),PB=el?D_IND:D_PAP;if(v<1)DCOL[i]=el?D_PAP*4+(e<.3?2:1):D_IND*4+(e<.3?2:1);else{DCOL[i]=PB*4+(DCOL[i]&3);if(e<.08*fl+.04*glow)DCOL[i]=D_VFEU*4+3;else if(e<.24*fl+.05*glow)DCOL[i]=PB*4+3}
  if(omb&&vnoise(lx*.35/s+d.seed,ly*.35/s)>(el?.86:.74))DCOL[i]=D_VFEU*4+(e<.4?2:1)}
 // chapeaux de bois
 dBall(cx,cy-ry+1.2*s,rx*.4,rx*.55,2.5*s,D_BOIS,2);dBall(cx,cy+ry-1.2*s,rx*.4,rx*.5,2.3*s,D_BOIS,2);
 // corne (deux pour l'élite)
 {const mw=sin(P.tt*4.1)*1.6;dSeg(cx+2*s,cy-ry-.5*s,3,cx+4.5*s+mw,cy-ry-6*s,2,1.6*s,.5*s,D_DENT,6)}
 // gland d'or
 const ts=sin(P.tt*2.6)*2*s;dSeg(cx,cy+ry+1*s,3,cx+ts,cy+ry+6*s,3,.8*s,.8*s,D_IND,7,2);dBall(cx+ts,cy+ry+7.5*s,3,1.6*s,1.5*s,D_IND,7);
 if(el)for(const sg of[-1,1]){const t2=sin(P.tt*2.2+sg)*2;dSeg(cx+sg*rx*.9,cy-ry*.35,2,cx+sg*(rx+4)+t2,cy+ry*.25,2,1.1,1.1,D_ROUGE,7,1);dBall(cx+sg*(rx+4)+t2,cy+ry*.25+3,2,2.4,3.2,D_ROUGE,7)}   // élite : deux glands rouges latéraux
 // couronne rouge de l'élite
 if(el){const yc=cy-ry-1.5*s,bw=6*s,gl=P.st==='ant'&&((G.n>>2)&1);dPoly([cx-bw,yc,cx+bw,yc,cx+bw,yc-3*s,cx-bw,yc-3*s],14,D_ROUGE,gl?3:2,8);
  for(let k=-1;k<=1;k++){const px=cx+k*bw*.75;dPoly([px-2*s,yc-3*s,px+2*s,yc-3*s,px,yc-(k?6.5:8)*s],14,D_ROUGE,gl?3:k<0?2:3,8)}dRect(cx-1,yc-2*s,2,2,D_BLANC,3);dRect(cx-bw+2,yc-2*s,2,1,D_BLANC,2);dRect(cx+bw-3,yc-2*s,2,1,D_BLANC,2)}
 // gueule déchirée : intérieur sombre, langue de flamme ; la MENACE l'allume du cyan de ses perles
 const mx=cx+4.5*s,my=cy+4*s,mw=5.2*s,mh=max(1,mo*7*s);
 for(let y=flo(my-mh);y<=Math.ceil(my+mh);y++)for(let x=flo(mx-mw);x<=Math.ceil(mx+mw);x++){const u=(x+.5-mx)/mw,v=(y+.5-my)/mh;if(u*u+v*v>=1)continue;
  const dent=(abs(v)>.45)&&(((x+(v<0?0:1))&1)===0)&&abs(u)<.85;const i=y*DW+x;if(i<0||DCOL[i]<0)continue;
  if(dent)DCOL[i]=(el?D_PAP:D_DENT)*4+3;else{const h_=hash(x*3+G.n,y);if(glow>0&&u*u+v*v<.45+.5*glow&&h_<.35+.6*glow)DCOL[i]=D_CYAN*4+(u*u+v*v<.25*glow?3:h_<.5?2:1);else if(v>.1&&h_<.6)DCOL[i]=D_VFEU*4+(v>.5?1:2);else DCOL[i]=D_BOUCHE*4+(v<-.2?0:1)}DPRT[i]=99}
 // le grand œil
 const lk=regard(d),ex=cx+3*s,ey=cy-4*s;
 if(P.hit>0)dOeil(ex,ey,1,0,omb,'x');
 else if(omb){const r=2.6*s;for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){if(x*x+y*y>r*r)continue;const sl=abs(x-lk*1.2)<.9*s;dDot(ex+x,ey+y*.8,sl?D_OEILR:D_BLANC,sl?(hash(G.n,x)<.3?3:2):abs(y)>r*.6?1:2)}}
 else{const r=2.6*s,bl=(P.tt%3.7)<.12;for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){if(x*x+y*y>r*r)continue;dDot(ex+x,ey+y,bl?D_PAP:D_BLANC,bl?1:y<-r*.5?2:3)}
  if(!bl){const px=ex+lk*1.3*s,py=ey+(P.st==='ant'?0:.5*s);dBall(px,py,40,1.2*s,(P.st==='ant'?1.6:1.3)*s,D_NOIR,99,0);dDot(px-.5*s,py-.8*s,D_BLANC,3)}
  if(P.st==='ant')for(let i=-2;i<=2;i++)dDot(ex+i*s,ey-r-1-(i>0?1:0)*s*.5,D_NOIR,0)}}
// PÉBROC : ombrelle borgne à une jambe, la langue pendante ; elle s'ouvre et tourne pour tirer
function drPeb(d,P){const omb=P.omb;let ouv=0,wob=0;
 if(P.st==='ant')ouv=lisse(0,.85,P.q);if(P.st==='tir')ouv=1;if(P.st==='marche'||P.st==='sonne')ouv=0;const inv=P.mort>=.1;if(inv)ouv=1;
 if(P.hit>0)wob=sin(P.hit*18)*2;
 const hop=P.mv>.25?max(0,sin(P.af*6))*5:0,kn=P.mv>.25?max(0,-sin(P.af*6))*2.5:P.st==='ant'?P.q*2:0;
 const fy=DOY-hop,by=fy-13+kn*.6;
 // jambe (genou, poils), socque
 dSeg(DOX,by,2,DOX+1.5+kn,fy-6.5,2,1.9,1.6,D_PEAU,3);dSeg(DOX+1.5+kn,fy-6.5,2,DOX,fy-2.3,2,1.6,1.4,D_PEAU,3);
 if(omb)for(let k=0;k<3;k++)dDot(DOX-1+k,by+3+k*2,D_SANG,1);else for(let k=0;k<3;k++)dDot(DOX+(k&1),by+2+k*2,D_PEAU,0);
 dPoly([DOX-4,fy-.5,DOX+5,fy-.5,DOX+5,fy-2.2,DOX-4,fy-2.2],4,D_BOIS,2,4);dRect(DOX-3,fy-.5,2,1,D_BOIS,0,1);dRect(DOX+2,fy-.5,2,1,D_BOIS,0,1);
 // ombrelle : fermée (fuseau rayé) → ouverte (dôme qui tourne)
 const R=lerp(8.5,25,ouv),H=lerp(40,15,ouv),top=by-H-lerp(-1,9,ouv)+(P.st==='marche'?sin(P.tt*3)*.6:0);
 if(ouv>.12)dSeg(DOX,by+1,0,DOX,top+H*.5,0,1,1,D_BOIS,5);
const profN=k=>{const fe=k<.78?.32+.68*Math.pow(k/.78,.75):1-(k-.78)/.22*.62,ou=sqrt(max(0,k*(2-k)))*(k>.9?1-(k-.9)*1.5:1);return R*lerp(fe,ou,ouv)};
 const prof=inv?(k=>R*sqrt(max(0,1-k*k))*(k<.15?.8+k*1.3:1)):profN;
 dLathe(DOX+wob,top+(inv?4:0),H,0,prof,wob*.04,D_PEB,D_RAY,8,d.rot+P.tt*.0,1);
 if(inv)for(let y=dY0;y<=dY1;y++)for(let x=dX0;x<=dX1;x++){const i=y*DW+x;if(DPRT[i]===1&&hash(x,y*3)<min(.5,P.mort*.6))DCOL[i]=-1}   // toile déchirée
 dSeg(DOX+wob*.2,top+1,2,DOX+wob*.4,top-5,2,1,.6,D_BOIS,6);
 // bord qui s'allume en vert (MENACE : ses anneaux sont sombres)
 if(P.st==='ant'&&ouv>.3){const yr=flo(top+H-1);for(let x=dX0;x<=dX1;x++)for(let y=yr-1;y<=yr+1;y++){const i=y*DW+x;if(DPRT[i]===1&&hash(x+G.n,y)<.35+.6*P.q)DCOL[i]=D_VERT*4+((x+G.n)&1?1:2)}}
 // l'œil unique et la langue
 const lk=regard(d),ex=DOX+2+ouv*2+wob,ey=top+H*lerp(.42,.5,ouv);
 if(P.hit>0||inv)dOeil(ex-1,ey,1,0,omb,'x');
 else{const r=lerp(3.2,4.2,ouv);for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){if(x*x+y*y>r*r)continue;const rim=x*x+y*y>(r-1)*(r-1);dDot(ex+x,ey+y,rim?D_NOIR:omb?D_DENT:D_BLANC,rim?1:omb?1:y<-r*.4?2:3)}
  if(omb)for(let k=0;k<3;k++)dDot(ex-r+1+hash(k,9)*(2*r-2),ey-1+k,D_SANG,2);
  const px=ex+lk*1.5,py=ey+(P.st==='ant'?-.5:.5),bl=(P.tt%4.1)<.1;if(bl)for(let x=-r+1;x<r;x++)dDot(ex+x,ey,D_NOIR,0);
  else{dRect(px-1,py-1,2,2,omb?D_OEILR:D_NOIR,omb?(hash(G.n,2)<.4?3:2):0);if(!omb)dDot(px-1,py-1,D_BLANC,3)}
  if(P.st==='ant'&&!bl)for(let i=-3;i<=3;i++)dDot(ex+i,ey-r-1+(i<0?0:1),D_NOIR,0)}
 const tl=lerp(9,7,ouv)+(P.st==='tir'?3:0),tw=sin(P.tt*4.5)*2+(P.st==='tir'?sin(P.tt*30)*2:0),tx0=ex,ty0=ey+lerp(5,6,ouv);
 dSeg(tx0,ty0,30,tx0+1+tw*.4,ty0+tl*.55,30,1.6,1.4,D_LANGUE,9);dSeg(tx0+1+tw*.4,ty0+tl*.55,30,tx0+2+tw,ty0+tl,30,1.4,1.1,D_LANGUE,9);
 if(omb)dDotF(tx0+2+tw,ty0+tl+2+((G.n>>2)&1),D_SANG,3,30)}
// GOULU : gros glouton de chair, gueule énorme, petits yeux ; charge annoncée, ou crachat vert
function drGoulu(d,P){const omb=P.omb;let lean=0,open=.16,puff=0,sq=.04*sin(P.tt*2.4),lspd=7,stun=0;
 if(P.st==='ant'&&d.mode==='charge'){lean=-7*lisse(0,.6,P.q);open=.18+.55*P.q;sq=.24*P.q}
 if(P.st==='tir'&&d.mode==='charge'){lean=4;open=.75+.1*sin(P.tt*31);lspd=19}
 if(P.st==='ant'&&d.mode==='crache'){puff=lisse(0,1,P.q);open=.04;sq=-.22*puff}
 if(P.mort>=.1){puff=min(1,(P.mort-.1)*6);open=.6}
 if(P.st==='tir'&&d.mode==='crache'){open=1-P.q*.5;lean=-1.5}
 if(P.st==='sonne'){stun=1;open=.35;sq=.1*sin(P.tt*9)}
 if(P.hit>0){sq=.18*sin(P.hit*15)*P.hit;open=.5}
 const walk=P.mv>.25||(P.st==='tir'&&d.mode==='charge')?1:P.st==='ant'&&d.mode==='charge'?.4:0,lt=P.af*lspd,rx=21+puff*8,ry=17*(1-sq),cx=DOX+lean,cy=DOY-5-ry-puff*3;
 // jambes (arrière, avant) et griffes
 const gratte=P.st==='ant'&&d.mode==='charge';for(const[k,dz]of[[0,-8],[1,8]]){const ph=lt+k*PI,fx=cx-3+(k?6:-6)+(gratte&&k?4+sin(P.tt*22)*3:sin(ph)*5*walk),fz=gratte&&k?3+abs(sin(P.tt*22))*3:max(0,cos(ph))*3*walk;dSeg(cx+(k?5:-7),cy+ry*.6,dz,fx,DOY-2-fz,dz,4,3.3,D_CHAIR,3);dBall(fx+1.5,DOY-1.6-fz,dz,4,1.8,D_CHAIR,3);
  for(let c=0;c<3;c++)dDotF(fx+3+c,DOY-1-fz+(c&1),D_DENT,2,dz+5)}
 // corps et ventre
 const crach=d.var==='crache';
 if(crach){dBall(cx-7,cy-ry+3,-6,8,7,D_CHAIR,5);for(let k=0;k<3;k++){const hx_=cx-10+k*3,hy_=cy-ry-1+(k===1?-1:0);dDotF(hx_,hy_,D_BOUCHE,0,20);dDotF(hx_,hy_+1+((P.tt*2+k)%1.5>1?1:0),D_GLA,2,20)}}
 if(crach)for(let k=0;k<3;k++){const bx=cx-14+k*6,hh=(k===1?12:8)+sin(P.tt*3+k)*.8;dSeg(bx,cy-ry+5,-4,bx-1,cy-ry+3-hh,-4,2.7,2.2,D_CHAIR,5);dBall(bx-1,cy-ry+2-hh,-4,3,2.3,D_GLA,6)}   // 08/12 : trois cheminées dorsales — le cracheur se reconnaît en silhouette noire
 dBall(cx,cy,0,rx,ry,D_CHAIR,1);dBall(cx+6,cy+4,ry*.55,rx*.62,ry*.66,crach?D_GLA:D_VENTRE,2);
 if(crach){const gs=1+.08*sin(P.tt*3);dBall(cx+12,cy+ry*.62,ry*.75,6.5*gs+puff*2,5*gs+puff*2,D_GLA,6)}   // goitre de glaire sous la gueule
 else{const hw=sin(P.tt*2.3)*.6;for(const sg of[-1,1]){const bx=cx+6+sg*5,by=cy-ry+4;dSeg(bx,by,ry*.6,bx+sg*3+2,by-5+hw,ry*.6,2.2,1.6,D_CORNE,6);dSeg(bx+sg*3+2,by-5+hw,ry*.6,bx+sg*5+5,by-2+hw,ry*.6,1.6,.8,D_CORNE,6)}dBall(cx+9,cy-ry+5,ry*.7,5,2.2,D_CORNE,6)}   // chargeur : cornes de bélier, front osseux
if(puff>.2){dBall(cx+15,cy+2,ry*.7,6*puff,5*puff,D_CHAIR,2);dBall(cx+2,cy+3,ry*.9,5*puff,4.5*puff,D_CHAIR,2)}   // joues gonflées
 // bras courts
 const ar=sin(P.tt*4)*1.5+(stun?sin(P.tt*14)*3:0);dSeg(cx+3,cy-1,22,cx+12,cy+5+ar,24,2.8,2.2,D_CHAIR,4);dSeg(cx-6,cy,-12,cx-15,cy+5-ar,-12,2.6,2,D_CHAIR,4);
 // veines et sang en Ombre ; taches de sang quand il est blessé
 if(omb||P.blesse)for(let y=dY0;y<=dY1;y++)for(let x=dX0;x<=dX1;x++){const i=y*DW+x;if(DPRT[i]!==1&&DPRT[i]!==2)continue;const lx=x-cx+d.seed,ly=y-cy;const v=vnoise(lx*.2,ly*.2);if(omb&&v>.7&&v<.735)DCOL[i]=D_SANG*4+2;if(P.blesse&&hash(flo(lx/2),flo(ly/2))<.05)DCOL[i]=D_SANG*4+1}
 // détails d'un pixel (même densité que le héros) : grain de peau, plis du ventre, nombril, reflet
 for(let y=dY0;y<=dY1;y++)for(let x=dX0;x<=dX1;x++){const i=y*DW+x,p=DPRT[i];if(p!==1&&p!==2)continue;const lx=x-cx,ly=y-cy,sh=DCOL[i]&3,R_=DCOL[i]>>2;
  if(p===1&&hash(x*7+(d.seed|0),y*3)<.045&&sh>0)DCOL[i]=R_*4+sh-1;
  if(p===2&&(ly===8||ly===11)&&abs(lx-6)<rx*.45)DCOL[i]=R_*4+max(0,sh-1);
  if(p===1&&abs(hyp(lx+rx*.55,ly+ry*.1)-6)<.5&&ly>-4&&ly<6)DCOL[i]=R_*4+max(0,sh-1);
  if(p===1&&lx>-rx*.62&&lx<-rx*.45&&ly>-ry*.62&&ly<-ry*.45)DCOL[i]=R_*4+3}
 dDot(cx+7,cy+13,D_CHAIR,0);dDot(cx+8,cy+13,D_CHAIR,1);
 // la gueule
 const mx=cx+10,my=cy+3,mw=10,mh=1+open*9;
 for(let y=flo(my-mh-1);y<=Math.ceil(my+mh+1);y++)for(let x=flo(mx-mw);x<=Math.ceil(mx+mw);x++){const i=y*DW+x;if(i<0||DCOL[i]<0)continue;const u=(x+.5-mx)/mw,v=(y+.5-my)/mh,e=u*u+v*v;if(e>=1)continue;
  const tooth=(v<-.55&&((x&1)===0||omb)&&abs(u)<.9)||(v>.6&&((x&1)===1)&&abs(u)<.85);const hs=hash(x*5+G.n,y);
  DCOL[i]=tooth?D_DENT*4+(v<0?3:2):(puff>0||P.st==='tir'&&d.mode==='crache')&&e<.6&&hs<.3+.6*max(puff,1-P.q)?D_VERT*4+(e<.2?3:2):v>.35?D_LANGUE*4+(v>.6?1:2):D_BOUCHE*4+(v<-.2?0:1);DPRT[i]=99}
 if(puff>.3)for(let k=0;k<3;k++)dDotF(mx+mw-1+k,my+(k&1),D_VERT,hash(G.n,k)<.5?2:1,40);   // la lueur suinte par le coin des lèvres
 if(open<.5&&!puff)for(let k=0;k<2;k++){const dy=((P.tt*1.3+k*.5)%1)*6;dDotF(mx+mw-2,my+mh+dy,D_DENT,1,40)}   // bave
 if(omb&&open>.3)for(let k=0;k<2;k++)dDotF(mx+mw-3+k*2,my+mh+1+((G.n>>2)+k&1),D_SANG,3,40);
 // yeux : deux petits (quatre en Ombre), fâchés pendant la menace
 const lk=regard(d),md=stun||P.hit>0?'x':P.st==='ant'||P.st==='tir'?'a':'n',et=cy-ry+5;
 if(md==='n'&&(P.tt%3.3)<.12){for(let i=0;i<3;i++){dDot(cx+4+i,et+1,D_NOIR,0);dDot(cx+10+i,et+2,D_NOIR,0)}}else{dOeil(cx+4,et,1,lk,omb,md);dOeil(cx+10,et+1,1,lk,omb,md)}if(omb){dOeil(cx-1,et+2,0,lk,omb,md);dOeil(cx+14,et+4,0,lk,omb,md)}
 if(stun)for(let k=0;k<3;k++){const a=P.tt*6+k*TAU/3;dDotF(cx+4+cos(a)*9,cy-ry-4+sin(a)*2.5,D_OR,3);dDotF(cx+5+cos(a)*9,cy-ry-4+sin(a)*2.5,D_OR,2)}}
// CLOCHE : cloche de bronze sur pattes, deux fentes d'yeux, battant en guise de langue ; tourelle
function drCloche(d,P){const omb=P.omb;let sw=sin(P.tt*2.2)*.075+(d.tick>0?.03*sin(d.tick*60):0),vib=0,rim=0;
 if(P.st==='ant'){sw=-.32*lisse(0,.8,P.q)+(P.q>.6?sin(P.tt*40)*.02:0);rim=P.q}
 if(P.st==='tir'){sw=d.mode==='spirale'?sin(P.tt*9)*.13:.36*(1-P.q)*cos(P.q*9);rim=d.mode==='spirale'?0:1-P.q}
 if(P.hit>0)vib=(G.n&1?1:-1)*P.hit*1.5;
 const H=31,yT=DOY-6-H,cx=DOX+vib,prof=k=>6.2+8.6*Math.pow(k,1.55)+(k>.84?3.4*((k-.84)/.16)**2:0);
 // pattes
 const wk=P.mv>.25?sin(P.af*8)*2:0;dSeg(cx-6,DOY-6,2,cx-7+wk,DOY-1,2,1.6,1.6,D_FER,3);dSeg(cx+6,DOY-6,2,cx+7-wk,DOY-1,2,1.6,1.6,D_FER,3);
 dBall(cx-7+wk,DOY-1,2,2.2,1.2,D_FER,3);dBall(cx+7-wk,DOY-1,2,2.2,1.2,D_FER,3);
 // intérieur et battant, puis la cloche (inclinée par le balancement)
 const bx=cx+sw*H,clap=-sw*20+sin(P.tt*3)*.8;
 dBall(bx,yT+H,-4,prof(1)-1.5,3,D_FER,3,0);dBall(bx+clap,yT+H+2,4,2.6,2.6,D_FER,4);
 dLathe(cx,yT,H,0,prof,sw,D_BRONZE,D_BRONZE,0,0,1);
 // anneaux décoratifs, inscriptions, fissures quand elle est blessée
 for(let y=dY0;y<=dY1;y++){const k=(y+.5-yT)/H;if(k<0||k>1)continue;const band=abs(k-.22)<.035||abs(k-.8)<.03;for(let x=dX0;x<=dX1;x++){const i=y*DW+x;if(DPRT[i]!==1)continue;
  if(band)DCOL[i]=D_BRONZE*4+max(0,(DCOL[i]&3)-1);else if(k>.3&&k<.72&&hash(x,y)<.05)DCOL[i]=D_BRONZE*4+1;
  if(P.blesse&&abs(x-(cx+sw*(y-yT)-3+sin(y*.9)*2))<.6&&k>.25)DCOL[i]=D_FER*4}}
 // couronne de suspension
 for(let a=0;a<6;a++){const a0=PI+a/6*PI,a1=PI+(a+1)/6*PI;dSeg(cx+sw*-3+cos(a0)*4,yT-1+sin(a0)*4,1,cx+sw*-3+cos(a1)*4,yT-1+sin(a1)*4,1,1.2,1.2,D_BRONZE,2)}
 // bord qui s'allume en vert pendant la MENACE (anneau sombre) ; étincelle cyan à chaque tir de spirale (tirs clairs)
 const yl=flo(yT+H-1);if(rim>0)for(let y=yl-1;y<=yl+1;y++)for(let x=dX0;x<=dX1;x++){const i=y*DW+x;if(DPRT[i]===1&&hash(x+G.n,y)<.3+.7*rim)DCOL[i]=(P.st==='tir'?D_BLANC:d.mode==='spirale'?D_CYAN:D_VERT)*4+((x+G.n)&1?2:1)}
 if(d.tick>0)for(let k=0;k<3;k++)dDotF(bx+(k-1)*2,yT+H+3+(k&1),D_CYAN,k===1?3:2,20);
 // visage : deux yeux en amande allumés, sourcils pendant la menace, bouche grognon
 const ey=flo(yT+H*.44),lk=regard(d),ec=cx+sw*H*.44,bl=(P.tt%4.3)<.12;
 for(const s of[-1,1]){const x0=flo(ec+s*5-2);for(let i=0;i<5;i++)for(let j=0;j<3;j++){if((i===0||i===4)&&j!==1)continue;dDot(x0+i,ey+j,D_NOIR,0)}
  if(P.hit>0){dDot(x0+1,ey,D_BLANC,3);dDot(x0+3,ey+2,D_BLANC,3);dDot(x0+2,ey+1,D_BLANC,3)}else if(bl){for(let i=1;i<4;i++)dDot(x0+i,ey+1,D_BRONZE,3)}else{const px=x0+(lk>.3?2:lk<-.3?1:2)-(s<0&&lk>.3?0:0);const C=omb?D_OEILR:D_OR;dDot(px,ey+1,C,3);dDot(px+1,ey+1,C,omb&&hash(G.n,s+5)<.3?3:2);dDot(px,ey,C,2)}
  if(P.st==='ant'||P.st==='tir')for(let i=-1;i<6;i++)dDot(x0+i,ey-2+(s>0?(i>2?1:0):(i<2?1:0)),D_NOIR,0)}
 {const my=ey+6,mech=P.st==='ant'||P.st==='tir',ow=mech?3:1;for(let i=-4;i<=4;i++){for(let j=0;j<ow;j++)dDot(ec+i,my+j,D_BOUCHE,j?1:0);if((omb||mech)&&(i&1))dDot(ec+i,my,D_DENT,3);if(mech&&!(i&1))dDot(ec+i,my+ow-1,D_DENT,2)}if(mech){dDot(ec-5,my+1,D_NOIR,0);dDot(ec+5,my+1,D_NOIR,0)}else{dDot(ec-5,my-1,D_NOIR,0);dDot(ec+5,my-1,D_NOIR,0)}}}

// ---------- marques de MENACE au sol (pixels pleins, dans le monde) : couleur = danger (cyan/vert = ses tirs, rouge = contact)
// marques de menace : leur propre famille de couleurs (jamais le cyan/vert exact des balles) — tir = cœur rose pâle cerné de rose vif ; contact = cœur clair cerné de rouge sang
// r3 : plus de rose (c'est l'anneau du héros) : tir = cœur blanc cerné de rouge sang ; contact = cœur rouge sang cerné de noir

// ====================================================================
// COLLE (08/12/2026) : le jeu pilote la trame. Rien ici ne touche à la simulation : pas de rnd()/rv() du jeu,
// les horloges G.t / G.n ci-dessus sont locales à ce module (le « G » du jeu est masqué dans cette portée).
// ====================================================================
const HPX=70;let KW=34/HPX,KS=HPX/34;   // px du monde par px de trame (héros de 70 px de trame = PHP px du monde), et l'inverse
function regle(php){KW=php/HPX;KS=1/KW}
// ---------- héros : animations du jeu (ANIMS, 10-heros.js) → actions de la trame. t:1 = durée propre, sinon calée sur celle du jeu
const MAPA={roulade:{a:'roul'},ruee:{a:'roulPl'},saut:{a:'bascC'},katana1:{a:'k1'},katana2:{a:'k2'},katana3:{a:'k3'},fouet:{a:'k4'},fouetRetour:{a:'k5'},moulinet:{a:'kCh2'},
 etoiles:{a:'shu'},eventail:{a:'shuRev'},lancerCourse:{a:'shu'},sulfateuse:{a:'charge'},sulfChauffe:{a:'charge'},bascule:{a:'basc'},basculeJ:{a:'basc'},basculeO:{a:'basc'},contreJour:{a:'parOK'},
 bombe:{a:'kCh2'},furie:{a:'prov6'},touche:{a:'touche'},toucheLourd:{a:'toucheGen'},coffre:{a:'vict',t:1},brandit:{a:'vict',t:1},niveau:{a:'vict3',t:1},victoire:{a:'vict',t:1},victoire2:{a:'vict4',t:1},
 mort1:{a:'mort',t:1},mort2:{a:'mortAv',t:1},mort3:{a:'mortVr',t:1},mort4:{a:'mort',t:1},arret:{a:'frein'},demiTour:{a:'pivot'},plouf:{a:'mortAv',t:1},ramasse:{fx:'rec'},atterrit:{fx:'rec'}};
const INP0={mx:0,my:0,tir:false};
function rNouveau(h){const r=nouveauHeros(h.x*KS,h.y*KS);r.inplace=false;r.wipe=r.swp=1;r.omb=h.omb|0;r.wDe=r.omb;r.a=r.sa=(h.dir||0)*PI/4;r.mvA=r.a;r.aim=r.a;
 r.gAn='';r.gAf=0;r.kd=1;r.drv=0;r.T=-1;r.pvL=h.pv;r.u32=null;r.gt=0;r.gn=0;r.chT=0;return r}
function rAnim(r,h,an){const m=MAPA[an];
 if(!m||m.fx){if(r.act&&r.drv){r.act='';r.actT=0}if(m)effet(r,m.fx);return}
 const A=ANIMS[an],D=ACTS[m.a];action(r,m.a);r.drv=1;r.kd=m.t||!A?1:D.d/max(.12,an==='roulade'||an==='ruee'||an==='saut'?.34:A.n/A.fps);
 if(m.a==='charge')r.chT=0;if(an==='roulade'||an==='ruee'){const l=hyp(h.rdx,h.rdy);if(l>.01){r.rdx=h.rdx/l;r.rdy=h.rdy/l}}
 if(m.a==='pivot'){const I=h.inp||INP0;r.pivA=hyp(I.mx,I.my)>.2?atan2(I.my,I.mx):r.a+PI}
 if(D.arc||m.a==='shu'||m.a==='shuRev')r.aimT=.3}
function rPas(r,h,dt,tx,ty){snap(r);r.gt+=dt;r.gn++;G.t=r.gt;G.n=r.gn;
 const I=h.inp||INP0,px=r.x,py=r.y;r.x=tx;r.y=ty;
 let vx=(tx-px)/dt,vy=(ty-py)/dt;if(h._v){vx=h._v[0]*KS;vy=h._v[1]*KS}
 let sv=hyp(vx,vy);if(sv>520){vx*=520/sv;vy*=520/sv;sv=520}
 r.vx=vx;r.vy=vy*VYK;
 const spW=sv*KW,roul=h.roulT>0;let spT=spW*(SPEED/86);if(h.an==='sprint')spT=max(spT,SPEED*1.4*min(1,spW/60));
 if(r.flash>0)r.flash-=dt;if(r.cbt>0)r.cbt-=dt;if(r.aimT>0)r.aimT-=dt;
 const vise=!!(I.tir||h.atkT>0)&&!h.mort;if(vise){r.aim=h.aim;r.aimT=.25}
 const om=h.omb|0;if(om!==r.omb){r.wDe=r.omb;r.omb=om;r.wipe=0;r.swp=0}
 if(r.wipe<1)r.wipe=min(1,r.wipe+dt/.3);
 if(h.pv<r.pvL){r.flash=.12;r.lastHit=r.gt}r.pvL=h.pv;r.inv=h.inv>0?h.inv:0;
 const an=h.an;if(an!==r.gAn||h.af<r.gAf-1e-4){r.gAn=an;rAnim(r,h,an)}r.gAf=h.af;
 if(r.act){const D=ACTS[r.act];r.actT+=dt*(r.drv?r.kd:1);if(r.act==='charge')r.chT+=dt;
  if(r.actT>=D.d&&!D.loop){if(D.mort||D.hold)r.actT=D.d;else{const a=r.act,m=MAPA[r.gAn],A=ANIMS[r.gAn];r.act='';r.actT=0;if(D.fin)effet(r,D.fin);if(D.arc)r.cbt=1.8;
    if(r.drv&&m&&m.a===a&&A&&!A.once)action(r,a)}}}
 if(r.fx){r.fxT+=dt;if(r.fxT>=FXS[r.fx].d)r.fx=''}
 // orientation : comme le jeu (visée quand on frappe, sinon la marche), mais sans l'arrondi à 8 directions
 const m=hyp(I.mx||0,I.my||0),mvA=sv>8?atan2(vy,vx):r.mvA;let tg=(h.dir||0)*PI/4,rate=13;
 if(roul&&(h.rdx||h.rdy))tg=atan2(h.rdy,h.rdx);else if(h.mort)tg=r.a;else if(vise){tg=h.aim;rate=30}else if(r.act==='pivot'){tg=r.pivA;rate=17}else if(m>.2&&spW>12)tg=atan2(I.my,I.mx);
 r.a+=angDiff(r.a,tg)*min(1,rate*dt);
 const mv2=spT>20&&!roul;
 if(mv2&&((vise&&!r.act)||r.gAn==='reculons'||r.gAn==='pasCote')){const dl=angDiff(r.a,mvA);r.lt+=(sin(dl)-r.lt)*.2;r.fw+=(cos(dl)-r.fw)*.2;r.gd+=(1-r.gd)*.15}else{r.lt*=.8;r.fw+=(1-r.fw)*.2;r.gd*=.88}
 const mA=spT>20?mvA:r.mvA,tr=angDiff(r.mvA,mA)/dt;r.mvA=mA;r.lat+=(clamp(tr*.09*min(1,spT/SPEED),-.6,.6)*(vise?.3:1)-r.lat)*.12;
 r.w+=(min(1,spT/50)-r.w)*.2;r.g+=(spT/SPEED-r.g)*.15;
 if(!roul){const gw=gaitW(r.g),wl=lisse(.3,.85,abs(r.lt)),cyc=lerp(gw[0]*CYC[0]+gw[1]*CYC[1]+gw[2]*CYC[2],34,wl);r.ph+=sv*dt/cyc*8}
 // attente : petits gestes au hasard (hasard local), garde de combat près d'un démon, blessé au dernier cœur, essoufflé après un coup, assis / à genoux
 const att=r.gAn==='attente'||r.gAn==='attente2'||r.gAn==='attente3'||r.gAn==='parle',idle=att&&(!r.act||r.act[0]==='i')&&spT<10&&!r.fx;
 if(idle)r.idleT+=dt;else{r.idleT=0;r.varT=min(r.varT,.5);if(r.act&&r.act[0]==='i'&&!att){r.act='';r.actT=0}}
 const bl=h.pv===1&&!h.mort,ess=r.gt-r.lastHit<3.5&&!r.act,cbt=(r.cbt>0||h.cibleD<110)&&!bl&&!h.mort;
 r.ess+=((ess?1:0)-r.ess)*.08;r.bl2+=((bl?1:0)-r.bl2)*.06;r.gc+=((cbt?1:0)-r.gc)*.12;r.gust*=.9;r.gh*=.9;r.look*=.85;
 const assis=r.gAn==='assis'||r.gAn==='dort';if(assis&&!r.sitL)r.sitK=0;if(r.gAn==='dort'&&r.sit<.05)r.sitK=1;r.sitL=assis;r.sit+=((assis?1:0)-r.sit)*min(1,(assis?1.4:7)*dt);
 r.mur+=((r.gAn==='pousse'?1:0)-r.mur)*.15;
 if(idle&&!ess&&!bl&&!cbt&&!r.act&&r.idleT>2.2){r.varT-=dt;if(r.varT<=0){r.varT=rr(2.6,4);let v;do v=VARS[flo(rnd()*VARS.length)];while(v===r.derVar);r.derVar=v;r.drv=0;action(r,v)}}
 majSecondaire(r,dt)}
// avance la trame jusqu'à l'instant T du jeu (pas de 1/60 s) ; saut de temps ou de lieu : on recale et on laisse la cape retomber
function rMaj(r,h,T){const tx=h.x*KS,ty=h.y*KS,dT=T-r.T;
 if(r.T<0||dT<0||dT>.4||hyp(tx-r.x,ty-r.y)>70*KS){r.x=tx;r.y=ty;const v=h._v;h._v=h._v||[0,0];for(let i=0;i<(r.T<0?50:8);i++)rPas(r,h,STEP,tx,ty);h._v=v;r.T=T;return}
 const n=min(4,rond(dT/STEP));if(n<1)return;r.T=T;const x0=r.x,y0=r.y;for(let i=1;i<=n;i++)rPas(r,h,STEP,x0+(tx-x0)*i/n,y0+(ty-y0)*i/n)}
// retouches à taille réelle : en Jour, le cerne sombre de la lame passe à 2 px hors du corps
const RTL=new Int32Array(1200);
function retouche(out,ob){if(ob)return;let n=0;
 for(let y=2;y<SH-2;y++)for(let x=2;x<SW-2;x++){const i=y*SW+x;if(MSK[i]!==1||PRT[i]!==13)continue;
  if(MSK[i-1]===2&&n<1200)RTL[n++]=i-1;if(MSK[i+1]===2&&n<1200)RTL[n++]=i+1;if(MSK[i-SW]===2&&n<1200)RTL[n++]=i-SW;if(MSK[i+SW]===2&&n<1200)RTL[n++]=i+SW}
 for(let k=0;k<n;k++){const j=RTL[k];out[j]=BLC;if(!MSK[j-1]&&!out[j-1])out[j-1]=BLC;if(!MSK[j+1]&&!out[j+1])out[j+1]=BLC;if(!MSK[j-SW]&&!out[j-SW])out[j-SW]=BLC;if(!MSK[j+SW]&&!out[j+SW])out[j+SW]=BLC}}
let LUEUR=null;const OEIL=[0,0,0];
function rDessin(g,r,x,y,k,lis){G.t=r.gt;G.n=r.gn;const out=trameHeros(r,1,r.omb,r.wipe,r.wDe),im=heroImg(r);if(!r.u32)r.u32=new Uint32Array(im.data.buffer);
 retouche(out,r.wipe>=.5?r.omb:r.wDe);r.u32.set(out);r.cx.putImageData(im,0,0);
 // lis : héros recouvert par la foule → liseré clair autour de toute la silhouette (une copie blanche, décalée dans 8 directions)
 if(lis){if(!r.cvL){r.cvL=mkCv(SW,SH);r.cxL=r.cvL.getContext('2d');r.imL=r.cxL.createImageData(SW,SH);r.dL=new Uint32Array(r.imL.data.buffer)}const d=r.dL;for(let i=0;i<NPX;i++)d[i]=out[i]?0xffe4f6ff:0;r.cxL.putImageData(r.imL,0,0);
  const o=1.6*k;for(let a=0;a<8;a++)g.drawImage(r.cvL,x-SOX*k+cos(a*PI/4)*o,y-SOY*k+sin(a*PI/4)*o,SW*k,SH*k)}
 g.drawImage(r.cv,x-SOX*k,y-SOY*k,SW*k,SH*k);
 // l'œil de braise, lisible à taille réelle : une lueur douce et un point clair posés sur l'œil tramé
 OEIL[2]=0;if(NEYE>0){let ex=0,ey=0;for(let i=0;i<NEYE;i++){ex+=EYEPX[i]%SW;ey+=flo(EYEPX[i]/SW)}ex=x+(ex/NEYE+.5-SOX)*k;ey=y+(ey/NEYE+.5-SOY)*k;OEIL[0]=ex;OEIL[1]=ey;OEIL[2]=1;
  if(!LUEUR){LUEUR=mkCv(32,32);const c=LUEUR.getContext('2d'),gr=c.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'rgba(255,170,60,.95)');gr.addColorStop(.35,'rgba(255,110,30,.5)');gr.addColorStop(1,'rgba(255,80,20,0)');c.fillStyle=gr;c.fillRect(0,0,32,32)}
  if(r.bl<=0){const rg=(r.omb?6.5:5)*k*(1+.12*sin(r.ti*9));g.globalCompositeOperation='lighter';g.drawImage(LUEUR,ex-rg,ey-rg,rg*2,rg*2);g.globalCompositeOperation='source-over';
   g.fillStyle='#fff2b0';g.beginPath();g.ellipse(ex,ey,1.5*k,1.05*k,0,0,TAU);g.fill()}}}

// ---------- démons : un démon du jeu (11-demons.js, 13-maree.js) → une espèce de la trame
// 0 tofu (éclair, kamikaze, mammouth) · 1 lampion (volant) · 2 pébroc (Madame Parapluie) · 3 goulu chargeur (rampant) / cracheur (glouton)
// 4 cloche (Cloche du dimanche) · 5 lampion d'élite (tout tireur d'élite) · 6 Gérard
function dType(e){if(e.ty>=8)return -1;if(e.elite)return 5;const s=e.sil;if(s==='roi')return 6;if(s==='eclair'||s==='kami'||s==='mammouth')return 0;if(s==='volant')return 1;if(s==='rampant'||s==='glouton')return 3;return e.ty<5?e.ty:-1}
const DHW=[15,21,27,27,28,40,31],DMAP=new WeakMap();   // hauteur dessinée, en px du monde (zones de touche du jeu inchangées)
function dGet(e){let d=DMAP.get(e);if(d)return d;const ty=dType(e);if(ty<0)return null;const s=e.sil;
 let H=DHW[ty];if(s==='eclair')H=13;else if(s==='mammouth')H=27;else if(s==='glouton')H=32;else if(s==='rampant')H=20;else if(!s&&e.gros&&!e.elite)H*=(e.sc||2)*.62;
 let sc=1;if(ty===0||ty===6)sc=clamp(H*KS/DTY[ty].h,.8,3.4);else if(ty===1||ty===5)sc=clamp(H*KS/DTY[ty].h,.8,2.05);
 d={ty,sc,H,k:H/(DTY[ty].h*sc),st:'marche',t:0,T:1,mode:'',var:ty===3?(s==='glouton'?'crache':'charge'):'',seed:(((e.ang||0)*15.9+(e.pvM||0)*.37)%100+100)%100,
  af:0,mv:0,hitT:0,hdx:1,flash:0,pv:e.pv,pvM:e.pvM,pvL:e.pv,face:1,fr:1,x:0,y:0,lx:e.x,ly:e.y,mortT:0,mortStP:'',bb:[0,0,0,0],slot:-1,frais:0,chev:false,noye:0,land:0,rot:0,tick:0,n:0,T0:0,pre:0,entT:0,vu:0,plat:s==='rampant'};
 DMAP.set(e,d);return d}
const GH={x:0,y:0};G.h=GH;
// l'état du jeu → les paramètres de la trame (lecture seule)
function dSync(d,e,h,dt){const st=e.st;let s='marche',t=e.t,T=e.T||.5,mode=d.ty===3?'charge':'';d.pre=0;
 if(e.mort){if(e.mort==='tranche'){s='mort';d.mortT=min(1.02,e.mortT*1.05)}else{s='marche';d.hitT=.13}}
 else if(st==='nait'){s='nait';if(!d.T0)d.T0=max(.5,e.t);T=d.T0;if(d.ty>=5)d.entT=.7}
 else if(st==='ant')s='ant';else if(st==='tir')s='tir';
 else if(st==='crache'){mode='crache';if(e.t>.3){s='ant';T=.25;t=e.t-.3}else{s='tir';T=.3}}
 else if(st==='dos'||st==='vomi')s='sonne';
 // tofu : annonce étirée à 0,8 s (affichage seul) — il se tasse dès que son bond est prêt à partir, puis l'annonce du jeu (0,32 s) finit le geste
 if(d.ty===0&&!e.ia&&!e.mort&&e.actif){const dd=hyp(h.x-e.x,h.y-e.y);if(st==='marche'&&e.cd<.48&&dd<52){s='ant';T=.8;t=.32+max(0,e.cd);d.pre=1}else if(st==='ant'){T=.8;t=min(.32,e.t)}}
 d.st=s;d.t=t;d.T=T;d.mode=mode;
 if(dt>0){const sp=hyp(e.x-d.lx,e.y-d.ly)/dt;d.mv+=((sp>6||st==='peur'?1:0)-d.mv)*.3;if(d.hitT>0&&!e.mort)d.hitT-=dt;if(d.entT>0&&st!=='nait')d.entT-=dt}d.lx=e.x;d.ly=e.y;
 if(e.pv<d.pvL-1e-6&&!e.mort){d.hitT=.24;d.hdx=e.x>=h.x?1:-1}d.pvL=e.pv;
 d.flash=e.flash>0?e.flash:0;d.af=e.af;d.pv=e.pv;d.pvM=e.pvM;d.face=e.face||1;d.x=e.x*2;d.y=e.y*2}
// atlas : 64 cases gardées d'une image à l'autre ; au plus MAXR démons retramés par image (les calmes et lointains à tour de rôle)
const NSL=ATMAX,SLO=new Array(NSL).fill(null),SLF=new Int32Array(NSL),MAXR=18;let zFR=0,nRast=0,zTJ=0,zNJ=0;
function dDebut(T,n,h){zFR++;nRast=0;zTJ=T;zNJ=n;GH.x=h.x*2;GH.y=h.y*2}
function dPrep(e,h,dt,omb,nVis,idx){const d=dGet(e);if(!d)return null;if(d.vu!==zFR){d.vu=zFR;dSync(d,e,h,dt)}
 if(d.slot<0||SLO[d.slot]!==d){let s=-1;for(let i=0;i<NSL;i++)if(!SLO[i]||SLF[i]<zFR-1){s=i;break}if(s<0){d.slot=-1;return null}SLO[s]=d;d.slot=s;d.frais=0}
 SLF[d.slot]=zFR;
 const vif=d.st!=='marche'||d.hitT>0||d.flash>0||d.omb!==omb||d.fr!==d.face||abs(e.x-h.x)+abs(e.y-h.y)<120,per=nVis>44?4:nVis>30?3:nVis>MAXR?2:1;
 if(!d.frais||(vif&&nRast<MAXR+12)||(nRast<MAXR&&(zFR+idx)%per===0)){G.t=zTJ;G.n=zNJ;rasterDem(d,0,omb?1:0,d.slot);ATX.putImageData(ATI,0,0,(d.slot%ATN)*DW,flo(d.slot/ATN)*DH,DW,DH);d.frais=1;d.fr=d.face;d.omb=omb;nRast++}
 return d}
// la case du démon, pieds à l'origine du contexte ; k = px du monde par px de trame
function dTuile(g,d,kx,ky){g.drawImage(ATC,(d.slot%ATN)*DW,flo(d.slot/ATN)*DH,DW,DH,-(d.fr<0?DW-1-DOX:DOX)*kx,-DOY*ky,DW*kx,DH*ky)}
function dPret(e){const d=DMAP.get(e);return d&&d.slot>=0&&SLO[d.slot]===d&&d.frais?d:null}
return{regle,rNouveau,rMaj,rDessin,dType,dGet,dDebut,dPrep,dTuile,dPret,OEIL,HPX,SW,SH,SOX,SOY,DTY,DOY,get nRast(){return nRast}}})();
