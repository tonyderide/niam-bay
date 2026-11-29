// ====================================================================
// KAGÉ — 13 DONJON : le premier acte en entier (docs/mecanique.md §6).
// Le sanctuaire a sept salles reliées, une clé, une porte à clé, et dans
// chaque salle un petit casse-tête qui passe par la bascule Jour / Ombre :
//  · vestibule (s1) : la dalle du soleil ne s'enfonce qu'en Jour (l'Ombre ne pèse rien) ;
//  · salle de la clé (s2) : la clé tombe derrière un mur de papier qui n'existe qu'en Jour ;
//  · galerie des lanternes (s5) : trois lanternes ne prennent que la flamme noire (Ombre),
//    puis le coffre du gardien donne l'objet du donjon, la LANTERNE DU GARDIEN ;
//  · bains (s3) : le levier est sur l'îlot ; en Ombre le bassin a caillé, on marche dessus ;
//  · réserve (s4) : le coffre est tenu par des chaînes de lumière (elles n'existent pas en Ombre) ;
//  · crypte du gouffre (s6) : un pont de mains n'existe qu'en Ombre ; de l'autre côté,
//    la lanterne-sceau ne prend que la flamme claire (Jour, avec la lanterne) et ouvre le parvis ;
//  · parvis : la Dame aux mille lanternes, trois phases, trois rideaux différents.
// Dans la rue, la lanterne sert encore : trois lanternes mortes où parle Mio (13-rue.js).
// Des vasques de sang permettent toujours de payer l'Ombre près d'un casse-tête.
// État : G.dj (sauvé). Rien ici ne tourne quand G.mode est posé.
// ====================================================================
const DJS={};    // images du donjon (cuites une fois au démarrage)
const DJL=[[91,5.2],[96,9.6],[101,5.2]];                                  // lanternes de la galerie (tuiles)
const DJV=[[76,7.4],[92.5,9.6],[74.5,38.7],[95.5,44.2],[105,38.7],[118.5,44.2],[31.6,25.4]];   // vasques de sang (la dernière : dans la rue, devant la ruelle de la palissade)
const PLAQ={x:79*TU,y:31*TU},COFG={x:96*TU,y:7*TU},LSC={x:118*TU,y:41.4*TU};
const GOUF={x0:109,x1:113,y0:37,y1:45,p0:40,p1:42};                     // le gouffre, et les rangées où passe le pont d'ombre
const DJP=[];   // les objets du donjon dans la liste triée (coffre du gardien)
function etatDJ(){return{plaque:0,lant:[0,0,0],cof:0,objet:0,sceau:0,mio:[0,0,0],miofin:0,vas:[0,0,0,0,0,0,0],dit:{},chute:0}}

// ---------- images
function mkPapier(){const S=new Spr(32,34),B=PAL.bois,P=PAL.papier;   // mur de papier (shoji) : cadre de bois, carreaux de papier, un trou de doigt
 for(let y=2;y<34;y++)for(let x=0;x<32;x++){const cad=x<2||x>29||y<4||y>31||x===15||x===16,gr=(x-2)%7===0||(y-4)%7===0;
  S.raw(x,y,cad?B.s[(x===0||y===2)?1:3]:gr?B.s[2]:P.s[(hash(x>>1,y>>1)>.85)?2:3+((x+y)&1&&y<12?1:0)],B.o)}
 for(const[x,y]of[[9,17],[10,17],[9,18],[24,24]])S.raw(x,y,NOIR);for(let x=0;x<32;x++)S.raw(x,1,B.s[4],B.o);return S.fin(0,34)}
