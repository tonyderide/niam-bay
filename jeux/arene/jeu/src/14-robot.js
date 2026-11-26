// ====================================================================
// KAGÉ — 14 ROBOT (?auto=1) : il joue la tranche de bout en bout pour qu'on
// puisse la voir sans mains. Chemin par inondation de la grille, esquive et
// bascule selon la couleur du tir le plus menaçant.
// ====================================================================
const BOT={inp:{mx:0,my:0,ax:0,ay:0,tir:false,basc:false,roul:false,bombe:false},dist:new Int16Array(MW*MH),file:new Int32Array(MW*MH),bloc:null,cx:-1,cy:-1,ct:-9,sens:1,st:0,px:0,py:0,pt:0,coince:0,mT:0,vuM:0,bT:0,rT:0};
function botChemin(tx,ty){if(BOT.cx===tx&&BOT.cy===ty&&G.t-BOT.ct<.7)return;BOT.cx=tx;BOT.cy=ty;BOT.ct=G.t;const d=BOT.dist,f=BOT.file;d.fill(-1);
 if(!BOT.bloc){BOT.bloc=new Uint8Array(MW*MH);for(const p of props)if(p.r>=4)BOT.bloc[flo(p.y/TU)*MW+flo(p.x/TU)]=1}
 let a=0,b=0;f[b++]=ty*MW+tx;d[ty*MW+tx]=0;
 while(a<b){const i=f[a++],x=i%MW,y=(i/MW)|0,v=d[i]+1;for(let k=0;k<4;k++){const nx=x+(k===0?1:k===1?-1:0),ny=y+(k===2?1:k===3?-1:0);if(nx<0||ny<0||nx>=MW||ny>=MH)continue;const j=ny*MW+nx;if(d[j]>=0||sol[j]||BOT.bloc[j])continue;d[j]=v;f[b++]=j}}}
function botVa(h,x,y){const I=BOT.inp,tx=clamp(flo(x/TU),0,MW-1),ty=clamp(flo(y/TU),0,MH-1);botChemin(tx,ty);const hx=flo(h.x/TU),hy=flo(h.y/TU),d=BOT.dist;let gx=x,gy=y;
 if(hx!==tx||hy!==ty){let best=1e9,bx=hx,by=hy;for(let k=0;k<8;k++){const ox=[1,-1,0,0,1,1,-1,-1][k],oy=[0,0,1,-1,1,-1,1,-1][k],nx=hx+ox,ny=hy+oy;if(nx<0||ny<0||nx>=MW||ny>=MH)continue;const v=d[ny*MW+nx];if(v<0)continue;
   if(k>3&&(d[hy*MW+nx]<0||d[ny*MW+hx]<0))continue;if(v<best){best=v;bx=nx;by=ny}}
  if(best<1e9){gx=bx*TU+8;gy=by*TU+8}}
 const dx=gx-h.x,dy=gy-h.y,q=hyp(dx,dy)||1;I.mx=dx/q;I.my=dy/q}
function botBut(h){ // où aller quand rien ne presse ; pose BOT.veut (0 jour, 1 ombre, -1 peu importe)
 BOT.veut=-1;if(G.mode)return butEssai(h);
 if(G.quete===0)return[206,25.2*TU];
 if(!BOT.vuM){if(hyp(h.x-770,h.y-25.6*TU)<14){BOT.mT+=1/60;if(BOT.mT>2.2){BOT.vuM=1;if(h.pv<pvMax(h))achete(0);else if(h.or>=50)achete(1)}}return[770,25.6*TU]}
 if(!COFFRES[0].ouv){if(hyp(h.x-COFFRES[0].x,h.y-COFFRES[0].y)<300)BOT.veut=1;return[COFFRES[0].x,COFFRES[0].y+13]}
 // la rue : rester et tenir les vagues jusqu'à ce qu'elle soit purifiée
 if(!G.fait.rue&&G.mz.rue){let b=null,bd=1e9;for(const e of ENN)if(e.zone==='rue'&&!e.mort){const d=hyp(e.x-h.x,e.y-h.y);if(d<bd){bd=d;b=e}}if(b)return[b.x,b.y];return[clamp(h.x,20*TU,60*TU),27*TU]}
 if(!G.fait.s1)return[79*TU,27*TU];
 if(!G.fait.s2)return[78.5*TU,11.5*TU];
 if(!h.cle&&!PORTES.cle.ouv){for(const p of BUTINS)if(p.vie>0&&p.k==='cle')return[p.x,p.y];return[78.5*TU,11*TU]}
 if(!INTER.on){h.melee='chaine';return[79*TU,40.3*TU]}
 if(!COFFRES[1].ouv)return[COFFRES[1].x,COFFRES[1].y+13];
 if(!G.fait.s4)return[96*TU,40*TU];
 if(!PORTES.cle.ouv)return[87.2*TU,27*TU];
 if(!G.fait.boss)return[104*TU,27*TU];
 return[188+30,25.2*TU]}
