/* ===== LE MÊME LIEU, DEUX VISAGES : la placette du puits ===== */
function oni(x,y,s=1,d=1){softShadow(x,y+1,13*s,4*s,.5);const c='#1a1230';
 for(let i=0;i<5;i++)ink([[x-d*6*s+rr(-6,6)*s,y-rr(4,20)*s],[x-d*rr(12,18)*s,y-rr(8,26)*s],[x-d*rr(20,30)*s,y-rr(14,34)*s]],{w:3*s,color:'#3a2260',taper:.9,alpha:.7,amp:0});
 const b=[[x-9*s,y],[x+9*s,y],[x+12*s,y-14*s],[x+9*s,y-27*s],[x,y-32*s],[x-9*s,y-27*s],[x-12*s,y-14*s]];blob(b,c,{line:1.3,lc:'#0c0818',grad:['#3a2260','#140e26'],tex:0});
 for(const k of[-1,1]){paint([[x+k*5*s,y-29*s],[x+k*12*s,y-41*s],[x+k*9*s,y-27*s]],'#e8dcc8',{tex:0,ink:.9});ink([[x+k*11*s,y-18*s],[x+k*18*s,y-12*s],[x+k*17*s,y-4*s]],{w:3.4*s,color:c,taper:.5,amp:0});for(const q of[-2,0,2])thin(x+k*17*s,y-4*s,x+k*(17+q)*s,y+1*s,'#e8dcc8',1,.9)}
 emit(()=>{glow(x,y-20*s,22*s,'#b060ff',.4);for(const k of[-1,1]){ctx.fillStyle='#ffe66a';ctx.beginPath();ctx.ellipse(x+k*4*s+d*s,y-22*s,2.3*s,1.3*s,k*.3,0,6.3);ctx.fill()}ctx.fillStyle='#ff5a8a';ctx.fillRect(x-4*s,y-15*s,8*s,1.4*s)})}