function mkPorteSceau(){const S=new Spr(16,46),L=PAL.rouge,O=PAL.or;
 for(let y=2;y<46;y++)for(let x=0;x<16;x++)S.raw(x,y,(x===0||x===15)?L.s[0]:(y===2||y===45)?O.s[1]:L.s[1+((hash(x>>2,y>>3)*2)|0)+(x<4?1:0)],L.o);
 for(let a=0;a<TAU;a+=.12){S.raw(rond(8+cos(a)*5.5),rond(22+sin(a)*5.5),O.s[3])}S.ball(8,22,3,3,O,{b:.15});S.raw(7,21,NOIR);S.raw(8,23,NOIR);
 for(let y=30;y<40;y++)for(let x=5;x<11;x++)S.raw(x,y,PAL.papier.s[y===30?2:3],PAL.papier.o);S.raw(7,33,NOIR);S.raw(8,34,NOIR);S.raw(7,36,NOIR);return S.fin(0,46)}
function mkVasque(omb){const S=new Spr(22,20),St=omb?PAL.osO:PAL.dalle,Sg=PAL.sang;
 S.ball(11,17,6,2.2,St,{b:.05});S.seg(11,16,11,11,2.2,St,{b:.1});S.ball(11,9,9,3.6,St,{b:.15});S.ball(11,8.2,7,2.2,Sg,{b:.1});S.raw(8,7,Sg.s[4]);S.raw(9,7,Sg.s[4]);S.raw(13,8,Sg.s[3]);
 if(omb){S.raw(3,9,hx('ffe46a'));S.raw(19,9,hx('ffe46a'))}else{S.raw(4,10,PAL.or.s[3]);S.raw(18,10,PAL.or.s[3])}return S.fin(11,17)}
function mkCoffreG(ouv){const S=new Spr(36,32),N=PAL.nuit,O=PAL.or,ox=18;   // le coffre du gardien : laque noire, ferrures d'or, gros cadenas en forme de lanterne
 for(let y=14;y<29;y++)for(let x=3;x<33;x++)S.raw(x,y,(x<5||x>30)?O.s[1]:(x===17||x===18)?O.s[2]:(y===14)?N.s[3]:N.s[1+((x>>2)&1)],N.o);
 if(ouv){for(let y=3;y<11;y++)for(let x=4;x<32;x++)S.raw(x,y,(x===4||x===31||y===3)?O.s[2]:N.s[2],N.o);for(let x=5;x<31;x++){S.raw(x,12,O.s[4],N.o);S.raw(x,13,O.s[3],N.o);S.raw(x,11,NOIR,N.o)}}
 else{for(let y=6;y<14;y++){const ins=y<9?9-y:0;for(let x=3+ins;x<33-ins;x++)S.raw(x,y,(x<6||x>29)?O.s[2]:(x===17||x===18)?O.s[3]:N.s[y<9?3:2],N.o)}S.ball(18,17,3.4,4,O,{b:.2});S.rect(17,16,2,3,NOIR)}
 return S.fin(ox,28)}
function mkLantSceau(){const S=new Spr(34,62),St=PAL.dalle,O=PAL.or;   // la lanterne-sceau : grande lanterne de pierre au cercle d'or
 S.ball(17,57,13,4,St,{b:.08});S.ball(17,53,10,3,St,{b:.14});S.seg(17,51,17,36,4,St,{d:.2,b:.1});S.ball(17,34,12,3.6,St,{b:.16});
 for(let y=18;y<32;y++)for(let x=6;x<28;x++)S.raw(x,y,(x<9||x>24||y<20||y>29)?St.s[3]:PAL.nuit.s[1],St.o);
 for(let a=0;a<TAU;a+=.15)S.raw(rond(17+cos(a)*4.5),rond(25+sin(a)*3.6),O.s[2]);
 for(let y=6;y<18;y++){const w=17-(17-y)*1.25;for(let x=-w;x<=w;x++)S.px(17+x,y,St.s[y===17?1:4],St.o)}S.ball(17,5,2.4,2.4,St,{b:.2});S.raw(17,2,O.s[3]);return S.fin(17,57)}
