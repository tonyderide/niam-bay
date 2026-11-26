const cv=document.getElementById('c'), ctx=cv.getContext('2d'), W=1600,H=1000;
paper(ctx,W,H,9);
const INK='#2b2740', GR='#6a5d55';
note(ctx,'KAGÉ',34,46,{size:44,w:'bold',col:'#b8371f'});
note(ctx,'— planche 2/3 : la proposition A « Le Veilleur » poussée plus loin',148,44,{size:25});
note(ctx,'pourquoi A : silhouette la plus lisible de loin (capuche + écharpe), masque fendu au centre du visage, se décline bien en paliers',150,68,{size:17,col:GR});
/* ---- évolution en trois paliers ---- */
tag(ctx,'1',52,104,15); note(ctx,'Évolution du costume',76,110,{size:24,w:'bold'});
const TS=40, TG=478;
seed(5); wash(ctx,235,330,200,130,'rgba(255,214,130,.20)',6,36);
seed(8); panel(ctx,440,128,236,362,null,.012);
[[1,'J',120,'Palier 1 — tenue de fortune','sweat à capuche, bandes,\nécharpe courte, antivol nu'],[2,'J',330,'Palier 2 — le Veilleur','épaulières, gantelets, genouillères,\nfronton doré, écharpe longue'],[3,'O',560,'Palier 3 — Kagé accompli','plastron, ailerons, trois pans\nd’écharpe, tout s’illumine']].forEach((t,i)=>{
  seed(20+i); const j=drawFigure(ctx,{design:'A',state:t[1],tier:t[0],pose:POSES.garde,yaw:.5,x:t[2],y:TG,s:TS,guides:i==0,wind:i==2?[-.45,-.45,-.75]:[-.7,-.1,-.7]});
  note(ctx,t[3],t[2],TG+26,{size:18,w:'bold',align:'center'}); note(ctx,t[4],t[2],TG+44,{size:14.5,align:'center',col:GR});
  if(i==0) arrow(ctx,t[2]+92,TG-150,t[2]+128,TG-150,{bend:-.3,w:2});
});
note(ctx,'(montré en Ombre)',664,148,{size:14,col:'#e6e0ff',align:'right'});
/* ---- masque ---- */
tag(ctx,'2',712,104,15); note(ctx,'Le masque du gardien',736,110,{size:24,w:'bold'});
function bust(x,y,st,yaw,s){ ctx.save(); ctx.beginPath(); ctx.rect(x-1.05*s,y-1.35*s,2.1*s,1.95*s); ctx.clip(); if(st==='O'){ctx.fillStyle='rgba(34,30,72,.93)';ctx.fillRect(x-2*s,y-2*s,4*s,4*s)} else {ctx.fillStyle='rgba(255,220,150,.25)';ctx.fillRect(x-2*s,y-2*s,4*s,4*s)}
  drawFigure(ctx,{design:'A',state:st,pose:{aR:[-.3,1,0],aL:[.3,1,0],hyaw:0},yaw,x,y:y+7.25*s,s,ground:false,lw:.6,wind:[-.8,.1,-.6]}); ctx.restore();
  ctx.strokeStyle=INK; ctx.lineWidth=1.3; seed(x); sk(ctx,[[x-1.05*s,y-1.35*s],[x+1.05*s,y-1.35*s],[x+1.05*s,y+.6*s],[x-1.05*s,y+.6*s]],true,1.6,INK); }