function ghostRect(x,y,w,h){ctx.save();ctx.setLineDash([4,4]);ctx.strokeStyle='rgba(200,215,255,.7)';ctx.lineWidth=1.1;ctx.strokeRect(x,y,w,h);ctx.restore()}
function wisp(x,y,r=3,c='#8ab4ff'){light(x,y+6,r*10,c,.6);emit(()=>{glow(x,y,r*3.2,c,.8);ctx.fillStyle='#f0f6ff';ctx.beginPath();ctx.arc(x,y,r*.55,0,6.3);ctx.fill();ink([[x,y-r*.6],[x+r*.8,y-r*2],[x-r*.3,y-r*3.2]],{w:r*.7,color:c,taper:.9,alpha:.8,amp:0})})}
function scenePlace(om){srand(55);const W=844,H=390;LIGHTS=[];EMIT=[];const G=om?.3:0,RC=c=>om?c:mix(c,'#2f4a7a',.7),LIT=om?{col:'#aac4ff',lc:'#7a9cff'}:{lit:0};
 paint(rect(0,0,W,150),'#6a708a',{grad:['#8a90b0','#5a5670']});srand(56);for(let i=0;i<9;i++){roofT(i*100+rr(-30,10),rr(34,52),rr(70,110),40,{col:RC('#7f88a6'),gap:8})}
 flagstones(0,140,W,250,om?'#cdb894':'#dcc08c',{rh:17});for(let i=0;i<30;i++)glow(rr(0,W),rr(170,380),rr(10,30),'#8f9a5a',.12,'source-over',.5);
 // canal
 const wc=om?'#16143a':'#5fa3ad';paint(rect(640,120,92,270),wc,{grad:om?['#0e0c26','#241c52']:['#7fbcc0','#4f8f9f']});
 if(!om){for(let i=0;i<22;i++)ink(ell(rr(650,722),rr(170,384),rr(5,12),rr(1.5,3),8),{closed:1,w:.7,color:'#eaffff',alpha:.55});for(const[kx,ky,c]of[[668,330,'#f08a3a'],[700,284,'#f4f0e6'],[684,200,'#e8452c']])ink([[kx,ky],[kx+3,ky+7],[kx+1,ky+15]],{w:4.6,color:c,taper:.85,amp:0})}
 else{for(let i=0;i<40;i++){ctx.fillStyle='rgba(220,230,255,.8)';ctx.fillRect(rr(644,728),rr(170,388),1.1,1.1)}for(const[kx,ky]of[[668,340],[704,270],[680,196]])emit(()=>{glow(kx,ky+6,16,'#6ae0ff',.6);ink([[kx,ky],[kx+3,ky+7],[kx+1,ky+15]],{w:4.6,color:'#d8faff',taper:.85,amp:0})})}
 for(const k of[634,730]){paint(rect(k,150,8,240),'#9a968a',{grad:['#b8b4a6','#7f7a70'],horiz:1,tex:0});ln(k,150,k,390,{w:1.5});ln(k+8,150,k+8,390,{w:1.5});for(let y=160;y<390;y+=14)thin(k,y,k+8,y,INK,.7,.5)}
 // rangée nord
 house(-24,172,{col:'#7b5239',rc:RC('#7582a6'),plaster:'#e3d3b2',moss:3,front:(x,gy,w,ty)=>{shoji(x+40,ty+22,34,26,{});shoji(x+84,ty+22,34,26,{});door(x+130,ty+20,28,gy-ty-24)}});
 // passage : mur et portail (Jour) / escalier secret (Ombre)
 paint(rect(148,60,100,110),'#5a5262',{grad:om?['#221a30','#7a7080']:['#5a7a52','#9aa878']});for(let s=0;s<9;s++)thin(152,166-s*11,244,166-s*11,'#2b2028',1,.55);
 if(om){wisp(176,120,3);wisp(222,96,2.6);emit(()=>{glow(198,84,34,'#b070ff',.6);ghostRect(150,112,96,56)})}
 else{paint(rect(148,112,100,58),'#e3d3b2',{grad:['#d8c8a4','#efe2c4']});outline(rect(148,112,100,58),{w:1.5});door(178,124,40,46,'#5a3a26');roofT(144,118,108,18,{col:RC('#7582a6'),fl:3,gap:6});tree(206,112,22,['#4f7d45','#6a9a50','#3f6a44'],{n:9})}
 house(250,196,{col:'#6d4630',rc:RC('#6c7899'),rd:96,tier:46,front:(x,gy,w,ty)=>{if(om){paint(rect(x+14,ty+22,126,gy-ty-26),'#2a1c1a',{tex:0});lattice(x+14,ty+22,126,gy-ty-26,12,1,'#120c0e',.9);outline(rect(x+14,ty+22,126,gy-ty-26),{w:1.4});
    for(const k of[30,60,94,124]){const px=x+k,py=ty+20;paint([[px-3,py],[px+3,py],[px+3.6,py+17],[px-2.6,py+17]],'#f4ecd0',{tex:0,ink:.7});glyphs(px,py+5,4,2,'#b8321f')}
    emit(()=>{const cx=x+77,cy=ty+46;glow(cx,cy,40,'#b070ff',.6);for(const r of[17,12])ink(ell(cx,cy,r,r*.9,12),{closed:1,w:1.6,color:'#e6d0ff',amp:.2});glyphs(cx,cy-4,7,1,'#f4e8ff');glyphs(cx,cy+5,5,1,'#f4e8ff')});light(x+77,gy+4,70,'#a070ff',.7,.7)}
   else{paint(rect(x+14,ty+22,126,gy-ty-26),'#3a2418',{grad:['#2a1810','#6a4630'],tex:0});for(const k of[26,50,76,104])for(const r of[30,42]){paint(rect(x+k,ty+r,18,3),'#7a5438',{tex:0});for(let q=0;q<4;q++)blob(ell(x+k+2+q*4.6,ty+r-2.6,2,2.6,6),pick(['#c8402a','#e8a03a','#6a9a50','#e8d8a0']),{line:0,tex:0})}
    paint([[x+6,ty+16],[x+148,ty+16],[x+156,ty+30],[x-2,ty+30]],'#f0e6cc',{tex:0});for(let k=0;k<8;k++)paint([[x+6+k*17.75,ty+16],[x+15+k*17.75,ty+16],[x+7.5+k*19.75,ty+30],[x-2+k*19.75,ty+30]],'#3f7a6a',{tex:0});outline([[x+6,ty+16],[x+148,ty+16],[x+156,ty+30],[x-2,ty+30]],{w:1.2})}
   door(x+152,ty+22,30,gy-ty-26);signV(x-3,ty+10,13,56,'#f0e0b4',{txt:'ÉPICERIE',size:8.5})}});
 house(454,178,{col:'#84583c',rc:RC('#7f8cb0'),rd:84,plaster:'#e9dabb',front:(x,gy,w,ty)=>{shoji(x+14,ty+22,40,28,{});door(x+70,ty+20,40,gy-ty-24,'#553524');shoji(x+124,ty+22,40,28,{})}});
 paint(rect(634,112,104,58),'#8a8478',{grad:['#6a655c','#a8a294']});paint([[650,170],[650,146],[686,132],[722,146],[722,170]],om?'#0c0a20':'#2c4a56',{smooth:0,tex:0});outline([[650,170],[650,146],[686,132],[722,146],[722,170]],{w:1.4});roofT(630,116,112,18,{col:RC('#7582a6'),fl:3,gap:6});
 house(742,130,{col:'#7b5239',rc:RC('#7582a6'),plaster:'#e3d3b2',moss:2,front:(x,gy,w,ty)=>{shoji(x+14,ty+22,36,26,{});door(x+62,ty+20,30,gy-ty-24)}});
 // linge (Jour) / talismans (Ombre)
 if(om){wire(140,96,254,90,5,.8);for(let i=0;i<6;i++){const px=152+i*18,py=97+Math.sin(i/5*3.14)*4;paint([[px-3,py],[px+3,py],[px+3.5,py+16],[px-2.5,py+16]],'#f4ecd0',{tex:0,ink:.7});glyphs(px,py+5,3.6,2,'#b8321f')}}else laundry(140,96,254,90,5,5);
 const O=[];const at=(y,f)=>O.push([y,f]);
 // étal (Jour seulement)
 if(!om)at(196,()=>{crate(276,196,22,13,'#b08a55');crate(302,198,22,13,'#a67c4e');crate(330,196,20,12,'#b08a55');for(const[bx,c]of[[277,'#c8402a'],[303,'#e8a03a'],[331,'#6a9a50']])for(let q=0;q<5;q++)blob(ell(bx+2.5+q*4,183+rr(-1,1),2.4,2.2,6),c,{line:.6,tex:0})});
 else at(196,()=>emit(()=>{ghostRect(274,182,78,16)}));
 at(182,()=>{plant(128,180,1,'#55804a','#5a6a8a');plant(448,181,1.1);plant(836,183,1)});
 // puits
 at(262,()=>{const x=418,y=262;softShadow(x+3,y+4,30,8,.45);blob(ell(x,y-6,22,10,12),'#9a968a',{line:1.5,grad:['#bab6a8','#7a766c']});blob(ell(x,y-9,16,6.5,12),om?'#1a0f3a':'#243a48',{line:1.2,tex:0});
  if(!om){for(const k of[-20,20])ln(x+k,y-6,x+k,y-46,{w:3,color:'#5a3a26'});roofT(x-26,y-40,52,22,{col:RC('#7582a6'),fl:4,gap:6});ln(x,y-44,x,y-20,{w:1});paint([[x-4,y-20],[x+4,y-20],[x+3,y-12],[x-3,y-12]],'#8a5a38',{tex:0,ink:.9})}
  else{light(x,y,110,'#a070ff',.95,.6);emit(()=>{ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createLinearGradient(0,y-120,0,y-8);g.addColorStop(0,'rgba(170,110,255,0)');g.addColorStop(1,'rgba(190,140,255,.75)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x-15,y-9);ctx.lineTo(x-24,y-120);ctx.lineTo(x+24,y-120);ctx.lineTo(x+15,y-9);ctx.fill();ctx.restore();glow(x,y-10,34,'#c9a0ff',.8);for(let i=0;i<3;i++)ink(ell(x,y-22-i*18,13+i*4,4+i,10),{closed:1,w:1.2,color:'#ecdcff',alpha:.8-i*.2});for(let i=0;i<10;i++){ctx.fillStyle='#f0e4ff';ctx.fillRect(x+rr(-16,16),y-rr(20,110),1.4,1.4)}})}});
 // grand arbre
 at(268,()=>{const x=560,y=268;if(!om)tree(x,y,54,['#e89ab0','#f4c0cc','#d87a98','#f0aec0'],{n:20});else{softShadow(x+10,y+3,40,10,.4);const br=(a,b,w,dp)=>{ink([a,[(a[0]+b[0])/2+rr(-5,5),(a[1]+b[1])/2+rr(-4,4)],b],{w,color:'#1c1424',taper:.45});if(dp>0)for(const s of[-1,1]){const an=Math.atan2(b[1]-a[1],b[0]-a[0])+s*rr(.4,.8),l=Math.hypot(b[0]-a[0],b[1]-a[1])*.7;const e=[b[0]+Math.cos(an)*l,b[1]+Math.sin(an)*l*.8];br(b,e,w*.6,dp-1);if(dp==1&&rnd()<.6)wisp(e[0],e[1]+5,2.4,pick(['#8ab4ff','#b99aff']))}};br([x,y],[x+2,y-42],9,3)}});
 at(296,()=>cat(596,296,1.1,'#e8e0d0','sit',-1));
 // pont de bois (Jour) / pont de lumière + coffre (Ombre)
 at(228,()=>{if(!om){softShadow(686,256,56,6,.35);paint(rect(628,226,116,26),'#9a6a42',{grad:['#b07a4c','#7f5434']});for(let k=634;k<744;k+=9)thin(k,226,k,252,'#3a2014',.8,.6);outline(rect(628,226,116,26),{w:1.5});for(const yy of[224,250]){ink([[628,yy],[686,yy-9],[744,yy]],{w:2.6,color:'#b8402a',taper:.2});for(const k of[630,658,686,714,742])ln(k,yy+2,k,yy-7-(k==686?3:k==658||k==714?2:0),{w:1.6,color:'#8f2a1c'})}}
  else{for(const k of[628,734]){paint(rect(k,226,10,26),'#5a4634',{tex:0,ink:1.1})}emit(()=>{ghostRect(638,226,96,26)})}});
 if(om)at(312,()=>{light(686,316,80,'#6ae0ff',.9,.6);emit(()=>{ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createLinearGradient(0,300,0,330);g.addColorStop(0,'rgba(120,230,255,.15)');g.addColorStop(.5,'rgba(160,240,255,.7)');g.addColorStop(1,'rgba(120,230,255,.15)');ctx.fillStyle=g;ctx.fillRect(630,300,112,30);ctx.restore();for(let k=636;k<742;k+=10)thin(k,301,k,329,'#eaffff',.8,.7);ln(630,300,742,300,{w:1.6,color:'#eaffff'});ln(630,330,742,330,{w:1.6,color:'#eaffff'})});
   const cx=790,cy=322;softShadow(cx+2,cy+2,16,5,.5);paint(rect(cx-12,cy-14,24,14),'#7a4a2a',{ink:1.2,grad:['#9a6238','#5a3620']});paint([[cx-12,cy-14],[cx+12,cy-14],[cx+10,cy-22],[cx-10,cy-22]],'#a87040',{tex:0,ink:1.1});paint(rect(cx-2,cy-16,4,6),'#ffd060',{tex:0});light(cx,cy,50,'#ffd060',.8);emit(()=>{glow(cx,cy-12,20,'#ffd060',.6)})});
 // les gens (Jour) / leurs échos (Ombre)
 at(214,()=>om?emit(()=>person(92,216,{h:40,top:'#b84a5a',robe:1,obi:'#f0e0b0',fem:1,bun:1,umb:'#f0d8a0',dir:1,ghost:.5})):person(92,216,{h:40,top:'#b84a5a',robe:1,obi:'#f0e0b0',fem:1,bun:1,umb:'#f0d8a0',dir:1}));
 at(196,()=>om?emit(()=>person(366,196,{h:38,top:'#3d5a56',bot:'#2a2a30',still:1,dir:-1,hat:'#d8c48a',ghost:.5})):person(366,196,{h:38,top:'#3d5a56',bot:'#2a2a30',still:1,dir:-1,hat:'#d8c48a'}));
 at(212,()=>om?emit(()=>person(318,214,{h:38,top:'#d9b7a0',robe:1,obi:'#7a3a4a',fem:1,long:1,dir:-1,bag:'#a67c4e',ghost:.5})):person(318,214,{h:38,top:'#d9b7a0',robe:1,obi:'#7a3a4a',fem:1,long:1,dir:-1,bag:'#a67c4e'}));
 at(274,()=>om?emit(()=>person(456,270,{h:36,top:'#6a6a7a',robe:1,fem:1,bun:1,hair:'#c8c8c8',still:1,dir:-1,ghost:.5})):person(456,270,{h:36,top:'#6a6a7a',robe:1,fem:1,bun:1,hair:'#c8c8c8',still:1,dir:-1}));
 at(318,()=>om?emit(()=>person(196,318,{h:40,top:'#54687a',bot:'#2c2c36',dir:1,bag:'#3a2a20',ghost:.5})):person(196,318,{h:40,top:'#54687a',bot:'#2c2c36',dir:1,bag:'#3a2a20'}));
 if(!om)at(246,()=>person(700,247,{h:39,top:'#6a6048',bot:'#3a342c',dir:-1}));
 at(300,()=>{if(om)emit(()=>person(790,292,{h:36,top:'#4a5a3a',still:1,dir:-1,hat:'#d8c48a',ghost:.5}));else person(790,292,{h:36,top:'#4a5a3a',bot:'#2a2a30',still:1,dir:-1,hat:'#d8c48a'});if(!om){ln(780,270,744,250,{w:1.2,color:'#5a3a22'});thin(744,250,738,290,'#f4f0e6',.6,.8)}});
 if(om){at(286,()=>oni(262,288,1.05,1));at(238,()=>oni(520,214,.85,-1));at(340,()=>oni(110,300,.9,1));at(250,()=>{wisp(338,262,2.6,'#ffd060');wisp(600,330,2.6,'#ffd060');wisp(60,250,2.6,'#ffd060')})}
 at(308,()=>hero(372,312,{h:58,dir:1,state:om?'ombre':'jour',whip:[[42,-58],[72,-34],[66,-10],[92,-4]]}));
 at(224,()=>pole(606,196,128,{lamp:om?1:0}));
 O.sort((a,b)=>a[0]-b[0]).forEach(o=>o[1]());
 roofT(-14,424,250,112,{col:RC('#6a7696'),moss:4});roofT(280,430,330,116,{col:RC('#7885a8')});roofT(744,430,120,116,{col:RC('#7f8cb0')});
 cat(120,356,1.15,'#2a2422','sleep',1);
 stringLanterns(262,108,110,318,6,10,{...LIT,cols:om?null:['#df3a22','#f0e2b0']});stringLanterns(454,110,300,320,5,8,{...LIT,cols:om?null:['#df3a22','#e88a2a']});
 wire(606,74,844,96,10);wire(606,70,440,110,8,.6);
 if(om){ctx.save();ctx.globalCompositeOperation='saturation';ctx.fillStyle='rgba(128,128,128,.55)';ctx.fillRect(0,0,W,H);ctx.restore();applyLight('#5650a8',{ambGrad:['#5458b0','#5e50aa','#454092'],bloom:.26});
  ctx.save();ctx.globalCompositeOperation='screen';for(const y of[190,300]){const g=ctx.createLinearGradient(0,y-30,0,y+30);g.addColorStop(0,'rgba(140,120,255,0)');g.addColorStop(.5,'rgba(140,120,255,.16)');g.addColorStop(1,'rgba(140,120,255,0)');ctx.fillStyle=g;ctx.fillRect(0,y-30,W,60)}ctx.restore();
  for(let i=0;i<70;i++){ctx.fillStyle=`rgba(210,200,255,${rr(.2,.7)})`;ctx.fillRect(rr(0,W),rr(0,H),1.3,1.3)}
  const v=ctx.createRadialGradient(W/2,H/2,H*.45,W/2,H/2,W*.62);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(10,4,40,.6)');ctx.fillStyle=v;ctx.fillRect(0,0,W,H)}
 else{/* ombres portées du soleil */ctx.save();ctx.globalCompositeOperation='multiply';ctx.fillStyle='rgba(70,60,120,.28)';ctx.beginPath();ctx.moveTo(0,170);ctx.lineTo(634,170);ctx.lineTo(634,186);ctx.lineTo(0,192);ctx.fill();ctx.fillRect(0,300,620,14);ctx.restore();
  applyLight('#fff6e4',{ambGrad:['#fff8f0','#fff4dc','#ffe6c0'],bloom:.05});glow(700,60,300,'#ffe6a0',.22,'screen');
  for(let i=0;i<60;i++){const x=rr(430,700),y=rr(150,360);ink([[x,y],[x+2,y+1.4]],{w:2.2,color:pick(['#f4c0cc','#e89ab0','#fff0f4']),amp:0})}
  const v=ctx.createRadialGradient(W/2,H/2,H*.55,W/2,H/2,W*.66);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(80,40,20,.3)');ctx.fillStyle=v;ctx.fillRect(0,0,W,H)}}
/* ===== LE REPAIRE SUR LES TOITS ===== */
function num(n,x,y){ctx.save();ctx.fillStyle='#f3ead8';ctx.beginPath();ctx.arc(x,y,9,0,6.3);ctx.fill();ctx.restore();ink(ell(x,y,9,9,9),{closed:1,w:1.5,color:'#b8321f',amp:.2});txt(String(n),x,y+5,{size:15,color:'#b8321f',align:'center',style:'normal',weight:'bold',font:'Ubuntu,sans-serif'})}
function sceneRepaire(){srand(77);const W=844,H=390;LIGHTS=[];EMIT=[];
 // ciel, lune, colline du temple, centre aux néons
 paint(rect(0,0,W,150),'#2a2a5a',{grad:['#1a1c48','#3a2f6e','#8a4a80','#e07a70'],tex:0});for(let i=0;i<60;i++){ctx.fillStyle=`rgba(255,250,230,${rr(.3,.9)})`;ctx.fillRect(rr(0,W),rr(0,70),1.2,1.2)}
 emit(()=>{glow(58,36,60,'#fff4d0',.5);ctx.fillStyle='#fff6dc';ctx.beginPath();ctx.arc(58,36,17,0,6.3);ctx.fill();ctx.fillStyle='rgba(200,190,160,.5)';ctx.beginPath();ctx.arc(52,32,4,0,6.3);ctx.arc(64,42,3,0,6.3);ctx.fill()});
 const hill=[[0,150],[0,112],[60,88],[130,62],[200,76],[270,100],[330,128],[360,150]];paint(hill,'#2a2850',{smooth:0,tex:0,grad:['#3a3466','#201e40']});
 for(let i=0;i<16;i++)blob(ell(rr(10,320),rr(86,140),rr(8,16),rr(6,10),8,rr(0,6)),'#252348',{line:0,tex:0});
 paint(rect(118,34,26,28),'#1a1836',{tex:0});for(const[yy,w]of[[38,44],[48,52],[60,60]])paint([[131-w/2,yy],[131+w/2,yy],[131+w/2-8,yy-7],[131-w/2+8,yy-7]],'#141230',{tex:0});emit(()=>{for(const yy of[42,53]){ctx.fillStyle='#ffc870';ctx.fillRect(127,yy,8,3)}});
 for(let i=0;i<34;i++){const bx=370+i*14.5+rr(-4,4),bh=rr(26,118),bw=rr(12,24),c=pick(['#2a2c5e','#34306a','#262652']);paint(rect(bx,150-bh,bw,bh),c,{tex:0});const nc=pick(['#ff4ad0','#35e0ff','#ffd23a','#7dff5a','#ff6a4a']);emit(()=>{for(let k=0;k<bh/7;k++)for(let q=0;q<bw/5;q++)if(rnd()<.4){ctx.fillStyle=rnd()<.75?'rgba(255,220,150,.85)':nc;ctx.fillRect(bx+2+q*5,150-bh+3+k*7,2.2,3)}if(rnd()<.45){ctx.fillStyle=nc;ctx.fillRect(bx+bw*.3,150-bh+6,3,bh*.4);glow(bx+bw*.4,150-bh*.7,24,nc,.45)}})}
 paint([[600,150],[606,150],[604,8],[602,8]],'#2a2c5e',{tex:0});emit(()=>{glow(603,10,10,'#ff4040',.9);glow(560,150,330,'#ff6aa0',.22,'lighter',.4)});
 applyLight('#ffffff',{bloom:0});const SKYL=[],SKYE=[];
 // toits voisins
 paint(rect(0,150,W,240),'#1c1a36',{grad:['#2c2a52','#15132a'],tex:0});
 for(const[x,y,w,h,c]of[[-10,170,120,130,'#4a4a66'],[742,160,120,150,'#454460'],[700,318,160,80,'#3f3e5a'],[-10,320,90,80,'#3f3e5a']]){paint(rect(x,y,w,h),c,{grad:[lt(c,.12),dk(c,.1)]});outline(rect(x,y,w,h),{w:1.4});paint(rect(x+rr(10,40),y+rr(10,30),16,10),'#8a8e98',{ink:1})}
 // façade de l'immeuble du repaire + toit
 paint(rect(96,318,612,72),'#5a4a52',{grad:['#6a5860','#3a2e3a']});for(let k=0;k<9;k++){const wx=116+k*66;paint(rect(wx,340,34,40),'#221c2c',{tex:0,ink:1});if(k%3!=1){emit(()=>{paint(rect(wx,340,34,40),'#ffd08a',{tex:0,alpha:.85,grad:['#ffe6b0','#f0a050']});thin(wx+17,340,wx+17,380,'#3a2418',1,.8);glow(wx+17,360,28,'#ffb860',.3)})}}
 const rf=rect(96,146,612,172);paint(rf,'#b0aab0',{grad:['#9a94a0','#bcb6ba','#aaa4aa']});for(let i=0;i<50;i++)glow(rr(100,700),rr(150,315),rr(10,34),pick(['#6a6672','#aaa6a8','#7a8a6a']),.2,'source-over',.5);
 for(let x=140;x<700;x+=62)thin(x,156,x,312,'#4a4650',.8,.35);for(const y of[200,256])thin(104,y,700,y,'#4a4650',.8,.35);
 paint(rect(90,140,624,10),'#aaa6a4',{tex:0});outline(rect(90,140,624,10),{w:1.3});paint(rect(90,312,624,10),'#b8b4b0',{tex:0});outline(rect(90,312,624,10),{w:1.5});paint(rect(90,146,8,170),'#9f9b9a',{tex:0,ink:1.2});paint(rect(706,146,8,170),'#9f9b9a',{tex:0,ink:1.2});
 const O=[];const at=(y,f)=>O.push([y,f]);
 // château d'eau = la cachette
 at(236,()=>{const x=188,y=238;softShadow(x+8,y+4,54,12,.5);for(const k of[-34,-12,12,34])ln(x+k,y,x+k*.9,y-40,{w:3.4,color:'#3a2c28'});ln(x-34,y-12,x+34,y-30,{w:1.6,color:'#3a2c28'});ln(x+34,y-12,x-34,y-30,{w:1.6,color:'#3a2c28'});
  paint(rect(x-42,y-112,84,76),'#8a5c3c',{grad:['#6a4630','#a87448','#7a5236'],horiz:1});for(let k=-36;k<42;k+=8)thin(x+k,y-112,x+k,y-36,'#2a1810',.9,.55);for(const yy of[-98,-70,-46])ln(x-42,y+yy,x+42,y+yy,{w:2.4,color:'#3a3a40'});outline(rect(x-42,y-112,84,76),{w:1.7});
  const cone=[[x-48,y-110],[x,y-146],[x+48,y-110],[x,y-102]];paint(cone,'#5a6270',{grad:['#7f8898','#454c58']});outline(cone,{w:1.6});for(const k of[-30,-14,0,14,30])thin(x,y-146,x+k*1.2,y-106,INK,.7,.5);
  paint(rect(x-12,y-76,24,40),'#1c1210',{tex:0});emit(()=>{paint(rect(x-12,y-76,24,40),'#ffc870',{tex:0,alpha:.9,grad:['#ffe0a0','#f08a40']});glow(x,y-52,34,'#ffb050',.5)});light(x,y-20,80,'#ffb050',.9);noren(x-13,y-78,26,14,'#263a66',{n:2,mark:0});ln(x+24,y-36,x+30,y,{w:1.6,color:'#3a2c28'});for(let k=0;k<5;k++)thin(x+24+k*1.2,y-30+k*7,x+34+k*1.2,y-30+k*7,'#3a2c28',1.4,.9)});
 // bâche + futon (sauvegarde) + réchaud
 at(208,()=>{const p=[[230,140],[350,150],[344,222],[236,214]];for(const[a,b]of[[350,150],[344,222]])ln(a,b,a,b+50,{w:2.6,color:'#3a2c28'});paint(p,'#3a5a7a',{grad:['#4a7090','#2a4460'],alpha:.92});outline(p,{w:1.5});for(let k=1;k<5;k++)thin(230+k*24,141+k*2,236+k*21.6,214+k*1.6,'#1a2a3a',.8,.45)});
 at(272,()=>{const x=268,y=272;softShadow(x+4,y+3,48,9,.4);paint([[x-44,y-22],[x+40,y-22],[x+46,y],[x-40,y]],'#e8e0d0',{grad:['#f4eee0','#c8c0b0'],ink:1.3});paint([[x-10,y-22],[x+40,y-22],[x+46,y],[x-4,y]],'#b8402a',{grad:['#d0503a','#8f2a1c'],ink:1.2});for(let k=0;k<4;k++)thin(x+2+k*11,y-21,x+7+k*11,y-1,'#f0d8a0',1.2,.7);blob(ell(x-28,y-12,9,5.5,9),'#f8f4ea',{line:1,tex:0});
  lantern(x-58,y-12,5.5,{col:'#f0e2b0',lc:'#ffd08a',R:60,hang:0});cat(x+16,y-10,1.1,'#d98a3a','sleep',1)});
 at(246,()=>{const x=372,y=246;softShadow(x,y+2,14,4,.4);paint(rect(x-8,y-9,16,9),'#4a4a52',{ink:1.1});blob(ell(x,y-13,7,5,9),'#8a8e98',{line:1.1,grad:['#b0b4be','#5a5e68']});ln(x+6,y-14,x+12,y-18,{w:1.6});emit(()=>glow(x,y-5,9,'#ff8a3a',.8));light(x,y,30,'#ff9a50',.6)});
 // établi et panoplie (armes, équipement)
 at(214,()=>{const x=452,y=214;softShadow(x+4,y+3,62,9,.45);paint(rect(x-56,y-70,112,48),'#6a4a34',{grad:['#7f5a40','#553a28']});outline(rect(x-56,y-70,112,48),{w:1.5});for(let k=-50;k<56;k+=7)for(const yy of[-64,-52,-40,-30]){ctx.fillStyle='rgba(20,10,5,.5)';ctx.fillRect(x+k,y+yy,1.2,1.2)}
  ink(ell(x-34,y-48,11,11,10),{closed:1,w:2.6,color:'#c8ccd6'});ink(ell(x-34,y-48,7,7,8),{closed:1,w:1.6,color:'#8a8e98'});ln(x-34,y-37,x-34,y-27,{w:1.6,color:'#c8ccd6'});
  for(const[cx,cy]of[[-6,-54],[14,-42]]){ink(ell(x+cx,y+cy,8,8,10),{closed:1,w:2.6,color:'#e8c860'});ink(ell(x+cx,y+cy,4.5,4.5,8),{closed:1,w:.9})}
  for(const k of[30,38,46]){paint([[x+k,y-62],[x+k+3,y-52],[x+k,y-30],[x+k-3,y-52]],'#dfe4ea',{tex:0,ink:.8})}
  for(let q=0;q<3;q++){const cx=x+4+q*12,cy=y-30;for(let a=0;a<4;a++)paint([[cx,cy],[cx+Math.cos(a*1.57+.4)*5,cy+Math.sin(a*1.57+.4)*5],[cx+Math.cos(a*1.57+1.2)*2.4,cy+Math.sin(a*1.57+1.2)*2.4]],'#b8bcc6',{tex:0,ink:.6})}
  paint(rect(x-60,y-24,120,8),'#9a7450',{ink:1.3});paint(rect(x-56,y-16,112,16),'#6a4a34',{grad:['#5a3e2c','#7a563c'],ink:1.2});for(const k of[-30,6,40])paint(rect(x+k,y-30,rr(8,16),6),pick(['#8a8e98','#b8402a','#e8c860']),{ink:.9,tex:0});
  lantern(x-64,y-52,5,{col:'#f0e2b0',lc:'#ffd08a',R:70,hang:8})});
 // tableau des quêtes : la carte et ses fils rouges
 at(186,()=>{const x=590,y=186;softShadow(x+4,y+2,44,7,.4);for(const k of[-34,34])ln(x+k,y,x+k*.9,y-58,{w:2.6,color:'#3a2c28'});paint(rect(x-40,y-64,80,48),'#c8b088',{grad:['#d8c098','#b09870']});outline(rect(x-40,y-64,80,48),{w:1.5});
  for(let i=0;i<7;i++){const px=x+rr(-32,26),py=y+rr(-58,-28);paint(rect(px,py,rr(8,13),rr(7,11)),pick(['#f4eee0','#f0e0a0','#e8d8d0']),{ink:.7,tex:0})}const pins=[[x-26,y-50],[x-4,y-36],[x+20,y-52],[x+28,y-28],[x-18,y-26]];for(let i=0;i<pins.length-1;i++)thin(pins[i][0],pins[i][1],pins[i+1][0],pins[i+1][1],'#d0241c',1.2,.95);for(const p of pins)blob(ell(p[0],p[1],1.8,1.8,6),'#d0241c',{line:0,tex:0})});
 // mannequin d'entraînement
 at(284,()=>{const x=520,y=284;softShadow(x+3,y+2,18,5,.45);blob(ell(x,y,13,4.5,9),'#4a4a52',{line:1.2,tex:0});ln(x,y,x,y-50,{w:6,color:'#7a5236'});ln(x-20,y-38,x+20,y-34,{w:4,color:'#7a5236'});ln(x-12,y-20,x+16,y-24,{w:3.4,color:'#7a5236'});blob(ell(x,y-58,8,9,9),'#c8b088',{line:1.2});ink(ell(x,y-58,4.5,5,8),{closed:1,w:1.3,color:'#b8321f'});for(let k=0;k<5;k++)thin(x-5,y-46+k*7,x+5,y-44+k*7,'#e8dcc0',1.6,.8)});
 // longue-vue = carte de la ville
 at(190,()=>{const x=676,y=192;softShadow(x+2,y+2,16,4,.4);for(const k of[-10,0,10])ln(x,y-30,x+k,y,{w:1.8,color:'#3a2c28'});ink([[x-18,y-26],[x+20,y-42]],{w:6,color:'#b08a3a',taper:.15,straight:1});ink([[x+12,y-39],[x+24,y-44]],{w:8,color:'#d0a84a',taper:.1,straight:1});ink([[x-18,y-26],[x+24,y-44]],{w:1,color:INK,alpha:.4,straight:1})});
 // coffre du butin + garde-robe
 at(296,()=>{const cx=396,cy=296;softShadow(cx+2,cy+2,22,6,.5);paint(rect(cx-17,cy-18,34,18),'#7a4a2a',{ink:1.3,grad:['#9a6238','#5a3620']});paint([[cx-17,cy-18],[cx+17,cy-18],[cx+14,cy-28],[cx-14,cy-28]],'#a87040',{ink:1.2});paint(rect(cx-3,cy-21,6,8),'#ffd060',{tex:0,ink:.8});for(const k of[-11,11])thin(cx+k,cy-28,cx+k,cy,'#3a2414',1.6,.8);emit(()=>glow(cx,cy-18,14,'#ffd060',.35))});
 at(300,()=>{const x=640,y=296;softShadow(x+3,y+2,20,5,.45);ln(x,y,x,y-58,{w:2.4,color:'#3a2c28'});ln(x-12,y,x+12,y,{w:2.4,color:'#3a2c28'});const c=[[x-14,y-56],[x+14,y-56],[x+18,y-40],[x+10,y-38],[x+12,y-10],[x-12,y-10],[x-10,y-38],[x-18,y-40]];paint(c,'#272450',{grad:['#34306a','#1a1838'],ink:1.3});thin(x-8,y-52,x,y-30,'#ffd060',1.2,.9);thin(x+8,y-52,x,y-30,'#ffd060',1.2,.9);blob(ell(x,y-64,6,6.5,9),'#272450',{line:1.1,tex:0});ink([[x+6,y-58],[x+22,y-50],[x+26,y-30]],{w:4,color:'#d0342a',taper:.7})});
 // plantes, antenne, guirlande
 at(310,()=>{plant(120,310,1.5,'#4f7d45');plant(144,312,1.2,'#6a9a50','#5a6a8a');plant(690,308,1.4,'#4f7d45','#8a8e98');const bx=166,by=306;paint(rect(bx-8,by-5,16,5),'#5a6a8a',{ink:1});ink([[bx,by-5],[bx-3,by-14],[bx+4,by-20]],{w:2.4,color:'#4a3327'});blob(ell(bx+6,by-23,9,5,8),'#3f6a44',{line:1});blob(ell(bx-7,by-16,6,3.5,8),'#4f7d45',{line:1})});
 at(160,()=>{ln(300,150,300,96,{w:2,color:'#2a2a38'});for(const k of[100,108,116])ln(288,k,312,k,{w:1.3,color:'#2a2a38'});ln(296,96,304,96,{w:1.2})});
 at(300,()=>hero(462,300,{h:58,dir:1,state:'jour',whip:[[40,-56],[58,-44],[64,-52]]}));at(180,()=>cat(430,142,1.05,'#2a2422','sit',1));
 O.sort((a,b)=>a[0]-b[0]).forEach(o=>o[1]());
 stringLanterns(232,124,676,134,9,14,{cols:['#f0e2b0','#df3a22','#f0e2b0','#e88a2a'],r:4,R:46});
 light(400,230,330,'#7a80d0',.45,.5);LIGHTS.unshift(...SKYL);EMIT=[...SKYE,...EMIT];applyLight('#5e5aa6',{ambGrad:['#f0e8f4','#b0a4d0','#625ea8','#565299','#4a468c'],bloom:.2});
 steam(372,232,.9,.45);
 const v=ctx.createRadialGradient(W/2,H/2,H*.5,W/2,H/2,W*.62);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(10,6,40,.55)');ctx.fillStyle=v;ctx.fillRect(0,0,W,H);
 num(1,268,236);num(2,452,128);num(3,590,108);num(4,548,236);num(5,700,150);num(6,396,254);num(7,668,256);num(8,188,78)}