function mkLantMio(on){const S=new Spr(16,44),B=PAL.bois,P=on?PAL.papier:PAL.gris;   // lanterne de la rue où parle Mio : poteau, potence, lanterne ronde (grise si morte)
 S.seg(4,42,4,6,1.1,B,{b:.1});S.seg(4,6,12,6,.8,B);S.raw(12,7,B.s[1]);S.raw(12,8,B.s[1]);S.ball(12,15,4,5,P,{b:on?.3:-.05});for(let y=11;y<20;y+=3)for(let x=8;x<17;x++)if(S.has(x,y))S.raw(x,y,P.s[0],P.o);
 S.ball(12,10,2.4,1,B);S.ball(12,20.5,2,.9,B);if(!on){S.raw(11,14,NOIR);S.raw(13,14,NOIR);S.raw(12,16,NOIR)}S.ball(4,42,3,1.3,B);return S.fin(4,42)}
function mkIcoLant(){const S=new Spr(14,14);S.rect(6,0,2,2,PAL.gris.s[2],PAL.gris.o);S.ball(7,3,3,1.2,PAL.bois);S.ball(7,7.5,4,4,PAL.papier,{b:.3});S.rect(6,6,2,3,PAL.feu.s[4]);S.ball(7,12,3,1,PAL.bois);return S.fin(7,7)}
// un os de main, couché : le pont d'ombre en est fait
function mkPont(){const W_=5*TU,H_=3*TU,S=new Spr(W_,H_),O=PAL.osO,C=PAL.chair;
 for(let y=1;y<H_-1;y++)for(let x=0;x<W_;x++){const pl=flo(x/7),j=x%7;S.raw(x,y,j===0?NOIRO:(y<3||y>H_-4)?C.s[2]:O.s[2+((hash(pl,y>>2)*3)|0)+(j===1?1:0)],NOIRO)}
 for(let x=3;x<W_;x+=9){for(let k=0;k<4;k++){S.raw(x+k,0,O.s[4]);S.raw(x+k,H_-1,O.s[4])}S.raw(x+1,1,O.s[5]);S.raw(x+2,H_-2,O.s[5])}
 for(let x=10;x<W_;x+=17){const y=8+((x>>4)&1)*12;S.raw(x,y,hx('ffe46a'));S.raw(x+1,y,hx('ff3020'))}   // des yeux qui s'ouvrent dans les planches
 return S.fin(0,0,1)}
function cuitDonjon(){DJS.papier=mkPapier();DJS.sceau=mkPorteSceau();DJS.vas=[mkVasque(0),mkVasque(1)];DJS.cof=[mkCoffreG(0),mkCoffreG(1)];DJS.lsc=mkLantSceau();DJS.mio=[mkLantMio(0),mkLantMio(1)];DJS.ico=mkIcoLant();DJS.pont=mkPont();
 DEC.papier=DJS.papier;DEC.porteSceau=DJS.sceau}

// ---------- construction (après ajouteDecor, avant l'Ombre et le Jour : le mobilier y gagne ses deux visages)
function construireDonjon(){cuitDonjon();
 DJL.forEach(([x,y])=>{const p=meuble('lantPierre',x*TU,y*TU,5);p.djl=1});
 DJV.forEach(([x,y],i)=>{const p=prop('vasque',x*TU,y*TU,5);p.s=DJS.vas[0];p.vas=i;ombreSol(x*TU,y*TU,9,3)});
 {const p=prop('lantSceau',LSC.x,LSC.y,8);p.s=DJS.lsc;ombreSol(LSC.x,LSC.y,14,4)}
 for(const[x,ty]of MIOL){const p=prop('lantMio',x,ty*TU,3);p.s=DJS.mio[0];p.mio=1;ombreSol(x,ty*TU,5,2)}
 lum(96*TU,6*TU,80,'cyan',.45,0);lum(110*TU,41*TU,120,'violet',.4,0);lum(LSC.x,LSC.y-20,70,'or',.4,0);lum(79*TU,40*TU,60,'cyan',.3,0)}