seed(31); bust(818,290,'J',0,96); seed(32); bust(1030,290,'O',.6,96);
note(ctx,'Jour : la moitié\nblanche et or s’allume',818,368,{size:15,align:'center'}); note(ctx,'Ombre : la moitié noire\net violette s’allume',1030,368,{size:15,align:'center'});
note(ctx,'fêlure au milieu :\nmasque brisé\npuis ressoudé',716,440,{size:15});
note(ctx,'bas du visage sous tissu :\non ne voit jamais sa bouche',850,440,{size:15});
note(ctx,'fronton doré\ndès le palier 2',1050,440,{size:15});
/* ---- chaîne + armes ---- */
tag(ctx,'3',1162,104,15); note(ctx,'La chaîne-fouet et les armes de lancer',1186,110,{size:24,w:'bold'});
const PJ=PAL.A.J;
{ // poignée (antivol) + chaîne + lame
  ctx.save(); ctx.translate(1180,170); ctx.fillStyle=PJ.accent; ctx.strokeStyle=PJ.ink; ctx.lineWidth=2; ctx.beginPath(); ctx.roundRect(0,-13,74,26,8); ctx.fill(); ctx.stroke();
  ctx.fillStyle=PJ.suit2; for(let k=0;k<4;k++){ctx.fillRect(12+k*14,-13,5,26)} ctx.fillStyle=PJ.gold; ctx.beginPath(); ctx.roundRect(70,-9,16,18,3); ctx.fill(); ctx.stroke(); ctx.restore();
  chainDraw(ctx,[[1268,170],[1320,150],[1380,186],[1440,160],[1492,172]],{pal:PJ,link:13,tip:'lame'});
  note(ctx,'poignée : son antivol',1180,212,{size:15}); note(ctx,'maillons d’acier',1380,212,{size:15,align:'center'}); note(ctx,'lame-plume',1560,212,{size:15,align:'right'});
  // deux usages
  const y=262; note(ctx,'court = fouet, balayage large',1180,y,{size:15}); 
  ctx.strokeStyle='rgba(215,69,44,.55)'; ctx.lineWidth=7; ctx.lineCap='round'; ctx.beginPath(); ctx.arc(1250,y+62,44,-2.6,.4); ctx.stroke();
  chainDraw(ctx,[[1250,y+62],[1262,y+34],[1286,y+26],[1298,y+50]],{pal:PJ,link:5,tip:'lame'}); ctx.fillStyle=INK; ctx.beginPath(); ctx.arc(1250,y+62,5,0,7); ctx.fill();
  note(ctx,'long = dard qui perce, puis ramène',1390,y,{size:15});
  chainDraw(ctx,[[1400,y+62],[1440,y+56],[1480,y+66],[1530,y+60]],{pal:PJ,link:5,tip:'lame'}); ctx.fillStyle=INK; ctx.beginPath(); ctx.arc(1400,y+62,5,0,7); ctx.fill();
  // paliers de la chaîne
  note(ctx,'bouts à débloquer :',1180,372,{size:15}); 
  chainDraw(ctx,[[1310,366],[1340,366]],{pal:PJ,link:7,tip:'cadenas'}); chainDraw(ctx,[[1390,366],[1420,366]],{pal:PJ,link:7,tip:'lame'}); chainDraw(ctx,[[1480,366],[1510,366]],{pal:PJ,link:7,tip:'masse'});
  // armes de lancer
  const ay=440; [['lame','lame-plume\n(droit, rapide)'],['etoile','étoile\n(en éventail)'],['disque','disque-lune\n(rebondit)'],['chakram','chakram\n(revient)']].forEach((a,k)=>{ const x=1215+k*100; prop(ctx,a[0],x,ay,a[0]==='lame'?24:22,a[0]==='lame'?-.6:.3,PJ); note(ctx,a[1],x,ay+44,{size:14,align:'center'}) });
  note(ctx,'en Ombre, mêmes armes à lueur froide :',1180,ay+92,{size:14,col:GR}); ['lame','etoile','chakram'].forEach((a,k)=>{ctx.fillStyle='rgba(34,30,72,.92)';ctx.beginPath();ctx.arc(1440+k*46,ay+88,19,0,7);ctx.fill();prop(ctx,a,1440+k*46,ay+88,11,-.5,PAL.A.O,true)});
}
/* ---- douze poses clés ---- */
ctx.strokeStyle='rgba(60,50,80,.3)'; ctx.setLineDash([3,6]); ctx.beginPath(); ctx.moveTo(30,548); ctx.lineTo(1570,548); ctx.stroke(); ctx.setLineDash([]);
tag(ctx,'4',52,572,15); note(ctx,'Douze poses clés (sur plus de quarante animations prévues)',76,578,{size:24,w:'bold'});
const PS=19, CW=256;
const LIST=[
 ['attente','attente — l’écharpe respire',.45,'J'],['course','course — penché, écharpe à l’horizontale',1.15,'J'],['fouet','coup de chaîne — arc de 180°',.5,'J'],['lancer','lancer — trois lames',-.7,'J'],
 ['roulade','roulade — invincible un instant',1.25,'J'],['bascule','bascule Jour / Ombre',0,'M'],
 ['furie','furie — tout s’embrase',0,'O'],['touche','touché — recul, masque qui grésille',.8,'J'],['victoire','victoire — poing levé',.3,'J'],['saut','saut de toit en toit',.9,'O'],
 ['frole','frôlement — le tir passe au ras',0,'O'],['bombe','bombe — frappe au sol',.7,'J']];
