// ====================================================================
// KAGÉ — 15 DÉCOR PEINT : le mobilier, les passants et les coffres peints (images Gemini du
// 29/11, style/gemini/decor/, découpées par outils/decor.py → 03-peint-decor.js).
// Ils sont dessinés sur la toile #p, triés en profondeur AVEC les démons : un pilier, un étal,
// un tonneau cachent ce qui passe derrière ; le héros (toujours dessiné en dernier, il doit se
// lire) n'est que voilé : le meuble qui est devant lui est repassé à moitié transparent.
// Côté Ombre, chaque meuble a son double de chair et d'os (même place sur la planche Gemini) :
// l'onde de bascule les change un par un, comme avant. Les passants gardent leurs règles (13-vie)
// et sont animés par déformation (rebond et balancement de la marche, souffle à l'arrêt, profil
// retourné selon le sens) ; côté Ombre ils deviennent des échos de chair qui tournent les yeux
// vers le héros. Rien ici ne touche à la simulation : p.s (le sprite en pixels) reste l'empreinte
// que le jeu connaît (taches, collisions, ombres qui rampent).
// ====================================================================
const PDI={};let PDPRET=false;
const PDON=()=>PEINT&&PPRET&&PDPRET;
// quel meuble peint pour quel meuble du jeu (null : reste en pixels, dessiné par 15-rendu)
const PDNOM={lampadaire:'lanterne',lantMio:'lanterne',echoppe:'etal',tonneau:'tonneau',caisse:'caisse',pot0:'jarreB',pot1:'bonsai',velo:'jarreG',banc:'banc',brasero:'brasero',
 pilier:['pilierB','pilierA'],lantPierre:['toro','toro2'],autel:'lantHaute',torii:'torii',charrette:'@charrette',panneau:'@panneau'};
// passants : variante du jeu → [image, filtre de teinte (distinguer les doublons)]
const PPV=[['dame',''],['fillette',''],['fillette','hue-rotate(150deg) saturate(.8)'],['mamie','hue-rotate(95deg) saturate(.7)'],['porteur',''],['mamie',''],['porteur','hue-rotate(185deg) saturate(.85)'],['nouilles','']];
function decorCharge(){if(!PEINT)return Promise.resolve();const L=[];
 const ch=(k,a)=>L.push(new Promise(ok=>{const i=new Image();i.onload=()=>{PDI[k]=i;ok()};i.onerror=()=>ok();i.src=a.s}));
 for(const n in PDEC)for(const v of['j','o'])ch(n+'.'+v,PDEC[n][v]);
 for(const n in PPAS)for(const v of['f','p','s0'])if(PPAS[n][v])ch(n+'.'+v,PPAS[n][v]);
 return Promise.all(L)}
// une image prête : c (toile à la résolution PR0), w,h,ax,ay en pixels du monde
function pdImg(im,a,k,filtre){const w=a.w*k,h=a.h*k;let src=im;
 if(filtre){const c=mkCv(im.width,im.height),x=c.getContext('2d');x.filter=filtre;x.drawImage(im,0,0);src=c}
 return{c:pReduit(src,w*PR0,h*PR0),w,h,ax:a.ax*k,ay:a.ay*k}}
