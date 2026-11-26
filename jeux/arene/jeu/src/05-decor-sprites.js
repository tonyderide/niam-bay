// ====================================================================
// KAGÉ — 05 DÉCOR ET OBJETS : maisons, mobilier de rue, donjon, tirs, butin
// ====================================================================
// ---------- maison du vieux quartier : toit de tuiles bleues, façade de bois, fenêtres de papier
// rend {c,fen:[{x,y,w,h}],porte:x} ; origine en bas à gauche ; hauteur 160 (toit 96, façade 64)
function mkMaison(w,v){const S=new Spr(w,160),Rf=PAL.toit,M=PAL.mur,B=PAL.bois,rh=96,fen=[];
 for(let y=rh-4;y<160;y++)for(let x=0;x<w;x++){let c=M.s[2+((hash(x>>2,(y>>2)+v)+hash(x,y)*.4)>.92?1:0)];if(y<rh+7)c=M.s[0];else if(y<rh+13)c=M.s[1];S.raw(x,y,c)}
 for(let y=150;y<160;y++)for(let x=0;x<w;x++)S.raw(x,y,B.s[(x%7===0)?0:y===150?3:1+((hash(x/7|0,v)*2)|0)]);
 const np=max(2,rond(w/34));for(let i=0;i<=np;i++){const px=min(w-3,rond(i*(w-3)/np));for(let y=rh;y<160;y++){S.raw(px,y,B.s[3]);S.raw(px+1,y,B.s[2]);S.raw(px+2,y,B.s[0])}}
 for(let x=0;x<w;x++){S.raw(x,rh+13,B.s[3]);S.raw(x,rh+14,B.s[1]);S.raw(x,rh+15,B.s[0])}
 // porte à rideau et fenêtres
 const dx=rond(w*(v%3===0?.5:v%3===1?.26:.72))-9,KR=PAL[['kim2','kim1','kim4','kim3','kim5'][v%5]];
 for(let y=rh+22;y<152;y++)for(let x=dx;x<dx+18;x++)S.raw(x,y,(x===dx||x===dx+17)?B.s[3]:(x===dx+9)?B.s[0]:hx('0c0a14'));
 for(let y=rh+20;y<rh+33;y++)for(let x=dx-1;x<dx+19;x++){const k=(x-dx+1)%7;S.raw(x,y,k===0&&y>rh+24?hx('0c0a14'):y===rh+20?B.s[4]:KR.s[y>rh+29?1:2])}
 for(let i=0;i<3;i++){S.raw(dx+2+i*7,rh+25,BLANC);S.raw(dx+3+i*7,rh+26,BLANC);S.raw(dx+2+i*7,rh+27,BLANC)}
 const wins=[];for(let i=0;i<=np-1;i++){const x0=rond(i*(w-3)/np)+6,x1=rond((i+1)*(w-3)/np)-4;if(x1-x0<14)continue;if(dx+18>x0-2&&dx<x1+2)continue;wins.push([x0,min(x1,x0+26)])}
 wins.forEach((q,i)=>{const lit=hash(v*13+i,7)>.3,P=PAL.papier,x0=q[0],x1=q[1],y0=rh+24,y1=rh+44;
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const fr=x===x0||x===x1-1||y===y0||y===y1-1,gr=(x-x0)%5===0||(y-y0)%7===0;S.raw(x,y,fr?B.s[0]:lit?(gr?P.s[0]:P.s[2+((hash(x,y)>.7)|0)]):gr?hx('141428'):hx('252a4c'))}
  if(lit)fen.push({x:x0,y:y0-160,w:x1-x0,h:y1-y0})});
 // le toit
 for(let y=0;y<rh;y++){const k=y/rh,ins=rond((1-k)*9);for(let x=ins;x<w-ins;x++){const row=flo(y/6),ty=y%6,tx=(x+(row&1)*4)%8;
   let l=.2+k*.45+(ty===0?-.22:ty<2?.1:0)+(tx===0?-.16:0)+(hash(x>>3,row+v*7)-.5)*.16;if(y<4)l=.75-y*.08;if(y>rh-4)l=y===rh-3?.8:.05;if(x-ins<2||w-ins-x<=2)l-=.2;
   S.raw(x,y,S.sh(Rf,l,x,y,0))}}
 for(let x=7;x<w-7;x+=9){S.raw(x,2,Rf.s[5]);S.raw(x+1,2,Rf.s[5]);S.raw(x,3,Rf.s[1])}
 const o=S.fin(0,160,true);o.fen=fen;o.porte=dx+9;o.dx=dx;o.np=np;o.wins=wins.map(q=>({x:q[0],y:rh+24,w:q[1]-q[0],h:20}));return o}
