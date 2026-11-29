// ====================================================================
// KAGÉ — 07 LUMIÈRE : la scène est sombre, sculptée par des lumières dynamiques.
// Chaque torche, lanterne, tir, éclair de bouche pose un halo dans une carte de
// lumière (toile à part), multipliée sur la scène. Les flaques renvoient les
// lumières (toile de reflets masquée par MASQ). Ombres portées vers l'opposé de
// la lumière la plus forte.
// ====================================================================
const LC={chaud:'255,178,98',feu:'255,128,54',cyan:'110,214,255',blanc:'232,240,255',rouge:'255,66,44',violet:'190,120,255',or:'255,226,142',vert:'130,255,176',rose:'255,90,160',sang:'255,46,34',braise:'255,122,50',abime:'150,70,255'};
const LCO={feu:'sang',chaud:'braise',or:'braise',cyan:'abime',rouge:'sang'};   // les lumières fixes vues de l'Ombre
const LS={};
for(const k in LC){const c=mkCv(128,128),g=c.getContext('2d'),q=g.createRadialGradient(64,64,0,64,64,64);
 [[0,1],[.12,.86],[.3,.6],[.52,.32],[.76,.1],[1,0]].forEach(s=>q.addColorStop(s[0],'rgba('+LC[k]+','+s[1]+')'));g.fillStyle=q;g.fillRect(0,0,128,128);LS[k]=c}
const LT=[];let nL=0;for(let i=0;i<420;i++)LT.push({x:0,y:0,r:0,c:'chaud',a:0,own:null});
function addL(x,y,r,c,a,own){const cm=G.cam;if(nL>=420||a<=.01||x+r<cm.x||x-r>cm.x+VW||y+r<cm.y||y-r>cm.y+VH)return;const L=LT[nL++];L.x=x;L.y=y;L.r=r;L.c=c;L.a=a;L.own=own||null}
// éclairs brefs (coups, explosions, bouche de la sulfateuse)
const ECL=[];for(let i=0;i<40;i++)ECL.push({x:0,y:0,r:0,c:'or',a:0,vie:0,max:1});
function eclair(x,y,r,c,a,d){for(const f of ECL)if(f.vie<=0){f.x=x;f.y=y;f.r=r;f.c=c;f.a=a;f.vie=f.max=d||.15;return}}
// deux ambiances suivies en même temps : celle du Jour (AMB) et celle de l'Ombre (AMO, rouge sang et presque noire) ; l'onde choisit
const AMB=[255,228,186],AMO=[40,10,24],AJ={e:[255,228,186],b:[240,226,214],i:[226,216,206]},AO={e:[50,12,30],b:[44,10,22],i:[38,9,24]};
function ambiante(dt){const z=G.zone,k=z.ext?'e':z.id==='boss'?'b':'i',q=min(1,dt*5);for(let i=0;i<3;i++){AMB[i]+=(AJ[k][i]-AMB[i])*q;AMO[i]+=(AO[k][i]-AMO[i])*q}}
function fondLM(g,o,fa){const p=1+.3*ENV.coeur;g.fillStyle=o?'rgb('+min(255,AMO[0]*p+fa*150|0)+','+min(255,AMO[1]*p+fa*120|0)+','+min(255,AMO[2]*p+fa*120|0)+')':'rgb('+min(255,AMB[0]+fa*150|0)+','+min(255,AMB[1]+fa*140|0)+','+min(255,AMB[2]+fa*120|0)+')';g.fillRect(0,0,VW,VH)}
function collecteLumieres(){nL=0;const h=G.h,t=G.t,o=h.omb,vac=s=>.86+.14*sin(t*17+s)*sin(t*7.3+s*2.1);
 for(const l of LUM){const e=ev(l.x,l.y);if(l.m===1&&e)continue;if(l.m===2&&!e)continue;if(e&&!l.m)addL(l.x,l.y,l.r*.86,l.r>100?'braise':LCO[l.c]||l.c,l.a*vac(l.s),null);else addL(l.x,l.y,l.r,l.c,l.a*vac(l.s),null)}
 addL(h.x,h.y-8,o?82:74,o?'violet':'or',h.mort?.3:o?.72:.62,h);if(o&&!h.mort)addL(h.x,h.y-10,30,'blanc',.3,h);
 if(h.furT>0)addL(h.x,h.y-8,110,'feu',.7+.1*sin(t*30),h);
 for(const e of ENN){if(!e.vu)continue;if(e.ty===9){addL(e.x,e.y-70,150,e.ph===2?'feu':'chaud',.9*vac(3),e);addL(e.x,e.y-20,120,e.col?'violet':'or',.6,e);for(const l of e.lant)if(l.vie)addL(l.x,l.y+26,46,l.c?'violet':'chaud',.55,e)}
  else if(e.ty===0&&G.mode==='maree')continue;else if(e.ty===8)addL(e.x,e.y-40,150,e.col?'violet':'or',.95,e);else{addL(e.x,e.y-8,e.ty===1?46:34,e.col?'violet':'or',e.ty===1?.7:.42,e);if(e.actif&&!e.mort&&ev(e.x,e.y))addL(e.x,e.y-6,44,'sang',.34,e)}}
 for(const p of BUTINS)if(p.vie>0)addL(p.x,p.y,36,p.k==='objet'?'cyan':p.k==='coeur'?'rouge':'or',.5+.15*sin(t*4+p.x),null);
 for(const c of COFFRES)if(!c.ouv&&(!c.omb||o))addL(c.x,c.y-4,44,c.omb?'violet':'or',.5+.1*sin(t*3),null);
 for(const s of HT)if(s.vie>0)addL(s.x,s.y,s.k?26:18,s.k?'chaud':'blanc',.5,h);
 for(const f of ECL)if(f.vie>0)addL(f.x,f.y,f.r,f.c,f.a*(f.vie/f.max),null);lumDonjon()}