// Jour : un cran sous les personnages (moins saturé, contraste resserré) ; Ombre : chair éteinte, sombre, qui ne crie pas plus que les démons
const PDFJ='saturate(.8) contrast(.9) brightness(1.03)',PDFO='saturate(1.05) contrast(.95) brightness(.86)';
const PD={},PP={};
function prepDecor(){if(!PEINT)return;
 for(const n in PDEC){const a=PDEC[n];if(!PDI[n+'.j'])continue;PD[n]={j:pdImg(PDI[n+'.j'],a.j,a.k,PDFJ),o:pdImg(PDI[n+'.o'],a.o,a.k,PDFO)}}
 // l'Ombre : la chair se teinte encore un peu vers le sang séché (les démons gardent seuls le rouge vif)
 for(const n in PD){const o=PD[n].o;o.c=pTeinte(o.c,'rgba(120,40,60,.16)','multiply')}
 PD['@charrette']=mkCharrettePeinte();PD['@panneau']=mkPanneauPeint();
 for(let v=0;v<PPV.length;v++){const[n,f]=PPV[v],a=PPAS[n];if(!a||!PDI[n+'.f'])continue;const r={sens:a.sens};
  for(const q of['f','p','s0'])if(a[q]&&PDI[n+'.'+q])r[q]=pdImg(PDI[n+'.'+q],a[q],a.k,(f?f+' ':'')+'saturate(.86) contrast(.94)');
  // l'écho de l'Ombre : chair sombre, sans contour clair
  for(const q of['f','p'])if(r[q]){const s=r[q];r[q+'O']={c:pTeinte(pTeinte(s.c,'rgba(150,40,60,.55)','multiply'),'rgba(40,6,20,.35)','source-atop'),w:s.w,h:s.h,ax:s.ax,ay:s.ay}}
  PP[v]=r}
 if(PP[2]&&PPAS.kenta){const a=PPAS.kenta,r={sens:a.sens};for(const q of['f','p','s0'])if(PDI['kenta.'+q])r[q]=pdImg(PDI['kenta.'+q],a[q],a.k,'saturate(.86) contrast(.94)');
  for(const q of['f','p','s0'])if(r[q]){const s=r[q];r[q+'O']={c:pTeinte(pTeinte(s.c,'rgba(150,40,60,.55)','multiply'),'rgba(40,6,20,.35)','source-atop'),w:s.w,h:s.h,ax:s.ax,ay:s.ay}}PP.kenta=r}
 pdAttache();PDPRET=true}
// chaque meuble du jeu reçoit son image peinte (les coffres aussi) ; refait après la construction du monde et à chaque changement de taille
function pdAttache(){if(!PEINT||!PD.tonneau)return;
 for(const p of props){let n=PDNOM[p.nom];if(Array.isArray(n))n=n[hash(p.x>>4,p.y>>4)>.5?1:0];p.pd=n&&PD[n]?PD[n]:null}
 {const t=props.filter(p=>p.nom==='torii');if(t.length>1){t.sort((a,b)=>a.y-b.y);t[1].pd=PD.toro2||null}}   // le torii peint, de face, au nord du seuil ; au sud, son second poteau devient une lanterne de pierre
 COFFRES.forEach((c,i)=>c.pd=PD[['coffreA','coffreB','coffreC'][i%3]])}
// ---------- meubles sans image Gemini : peints ici, dans le même style (aplats, trait d'encre, ombre franche)
function pdToile(w,h,ax,ay,f){const c=mkCv(Math.ceil(w*PR0),Math.ceil(h*PR0)),x=c.getContext('2d');x.scale(PR0,PR0);x.lineJoin='round';x.lineCap='round';f(x);return{c,w,h,ax,ay}}
function encre(x,lw){x.lineWidth=lw||.9;x.strokeStyle='#2a1c18';x.stroke()}
function mkCharrettePeinte(){const T=PD.tonneau,C=PD.caisse,J=PD.jarreB,JG=PD.jarreG;
 const f=(omb)=>pdToile(50,42,25,38,x=>{const bo=omb?['#5a2a2c','#7a3a38','#3a1418']:['#9a6a40','#b88454','#5a3a22'];
  // roues
  for(const cx of[11,39]){x.beginPath();x.ellipse(cx,32,6.5,6.5,0,0,TAU);x.fillStyle=bo[2];x.fill();encre(x,1);x.beginPath();x.ellipse(cx,32,4.2,4.2,0,0,TAU);x.fillStyle=bo[0];x.fill();encre(x,.6);
   for(let a=0;a<4;a++){x.beginPath();x.moveTo(cx,32);x.lineTo(cx+cos(a*PI/4+.3)*4.2,32+sin(a*PI/4+.3)*4.2);x.moveTo(cx,32);x.lineTo(cx-cos(a*PI/4+.3)*4.2,32-sin(a*PI/4+.3)*4.2);x.lineWidth=.7;x.strokeStyle=bo[2];x.stroke()}}
  // plateau en biais (vu de trois-quarts haut)
  x.beginPath();x.moveTo(3,20);x.lineTo(45,20);x.lineTo(47,27);x.lineTo(5,27);x.closePath();x.fillStyle=bo[1];x.fill();encre(x,1);
  x.beginPath();x.moveTo(5,27);x.lineTo(47,27);x.lineTo(47,30);x.lineTo(5,30);x.closePath();x.fillStyle=bo[0];x.fill();encre(x,.8);
  for(let i=1;i<6;i++){x.beginPath();x.moveTo(3+i*7,20.4);x.lineTo(5+i*7,26.6);x.lineWidth=.4;x.strokeStyle='rgba(42,28,24,.5)';x.stroke()}
  // brancards
  x.beginPath();x.moveTo(45,24);x.lineTo(50,22);x.lineWidth=1.6;x.strokeStyle=bo[2];x.stroke();
  // la marchandise : images peintes posées sur le plateau
  const pose=(I,cx,by,k)=>{if(!I)return;const s=omb?I.o:I.j;x.drawImage(s.c,cx-s.ax*k,by-s.ay*k,s.w*k,s.h*k)};
  pose(C,12,23,.9);pose(T,24,22,.85);pose(J,35,23,.9);pose(C,17,17,.7);pose(JG,41,22,.7)});
 return{j:f(0),o:f(1)}}