// toit du premier plan (on passe derrière)
function mkToitDevant(w,v){const S=new Spr(w,72),Rf=PAL.toit;
 for(let y=0;y<72;y++){const k=y/72,ins=y<8?rond((8-y)*.8):0;for(let x=ins;x<w-ins;x++){const row=flo(y/6),ty=y%6,tx=(x+(row&1)*4)%8;
   let l=.5-k*.34+(ty===0?-.22:ty<2?.1:0)+(tx===0?-.16:0)+(hash(x>>3,row+v*5)-.5)*.16;if(y<3)l=y===1?.85:.1;if(y>22&&y<27)l=y===24?.8:.55;if(x-ins<2||w-ins-x<=2)l-=.25;
   S.raw(x,y,S.sh(Rf,l,x,y,0))}}
 for(let x=6;x<w-6;x+=9){S.raw(x,23,Rf.s[5]);S.raw(x+1,23,Rf.s[5])}
 return S.fin(0,0,true)}

// ---------- flammes (feu des vivants, feu follet de l'Ombre)
function mkFlamme(fr,bleu){const S=new Spr(18,24),F=bleu===2?FNOIR:(bleu?PAL.cyan:PAL.feu).s,n=F.length;
 for(const[ci,sc,up]of[[0,1,0],[1,.82,0],[2,.6,.5],[3,.4,1],[n-1,.2,1.5]])for(let i=0;i<6;i++){const y=20-i*2.7*(.6+sc*.4)-up,r=4.4*sc*(1-i/6.4),x=9+sin(fr*1.9+i*1.3)*i*.42+sin(fr*.9)*.4;if(r>.4)S.disc(x,y,r,r*1.15,F[min(n-1,ci)])}
 S.px(9+sin(fr*2.3)*3,6-((fr*2)%5),F[min(n-1,3)]);return S.fin(9,21,true)}
const FLAM=[[],[]];
// ---------- lanternes de guirlande : 0 rouge, 1 blanche, 2 dorée ; version Ombre bleutée
function mkLanterne(c,omb){const S=new Spr(11,15),R=omb?PAL.cyan:[PAL.lamp,PAL.papier,PAL.or][c];S.rect(5,0,1,2,NOIR);S.ball(5.5,7,4.2,4.6,R,{b:.22});
 for(let j=4;j<=10;j+=3)for(let i=1;i<10;i++)if(S.has(i,j))S.px(i,j,R.s[1]);S.rect(4,2,3,1,PAL.bois.s[1],PAL.bois.o);S.rect(4,11,3,1,PAL.bois.s[1],PAL.bois.o);S.rect(5,12,1,2,PAL.or.s[2]);return S.fin(5,2)}
// ---------- mobilier
function mkLampadaire(){const S=new Spr(22,52),B=PAL.bois;S.ball(11,48,4,1.8,PAL.gris,{b:-.1});S.seg(11,47,11,16,1.1,B,{b:.1});S.seg(11,16,17,14,.8,B);
 S.rect(15,15,1,3,NOIR);S.ball(17.5,22,4.2,5,PAL.papier,{b:.25});for(let j=19;j<=25;j+=3)for(let i=13;i<22;i++)if(S.has(i,j))S.px(i,j,PAL.papier.s[1]);S.rect(15,17,5,1,B.s[1],B.o);S.rect(15,27,5,1,B.s[1],B.o);return S.fin(11,48)}