LIST.forEach((p,n)=>{ const cx=160+(n%6)*CW, gy=(n<6?770:982), pose=POSES[p[0]], st=p[3];
  seed(200+n);
  if(st==='O') panel(ctx,cx-112,gy-186,224,180,null,(rnd()-.5)*.02);
  else if(st==='J') wash(ctx,cx,gy-80,90,70,'rgba(255,214,130,.16)',4,26);
  const opt={design:'A',state:st==='O'?'O':'J',pose,yaw:p[2],x:cx,y:gy-22,s:PS,lw:1.25,hatch:false};
  if(p[0]==='course') opt.wind=[0,-.05,-1]; if(p[0]==='roulade') opt.wind=[0,-.8,-.6]; if(p[0]==='saut') opt.wind=[-.5,-.35,-.7]; if(p[0]==='touche') opt.wind=[.2,-.2,1]; if(p[0]==='bombe') opt.wind=[-.3,-.9,-.3];
  let j;
  if(st==='M'){ panel(ctx,cx,gy-186,112,180,null,0);
    ctx.save(); ctx.beginPath(); ctx.rect(cx-130,gy-230,130,240); ctx.clip(); seed(300); j=drawFigure(ctx,opt); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(cx,gy-230,130,240); ctx.clip(); seed(300); drawFigure(ctx,Object.assign({},opt,{state:'O'})); ctx.restore();
    ctx.strokeStyle='#fff'; ctx.lineWidth=2; ctx.shadowColor='#b79bff'; ctx.shadowBlur=10; ctx.beginPath(); ctx.moveTo(cx,gy-186); for(let k=1;k<=8;k++)ctx.lineTo(cx+(k%2?4:-4),gy-186+k*22.5); ctx.stroke(); ctx.shadowBlur=0; }
  else j=drawFigure(ctx,opt);
  const h=j.hdR, pal=j.pal;
  if(p[0]==='fouet'){ ctx.strokeStyle='rgba(215,69,44,.35)'; ctx.lineWidth=10; ctx.lineCap='round'; ctx.beginPath(); ctx.arc(cx,gy-88,86,-2.5,-.1); ctx.stroke();
    chainDraw(ctx,[[h[0],h[1]],[cx-10,gy-174],[cx+44,gy-160],[cx+78,gy-122],[cx+86,gy-82]],{pal,link:4.6,tip:'lame'}); }
  if(p[0]==='attente') chainDraw(ctx,[[h[0],h[1]],[h[0]-8,h[1]+16],[h[0]-2,h[1]+30],[h[0]+6,h[1]+14],[h[0]-4,h[1]+30],[h[0]-6,h[1]+50]],{pal,link:3.6,tip:'lame'});
  if(p[0]==='lancer'){ for(let k=0;k<3;k++){ const a=-.35+k*.3; ctx.strokeStyle='rgba(60,50,80,.35)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(h[0]-8,h[1]); ctx.lineTo(h[0]-30-k*4,h[1]+(k-1)*16); ctx.stroke(); prop(ctx,'lame',h[0]-42-k*5,h[1]+(k-1)*20,8,Math.PI-a*.6+.25*(k-1)*0,pal) } }
  if(p[0]==='course'){ ctx.strokeStyle='rgba(60,50,80,.4)'; ctx.lineWidth=1.2; for(let k=0;k<4;k++){ctx.beginPath();ctx.moveTo(cx-70-k*6,gy-40-k*26);ctx.lineTo(cx-104-k*4,gy-40-k*26);ctx.stroke()} }
  if(p[0]==='roulade'){ ctx.strokeStyle='rgba(60,50,80,.5)'; ctx.lineWidth=1.4; ctx.setLineDash([5,5]); ctx.beginPath(); ctx.arc(cx,gy-62,56,2.2,5.6); ctx.stroke(); ctx.setLineDash([]); arrow(ctx,cx+40,gy-100,cx+56,gy-66,{bend:-.3}); }
  if(p[0]==='furie'){ ctx.save(); ctx.strokeStyle='rgba(183,155,255,.75)'; ctx.lineWidth=1.6; ctx.shadowColor='#b79bff'; ctx.shadowBlur=8; for(let k=0;k<16;k++){const a=-Math.PI*k/15, r0=96+rnd()*8, r1=r0+10+rnd()*18; ctx.beginPath(); ctx.moveTo(cx+Math.cos(a)*r0,gy-100+Math.sin(a)*r0); ctx.lineTo(cx+Math.cos(a)*r1,gy-100+Math.sin(a)*r1); ctx.stroke()} ctx.restore(); }
  if(p[0]==='touche'){ ctx.strokeStyle='#d7452c'; ctx.lineWidth=2; for(let k=0;k<7;k++){const a=k/7*6.28+.3; ctx.beginPath(); ctx.moveTo(cx+42+Math.cos(a)*10,gy-120+Math.sin(a)*10); ctx.lineTo(cx+42+Math.cos(a)*(20+k%2*8),gy-120+Math.sin(a)*(20+k%2*8)); ctx.stroke()} }
  if(p[0]==='victoireX'){ chainDraw(ctx,[[h[0],h[1]],[h[0]+14,h[1]+8],[h[0]+22,h[1]+30],[h[0]+14,h[1]+52]],{pal,link:3.6,tip:'lame'}); }
  if(p[0]==='frole'){ ctx.save(); for(let k=0;k<4;k++){ const bx=cx-34+k*3, by=gy-185+k*46; ctx.fillStyle='#fff6d8'; ctx.shadowColor='#ffd24a'; ctx.shadowBlur=10; ctx.beginPath(); ctx.arc(bx,by,6,0,7); ctx.fill(); } ctx.shadowBlur=0; ctx.strokeStyle='#7ff4ff'; ctx.lineWidth=1.5; for(let k=0;k<5;k++){ctx.beginPath();ctx.moveTo(cx-22,gy-120+k*6);ctx.lineTo(cx-10+rnd()*6,gy-124+k*7);ctx.stroke()} ctx.restore(); }
  if(p[0]==='bombe'){ ctx.strokeStyle='rgba(215,69,44,.6)'; ctx.lineWidth=2; for(let k=1;k<4;k++){ctx.beginPath();ctx.ellipse(cx-20,gy-22,30+k*26,5+k*4,0,Math.PI,2*Math.PI);ctx.stroke()} }
  note(ctx,(n+1)+'. '+p[1],cx,gy+(n<6?14:12),{size:14.5,align:'center',col:INK});
});