function mkPanneauPeint(){const f=(omb)=>pdToile(26,30,13,28,x=>{const bo=omb?['#e0cfa8','#b89878','#5a2a2c']:['#d8b07c','#b88454','#6a4428'];
  x.beginPath();x.rect(11.5,12,3,16);x.fillStyle=bo[2];x.fill();encre(x,.8);
  x.beginPath();x.moveTo(2,4);x.lineTo(24,2.5);x.lineTo(24.5,14);x.lineTo(2.5,15.5);x.closePath();x.fillStyle=bo[0];x.fill();encre(x,1.1);
  x.beginPath();x.moveTo(2.5,13);x.lineTo(24.4,11.6);x.lineTo(24.5,14);x.lineTo(2.5,15.5);x.closePath();x.fillStyle=bo[1];x.fill();
  x.strokeStyle=omb?'#7a1420':'#3a2418';x.lineWidth=.8;for(let i=0;i<3;i++){x.beginPath();x.moveTo(6,6.5+i*2.6);for(let k=0;k<6;k++)x.lineTo(7+k*2.6,6.3+i*2.6+((k*7+i)%3-1)*.35);x.stroke()}
  if(omb){x.fillStyle='#ffe46a';x.beginPath();x.arc(9,8,1,0,TAU);x.arc(17,8,1,0,TAU);x.fill()}});
 return{j:f(0),o:f(1)}}
// ---------- dessin
function pdPose(g,s,x,y,al){if(al!==undefined)g.globalAlpha=al;g.drawImage(s.c,x-CX-s.ax,y-CY-s.ay,s.w,s.h);if(al!==undefined)g.globalAlpha=1}
function pdMeuble(g,p,al){const D=p.pd,eo=ev(p.x,p.y);let s=eo?D.o:D.j;
 if(p.mio&&!eo){const i=MIOL.findIndex(m=>m[0]===p.x);if(!(G.dj&&G.dj.mio[i]))s=D.e||(D.e={c:pTeinte(D.j.c,'rgba(60,64,90,.5)','multiply'),w:D.j.w,h:D.j.h,ax:D.j.ax,ay:D.j.ay})}
 pdPose(g,s,p.x,p.y,al);
 if(p.st&&!eo){g.globalAlpha=al===undefined?1:al;g.drawImage(p.st,p.x-CX-p.s.ox,p.y-CY-p.s.oy);g.globalAlpha=1}}
function pdCoffre(g,o,al){const D=o.pd;if(!D)return;const eo=o.omb||ev(o.x,o.y),s=eo?D.o:D.j,x=o.x-CX,y=o.y-CY+1;if(al!==undefined)g.globalAlpha=al;
 if(!o.ouv)g.drawImage(s.c,x-s.ax,y-s.ay,s.w,s.h);
 else{const sh=s.c.height,sw=s.c.width,cut=.46,kc=s.h/sh;   // ouvert : le couvercle bascule en arrière, l'intérieur est sombre et doré
  g.fillStyle=eo?'#2a0610':'#2a1a10';g.beginPath();g.ellipse(x-s.ax+s.w/2,y-s.ay+s.h*cut,s.w*.4,s.h*.13,0,0,TAU);g.fill();
  g.fillStyle=eo?'#ff5a3a':'#ffd24a';g.globalAlpha*=.8;g.beginPath();g.ellipse(x-s.ax+s.w/2,y-s.ay+s.h*cut+.5,s.w*.22,s.h*.06,0,0,TAU);g.fill();if(al===undefined)g.globalAlpha=1;else g.globalAlpha=al;
  g.drawImage(s.c,0,sh*cut,sw,sh*(1-cut),x-s.ax,y-s.ay+s.h*cut,s.w,s.h*(1-cut));
  g.save();g.translate(x-s.ax,y-s.ay+s.h*cut);g.scale(1,-.55);g.drawImage(s.c,0,0,sw,sh*cut,0,0,s.w,s.h*cut);g.restore()}
 g.globalAlpha=1;if(o.chJ&&!o.ouv&&!G.mode&&!eo)chainesLumiere(g,o)}