function mkTonneau(){const S=new Spr(18,22),B=PAL.bois;S.ball(9,17,6.5,3,B,{b:-.1});S.seg(9,16,9,7,6.2,B,{d:.2});S.ball(9,5.5,6,2.6,B,{b:.15});for(let i=3;i<16;i++){if(S.has(i,9))S.px(i,9,PAL.gris.s[2],B.o);if(S.has(i,15))S.px(i,15,PAL.gris.s[1],B.o)}return S.fin(9,18)}
function mkCaisse(){const S=new Spr(18,20),B=PAL.bois;for(let y=6;y<18;y++)for(let x=2;x<16;x++)S.raw(x,y,B.s[(x===2||x===15||y===6||y===17)?1:(x+y)%5===0?2:3],B.o);for(let y=2;y<6;y++)for(let x=3;x<17;x++)S.raw(x,y,B.s[y===2?5:4],B.o);
 for(let i=0;i<10;i++){S.raw(3+i,7+i,B.s[1]);S.raw(14-i,7+i,B.s[1])}return S.fin(9,17)}
function mkPot(v){const S=new Spr(18,24);S.ball(9,19,4,3.4,v?PAL.kim2:PAL.rouge,{b:-.05});S.ball(9,16,4.4,1.6,v?PAL.kim2:PAL.rouge,{b:.15});
 for(let i=0;i<6;i++){const a=-PI/2+(i-2.5)*.42;S.seg(9,15,9+cos(a)*8,15+sin(a)*9,.8,PAL.vert,{b:i&1?.15:-.05})}if(v){S.raw(6,6,PAL.rouge.s[3]);S.raw(12,7,PAL.or.s[3]);S.raw(9,5,PAL.rouge.s[4])}return S.fin(9,21)}
function mkBanc(){const S=new Spr(30,14),B=PAL.bois;S.rect(3,8,2,5,B.s[1],B.o);S.rect(25,8,2,5,B.s[1],B.o);for(let y=4;y<9;y++)for(let x=1;x<29;x++)S.raw(x,y,B.s[y===4?4:y===8?1:3],B.o);return S.fin(15,12)}
function mkVelo(){const S=new Spr(30,22),G=PAL.gris;for(const cx of[7,23]){for(let a=0;a<TAU;a+=.2){S.px(cx+cos(a)*5.5,15+sin(a)*5.5,G.s[1],G.o)}S.raw(cx,15,G.s[3])}
 S.seg(7,15,13,7,.6,PAL.rouge);S.seg(13,7,21,7,.6,PAL.rouge);S.seg(21,7,23,15,.6,PAL.rouge);S.seg(13,7,16,15,.6,PAL.rouge);S.seg(16,15,7,15,.6,PAL.rouge);S.seg(21,7,20,3,.6,G);S.rect(18,2,5,1,NOIR);S.rect(11,5,4,1,NOIR);
 for(let y=1;y<6;y++)for(let x=3;x<10;x++)S.raw(x,y+4,PAL.paille.s[(x+y)&1?2:1],PAL.paille.o);return S.fin(15,20)}
function mkEchoppe(){const S=new Spr(64,60),B=PAL.bois,R=PAL.rouge;
 for(let y=34;y<54;y++)for(let x=4;x<60;x++)S.raw(x,y,B.s[y===34?5:y<38?4:(x%8===0)?1:2+((hash(x>>3,3)*2)|0)],B.o);
 S.rect(6,8,2,28,B.s[3],B.o);S.rect(56,8,2,28,B.s[3],B.o);
 for(let y=2;y<17;y++){const ins=y<6?6-y:0;for(let x=ins;x<64-ins;x++){const st=flo(x/8)&1;S.raw(x,y,y>13?(((x%8)<6)?(st?R.s[2]:PAL.os.s[3]):0):st?R.s[y<4?3:2]:PAL.os.s[y<4?4:3],R.o)}}
 S.ball(20,31,5,3.4,PAL.gris,{b:.1});S.ball(20,29,4,1.4,PAL.gris,{b:-.3});for(let i=0;i<4;i++){S.ball(34+i*6,32,2.2,1.6,PAL.os,{b:.1});S.raw(34+i*6,31,PAL.or.s[2])}
 return S.fin(32,54)}