// après le Jour : le gouffre est peint dans les deux sols, le calque de l'Ombre s'y efface ; vasques et lanternes reçoivent leur visage de l'Ombre
function peindreDonjon(){
 for(const p of props){if(p.nom==='vasque'){p.s=DJS.vas[0];p.so=DJS.vas[1]}else if(p.nom==='lantSceau'){p.s=DJS.lsc;p.so=null}else if(p.nom==='lantMio'){p.s=DJS.mio[0];p.so=null}}
 const x0=GOUF.x0*TU,x1=(GOUF.x1+1)*TU,y0=GOUF.y0*TU,y1=(GOUF.y1+1)*TU,w=x1-x0,h=y1-y0;
 for(const[cv,omb]of[[SOLJ,0],[SOLN,1]]){const g=cv.getContext('2d'),im=g.getImageData(x0,y0,w,h),d=new Uint32Array(im.data.buffer);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const bx=min(x,w-1-x),fond=vnoise((x0+x)/9,(y0+y)/7),k=min(1,bx/22);let c;
   if(bx<2)c=omb?hx('2a0810'):hx('8a7a66');                                                // la lèvre du gouffre
   else if(bx<7)c=omb?(((y>>1)&1)?hx('3a0c16'):hx('240610')):(((y>>2)+(x>>2))&1?hx('5a4a5a'):hx('463a4c'));   // la falaise
   else c=omb?(fond>.62&&hash(x0+x,y0+y)>.6?hx('ff3a20'):hx(k>.6?'0a0206':'14040c')):(fond>.7&&hash(x0+x,y0+y)>.97?hx('6a6488'):hx(k>.6?'0a0814':'161428'));   // le noir, des braises au fond côté Ombre
   d[y*w+x]=c}
  g.putImageData(im,x0,y0)}
 if(ENVC)ENVC.getContext('2d').clearRect(x0,y0,w,h)}

// ---------- la bascule change le monde : palissade, mur de papier, bassin caillé, pont d'ombre
function mondeBascule(h){const o=h.omb?1:0;setPorte('palis',o);setPorte('papier',o);
 for(let y=41;y<=44;y++)for(let x=76;x<=81;x++)sol[y*MW+x]=o?0:2;
 for(let y=GOUF.p0;y<=GOUF.p1;y++)for(let x=GOUF.x0;x<=GOUF.x1;x++)sol[y*MW+x]=o?0:2;
 if(o||!G)return;
 for(const e of ENN){if(e.mort||e.ty>=8)continue;const v=sol[(e.y>>4)*MW+(e.x>>4)];if(v){bulle(e,pick(['GLOUGLOU !','AAAAAH...','PAS LE BAIN !','JE SAIS PAS NAGER !']),1,-e.hc*2-6);tue(e,'bombe',0,1)}}
 if(!libre(h.x,h.y,3))degage(h)}
// le héros revient au Jour sur un bassin ou un pont qui n'existe plus : plouf, puis le bord le plus proche
function degage(h){const gouf=h.x>=GOUF.x0*TU&&h.x<(GOUF.x1+1)*TU&&h.y>=GOUF.y0*TU,x0=h.x,y0=h.y;let bx=G.check.x,by=G.check.y;
 search:for(let r=10;r<200;r+=6)for(let a=0;a<TAU;a+=.2){const x=x0+cos(a)*r,y=y0+sin(a)*r*.8;if(libre(x,y,4)&&!propBloque(x,y,4)){bx=x;by=y;break search}}
 for(let i=0;i<14;i++)part('etin',x0+rr(-8,8),y0,rr(0,10),rr(-50,50),rr(-30,30),rr(40,110),.6,gouf?'#ff5a40':h.omb?'#ff6a5a':'#a8fff0',1,200);
 if(ESSAI)(window.__ev=window.__ev||[]).push(flo(G.temps)+' CHUTE '+(x0/TU).toFixed(1)+','+(y0/TU).toFixed(1)+' sang='+rond(h.sang));h.x=bx;h.y=by;h.lx=bx;h.ly=by;h.roulT=0;jouer(h,'plouf',.8,.6);h.inv=max(h.inv,1.2);G.dj.chute++;G.secousse=max(G.secousse,4);son('ploc');
 chiffre(h.x,h.y-36,gouf?'TU TOMBES !':'PLOUF !','#a8fff0',2,1.1);bulle(h,pick(gouf?['C\'ÉTAIT PROFOND.','J\'AI VU LE FOND. IL M\'A VU AUSSI.','LE PONT ÉTAIT EN OMBRE, ÉVIDEMMENT.']:['IL EST FROID !','MAMIE M\'AVAIT DIT DE PAS NAGER APRÈS MANGER.','PLUS JAMAIS LE JOUR SUR L\'EAU.']),2,-36)}