// les passants
function pdPnj(g,o){const r=o.nom==='kenta'?PP.kenta:PP[o.v];if(!r)return;const t=G.t,eo=ev(o.x,o.y),h=G.h;
 let q,mir;const marche=o.st==='marche'&&!eo;
 if(o.nom==='kenta'){if(G.chat>=3){q='f';mir=o.face>0?-1:1}else{q='s0';mir=o.face<0?1:-1}}   // sans Princesse : de profil, tête basse ; avec elle : de face, elle dans les bras
 else if(marche){q='p';mir=(o.face<0?-1:1)*r.sens}else{q='f';mir=o.face<0?-1:1}
 const s=r[q+(eo?'O':'')]||r[q];if(!s)return;
 let x=o.x-CX,y=o.y-CY,sx=1,sy=1,rot=0,dy=0;
 if(eo){// l'écho : étiré, tremblé, penché vers le héros
  const ph=t*1.6+o.x*.1;sy=1.16+.04*sin(ph*2);sx=.9-.03*sin(ph*2);rot=clamp((h.x-o.x)/300,-.12,.12)+.04*sin(ph);if(hash(flo(t*9),o.x)>.93)x+=1}
 else if(marche){const f=o.af*9.5;dy=-abs(sin(f))*1.3;rot=sin(f)*.06;sy=1-abs(cos(f))*.025}
 else{const f=o.af*(o.st==='parle'?7:2.2);sy=1+.012*sin(f)+(o.st==='parle'?.02*max(0,sin(f*1.7)):0);dy=o.st==='parle'?-max(0,sin(f*1.7))*.6:0}
 g.save();g.translate(x,y+dy);g.rotate(rot);g.scale(sx*mir,sy);g.drawImage(s.c,-s.ax,-s.ay,s.w,s.h);g.restore();
 if(eo){// deux yeux qui suivent le héros
  const hy=y-s.h*sy*.86,ex=x+clamp((h.x-o.x)*.02,-1.6,1.6),ey=hy+clamp((h.y-o.y)*.01,-.6,.8),bl=sin(t*2.3+o.x)>.96;
  g.fillStyle='#ffe46a';if(!bl){g.beginPath();g.arc(ex-1.3,ey,.75,0,TAU);g.arc(ex+1.3,ey,.75,0,TAU);g.fill();g.fillStyle='#1a0408';g.beginPath();g.arc(ex-1.3+(h.x>o.x?.25:-.25),ey,.32,0,TAU);g.arc(ex+1.3+(h.x>o.x?.25:-.25),ey,.32,0,TAU);g.fill()}}}
function pdOmbre(g,o,r){g.drawImage(PSH,o.x-CX-r,o.y-CY-r*.38,r*2,r*.76)}
// les taches de sang d'un meuble peint : ce qui a changé dans sa copie en pixels (08-effets, tacheProp), posé sur l'image peinte
function pdTache(o){const a=o.s0,b=o.s,w=b.c.width,h=b.c.height;if(!a)return;
 const A=new Uint32Array(a.c.getContext('2d').getImageData(0,0,w,h).data.buffer),B=b.c.getContext('2d').getImageData(0,0,w,h),d=new Uint32Array(B.data.buffer);
 for(let i=0;i<d.length;i++)if(d[i]===A[i])d[i]=0;
 if(!o.st)o.st=mkCv(w,h);const x=o.st.getContext('2d');x.clearRect(0,0,w,h);x.putImageData(B,0,0);
 const s=o.pd.j;x.globalCompositeOperation='destination-in';x.drawImage(s.c,b.ox-s.ax,b.oy-s.ay,s.w,s.h);x.globalCompositeOperation='source-over'}