function mkCharrette(){const S=new Spr(46,40),B=PAL.bois,G=PAL.gris;for(const cx of[10,36]){for(let a=0;a<TAU;a+=.15){S.px(cx+cos(a)*6,31+sin(a)*6,B.s[1],B.o);S.px(cx+cos(a)*5,31+sin(a)*5,B.s[3],B.o)}for(let a=0;a<4;a++)S.seg(cx,31,cx+cos(a*PI/4+.3)*5,31+sin(a*PI/4+.3)*5,.4,B)}
 for(let y=18;y<28;y++)for(let x=3;x<43;x++)S.raw(x,y,B.s[y===18?5:(x%6===0)?1:3],B.o);
 S.ball(9,14,4,4,PAL.kim2,{b:.1});S.ball(18,13,3.4,5,PAL.rouge,{b:.1});S.ball(27,14,4.4,4,PAL.paille,{d:.3});S.ball(36,13,3.6,5,PAL.kim4,{b:.1});S.seg(40,18,40,2,.7,B);for(let y=2;y<9;y++)for(let x=30;x<40;x++)S.raw(x,y,(x+y)&2?PAL.or.s[2]:PAL.rouge.s[2],PAL.rouge.o);
 S.raw(18,9,G.s[4]);S.raw(9,10,PAL.or.s[4]);return S.fin(23,36)}
function mkAutel(omb){const S=new Spr(28,36),St=PAL.dalle,R=omb?PAL.violet:PAL.rouge;S.ball(14,31,10,3.4,St,{b:.1});S.seg(14,30,14,20,5,St,{d:.2,b:.1});
 for(let y=6;y<20;y++)for(let x=6;x<22;x++)S.raw(x,y,(x===6||x===21||y===19)?R.s[1]:(y>9&&x>10&&x<17)?PAL.papier.s[omb?1:3]:R.s[2],R.o);
 for(let y=1;y<7;y++){const w=13-y*.5+(y>4?3:0);for(let x=-w;x<=w;x++)S.px(14+x,y,PAL.toit.s[y===1?5:y===6?1:3],PAL.toit.o)}S.raw(13,14,PAL.or.s[3]);S.raw(14,13,PAL.or.s[4]);S.raw(14,15,PAL.or.s[2]);return S.fin(14,32)}
function mkToriiPoteau(){const S=new Spr(12,56),R=PAL.rouge;S.ball(6,52,4.4,2,PAL.gris,{b:.05});S.seg(6,50,6,4,2.4,R,{d:.1,b:.1});return S.fin(6,52)}
function mkToriiHaut(){const S=new Spr(76,20),R=PAL.rouge;for(let y=0;y<6;y++){const up=y<2?1:0;for(let x=0;x<76;x++){const cv=rond(abs(x-38)*abs(x-38)/500);if(y+cv-3<0&&0)continue;S.px(x,y+3-min(3,cv),up?NOIR:R.s[y===2?4:y===5?1:3],R.o)}}
 for(let y=12;y<16;y++)for(let x=8;x<68;x++)S.raw(x,y,R.s[y===12?4:y===15?1:2],R.o);S.rect(34,6,8,6,PAL.bois.s[1],PAL.bois.o);S.rect(36,8,4,2,PAL.or.s[3]);return S.fin(38,0)}
