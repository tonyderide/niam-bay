/* ===== A. VIEUX QUARTIER AUX LANTERNES — crépuscule ===== */
function sceneVieux(){srand(7);const W=844,H=390;LIGHTS=[];EMIT=[];
 paint(rect(0,0,W,150),'#4a4a66',{grad:['#6a6f9a','#3a3550']});for(let i=0;i<9;i++){const bx=i*100+rr(-30,10);roofT(bx,rr(34,52),rr(70,110),40,{col:'#59607f',gap:8})}flagstones(0,140,W,190,'#bfa98e',{rh:17});
 for(let i=0;i<7;i++)blob(ell(rr(40,800),rr(200,300),rr(10,26),rr(3,6),9),'#8f8f9a',{line:0,alpha:.45,tex:0});
 thin(0,243,W,243,'#5c5046',1.6,.35);thin(0,247,W,247,'#5c5046',.8,.3);
 // rangée nord
 // ruelle 1 (escalier, linge, un regard)
 paint(rect(132,60,56,110),'#6f6558',{grad:['#2c2433','#8d8272']});for(let s=0;s<9;s++){thin(136,166-s*11,184,166-s*11,'#2b2028',1,.5)}
 emit(()=>{glow(160,78,26,'#a56bff',.55);ctx.fillStyle='#e9d6ff';ctx.fillRect(155,84,2.4,1.4);ctx.fillRect(162,84,2.4,1.4)});
 house(-24,160,{col:'#7b5239',rc:'#7582a6',plaster:'#e3d3b2',moss:3,front:(x,gy,w,ty)=>{shoji(x+40,ty+22,34,26,{lit:1});shoji(x+84,ty+22,34,26,{lit:1,sil:()=>{blob(ell(x+100,ty+40,5,8,8),'#6b4a2a',{line:0,tex:0,alpha:.5})}});door(x+128,ty+20,26,gy-ty-24);signV(x+158,ty+14,11,40,'#e6d5a8',{txt:'THÉ',size:10})}});
 house(188,188,{col:'#6d4630',rc:'#6c7899',rd:96,tier:44,front:(x,gy,w,ty)=>{paint(rect(x+14,ty+24,120,gy-ty-28),'#2a1a14',{tex:0});emit(()=>{paint(rect(x+14,ty+24,120,26),'#ffcf7a',{grad:['#ffe6a8','#ffb45a'],tex:0});for(const k of[30,62,98]){blob(ell(x+k+10,ty+38,5,7,8),'#3a2418',{line:0,tex:0,alpha:.75});blob(ell(x+k+10,ty+29,3.2,3.2,7),'#3a2418',{line:0,tex:0,alpha:.75})}glow(x+74,ty+40,70,'#ffb45a',.35)});light(x+74,gy+6,110,'#ffa850',.95,.7);
   paint(rect(x+14,ty+50,120,gy-ty-54),'#8a5a38',{grad:['#a06a42','#6b4228'],ink:1});noren(x+14,ty+22,120,15,'#b5432a',{n:5});door(x+144,ty+24,30,gy-ty-28);signV(x-3,ty+10,13,56,'#f0e0b4',{txt:'NOUILLES',size:8.5})}});
 house(384,128,{col:'#84583c',rc:'#7f8cb0',rd:82,plaster:'#e9dabb',front:(x,gy,w,ty)=>{shoji(x+12,ty+22,44,30,{lit:1,a:.6});door(x+70,ty+20,44,gy-ty-24,'#553524');ln(x+4,ty+17,x+w-4,ty+17,{w:1.5});
   const cs=['#df3a22','#f0e2b0','#e88a2a','#3a6fb0','#df3a22','#7fb06a','#f0e2b0'];cs.forEach((c,i)=>lantern(x+12+i*17,ty+24+(i%2)*7,5.2,{col:c,lc:c=='#3a6fb0'?'#7ab0ff':c=='#7fb06a'?'#baff9a':'#ffa24a',R:34,a:.6,hang:4+(i%2)*7,mark:i%3==0}))}});
 // petit autel de rue + lanterne de pierre
 paint(rect(512,96,50,74),'#6e6a60',{grad:['#3a3340','#958c7c']});tree(538,150,24,['#4f7a4a','#3f6a44','#6a9050']);
 paint(rect(524,146,26,18),'#8a3324',{ink:1.2});roofT(519,148,36,20,{col:'#66739a',gap:5,fl:3});emit(()=>{glow(537,157,12,'#ffcf7a',.7)});light(537,160,40,'#ffb860',.6);toro(506,184,1.05);
 house(562,176,{col:'#70493a',rc:'#66739a',rd:100,tier:38,plaster:'#ddd0b4',front:(x,gy,w,ty)=>{noren(x+50,ty+20,76,22,'#27407a',{n:4,mark:2});paint(rect(x+50,ty+20,76,gy-ty-24),'#1f1512',{tex:0,alpha:.0});door(x+56,ty+42,64,gy-ty-46,'#5a3a26');shoji(x+12,ty+24,28,22,{lit:1,a:.5});shoji(x+136,ty+24,28,22,{lit:1,a:.5});signV(x+w-17,ty+50,0,0,'#f0e0b4',{txt:''})}});
 paint(rect(700,6,12,40),'#7a726a',{ink:1.2,grad:['#8a8278','#5a524c']});
 signV(730,104,13,54,'#f0e0b4',{txt:'BAINS',size:10});house(746,130,{col:'#7b5239',rc:'#7582a6',plaster:'#e3d3b2',moss:2,front:(x,gy,w,ty)=>{shoji(x+14,ty+22,36,26,{lit:1});door(x+60,ty+20,30,gy-ty-24)}});
 laundry(128,92,192,86,4,4);
 // objets et vie, triés en profondeur
 const O=[];const at=(y,f)=>O.push([y,f]);
 at(182,()=>{crate(180,182,16,12);crate(170,186,13,10,'#8f6a40');plant(372,180,1.1);plant(386,182,.8,'#6a9a50');plant(126,180,1,'#55804a','#5a6a8a');plant(748,181,1.1);plant(836,183,1)});
 at(180,()=>{/* banc + deux clients */paint(rect(18,172,58,5),'#6b4630',{ink:1});thin(22,177,22,184,INK,1.4,.9);thin(72,177,72,184,INK,1.4,.9);softShadow(48,186,34,5,.3)});
 at(184,()=>person(36,184,{h:34,top:'#8a3b3b',robe:1,obi:'#e0c070',bun:1,fem:1,still:1}));
 at(185,()=>person(60,185,{h:36,top:'#3d5a56',bot:'#2a2a30',still:1,dir:-1}));
 at(196,()=>cat(152,172,1.05,'#e6dccb','sit',1));
 at(200,()=>{/* tabourets de l'échoppe */for(const k of[222,254,290])blob(ell(k,186,6,2.6,8),'#5a3a24',{line:1,tex:0})});
 at(190,()=>person(238,190,{h:38,top:'#44506e',bot:'#2b2b36',still:1,dir:1}));
 at(191,()=>person(272,191,{h:36,top:'#b9a25a',bot:'#3a3028',still:1,hair:'#3a2a20',fem:1,long:1}));
 at(226,()=>person(104,226,{h:40,top:'#b84a5a',robe:1,obi:'#f0e0b0',fem:1,bun:1,umb:'#d94a34',dir:1}));
 at(214,()=>person(446,214,{h:39,top:'#6a6048',bot:'#3a342c',hat:'#d8c48a',dir:-1,carry:(x,sy,hy,d)=>{ln(x-22,sy-2,x+22,sy-3,{w:1.8,color:'#5a3a22'});crate(x-28,sy+16,11,10,'#b08a55');crate(x+18,sy+16,11,10,'#b08a55');thin(x-22,sy-2,x-22,sy+6,INK,.7,.8);thin(x+23,sy-3,x+23,sy+6,INK,.7,.8)}}));
 at(262,()=>hero(318,264,{h:58,dir:1,state:'jour',whip:[[40,-56],[70,-30],[62,-8],[88,-2]]}));
 at(250,()=>yatai(612,250));at(232,()=>person(610,226,{h:38,top:'#e6e0d0',bot:'#2a2a30',hat:'#f1ead8',still:1}));
 at(258,()=>person(566,258,{h:38,top:'#2f4a40',bot:'#26262e',still:1,dir:1,bag:'#7a5a3a'}));
 at(292,()=>person(712,292,{h:41,top:'#3a3550',bot:'#23232c',dir:-1}));at(294,()=>person(732,294,{h:38,top:'#d9b7a0',robe:1,obi:'#7a3a4a',fem:1,long:1,dir:-1}));
 at(300,()=>person(200,300,{h:40,top:'#54687a',bot:'#2c2c36',dir:1,bag:'#3a2a20'}));
 at(278,()=>cat(486,278,1.05,'#d98a3a','walk',-1));
 at(222,()=>{pole(520,224,150,{lamp:1})});at(300,()=>pole(246,310,150,{box:1}));
 at(296,()=>{/* vélo */const bx=806,by=296;softShadow(bx,by+1,22,4,.4);for(const k of[-11,11])ink(ell(bx+k,by-8,8,8,10),{closed:1,w:1.3});ink([[bx-11,by-8],[bx-2,by-20],[bx+9,by-20],[bx+11,by-8]],{w:1.4,color:'#b23a26'});ln(bx-2,by-20,bx+2,by-9,{w:1.3,color:'#b23a26'});ln(bx-5,by-23,bx+1,by-23,{w:2});ln(bx+9,by-20,bx+7,by-26,{w:1.3});crate(bx-18,by-17,12,8,'#b08a55')});
 O.sort((a,b)=>a[0]-b[0]).forEach(o=>o[1]());
 // toits sud (premier plan)
 roofT(-14,424,236,112,{col:'#6a7696',moss:4});roofT(266,430,250,116,{col:'#7885a8'});roofT(566,426,140,104,{col:'#6c7899',moss:2});roofT(726,430,140,116,{col:'#7f8cb0'});
 paint(rect(520,330,44,60),'#766a5c',{grad:['#8a7d6c','#5c5248']});paint(rect(524,334,36,22),'#a79a84',{ink:1});plant(532,352,1);plant(548,353,.9,'#6a9a50','#5a6a8a');
 cat(150,356,1.15,'#2a2422','sleep',1);cat(456,48,1,'#3a3030','walk',1);cat(640,366,1,'#e8e0d0','sit',-1);
 laundry(226,326,270,330,3,3);
 // fils et guirlandes de lanternes
 wire(520,82,246,170,16);wire(520,76,844,96,12);wire(246,166,0,200,10);wire(520,80,246,164,22,.5);wire(246,170,270,330,4,.5);
 stringLanterns(296,108,420,316,6,10,{cols:['#df3a22','#f0e2b0']});stringLanterns(694,108,560,318,6,10,{cols:['#df3a22','#e88a2a']});stringLanterns(20,112,128,318,5,8,{cols:['#f0e2b0','#df3a22']});
 for(const[a,b]of[[-14,222],[266,516],[566,706],[726,866]])emit(()=>{ctx.save();ctx.globalCompositeOperation='lighter';thin(a+6,313,b-6,313,'#ffb870',2,.5);ctx.restore()});applyLight('#6a5c9c',{ambGrad:['#7478c4','#8068a4','#62528e'],bloom:.2});
 steam(250,150,1.2,.5);steam(318,150,.9,.4);steam(612,196,1.1,.55);steam(706,8,1.3,.45);
 for(let i=0;i<8;i++)glow(rr(60,800),rr(210,300),rr(14,30),'#ffb060',.10,'lighter',.3);
 const v=ctx.createRadialGradient(W/2,H/2,H*.5,W/2,H/2,W*.62);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(20,10,45,.5)');ctx.fillStyle=v;ctx.fillRect(0,0,W,H)}
/* ===== B. CENTRE AUX NÉONS — nuit de pluie ===== */
function neon(x,y,w,h,col,o={}){paint(rect(x,y,w,h),'#1a1626',{tex:0});outline(rect(x,y,w,h),{w:1.2});const d=()=>{ctx.save();ctx.strokeStyle=col;ctx.lineWidth=1.6;ctx.strokeRect(x+1.5,y+1.5,w-3,h-3);ctx.restore();
  if(o.txt){const v=h>w*1.4;[...o.txt].forEach((ch,i)=>{const n=o.txt.length;txt(ch,v?x+w/2:x+(i+.5)*w/n,v?y+(i+.82)*(h-2)/n:y+h*.72,{size:o.size||(v?w*.78:h*.62),color:o.tc||'#fff',align:'center',style:'normal',weight:'bold',font:'"Ubuntu","Fira Sans",sans-serif'})})}else glyphs(x+w/2,y+w*.75,w*.6,Math.max(1,Math.floor((h-4)/(w*.72))),o.tc||'#fff')};
 d();light(x+w/2,y+h/2+(o.dy||14),o.R||Math.max(w,h)*1.5,col,o.a||.8);emit(()=>{glow(x+w/2,y+h/2,Math.max(w,h)*.95,col,.5);d()});REFL.push([x+w/2,Math.max(w*.5,7),col])}
let REFL=[];
function tower(x,w,o={}){const gy=174,ty=o.ty||64,col=o.col||'#4a4f66';
 // toit plat
 const ry=o.ry||4;paint(rect(x,ry,w,ty-ry),lt(col,.12),{grad:[lt(col,.2),dk(col,.05)]});outline(rect(x,ry,w,ty-ry),{w:1.4});outline(rect(x+4,ry+4,w-8,ty-ry-6),{w:.7,alpha:.5});
 for(let i=0;i<(o.ac??2);i++){const ax=x+rr(8,w-28),ay=rr(ry+8,ty-20);softShadow(ax+10,ay+13,12,4,.4);paint(rect(ax,ay,16,10),'#9aa0a6',{ink:1});ink(ell(ax+8,ay+5,3.5,3.5,8),{closed:1,w:.8})}
 if(o.tank){const tx=x+w-26,tyy=ry+10;softShadow(tx+3,tyy+24,13,5,.45);paint(rect(tx-9,tyy,18,22),'#8a6a4a',{grad:['#a07a55','#6a4e36'],ink:1.1,horiz:1});blob(ell(tx,tyy,9,3.5,9),'#b08a60',{line:1,tex:0});for(const k of[-5,0,5])thin(tx+k,tyy+2,tx+k,tyy+22,INK,.6,.5)}
 // façade
 paint(rect(x,ty,w,gy-ty),col,{grad:[dk(col,.1),col,dk(col,.2)]});for(let wx=x+8;wx<x+w-14;wx+=o.wg||19){const lit=rnd()<.55,c=pick(['#ffe2a0','#a8e6ff','#ffd0e8']);paint(rect(wx,ty+8,12,16),lit?'#57506a':'#232036',{tex:0});outline(rect(wx,ty+8,12,16),{w:.8});if(lit){emit(()=>{paint(rect(wx,ty+8,12,16),c,{tex:0,alpha:.9});thin(wx+6,ty+8,wx+6,ty+24,'#2a2238',.8,.8);glow(wx+6,ty+16,13,c,.25)})}}
 thin(x,ty+30,x+w,ty+30,INK,1.2,.7);ln(x,ty,x,gy,{w:1.7});ln(x+w,ty,x+w,gy,{w:1.7});ln(x,ty,x+w,ty,{w:2.2});if(o.front)o.front(x,gy,w,ty+32)}
function glass(x,y,w,h,col,sil){paint(rect(x,y,w,h),'#2a2a40',{tex:0});outline(rect(x,y,w,h),{w:1.2});light(x+w/2,y+h+8,w*.85,col,.85,.7);emit(()=>{paint(rect(x,y,w,h),col,{grad:[lt(col,.5),col],tex:0});if(sil)sil();for(let k=1;k<Math.round(w/22);k++)thin(x+k*w/Math.round(w/22),y,x+k*w/Math.round(w/22),y+h,'#1a1626',1,.8);glow(x+w/2,y+h/2,w*.7,col,.25)})}
function vending(x,y,col){softShadow(x+10,y+1,13,3,.4);paint(rect(x,y-30,18,30),col,{ink:1.2,grad:[lt(col,.2),dk(col,.2)]});light(x+9,y-2,42,'#bfe8ff',.8);emit(()=>{paint(rect(x+2,y-27,14,14),'#dff4ff',{tex:0});for(let i=0;i<3;i++)for(let j=0;j<2;j++){ctx.fillStyle=pick(['#e23','#2a8','#fa0','#36c']);ctx.fillRect(x+3.5+i*4.2,y-25+j*6,2.6,4)}glow(x+9,y-18,18,'#bfe8ff',.45)})}
function car(x,y,col,m=1,taxi){softShadow(x,y+3,48,8,.55);const X=k=>x+m*k;const side=[[X(-40),y-13],[X(40),y-13],[X(41),y-3],[X(36),y],[X(-37),y],[X(-41),y-4]];paint(side,dk(col,.18),{grad:[col,dk(col,.35)],tex:0});
 const topp=[[X(-40),y-13],[X(-38),y-21],[X(-19),y-24],[X(-12),y-34],[X(17),y-34],[X(25),y-24],[X(39),y-21],[X(40),y-13]];paint(topp,lt(col,.12),{grad:[lt(col,.3),col],tex:0});
 paint([[X(-18),y-24],[X(-12),y-33],[X(-3),y-33],[X(-3),y-24]],'#27304a',{tex:0});paint([[X(0),y-24],[X(0),y-33],[X(16),y-33],[X(23),y-24]],'#27304a',{tex:0});
 thin(X(-16),y-27,X(-11),y-32,'#bfe0ff',1,.6);outline(topp,{w:1.4});outline(side,{w:1.4});thin(X(-1.5),y-24,X(-1.5),y-2,INK,.8,.6);
 for(const k of[-25,25]){blob(ell(X(k),y-1,7,6,9),'#15121a',{line:1,tex:0});blob(ell(X(k),y-1,3,2.6,7),'#8a8a94',{line:0,tex:0})}
 if(taxi){paint(rect(X(0)-6,y-39,12,5),'#ffd84a',{ink:.9,tex:0});emit(()=>glow(X(0),y-37,10,'#ffd84a',.7))}
 light(X(-70),y-4,70,'#fff0c0',.9,.45);emit(()=>{for(const k of[-17,-6])glow(X(-41),y+k+2,9,'#fff4d0',.95);glow(X(41),y-10,8,'#ff3030',.9);ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createLinearGradient(X(-41),0,X(-150),0);g.addColorStop(0,'rgba(255,240,190,.32)');g.addColorStop(1,'rgba(255,240,190,0)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(X(-41),y-12);ctx.lineTo(X(-150),y-26);ctx.lineTo(X(-150),y+12);ctx.lineTo(X(-41),y-2);ctx.fill();ctx.restore()})}
function sceneNeon(){srand(21);const W=844,H=390;LIGHTS=[];EMIT=[];REFL=[];
 paint(rect(0,0,W,H),'#3a3d52',{tex:0});
 // trottoir nord, chaussée, trottoir sud
 flagstones(0,170,W,34,'#8d8fa0',{rh:11,spots:10});paint(rect(0,204,W,100),'#4a4d62',{grad:['#52556c','#40435a']});for(let i=0;i<60;i++)glow(rr(0,W),rr(206,302),rr(8,30),pick(['#2c2e44','#6a6e88']),.2,'source-over',.4);
 flagstones(0,304,W,26,'#8d8fa0',{rh:13,spots:8});ln(0,204,W,204,{w:2.2,color:'#c9cbd6'});ln(0,304,W,304,{w:2.2,color:'#c9cbd6'});
 for(let x=10;x<W;x+=58)if(x<392||x>520)paint(rect(x,252,30,4),'#e6e6ee',{tex:0,alpha:.8});
 for(let x=400;x<520;x+=17)paint(rect(x,208,10,93),'#e9e9f0',{alpha:.82,edge:0});
 // immeubles nord
 tower(-12,172,{col:'#50476a',tank:1,front:(x,gy,w,y)=>{glass(x+18,y+26,112,gy-y-30,'#ff5ab0',()=>{for(const k of[32,58,84,110])paint(rect(x+k,y+34,14,gy-y-40),'#3a1840',{tex:0,alpha:.7})});neon(x+18,y+4,112,18,'#ff3da0',{txt:'ARCADE',tc:'#ffe0f2'});neon(x+w-22,y-44,15,70,'#35e0ff',{tc:'#d8faff',dy:40})}});
 tower(166,124,{col:'#5a4a44',ac:1,front:(x,gy,w,y)=>{glass(x+12,y+30,70,gy-y-34,'#ffc060',()=>{for(const k of[26,48,66]){blob(ell(x+k,y+48,5,8,8),'#3a2418',{line:0,tex:0,alpha:.7});blob(ell(x+k,y+38,3.4,3.4,7),'#3a2418',{line:0,tex:0,alpha:.7})}});noren(x+12,y+28,70,13,'#b5302a',{n:4});neon(x+10,y+4,74,18,'#ffb030',{txt:'RAMEN',tc:'#fff4d0'});door(x+90,y+28,24,gy-y-32,'#3a2c30');neon(x-6,y-40,14,58,'#ff4a3a',{tc:'#ffe6dc',dy:36})}});
 // ruelle aux distributeurs
 paint(rect(290,40,62,134),'#2e2a3e',{grad:['#191624','#55506a']});
 tower(352,224,{col:'#444a6a',ry:2,ty:44,ac:3,wg:23,front:(x,gy,w,y)=>{paint(rect(x+14,y-66,150,62),'#12101c',{tex:0});outline(rect(x+14,y-66,150,62),{w:1.6});light(x+90,y+40,150,'#7a5cff',.75);
   emit(()=>{paint(rect(x+17,y-63,144,56),'#3a1c6a',{grad:['#ff5a6a','#7a2a9a','#2a1c6a'],tex:0});blob(ell(x+60,y-34,17,20,10),'#17101f',{line:0,tex:0});for(const k of[-1,1])paint([[x+60+k*8,y-50],[x+60+k*19,y-62],[x+60+k*15,y-44]],'#17101f',{tex:0});ctx.fillStyle='#ffe14a';ctx.fillRect(x+51,y-37,6,2.4);ctx.fillRect(x+63,y-37,6,2.4);
    txt('ALERTE',x+122,y-40,{size:15,color:'#fff',align:'center',style:'normal',weight:'bold',font:'Ubuntu,sans-serif'});txt('DÉMONS',x+122,y-24,{size:15,color:'#ffe14a',align:'center',style:'normal',weight:'bold',font:'Ubuntu,sans-serif'});txt('restez chez vous',x+122,y-12,{size:8,color:'#fff',align:'center',style:'normal',font:'Ubuntu,sans-serif'});glow(x+90,y-36,100,'#a060ff',.3)});
   glass(x+14,y+26,96,gy-y-30,'#b8f0ff',()=>{for(const k of[30,60,86])paint(rect(x+k,y+34,10,gy-y-40),'#24405a',{tex:0,alpha:.6})});neon(x+14,y+4,96,18,'#35e0ff',{txt:'MODE 24H',tc:'#e0fbff',size:11});
   neon(x+176,y-52,17,82,'#7dff5a',{tc:'#e8ffe0',dy:50});door(x+124,y+26,40,gy-y-30,'#2c3048')}});
 tower(580,112,{col:'#5c4660',tank:1,ac:1,front:(x,gy,w,y)=>{neon(x+10,y+2,92,20,'#ff4ad0',{txt:'KARAOKÉ',tc:'#ffe0f8',size:12});glass(x+60,y+28,42,gy-y-32,'#ff9ae0');
   /* bouche de métro */paint(rect(x+6,y+34,46,gy-y-34),'#12101a',{tex:0});for(let s=0;s<6;s++)thin(x+8,gy-3-s*5.5,x+50,gy-3-s*5.5,'#6a6a80',1,.8);outline(rect(x+6,y+34,46,gy-y-34),{w:1.5});neon(x+8,y+22,42,12,'#3aff8a',{txt:'MÉTRO',tc:'#eafff2',size:8.5,R:46});light(x+29,gy-8,36,'#e8ffd0',.6)}});
 tower(696,160,{col:'#3f4c66',ac:2,front:(x,gy,w,y)=>{glass(x+12,y+28,84,gy-y-32,'#6ad0ff',()=>{for(const k of[24,44,70]){blob(ell(x+k,y+50,5,9,8),'#12283a',{line:0,tex:0,alpha:.7});blob(ell(x+k,y+38,3.4,3.4,7),'#12283a',{line:0,tex:0,alpha:.7})}});neon(x+14,y+4,50,18,'#35b8ff',{txt:'BAR',tc:'#e0f4ff'});door(x+106,y+28,30,gy-y-32,'#2a2c44');neon(x+w-34,y-46,15,72,'#ffd23a',{tc:'#fff6cc',dy:44});
   paint([[x+8,y+24],[x+100,y+24],[x+106,y+32],[x+2,y+32]],'#c94a5a',{tex:0,ink:1})}});
 const O=[];const at=(y,f)=>O.push([y,f]);
 at(176,()=>{vending(296,176,'#d8dce6');vending(318,176,'#c8404a');cat(342,178,1,'#d8d0c8','sit',-1);crate(232,180,14,10,'#6a6e80')});
 at(183,()=>plant(574,183,1.1,'#3f7a5a','#5a5a70'));
 at(186,()=>person(214,188,{h:38,top:'#2a2c3a',bot:'#1e1e28',still:1,dir:1,carry:(x,sy,hy,d)=>{/* guitare */blob(ell(x+6,hy-2,5,6.5,8),'#b8743a',{line:1,tex:0});ln(x+6,hy-6,x+17,sy-2,{w:1.6,color:'#4a2a18'})}}));
 at(194,()=>person(120,194,{h:39,top:'#6a4a8a',bot:'#262630',umb:'#e8f4ff',umbA:.55,dir:1,fem:1,long:1}));
 at(196,()=>person(88,197,{h:40,top:'#30364a',bot:'#22222c',dir:1,bag:'#1a1a22'}));
 at(198,()=>person(430,198,{h:40,top:'#b8404a',bot:'#262630',umb:'#e23a3a',dir:-1,fem:1}));
 at(199,()=>person(452,200,{h:41,top:'#2f3447',bot:'#20202a',umb:'#2a3a6a',dir:-1}));
 at(200,()=>person(478,201,{h:39,top:'#c9c2a8',bot:'#3a3a48',umb:'#e8f4ff',umbA:.5,dir:1,fem:1,bun:1}));
 at(197,()=>person(622,196,{h:38,top:'#d6d0c2',bot:'#3a3a48',dir:-1,bag:'#7a3a3a'}));
 at(201,()=>person(770,201,{h:40,top:'#3a5a6a',bot:'#20202a',umb:'#ffd23a',dir:-1}));
 at(262,()=>hero(318,268,{h:58,dir:1,state:'jour',whip:[[44,-58],[78,-40],[92,-18],[120,-22]]}));
 at(240,()=>car(650,244,'#e8c53a',1,1));
 at(292,()=>{/* scooter de livraison */const sx=176,sy=292;softShadow(sx,sy+2,22,4,.5);for(const k of[-13,13])blob(ell(sx+k,sy-4,5,5,8),'#15121a',{line:1,tex:0});paint([[sx-15,sy-8],[sx+8,sy-8],[sx+13,sy-22],[sx+9,sy-23],[sx+3,sy-13],[sx-15,sy-14]],'#e04a3a',{ink:1.2,tex:0});paint(rect(sx-20,sy-26,13,12),'#f0f0f0',{ink:1,tex:0});person(sx-3,sy-9,{h:34,top:'#e8e4da',bot:'#2a2a38',still:1,dir:1,hat:'#e04a3a'});emit(()=>glow(sx+15,sy-18,9,'#fff4d0',.9));light(sx+50,sy-8,46,'#fff0c0',.6,.5)});
 at(318,()=>person(540,320,{h:41,top:'#4a4458',bot:'#20202a',umb:'#3ad0c0',dir:1}));at(319,()=>person(566,321,{h:38,top:'#d8a0b0',bot:'#2a2a38',fem:1,long:1,dir:-1}));
 at(322,()=>person(60,322,{h:40,top:'#3a4a3a',bot:'#22222c',umb:'#e8f4ff',umbA:.5,dir:1}));
 at(320,()=>cat(740,318,1,'#1e1a1a','walk',-1));
 at(310,()=>{pole(388,312,150,{lamp:1});pole(800,312,150,{box:1})});
 O.sort((a,b)=>a[0]-b[0]).forEach(o=>o[1]());
 // toits sud au premier plan
 const south=(x,w,col,f)=>{paint(rect(x,334,w,60),col,{grad:[lt(col,.2),col]});outline(rect(x,334,w,60),{w:1.6});outline(rect(x+5,339,w-10,60),{w:.8,alpha:.5});if(f)f(x)};
 south(-10,200,'#595f78',x=>{paint(rect(x+24,350,16,10),'#9aa0a6',{ink:1});paint(rect(x+50,352,16,10),'#9aa0a6',{ink:1});plant(x+150,372,1.3,'#3f7a5a');plant(x+170,378,1.1,'#5a9a60','#5a5a70');cat(x+110,372,1.1,'#e0a050','sleep',1)});
 south(200,190,'#4d5068',x=>{/* dos d'un grand panneau */for(const k of[20,70,120,165])ln(x+k,392,x+k,346,{w:2,color:'#2a2a38'});paint(rect(x+10,330,172,18),'#20202c',{ink:1.3,tex:0});emit(()=>{ctx.save();ctx.globalCompositeOperation='lighter';thin(x+10,330,x+182,330,'#ff4ad0',2.4,.8);ctx.restore();glow(x+96,326,80,'#ff4ad0',.25,'lighter',.3)});light(x+96,318,90,'#ff4ad0',.6,.4)});
 south(404,150,'#5f5a70',x=>{softShadow(x+52,384,26,7,.4);paint(rect(x+30,346,40,36),'#8a6a4a',{grad:['#a07a55','#6a4e36'],ink:1.2,horiz:1});blob(ell(x+50,346,20,6,10),'#b08a60',{line:1.1,tex:0});paint(rect(x+100,356,18,11),'#9aa0a6',{ink:1})});
 south(570,290,'#565c76',x=>{paint(rect(x+20,352,60,30),'#9ad8ff',{ink:1.2,alpha:.5});lattice(x+20,352,60,30,4,2,INK,.7);emit(()=>glow(x+50,367,36,'#bfe8ff',.4));light(x+50,367,50,'#bfe8ff',.5);paint(rect(x+110,350,16,10),'#9aa0a6',{ink:1});paint(rect(x+134,350,16,10),'#9aa0a6',{ink:1});laundry(x+170,348,x+262,352,5,4)});
 wire(388,166,800,170,14);wire(388,160,0,150,16);wire(388,172,200,340,10,.5);wire(800,164,844,150,3);wire(800,172,640,336,8,.5);
 light(250,250,120,'#8fa0ff',.35,.5);light(560,262,130,'#8fa0ff',.35,.5);light(120,300,120,'#ff9ad0',.25,.5);applyLight('#5c5aa6',{ambGrad:['#6266b8','#6058a8','#50509a'],bloom:.2});
 // reflets mouillés sur la chaussée
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.filter='blur(2.5px)';for(const[rx,rw,c]of REFL){const g=ctx.createLinearGradient(0,176,0,300);g.addColorStop(0,rgba(c,.26));g.addColorStop(1,rgba(c,0));ctx.fillStyle=g;for(let k=0;k<4;k++){const ox=rr(-rw,rw);ctx.fillRect(rx+ox-rr(1,3),178+rr(0,10),rr(2,6),rr(60,120))}}ctx.restore();
 for(let i=0;i<50;i++){const x=rr(0,W),y=rr(180,326);ink(ell(x,y,rr(2,5),rr(.8,1.6),7),{closed:1,w:.6,color:'#cfe0ff',alpha:.35})}
 steam(258,250,1.3,.4);steam(214,158,.8,.35);blob(ell(258,252,9,4,9),'#22222e',{line:1,tex:0});
 ctx.save();ctx.strokeStyle='rgba(210,225,255,.33)';ctx.lineWidth=.8;for(let i=0;i<420;i++){const x=rr(-20,W),y=rr(-10,H),l=rr(7,16);ctx.globalAlpha=rr(.3,1);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-l*.28,y+l);ctx.stroke()}ctx.restore();
 const v=ctx.createRadialGradient(W/2,H/2,H*.5,W/2,H/2,W*.62);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(8,6,30,.55)');ctx.fillStyle=v;ctx.fillRect(0,0,W,H)}
/* ===== C. COLLINE DU TEMPLE — matin de brume, automne ===== */
function gate(x,y,w,h){const c='#c8402a';softShadow(x,y+2,w*.6,5,.4);for(const k of[-1,1]){const px=x+k*w/2;paint([[px-4.5,y],[px+4.5,y],[px+3.5-k*2,y-h],[px-3.5-k*2,y-h]],c,{grad:[lt(c,.15),dk(c,.2)],horiz:1,ink:1.3});paint(rect(px-6,y-5,12,5),'#2a2224',{tex:0,ink:1})}
 const l1=[[x-w*.68,y-h-3],[x-w*.3,y-h+1],[x+w*.3,y-h+1],[x+w*.68,y-h-3],[x+w*.7,y-h-11],[x+w*.3,y-h-7],[x-w*.3,y-h-7],[x-w*.7,y-h-11]];paint(l1,'#2a2224',{tex:0});outline(l1,{w:1.2});
 paint([[x-w*.64,y-h-2],[x+w*.64,y-h-2],[x+w*.62,y-h+6],[x-w*.62,y-h+6]],c,{tex:0,ink:1.2});paint(rect(x-w*.58,y-h+16,w*1.16,6),c,{tex:0,ink:1.2});paint(rect(x-5,y-h+5,10,12),'#2a2224',{tex:0,ink:1});
 // corde et papiers pliés
 ink([[x-w*.46,y-h+25],[x,y-h+31],[x+w*.46,y-h+25]],{w:3,color:'#d8c48a',taper:.2});for(const k of[-.3,-.1,.1,.3]){const px=x+w*k,py=y-h+29;paint([[px-2,py],[px+2,py],[px+3,py+4],[px-1,py+4],[px+1,py+9],[px-3,py+9]],'#fbf7ea',{tex:0,ink:.7})}}
function leaves(n,x0,y0,x1,y1,cols){for(let i=0;i<n;i++){const x=rr(x0,x1),y=rr(y0,y1),a=rr(0,6.3),c=pick(cols);ink([[x,y],[x+Math.cos(a)*2,y+Math.sin(a)*2],[x+Math.cos(a)*4.4,y+Math.sin(a)*3.4]],{w:2.4,color:c,taper:.9,amp:0})}}
function sceneTemple(){srand(33);const W=844,H=390;LIGHTS=[];EMIT=[];const MAP=['#c94a2a','#e07a2a','#b8321f','#e8a03a'],PINE=['#3f6a4a','#4f7d50','#2f5a44'];
 paint(rect(0,0,W,H),'#8a9a62',{grad:['#7a8f5c','#93a068','#7f8a54']});for(let i=0;i<70;i++)glow(rr(0,W),rr(0,H),rr(12,40),pick(['#5f7a44','#a8b070','#6a7a4a','#b89a5a']),.22,'source-over',.5);
 for(let i=0;i<420;i++){const gx=rr(0,W),gy=rr(0,H),c=pick(['#55703e','#a4ae6c','#6a8048']);for(let k=-1;k<2;k++)thin(gx+k*2,gy,gx+k*3.4,gy-rr(3,6),c,1,.55)}
 for(const[sx,sy]of[[300,330],[270,352],[236,366],[196,372],[540,372],[566,352],[590,330],[600,196],[604,170]])blob(ell(sx,sy,rr(9,13),rr(5,7),8,rr(0,6)),'#aaa698',{line:1,la:.6,grad:['#c0bcae','#8a867a']});
 // lointain : la ville en contrebas, dans la brume
 const far=[[600,0],[844,0],[844,128],[790,120],[720,128],[660,112],[620,84]];paint(far,'#b8c8dc',{grad:['#dfe6ee','#a8bcd4'],smooth:0});
 for(let i=0;i<26;i++){const bx=rr(630,836),bh=rr(8,34),by=rr(40,108);paint(rect(bx,by-bh,rr(5,12),bh),pick(['#8a9ab8','#9aaac6','#7f8fae']),{tex:0,alpha:.7})}
 paint([[780,22],[786,22],[784,-6],[782,-6]],'#7f8fae',{tex:0,alpha:.8});for(let i=0;i<8;i++)glow(rr(640,830),rr(50,100),3,pick(['#ff6ab0','#6ae0ff','#ffd060']),.7,'source-over');
 glow(730,80,120,'#ffffff',.5,'source-over',.4);
 // bord de falaise + rambarde
 ink([[600,0],[620,84],[660,112],[720,128],[790,120],[844,128]],{w:5,color:'#5a5a4a',taper:.1});for(let i=0;i<9;i++){const t=i/8,px=616+t*228,py=[78,104,116,124,126,124,121,123,126][i];ln(px,py+4,px,py-8,{w:1.8,color:'#8a3324'})}ink([[612,62],[640,96],[700,116],[790,112],[844,118]],{w:2.2,color:'#a83a26',taper:.1});
 // grand escalier et pavillon
 paint(rect(326,96,192,76),'#b0ab9e',{grad:['#8f8a80','#c2bdae']});for(let s=0;s<9;s++){const y=100+s*8.5;thin(326,y,518,y,'#4a463e',1.2,.6);thin(326,y+1.6,518,y+1.6,'#e8e2d2',.8,.5)}
 for(const k of[322,518]){paint(rect(k-3,92,7,84),'#9a958a',{ink:1.2,grad:['#7f7a70','#aaa598']})}
 wall(298,100,248,42,'#8a3a28',{posts:[0,.2,.4,.6,.8,1]});paint(rect(380,62,84,38),'#20141a',{tex:0});emit(()=>{paint(rect(382,64,80,34),'#ffcf7a',{grad:['#8a4a20','#ffd98a'],tex:0,alpha:.9});blob(ell(422,82,9,12,9),'#3a2418',{line:0,tex:0,alpha:.6});glow(422,84,60,'#ffc060',.4)});light(422,110,90,'#ffc870',.5);
 paint(rect(402,92,40,9),'#6a4a30',{ink:1.1});ink([[422,62],[423,78],[421,92]],{w:3,color:'#e8d8a0',taper:.2});
 roofT(270,64,304,86,{col:'#5a6a70',fl:14,gap:8,moss:5});eaveShadow(298,61,248,10);
 // dallage central
 flagstones(372,172,100,218,'#c0b8a6',{rh:15,spots:14});ln(372,172,372,390,{w:1.6,color:'#6a6458'});ln(472,172,472,390,{w:1.6,color:'#6a6458'});
 flagstones(250,172,344,22,'#b8b09e',{rh:11,spots:8});
 // bassin aux carpes et petit pont
 const pond=[[610,214],[690,196],[790,206],[850,250],[850,345],[760,356],[660,340],[606,290]];paint(pond,'#4f8a98',{smooth:1,grad:['#6aa6ae','#3a6e84']});ink(pond,{closed:1,w:2.2,color:'#4a4a40'});
 for(let i=0;i<9;i++)ink(ell(rr(640,820),rr(225,330),rr(6,14),rr(2,4),8),{closed:1,w:.7,color:'#dff4f4',alpha:.5});
 for(const[kx,ky,c,a]of[[670,250,'#f08a3a',.4],[706,300,'#f4f0e6',2.2],[790,262,'#e8452c',3.4],[748,318,'#f0b040',1]]){ink([[kx,ky],[kx+Math.cos(a)*7,ky+Math.sin(a)*4],[kx+Math.cos(a)*15,ky+Math.sin(a)*7]],{w:5,color:c,taper:.85,amp:0})}
 for(const[lx,ly]of[[640,300],[820,300],[770,232]]){blob(ell(lx,ly,8,4.5,9),'#5f9a5a',{line:.9,tex:0});blob(ell(lx+2,ly-2,2.2,2,6),'#f6c8d8',{line:.6,tex:0})}
 for(const[sx,sy,r]of[[606,292,10],[690,197,9],[660,342,11],[846,246,12]])blob(ell(sx,sy,r,r*.7,8,rr(0,6)),'#8a887c',{line:1.2,grad:['#aaa89c','#6a685e']});
 const br=[[700,262],[726,246],[758,246],[784,262],[784,278],[758,262],[726,262],[700,278]];softShadow(742,282,48,8,.4);paint(br,'#b8402a',{smooth:0,grad:['#d0503a','#8f2a1c']});for(let k=0;k<8;k++)thin(704+k*11,262-Math.sin((k+.5)/8*3.14)*15,704+k*11,278-Math.sin((k+.5)/8*3.14)*15,'#3a1410',.8,.6);ink([[700,262],[726,246],[758,246],[784,262]],{w:2.4,color:'#3a1410'});ink([[700,278],[726,262],[758,262],[784,278]],{w:2.4,color:'#3a1410'});
 const O=[];const at=(y,f)=>O.push([y,f]);
 // arbres du fond et bambous
 at(100,()=>{tree(60,104,48,MAP);tree(150,74,40,PINE);tree(236,112,36,['#e8a03a','#e07a2a','#f0b848']);tree(592,156,32,PINE);tree(-6,210,40,['#e8a03a','#e07a2a','#f0b848'])});
 at(120,()=>{/* clocher */softShadow(140,172,36,8,.4);for(const k of[112,168])ln(k,170,k,128,{w:3.4,color:'#5a3a26'});blob(ell(140,150,11,14,10),'#6a7a5a',{line:1.3,grad:['#8a9a70','#4a5a44']});ln(140,128,140,137,{w:1.4});ln(152,152,178,150,{w:2.4,color:'#6a4a30'});roofT(104,132,72,40,{col:'#5a6a70',fl:7})});
 at(178,()=>{for(const k of[344,500]){/* gardiens de pierre */softShadow(k+2,180,11,3.5,.4);paint(rect(k-7,170,14,10),'#9a968c',{ink:1.1});blob([[k-5,170],[k+5,170],[k+4,160],[k+1,156],[k-4,160]],'#b0aca0',{line:1.1});blob(ell(k,153,4,3.6,8),'#b0aca0',{line:1});for(const e of[-1,1])paint([[k+e*3.5,152],[k+e*3,145],[k+e*.5,150]],'#b0aca0',{tex:0,ink:.8});paint(rect(k-3,158,6,2.4),'#c8402a',{tex:0})}});
 at(222,()=>{toro(356,222,1.15);toro(488,222,1.15)});at(300,()=>{toro(356,304,1.2);toro(488,304,1.2)});
 at(206,()=>{/* brûle-encens */softShadow(424,208,16,4.5,.4);blob(ell(422,198,12,7,10),'#6a6a5a',{line:1.3,grad:['#8a8a74','#4a4a40']});blob(ell(422,195,9,3.6,9),'#d8d0c0',{line:.9,tex:0});for(const k of[-4,0,4])thin(422+k,195,422+k*1.3,187,'#8a3324',1,.9);thin(414,205,412,210,INK,1.6,.9);thin(430,205,432,210,INK,1.6,.9)});
 at(232,()=>{/* râtelier à vœux */for(const k of[176,246])ln(k,236,k,200,{w:2.6,color:'#5a3a26'});ln(172,204,250,204,{w:2.2,color:'#5a3a26'});ln(172,218,250,218,{w:2.2,color:'#5a3a26'});for(let i=0;i<10;i++)for(const r of[206,220]){const px=180+i*6.6+rr(-1,1);paint([[px-2.6,r],[px+2.6,r],[px+2.6,r+7],[px,r+8.5],[px-2.6,r+7]],pick(['#e6cfa0','#d8b880','#f0dcb0']),{tex:0,ink:.6})}roofT(170,204,82,14,{col:'#5a6a70',fl:3,gap:6})});
 at(236,()=>person(214,240,{h:37,top:'#d98a9a',robe:1,obi:'#f0e6c8',fem:1,long:1,still:1}));
 at(196,()=>person(422,104,{h:36,top:'#5a5a6a',robe:1,fem:1,bun:1,hair:'#c8c8c8',still:1}));
 at(252,()=>person(446,254,{h:40,top:'#3f5a6e',bot:'#2a2a34',dir:-1,bag:'#7a5a3a'}));at(254,()=>person(466,258,{h:38,top:'#e0c060',bot:'#3a3a44',dir:-1,fem:1,long:1}));
 at(282,()=>{/* moine au balai */person(292,284,{h:40,top:'#e08a2a',robe:1,obi:'#7a3a20',bald:1,dir:1,still:1,carry:(x,sy,hy,d)=>{ln(x+9,sy+2,x+24,hy+16,{w:1.8,color:'#6a4a2a'});for(let i=0;i<6;i++)thin(x+24,hy+16,x+22+i*2.2,hy+24,'#b89a50',1.2,.9)}});for(let i=0;i<28;i++){const a=rr(0,6.3),r=rr(0,11);ink([[326+Math.cos(a)*r,286+Math.sin(a)*r*.45],[328+Math.cos(a)*r,285+Math.sin(a)*r*.45]],{w:2.6,color:pick(MAP),amp:0})}});
 at(170,()=>cat(498,150,1.05,'#e8e0d0','sleep',-1));at(350,()=>cat(628,350,1.1,'#2a2422','sit',1));
 at(330,()=>hero(540,332,{h:58,dir:-1,state:'jour'}));
 at(318,()=>{gate(422,330,112,92)});
 at(214,()=>{/* fontaine d'ablutions */softShadow(566,236,30,7,.4);paint(rect(546,214,40,16),'#8a887c',{ink:1.3,grad:['#aaa89c','#6a685e']});paint(rect(550,216,32,8),'#5a9aa8',{tex:0});for(const k of[544,588])ln(k,232,k,196,{w:2.4,color:'#5a3a26'});roofT(536,200,60,30,{col:'#5a6a70',fl:5,gap:6})});
 at(360,()=>{tree(40,400,60,MAP,{n:9});tree(180,420,44,['#e8a03a','#f0b848','#e07a2a']);tree(820,440,56,MAP,{n:8})});
 at(140,()=>{for(let i=0;i<7;i++){const bx=262+i*7+rr(-2,2);ink([[bx,186],[bx+rr(-2,2),150],[bx+rr(-4,4),118]],{w:2.6,color:'#7a9a4a',taper:.3});for(let j=0;j<5;j++)ink([[bx,rr(120,160)],[bx+rr(-10,10),rr(116,150)]],{w:2,color:'#6a8f44',taper:.9})}});
 O.sort((a,b)=>a[0]-b[0]).forEach(o=>o[1]());
 leaves(150,0,150,620,390,MAP);leaves(26,330,96,520,172,MAP);leaves(20,620,200,844,350,MAP);
 applyLight('#fff0dc',{ambGrad:['#e8e6f4','#fff2dc','#f4dcc0'],bloom:.1});
 // brume, rayons, fumée d'encens
 ctx.save();ctx.globalCompositeOperation='screen';for(const[y,a]of[[130,.5],[190,.3],[60,.4]]){const g=ctx.createLinearGradient(0,y-34,0,y+34);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,`rgba(255,250,240,${a})`);g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.fillRect(0,y-34,W,68)}
 ctx.filter='blur(6px)';for(let i=0;i<5;i++){const x=20+i*130+rr(-30,30);const g=ctx.createLinearGradient(x,0,x+170,390);g.addColorStop(0,'rgba(255,236,190,.2)');g.addColorStop(1,'rgba(255,236,190,0)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+rr(28,54),0);ctx.lineTo(x+250,390);ctx.lineTo(x+150,390);ctx.fill()}ctx.restore();
 steam(422,192,1.5,.6);steam(566,214,.6,.3);
 const v=ctx.createRadialGradient(W/2,H/2,H*.55,W/2,H/2,W*.64);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(60,30,20,.38)');ctx.fillStyle=v;ctx.fillRect(0,0,W,H)}