// la carte de lumière (douce) est peinte à LMK de la résolution de la scène, les reflets (bords nets des flaques) à SK : moins de pixels quand on recule (29/11)
const LMK=.5;
function dessineLM(cx,cy){const g=lmx,fa=G.flash;
 g.setTransform(LMK*SK,0,0,LMK*SK,0,0);rfx.setTransform(SK,0,0,SK,0,0);
 g.globalCompositeOperation='source-over';g.globalAlpha=1;
 if(!ENV.act)fondLM(g,ENV.to,fa);else{fondLM(g,1-ENV.to,fa);g.save();g.beginPath();g.ellipse(ENV.x-cx,ENV.y-cy,ENV.r,ENV.r*.8,0,0,TAU);g.clip();fondLM(g,ENV.to,fa);g.restore()}
 g.globalCompositeOperation='lighter';
 if(ENV.act){g.globalAlpha=.8;g.strokeStyle=ENV.to?'rgb(255,70,40)':'rgb(255,226,150)';g.lineWidth=12;g.beginPath();g.ellipse(ENV.x-cx,ENV.y-cy,ENV.r,ENV.r*.8,0,0,TAU);g.stroke()}
 for(let i=0;i<nL;i++){const L=LT[i];g.globalAlpha=min(1,L.a);g.drawImage(LS[L.c],L.x-cx-L.r,L.y-cy-L.r,L.r*2,L.r*2)}
 // les tirs ennemis éclairent un peu, par petites touches
 g.globalAlpha=.38;for(let i=0;i<nT;i++){const x=bX[i]-cx,y=bY[i]-cy;if(x<-12||y<-12||x>VW+12||y>VH+12)continue;g.drawImage(LS[bC[i]===0?"or":bC[i]===1?"violet":"rouge"],x-11,y-5,22,22)}
 g.globalAlpha=1;
 // l'Ombre mange les bords de l'écran ; elle desserre un peu à chaque battement
 if(ENV.k>.02){g.globalCompositeOperation='source-over';g.globalAlpha=ENV.k*(1-.35*ENV.coeur);g.drawImage(VIGO,0,0,VW,VH);g.globalAlpha=1}
 // reflets dans les flaques
 const r=rfx;r.globalCompositeOperation='source-over';r.globalAlpha=1;r.clearRect(0,0,VW,VH);r.globalCompositeOperation='lighter';
 for(let i=0;i<nL;i++){const L=LT[i],rr_=L.r*.4;if(rr_<8)continue;r.globalAlpha=min(1,L.a);r.drawImage(LS[L.c],L.x-cx-rr_*.3,L.y-cy-rr_*.2,rr_*.6,rr_*2.2)}
 r.globalAlpha=1;r.globalCompositeOperation='destination-in';r.drawImage(MASQ,cx,cy,VW,VH,0,0,VW,VH)}
// direction et force de la lumière dominante pour un être (sert à l'ombre portée)
let OMX=0,OMY=0,OMF=0;
function lumDominante(o,x,y){let b=null,w1=0;for(let i=0;i<nL;i++){const L=LT[i];if(L.own===o)continue;const dx=x-L.x,dy=y-L.y,d2=dx*dx+dy*dy;if(d2>L.r*L.r)continue;const f=1-Math.sqrt(d2)/L.r,w=L.a*f*f;if(w>w1){b=L;w1=w}}
 OMF=w1;if(b){const dx=x-b.x,dy=y-b.y,d=hyp(dx,dy)||1;OMX=dx/d;OMY=dy/d}else{OMX=.5;OMY=.5}}
function ombrePortee(g,o,s,miroir,x,y){lumDominante(o,o.x,o.y);const sil=variant(s,miroir?'fs':'s');
 const L=(.45+min(.5,OMF*.9))*(1+.9*ENV.lent);let c=-OMX*L+sin(G.t*1.1+o.x*.13)*.22*ENV.k,d=-OMY*L;if(abs(d)<.22)d=d<0?-.22:.22;   // côté Ombre : plus longues, et elles bougent seules
 g.globalAlpha=.3+min(.25,OMF*.5);g.setTransform(1,0,c,d,x,y);g.drawImage(sil,miroir?-(s.c.width-s.ox):-s.ox,-s.oy);g.setTransform(1,0,0,1,0,0);g.globalAlpha=1}