function mkPanneau(){const S=new Spr(22,26),B=PAL.bois;S.rect(10,12,2,12,B.s[2],B.o);for(let y=2;y<13;y++)for(let x=1;x<21;x++)S.raw(x,y,(x===1||x===20||y===2||y===12)?B.s[1]:B.s[4],B.o);for(let i=0;i<3;i++)for(let x=4;x<18;x+=2)if(hash(x,i)>.3)S.raw(x,5+i*2,B.s[0]);return S.fin(11,24)}
function mkPalissade(){const S=new Spr(48,34),B=PAL.bois;for(let x=0;x<48;x++){const top=(x%8<1)?0:4+((x/8|0)&1)*2;for(let y=top+((x%8===3||x%8===4)?-2:0)+2;y<32;y++)S.raw(x,y,(x%8<1)?B.s[0]:B.s[2+((hash(x/8|0,y>>3)*3)|0)],B.o)}
 for(let x=0;x<48;x++){S.raw(x,13,B.s[1]);S.raw(x,24,B.s[1])}
 for(let y=8;y<20;y++)for(let x=16;x<31;x++)S.raw(x,y,(x===16||x===30||y===8||y===19)?PAL.os.s[1]:PAL.os.s[3]);return S.fin(0,32)}
function mkLinge(c,fr){const S=new Spr(12,16),K=PAL[['kim1','os','kim2','kim5','kim3'][c]],w=[0,1,0,-1][fr];for(let y=0;y<12;y++)for(let x=1;x<10;x++){const sx=rond(w*y/6);if(c===1&&y>7&&x>4&&x<6)continue;S.raw(x+sx+1,y+1,K.s[min(K.s.length-1,(x<3||y>9)?1:2+(((x+y+fr)%6)===0?1:0))],K.o)}return S.fin(6,0)}
// ---------- donjon
function mkTorche(){const S=new Spr(10,14);S.seg(5,12,5,6,.9,PAL.bois);S.ball(5,5,2.6,1.8,PAL.gris,{b:.1});return S.fin(5,5)}
function mkBrasero(){const S=new Spr(22,26),ox=11;S.ball(11,22,5.6,2.2,PAL.gris);S.seg(11,20,11,13,2.3,PAL.gris);S.ball(11,10.5,7.6,4,PAL.bronze,{clip:(x,y)=>y>=9,d:.2});S.ball(11,9,7.6,1.9,PAL.bronze,{b:.2});
 for(let i=-4;i<=4;i++)S.px(11+i,8.6,PAL.feu.s[(i*i)%3+1],PAL.bronze.o);return S.fin(ox,22)}
function mkPilier(){const S=new Spr(22,46),St=PAL.dalle;S.ball(11,40,8,3,St,{b:.05});S.ball(11,37.5,6.6,2.3,St,{b:.12});S.seg(11,35,11,10,5,St,{d:.2,b:.08});for(let y=11;y<36;y++){S.px(8,y,St.s[5]);S.px(13,y,St.s[1])}
 S.ball(11,9,7.2,2.7,St,{b:.14});S.ball(11,6.5,8,2.3,St,{b:.2});return S.fin(11,40)}
function mkLantPierre(){const S=new Spr(22,36),St=PAL.dalle;S.ball(11,31,7,2.6,St,{b:.1});S.seg(11,30,11,20,2.4,St,{b:.12});S.ball(11,19,6,2,St,{b:.18});
 for(let y=10;y<18;y++)for(let x=6;x<16;x++)S.raw(x,y,(x<8||x>13||y<12||y>15)?St.s[3]:PAL.papier.s[3],St.o);for(let y=4;y<10;y++){const w=9-(9-y)*1.2;for(let x=-w;x<=w;x++)S.px(11+x,y,St.s[y===9?1:4],St.o)}S.ball(11,3,1.6,1.6,St,{b:.2});return S.fin(11,32)}