function dit(k,t,c){const D=G.dj;if(G.t-(D.dit[k]||-99)<5)return;D.dit[k]=G.t;note(t,c||'#a8fff0')}
function donneCarte(titre){const h=G.h;h.pts++;G.cartesTitre=titre;G.niveauT=.6}

// ---------- chaque pas
// ---------- le sang sèche : bande après bande, la salle où l'on est brunit puis pâlit (défaut « sol tout rouge en fin de salle »)
// le sang frais reste vif ; au bout d'une minute, l'ancien n'est plus qu'une trace brune. Les glissades (sangT) et l'humidité (HUM) baissent avec.
const SECH={t:0,b:0};
function majSechage(dt){SECH.t-=dt;if(SECH.t>0)return;const z=G.zone,x0=z.x0*TU,y0=z.y0*TU,w=(z.x1-z.x0+1)*TU,hh=(z.y1-z.y0+1)*TU,nb=Math.ceil(hh/32);SECH.t=.8/nb;const b=SECH.b=(SECH.b+1)%nb,y=y0+b*32;
 solx.globalCompositeOperation='source-atop';solx.globalAlpha=.09;solx.fillStyle='#2a1206';solx.fillRect(x0,y,w,32);
 solx.globalCompositeOperation='destination-out';solx.globalAlpha=.1;solx.fillStyle='#000';solx.fillRect(x0,y,w,32);solx.globalAlpha=1;solx.globalCompositeOperation='source-over';
 for(let ty=y>>4;ty<=(y+31)>>4&&ty<MH;ty++)for(let tx=z.x0;tx<=z.x1;tx++){const i=ty*MW+tx;if(sangT[i]>0&&(G.n&1))sangT[i]--}
 for(let yy=y>>3;yy<(y+32)>>3;yy++)for(let xx=x0>>3;xx<(x0+w)>>3&&xx<HMW;xx++){const i=yy*HMW+xx;if(HUM[i]>0)HUM[i]=max(0,HUM[i]-6)}}