function robot(dt){const h=G.h,I=BOT.inp;h.inp=I;I.tir=false;I.ax=I.ay=0;I.mx=I.my=0;if(h.mort)return;
 const but=botBut(h),c=h.cible,cd=h.cibleD;BOT.bT-=dt;BOT.rT-=dt;
 // le tir le plus menaçant
 let mi=-1,md=1e9,nbOpp=0;const hx_=h.x,hy_=h.y-11;
 for(let i=0;i<nT;i++){const dx=hx_-bX[i],dy=hy_-bY[i],d2=dx*dx+dy*dy;if(d2>70*70)continue;if(dx*bVX[i]+dy*bVY[i]<=0)continue;const v=hyp(bVX[i],bVY[i])||1,lat=abs(dx*bVY[i]-dy*bVX[i])/v;if(lat>12)continue;
  if(bC[i]!==h.omb&&d2<45*45)nbOpp++;const tps=Math.sqrt(d2)/v;if(tps<md){md=tps;mi=i}}
 if(c&&cd<230){I.tir=true;
  // se placer : ni trop près ni trop loin, en tournant autour
  if((G.n%100)===0&&rnd()<.5)BOT.sens=-BOT.sens;const dx=c.x-h.x,dy=c.y-h.y,d=hyp(dx,dy)||1,ux=dx/d,uy=dy/d,veut=ARMEF==='katana'||ARMEF==='chaine'?(c.ty===9?40:c.r+14):ARMEF==='bombe'?40:c.ty===9?96:h.dist==='sulf'?70:h.melee==='katana'&&c.ty<3?30:62;
  if(ARMEF==='bombe'&&d<70&&h.bombes>0&&BOT.bT<=0){I.bombe=true;BOT.bT=1.2}
  if(d>veut+40)botVa(h,c.x,c.y);else{const k=d<veut-12?-1:d>veut+12?.7:0;I.mx=ux*k-uy*BOT.sens*.8;I.my=uy*k+ux*BOT.sens*.8;
   if(solide(h.x+I.mx*14,h.y+I.my*14)){BOT.sens=-BOT.sens;I.mx=ux*k-uy*BOT.sens;I.my=uy*k+ux*BOT.sens;if(solide(h.x+I.mx*14,h.y+I.my*14)){I.mx=-ux;I.my=-uy}}}
  if(c.ty===3&&c.st==='tir'&&d<60&&BOT.rT<=0){I.roul=true;BOT.rT=.8;I.mx=-uy;I.my=ux}}
 else if(but){const d=hyp(but[0]-h.x,but[1]-h.y);if(d>5)botVa(h,but[0],but[1]);
  if(!INTER.on&&G.zone.id==='s3'&&hyp(INTER.x-h.x,INTER.y-h.y)<54)I.tir=true}
 // bascule : prendre la couleur du tir qui arrive ; sinon la couleur opposée à la cible (double dégât)
 if(mi>=0&&md<.55){const col=bC[mi];if(col===2){const v=hyp(bVX[mi],bVY[mi])||1;I.mx=-bVY[mi]/v*BOT.sens;I.my=bVX[mi]/v*BOT.sens;if(md<.2&&BOT.rT<=0){I.roul=true;BOT.rT=.8}}
  else if(col!==h.omb&&h.furT<=0&&BOT.bT<=0){I.basc=true;BOT.bT=.18}}
 else if(BOT.bT<=0&&h.furT<=0&&!ARMEF&&!G.mode){let w=BOT.veut;if(c&&c.os)w=1;else if(c&&cd<200&&mi<0)w=c.col?0:1;if(w>=0&&w!==h.omb){I.basc=true;BOT.bT=.6}}
 if((h.pv<=1&&nbOpp>=5||nT>330)&&h.bombes>0&&BOT.bT<.5){I.bombe=true}
 if(!G.mode)robotMaree(h,I,c,cd,mi,md,nbOpp);

 if(G.mode)robotEssai(h,I,dt);
 // coincé ? on se dégage
 BOT.pt+=dt;if(BOT.pt>.7){if(hyp(h.x-BOT.px,h.y-BOT.py)<3&&hyp(I.mx,I.my)>.3)BOT.coince=.4;BOT.px=h.x;BOT.py=h.y;BOT.pt=0}
 if(BOT.coince>0){BOT.coince-=dt;const a=hash(flo(G.t*3),7)*TAU;I.mx=cos(a);I.my=sin(a);BOT.ct=-9}}
// partie principale : ramasser le sang, ne basculer en Ombre que si on peut payer, lâcher l'Éclipse dans la foule
function robotMaree(h,I,c,cd,mi,md,nbOpp){
 if(I.basc&&!h.omb&&h.sang<coutOmbre(h)+4){I.basc=false;if(mi>=0&&md<.35&&BOT.rT<=0){const v=hyp(bVX[mi],bVY[mi])||1;I.mx=-bVY[mi]/v*BOT.sens;I.my=bVX[mi]/v*BOT.sens;I.roul=true;BOT.rT=.8}}
 if(I.basc&&!h.omb&&mi<0&&h.sang<45)I.basc=false;          // ne pas payer l'Ombre juste pour le double dégât quand on est à sec
 if(!c||cd>80){let b=-1,bd=150*150;for(let i=0;i<nSG;i++){const dx=sgX[i]-h.x,dy=sgY[i]-h.y,d2=dx*dx+dy*dy;if(d2<bd){bd=d2;b=i}}if(b>=0&&h.sang<95)botVa(h,sgX[b],sgY[b])}
 let pres=0;for(const e of ENN)if(e.actif&&!e.mort&&e.ty<8&&hyp(e.x-h.x,e.y-h.y)<70)pres++;
 if(h.sang>=coutEclipse(h)+8&&BOT.bT<.5&&(pres>=10||nbOpp>=4||h.pv<=1&&(pres>=4||nbOpp>=2))){I.bombe=true;BOT.bT=1}}