function mkCoffre(ouv,omb){const S=new Spr(24,24),B=omb?PAL.pebroc:PAL.bois,O=PAL.or;
 for(let y=12;y<21;y++)for(let x=3;x<21;x++)S.raw(x,y,(x===3||x===20)?O.s[1]:(x===11||x===12)?O.s[2]:B.s[y===12?1:3],B.o);
 if(ouv){for(let y=2;y<8;y++)for(let x=4;x<20;x++)S.raw(x,y,(x===4||x===19||y===2)?O.s[2]:B.s[1],B.o);for(let x=4;x<20;x++){S.raw(x,10,NOIR,B.o);S.raw(x,11,PAL.or.s[3],B.o);S.raw(x,9,O.s[4],B.o);S.raw(x,8,NOIR,B.o)}}
 else{for(let y=6;y<12;y++){const ins=y<8?8-y:0;for(let x=3+ins;x<21-ins;x++)S.raw(x,y,(x<5||x>18)?O.s[2]:(x===11||x===12)?O.s[3]:B.s[y<8?5:4],B.o)}S.rect(10,12,4,4,O.s[3],O.o);S.raw(11,14,NOIR);S.raw(12,14,NOIR)}
 return S.fin(12,20)}
function mkInterrupteur(on){const S=new Spr(20,30),St=PAL.dalle,C=on?PAL.cyan:PAL.rouge;S.ball(10,25,6,2.4,St,{b:.1});S.seg(10,24,10,14,3,St,{d:.2,b:.1});S.ball(10,13,4.6,1.8,St,{b:.2});
 S.ball(10,8,3.6,4.4,C,{b:.2});S.raw(9,6,BLANC);S.seg(on?5:15,3,on?3:17,10,.6,PAL.gris);return S.fin(10,26)}
function mkGrille(v){const w=v?16:32,h=v?44:28,S=new Spr(w,h),G=PAL.gris;for(let x=1;x<w;x+=4)for(let y=2;y<h;y++){S.raw(x,y,G.s[3],G.o);S.raw(x+1,y,G.s[1],G.o)}for(let x=0;x<w;x++){S.raw(x,3,G.s[2],G.o);S.raw(x,4,G.s[0],G.o);S.raw(x,h-8,G.s[2],G.o)}for(let x=1;x<w;x+=4)S.raw(x,1,G.s[4],G.o);return S.fin(0,h)}
function mkPorteCle(){const S=new Spr(16,44),B=PAL.bois,O=PAL.or;for(let y=2;y<44;y++)for(let x=0;x<16;x++)S.raw(x,y,(x%5===0)?B.s[0]:(y===2||y===43)?B.s[1]:B.s[2+((hash(x/5|0,y>>4)*2)|0)],B.o);
 for(let x=0;x<16;x++){S.raw(x,8,O.s[1]);S.raw(x,9,O.s[2]);S.raw(x,36,O.s[1]);S.raw(x,37,O.s[2])}S.ball(8,22,4.6,5,O,{b:.1});S.rect(7,21,2,2,NOIR);S.rect(7,23,2,3,NOIR);return S.fin(0,44)}
// ---------- tirs ennemis : clair = perle ronde dorée, sombre = graine pointue violette, rouge = losange
const TIRC=(()=>{const S=new Spr(7,7);S.disc(3.5,3.5,3.4,3.4,hx('f26a1c'));S.disc(3.5,3.5,2.5,2.5,hx('ffd24a'));S.disc(3.5,3.5,1.4,1.4,hx('ffffff'));return S.cv()})();
const TIRS=[];for(let i=0;i<16;i++){const S=new Spr(11,11),a=i/16*TAU,C=cos(a),Sn=sin(a);for(let y=0;y<11;y++)for(let x=0;x<11;x++){const u=(x-5)*C+(y-5)*Sn,v=-(x-5)*Sn+(y-5)*C,w=2.5*(1-max(0,u)/5.4)*(u<0?Math.sqrt(max(0,1-u*u/14)):1),d=abs(v);
  if(u>-3.8&&u<5.2&&d<=w){S.raw(x,y,d>w-1.1||u>3.6?hx('e070ff'):u>1.5?hx('ffd8ff'):hx('3a1070'))}}TIRS.push(S.cv())}