function majDonjon(dt){const h=G.h,D=G.dj;majSechage(dt);if(h.mort)return;const z=G.zone.id;
 // vasques de sang : on y trempe la main
 for(const p of props){if(p.vas===undefined)continue;const i=p.vas;if(D.vas[i]>0){D.vas[i]-=dt;continue}
  if(abs(h.x-p.x)<15&&abs(h.y-p.y)<13&&h.sang<60){D.vas[i]=7;h.sang=60;son('goutte');chiffre(p.x,p.y-24,'+SANG','#ff4a4a',1,.9);dit('vas','VASQUE DE SANG : SERS-TOI. C\'EST OFFERT PAR LA MAISON.','#ff9a8a');
   for(let k=0;k<8;k++)part('sang',p.x+rr(-4,4),p.y,9,rr(-30,30),rr(-20,20),rr(40,90),.8,SGC[4],1,300)}}
 // la dalle du soleil
 if(!PORTES.bains.ouv&&abs(h.x-PLAQ.x)<13&&abs(h.y-PLAQ.y)<10){if(!h.omb){D.plaque=1;setPorte('bains',1);son('dong');G.secousse=6;fumee(79*TU,34.5*TU,4,10,'#c49a5c');jouer(h,'pousse',.5,.25);
   banniere('CLONK !','LA DALLE DU SOLEIL S\'ENFONCE. LA GRILLE DU SUD S\'OUVRE.',2.6);anneau(PLAQ.x,PLAQ.y,4,40,'#ffd24a',.5);sauver(1)}else dit('plaque','TON OMBRE NE PÈSE RIEN. REVIENS EN JOUR POUR T\'APPUYER DESSUS.')}
 // la galerie : trois lanternes à flamme noire, puis le coffre du gardien
 if(z==='s5'){DJL.forEach(([tx,ty],i)=>{if(D.lant[i])return;const x=tx*TU,y=ty*TU;if(hyp(h.x-x,(h.y-y)*1.3)>22)return;
   if(h.omb){D.lant[i]=1;son('basc');eclair(x,y-20,90,'violet',1,.5);anneau(x,y-18,4,40,'#b48cff',.4);chiffre(x,y-34,'LA FLAMME NOIRE PREND','#c8a8ff',1,1.1);
    const n=D.lant[0]+D.lant[1]+D.lant[2];if(n===3){D.cof=1;banniere('UN COFFRE SORT DU SOL','LES TROIS LANTERNES BRÛLENT NOIR.',2.6);fumee(COFG.x,COFG.y,6,16,'#b48cff');G.secousse=8;son('dong')}else note('LANTERNE '+n+' / 3','#c8a8ff');sauver(1)}
   else dit('lant','CETTE LANTERNE NE PREND QUE LA FLAMME NOIRE. PASSE EN OMBRE.')})
  if(D.cof&&!D.objet&&hyp(h.x-COFG.x,(h.y-COFG.y)*1.3)<24&&h.jeuT<=0){D.objet=1;h.dir=2;jouer(h,'brandit',1.4,1.4);h.inv=max(h.inv,1.6);G.flash=.8;eclair(COFG.x,COFG.y-10,160,'or',1,.8);son('niv');
   banniere('LA LANTERNE DU GARDIEN !','ELLE ALLUME CE QUI EST MORT. EN JOUR, SA FLAMME EST CLAIRE.',3.4);for(let i=0;i<10;i++)butin('med',COFG.x+rr(-10,10),COFG.y+rr(2,8),0);
   setTimeout0(()=>note('DANS LA RUE, TROIS LANTERNES SONT MORTES. MIO PARLE PAR LES LANTERNES.','#ffe8a0'));sauver(1)}}
 // les bains : le levier de l'îlot se tire à la main
 if(z==='s3'){if(!INTER.on&&hyp(h.x-INTER.x,(h.y-INTER.y)*1.3)<17){jouer(h,'pousse',.5,.3);actionne()}
  else if(!INTER.on&&!h.omb&&abs(h.x-79*TU)<60&&h.y<41*TU&&h.y>38.5*TU)dit('eau','LE LEVIER EST SUR L\'ÎLOT. EN OMBRE, LE SANG DU BASSIN A CAILLÉ : ON MARCHE DESSUS.')}
 // la crypte : le pont n'existe qu'en Ombre ; la lanterne-sceau ne prend que la flamme claire
 if(z==='s6'){if(!h.omb&&h.x<GOUF.x0*TU&&h.x>GOUF.x0*TU-50)dit('gouf','UN GOUFFRE. CÔTÉ OMBRE, IL Y A UN PONT. FAIT DE MAINS. ELLES SONT GENTILLES.');
  if(!D.sceau&&hyp(h.x-LSC.x,(h.y-LSC.y)*1.3)<26){if(!D.objet)dit('lsc0','UNE LANTERNE ÉNORME, ÉTEINTE. IL FAUDRAIT DE QUOI L\'ALLUMER.');
   else if(h.omb)dit('lsc1','LA LANTERNE-SCEAU VEUT LA FLAMME CLAIRE : REPASSE EN JOUR.');
   else{D.sceau=1;setPorte('sceau',1);jouer(h,'brandit',1.2,1.2);h.inv=max(h.inv,1.4);G.flash=.7;G.secousse=8;son('dong');eclair(LSC.x,LSC.y-40,200,'or',1,.9);anneau(LSC.x,LSC.y-30,6,90,'#ffd24a',.6);
    banniere('LA LANTERNE-SCEAU BRÛLE','QUELQUE PART À L\'OUEST, UN SCEAU S\'OUVRE. LA DAME T\'ATTEND.',3.2);sauver(1)}}}
 majRue(dt)}