const TIRR=(()=>{const S=new Spr(11,11);for(let y=0;y<11;y++)for(let x=0;x<11;x++){const d=abs(x-5)+abs(y-5);if(d<=5)S.raw(x,y,d>3?hx('7a0010'):d>1?hx('ff3020'):hx('ffffff'))}return S.cv()})();
// ---------- projectiles du héros et douilles
const ETOILE=[0,1,2,3].map(f=>{const S=new Spr(9,9),a=f*PI/8;for(let k=0;k<4;k++){const t=a+k*PI/2;S.seg(4.5,4.5,4.5+cos(t)*3.6,4.5+sin(t)*3.6,.8,PAL.acier,{b:.25})}S.raw(4,4,NOIR);return S.fin(4,4).c});
// ---------- butin
function mkMedaille(t,fr){const S=new Spr(9,9),R=[PAL.bois,PAL.gris,PAL.or,PAL.cyan][t],w=[3.6,2.4,1,2.4][fr];S.ball(4.5,4.5,w,3.6,R,{b:.22});if(w>2)S.raw(4,4,R.s[R.s.length-1]);return S.fin(4,7)}
function mkCoeur(){const S=new Spr(9,9),R=PAL.rouge;for(const[x,y]of[[1,1],[2,1],[5,1],[6,1],[0,2],[1,2],[2,2],[3,2],[4,2],[5,2],[6,2],[7,2],[0,3],[1,3],[2,3],[3,3],[4,3],[5,3],[6,3],[7,3],[1,4],[2,4],[3,4],[4,4],[5,4],[6,4],[2,5],[3,5],[4,5],[5,5],[3,6],[4,6]])S.raw(x,y+1,y<2?R.s[3]:R.s[2],R.o);S.raw(1,3,BLANC);return S.fin(4,7)}
function mkCle(){const S=new Spr(12,9),O=PAL.or;S.ball(3,4,2.6,2.6,O,{b:.2});S.raw(3,4,0);S.seg(5,4,10,4,.6,O,{b:.2});S.raw(9,6,O.s[2],O.o);S.raw(7,6,O.s[2],O.o);return S.fin(6,7)}
// icônes 14×14 : 0 chaîne-fouet, 1 katana, 2 étoiles, 3 sulfateuse, 4 talisman, 5 dent, 6 bol, 7 chaussette, 8 ticket, 9 bombe
function mkIcone(i){const S=new Spr(14,14);
 if(i===0){for(let k=0;k<22;k++){const a=k*.42;S.px(6.5+cos(a)*(1+k*.2),7.5+sin(a)*(1+k*.2),PAL.chaine.s[k&1?3:2],PAL.chaine.o)}S.seg(10,3,12.5,.8,.8,PAL.acier,{b:.35})}
 else if(i===1){S.seg(3,11,11,2,.7,PAL.acier,{b:.3});S.seg(2,12,4,10,.9,PAL.rouge);S.px(4,9,PAL.or.s[3],PAL.or.o);S.px(5,10,PAL.or.s[3],PAL.or.o)}
 else if(i===2){for(const[cx,cy]of[[4,5],[9,9]])for(let k=0;k<4;k++){const t=k*PI/2+.4;S.seg(cx,cy,cx+cos(t)*3.2,cy+sin(t)*3.2,.7,PAL.acier,{b:.25})}}
 else if(i===3){S.seg(2,8,11,5,1.8,PAL.gris,{b:.05});S.seg(6,6,12,4,.6,PAL.acier,{b:.3});S.ball(3,9,2.2,2.2,PAL.gris);S.px(12,4,PAL.bronze.s[4],PAL.gris.o);S.rect(5,10,2,3,PAL.or.s[2],PAL.or.o)}
 else if(i===4){for(let y=2;y<12;y++)for(let x=4;x<10;x++)S.raw(x,y,(y===2||y===11)?PAL.rouge.s[2]:PAL.os.s[3],PAL.rouge.o);S.raw(6,5,NOIR);S.raw(7,6,NOIR);S.raw(6,7,NOIR);S.raw(7,8,NOIR)}
 else if(i===5){S.ball(7,6,3,3.4,PAL.or,{b:.2});S.seg(5,8,5,11,.8,PAL.or);S.seg(9,8,9,11,.8,PAL.or)}
 else if(i===6){S.ball(7,9,5,3,PAL.kim2,{clip:(x,y)=>y>=8});S.ball(7,7.5,5,1.4,PAL.os,{b:.2});S.raw(5,4,PAL.gris.s[3]);S.raw(8,3,PAL.gris.s[3]);S.raw(6,2,PAL.gris.s[3])}
 else if(i===7){S.seg(6,2,6,8,1.8,PAL.kim3,{b:.1});S.seg(6,9,10,10,1.8,PAL.kim3,{b:.1});S.raw(5,3,BLANC);S.raw(7,3,BLANC)}
 else if(i===8){for(let y=4;y<10;y++)for(let x=2;x<12;x++)S.raw(x,y,(x===8)?0:PAL.papier.s[y===4?4:3],PAL.papier.o);S.raw(4,6,NOIR);S.raw(5,7,NOIR)}
 else{S.ball(7,8,4.4,4.4,PAL.nuit,{b:.1});S.ball(5.5,8,2,4.4,PAL.or,{clip:(x,y)=>x<7,b:.1});S.seg(8,4,10,2,.6,PAL.paille);S.raw(10,1,PAL.feu.s[4])}
 return S.fin(7,7)}
const ICO=[];
// morceaux de démon : i 0..2 boules de chair de la couleur du démon, 3 œil, 4 os, 5 dent
function mkMorceau(pal,i){const S=new Spr(11,10),R=PAL[pal];
 if(i<3){S.ball(4.5,4.5,1.6+i*.8,1.3+i*.7,R,{b:0,d:.2});S.raw(4,5+(i>1?1:0),PAL.sang.s[3]);if(i)S.raw(5,3,PAL.sang.s[2])}
 else if(i===3){S.ball(4.5,4.5,2.4,2.4,PAL.os,{b:.25});S.raw(4,4,NOIR);S.raw(5,4,NOIR);S.raw(3,6,PAL.sang.s[3])}
 else if(i===4){S.seg(2,6,7,3,.8,PAL.os,{b:.2});S.raw(1,6,PAL.os.s[4]);S.raw(7,2,PAL.os.s[4])}
 else if(i===5){S.rect(4,3,2,3,PAL.os.s[4],PAL.os.o);S.raw(4,6,PAL.sang.s[3])}
 else if(i===6){S.seg(2,6,6.5,4.5,1.3,R,{d:.2});S.ball(7.5,4,1.7,1.5,R,{b:.1});S.raw(9,3,PAL.os.s[4]);S.raw(9,5,PAL.os.s[4]);S.raw(8,2,PAL.os.s[4]);S.raw(1,6,PAL.sang.s[3]);S.raw(1,7,PAL.sang.s[2]);S.raw(1,5,PAL.os.s[4])}   // bras
 else if(i===7){for(let k=0;k<6;k++)S.ball(1.8+k*1.3,4.5+sin(k*1.7)*1.7,1.3,1.2,PAL.langue,{b:.1});S.raw(1,4,PAL.sang.s[3]);S.raw(8,6,PAL.sang.s[2])}   // tripes
 else{S.ball(4,4,2.3,2.3,PAL.os,{b:.3});S.rect(4,3,2,2,PAL.kim2.s[2]);S.raw(5,3,NOIR);S.raw(4,3,BLANC);S.raw(2,6,PAL.sang.s[3]);S.raw(1,7,PAL.sang.s[2]);S.raw(1,8,PAL.sang.s[1])}   // œil
 return S.fin(5,5)}
function morcSpr(pal,i){return sp('g'+pal+i,()=>mkMorceau(pal,i))}