// une note qui attend la fin de la bannière (sans minuterie du navigateur : on la remet au pas suivant si une note est déjà là)
let NOTEQ=null;function setTimeout0(f){NOTEQ=f}
function majNoteQ(){if(NOTEQ&&G.ban.vie<=0&&G.note.vie<=0){const f=NOTEQ;NOTEQ=null;f()}}

// ---------- dessin
// au sol (avant les êtres) : la dalle du soleil, le pont d'ombre, la croûte du bassin côté Ombre
function donjonSol(g,x0,x1,y0,y1){if(G.mode)return;const t=G.t,D=G.dj;
 if(PLAQ.x>x0&&PLAQ.x<x1&&PLAQ.y>y0&&PLAQ.y<y1){const x=rond(PLAQ.x-CX),y=rond(PLAQ.y-CY),on=PORTES.bains.ouv,eo=ev(PLAQ.x,PLAQ.y);
  g.fillStyle='#1a1018';g.fillRect(x-12,y-6,24,12);g.fillStyle=on?'#8a6418':eo?'#3a2a50':'#d89a28';g.fillRect(x-11,y-5+(on?1:0),22,10-(on?1:0));g.fillStyle=on?'#b8923a':eo?'#5a4a80':'#ffd24a';g.fillRect(x-9,y-3+(on?1:0),18,6-(on?1:0));
  g.fillStyle=on?'#8a6418':'#fff3a8';for(let i=0;i<8;i++){const a=i*PI/4+(on?0:t*.6);g.fillRect(x+rond(cos(a)*6)-1,y+rond(sin(a)*3)-(on?0:1),2,1)}g.fillStyle='#ffffff';if(!on&&!eo&&(G.n&32))g.fillRect(x-1,y-1,2,1)}
 const px=GOUF.x0*TU,py=GOUF.p0*TU;
 if(px<x1&&px+5*TU>x0&&py<y1+40&&py+3*TU>y0-40){const eo=ev(px+40,py+24);
  if(eo){g.drawImage(DJS.pont.c,px-CX,py-CY);for(let i=0;i<4;i++){const hx_=px+10+i*19,b=sin(t*3+i)*1.5;g.fillStyle='#d8caa0';g.fillRect(rond(hx_-CX),rond(py-3+b-CY),2,3);g.fillRect(rond(hx_+2-CX),rond(py-4+b-CY),2,4);g.fillRect(rond(hx_-CX),rond(py+3*TU+b-CY),2,3)}}   // des doigts qui tiennent le pont
  else if(D&&!D.sceau&&(G.n&32)){g.fillStyle='rgba(180,140,255,.35)';for(let x=px+4;x<px+5*TU;x+=8)g.fillRect(x-CX,py+20-CY,4,1)}}   // côté Jour : une trace du pont, à peine
 if(76*TU<x1&&82*TU>x0&&41*TU<y1&&45*TU>y0&&ev(79*TU,43*TU)){g.fillStyle='rgba(40,4,12,.55)';for(let y=41*TU+3;y<45*TU;y+=6)for(let x=76*TU+((y>>1)&7);x<82*TU;x+=13)g.fillRect(x-CX,y-CY,6,2)}}   // le bassin caillé
// dans la liste triée : le coffre du gardien, les chaînes de lumière du coffre de la réserve
function pousseDonjon(x0,x1,y0,y1){if(G.mode)return;const D=G.dj;if(D.cof&&COFG.x>x0&&COFG.x<x1&&COFG.y>y0&&COFG.y<y1)pousse(DJP[0]||(DJP[0]={k:'dj',t:'cof'}),COFG.y)}
function dessineDJ(g,o){const D=G.dj;if(o.t==='cof'){const s=DJS.cof[D.objet?1:0],b=D.objet?0:rond(abs(sin(G.t*3))*2);img(g,{c:s.c,ox:s.ox,oy:s.oy+b},COFG.x,COFG.y);if(!D.objet&&(G.n&16))drawTMonde(g,'OUVRE-MOI',COFG.x,COFG.y-40)}}
function chainesLumiere(g,c){const x=rond(c.x-CX),y=rond(c.y-CY),t=G.t;
 g.globalCompositeOperation='lighter';g.globalAlpha=.55+.2*sin(t*5);g.drawImage(LS.or,x-26,y-34,52,44);g.globalAlpha=1;g.globalCompositeOperation='source-over';
 for(const[a,b]of[[-18,-22],[18,-22],[-17,4],[17,4],[0,-30]])for(let k=0;k<=12;k++){const q=k/12,px=rond(x+lerp(a,0,q)),py=rond(y+lerp(b,-8,q)+sin(q*PI)*3);g.fillStyle=((k+flo(t*8))&1)?'#fff8d0':'#ffb02e';g.fillRect(px-1,py-1,3,2);g.fillStyle='#7a4a10';g.fillRect(px-1,py+1,3,1)}
 g.fillStyle='#ffffff';g.fillRect(x-2,y-11,5,5);g.fillStyle='#ffd24a';g.fillRect(x-1,y-10,3,3)}
function drawTMonde(g,t,x,y){g.fillStyle='rgba(12,8,24,.7)';const w=t.length*6+4;g.fillRect(rond(x-CX-w/2),rond(y-CY-1),w,9);g.fillStyle='#ffd24a';let px=rond(x-CX-w/2+2);for(const ch of t){px+=6}drawT(g,t,rond(x-CX),rond(y-CY),'#ffd24a',{al:'c',ol:''})}
// après la lumière : flammes des lanternes allumées
function donjonBrille(g,x0,x1,y0,y1){if(G.mode)return;const t=G.t,D=G.dj;
 const fl=(x,y,noire,gros)=>{if(x<x0||x>x1||y<y0-40||y>y1+60)return;const eo=ev(x,y),f=noire||eo?FLAM[2][flo(t*10+x)&3]:FLAMJ[flo(t*10+x)&3],k=gros?2:1;g.drawImage(f.c,rond(x-CX-f.ox*k),rond(y-CY-f.oy*k),f.c.width*k,f.c.height*k)};
 DJL.forEach(([tx,ty],i)=>{if(D.lant[i])fl(tx*TU,ty*TU-17,1)});
 if(D.sceau)fl(LSC.x,LSC.y-30,0,1);
 MIOL.forEach(([x,ty],i)=>{if(!D.mio[i])return;const y=ty*TU-28;if(x<x0||x>x1)return;g.globalCompositeOperation='lighter';g.globalAlpha=.55+.15*sin(t*3+i);g.drawImage(LS.chaud,rond(x+8-CX-14),rond(y-CY-14),28,28);g.globalAlpha=1;g.globalCompositeOperation='source-over';
  if(PDON())return;const s=DJS.mio[1];g.drawImage(s.c,rond(x-CX-s.ox),rond(ty*TU-CY-s.oy))})}
function lumDonjon(){if(G.mode||!G.dj)return;const D=G.dj;DJL.forEach(([tx,ty],i)=>{if(D.lant[i])addL(tx*TU,ty*TU-16,70,'violet',.8,null)});if(D.sceau)addL(LSC.x,LSC.y-34,130,'or',.9,null);if(D.cof&&!D.objet)addL(COFG.x,COFG.y-6,60,'or',.6+.15*sin(G.t*4),null);
 MIOL.forEach(([x,ty],i)=>{if(D.mio[i])addL(x+8,ty*TU-28,60,'chaud',.8,null)})}
