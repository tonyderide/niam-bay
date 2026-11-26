/* ===== LA CARTE DE LA VILLE ===== */
function mh(x,y,w,o={}){const h=o.h||w*.42,rh=o.rh||w*.4,c=o.col||'#8a5c3c',rc=o.rc||'#5a6784';softShadow(x+w/2+3,y+1,w*.62,3.5,.3);
 paint(rect(x,y-h,w,h),c,{grad:[dk(c,.15),lt(c,.1)],tex:0});outline(rect(x,y-h,w,h),{w:.9});if(o.lit!==0){paint(rect(x+w*.3,y-h*.7,w*.22,h*.42),'#ffd27a',{tex:0});}
 const r=[[x-3,y-h+1],[x+w+3,y-h+1],[x+w-1,y-h-rh],[x+1,y-h-rh]];paint(r,rc,{grad:[lt(rc,.22),dk(rc,.12)],tex:0});for(let k=1;k<w/5;k++)thin(x+k*5,y-h-rh+1,x+k*5+(k*5-w/2)*.12,y-h,dk(rc,.5),.6,.6);outline(r,{w:1.1});thin(x,y-h-rh,x+w,y-h-rh,dk(rc,.6),1.8,.9)}
function mt(x,y,w,h,o={}){const c=o.col||'#5a5a84',d=w*.42;softShadow(x+w/2+d,y+2,w*.9,5,.35);
 const side=[[x+w,y],[x+w+d,y-d*.6],[x+w+d,y-h-d*.6],[x+w,y-h]];paint(side,dk(c,.3),{tex:0});const top=[[x,y-h],[x+w,y-h],[x+w+d,y-h-d*.6],[x+d,y-h-d*.6]];paint(top,lt(c,.3),{tex:0});
 paint(rect(x,y-h,w,h),c,{grad:[lt(c,.15),dk(c,.15)],tex:0});
 for(let yy=y-h+5;yy<y-6;yy+=7)for(let xx=x+3;xx<x+w-3;xx+=5){if(rnd()<.6){ctx.fillStyle=rnd()<.75?'#ffe2a0':pick(['#7ae8ff','#ff8ad8']);ctx.fillRect(xx,yy,2.6,3.6)}}
 outline(rect(x,y-h,w,h),{w:1.1});outline(side,{w:.9});outline(top,{w:.9});
 if(o.neon){const nx=x+w+d*.5,ny=y-h*.75;paint(rect(nx-2.5,ny,5,h*.45),o.neon,{tex:0});glow(nx,ny+h*.22,16,o.neon,.35,'source-over');outline(rect(nx-2.5,ny,5,h*.45),{w:.7})}
 if(o.ant){ln(x+w/2+d/2,y-h-d*.3,x+w/2+d/2,y-h-d*.3-o.ant,{w:1.6});blob(ell(x+w/2+d/2,y-h-d*.3-o.ant,2.2,2.2,6),'#e23a2a',{line:0,tex:0})}}
function mtree(x,y,r,c){softShadow(x+2,y+1,r,r*.35,.3);thin(x,y,x,y-r,'#4a3327',1.6,.9);for(let i=0;i<4;i++)paint(ell(x+rr(-r*.4,r*.4),y-r*1.3+rr(-r*.3,r*.3),r*rr(.5,.75),r*rr(.4,.6),7,rr(0,6)),i<2?dk(c,.25):i<3?c:lt(c,.3),{smooth:1,tex:0});ink(ell(x,y-r*1.3,r*.95,r*.75,7,rr(0,6)).slice(0,5),{w:.9,alpha:.6})}
function mgate(x,y,s){const c='#c8402a';for(const k of[-1,1])ln(x+k*5*s,y,x+k*4.5*s,y-11*s,{w:2*s,color:c,taper:.1});ln(x-8*s,y-11*s,x+8*s,y-11*s,{w:2.6*s,color:'#2a2224',taper:.2});ln(x-6*s,y-7.5*s,x+6*s,y-7.5*s,{w:1.6*s,color:c,taper:.1})}
function portal(x,y,r){softShadow(x,y+r*.9,r*1.1,r*.3,.35);glow(x,y,r*2.2,'#8a50e0',.45,'source-over');const p=ell(x,y,r,r,14);paint(p,'#2a1850',{smooth:1,tex:0,grad:['#3a2270','#12082a']});ctx.save();path(p,1);ctx.clip();ctx.fillStyle='#fff0c0';ctx.fillRect(x-r,y-r,r,2*r);ctx.restore();
 for(let k=0;k<2;k++){const pts=[];for(let i=0;i<14;i++){const a=i*.55+k*3.14,rad=r*(1-i/15);pts.push([x+Math.cos(a)*rad,y+Math.sin(a)*rad])}ink(pts,{w:2.2,color:k?'#ffd060':'#b88aff',taper:.6,amp:0})}
 ink(p,{closed:1,w:2,color:'#1a1030',amp:.2});for(let i=0;i<6;i++){const a=rr(0,6.3);ink([[x+Math.cos(a)*r*1.15,y+Math.sin(a)*r*1.15],[x+Math.cos(a+.3)*r*1.5,y+Math.sin(a+.3)*r*1.5]],{w:1.6,color:'#7a4ad0',taper:.9,amp:0})}}
function demon(x,y,s,c='#b8321f'){const p=[[x-6*s,y-4*s],[x-9*s,y-13*s],[x-3*s,y-8*s],[x+3*s,y-8*s],[x+9*s,y-13*s],[x+6*s,y-4*s],[x+5*s,y+4*s],[x,y+8*s],[x-5*s,y+4*s]];paint(p,c,{tex:0});outline(p,{w:1.1});ctx.fillStyle='#fff0c0';ctx.fillRect(x-4*s,y-2*s,2.8*s,1.6*s);ctx.fillRect(x+1.2*s,y-2*s,2.8*s,1.6*s);thin(x-2.5*s,y+3.5*s,x+2.5*s,y+3.5*s,'#fff0c0',1,.9)}
function ribbon(s,x,y,o={}){const size=o.size||21;ctx.save();ctx.font=`italic ${size}px Z003`;const w=ctx.measureText(s).width+26;ctx.restore();const h=size*1.35,p=[[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2+9,y],[x+w/2,y+h/2],[x-w/2,y+h/2],[x-w/2-9,y]];softShadow(x+2,y+h/2+2,w*.55,4,.3);paint(p,o.bg||'#f6ecd2',{tex:0,grad:['#fbf3de','#e8d8b4']});outline(p,{w:1.5});txt(s,x,y+size*.32,{size,align:'center',bold:1,color:o.color||INK})}
function metroM(x,y){softShadow(x+1,y+7,8,2.4,.3);blob(ell(x,y,7.5,7.5,9),'#2f9a5a',{line:1.2,tex:0});txt('M',x,y+4.5,{size:12,color:'#fff',align:'center',style:'normal',weight:'bold',font:'Ubuntu,sans-serif'})}
function dashed(pts,col='#c0281c',w=2.6){const p=smooth(pts,false,14);let acc=0,on=true,seg=[p[0]];for(let i=1;i<p.length;i++){acc+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);seg.push(p[i]);if(acc>(on?11:6)){if(on&&seg.length>1)ink(seg,{w,color:col,taper:.35,amp:.2});seg=[p[i]];acc=0;on=!on}}}
function carte(X,Y,W,H){ctx.save();ctx.translate(X,Y);srand(101);
 // parchemin de la carte
 const P=[];for(let i=0;i<=40;i++)P.push([i/40*W,rr(-3,3)]);for(let i=0;i<=30;i++)P.push([W+rr(-3,3),i/30*H]);for(let i=40;i>=0;i--)P.push([i/40*W,H+rr(-3,3)]);for(let i=30;i>=0;i--)P.push([rr(-3,3),i/30*H]);
 ctx.save();ctx.shadowColor='rgba(60,35,10,.45)';ctx.shadowBlur=16;ctx.shadowOffsetY=5;path(P);ctx.fillStyle='#e9d9b4';ctx.fill();ctx.restore();paint(P,'#ead9b2',{grad:['#efe0bc','#e2cfa4'],edge:0});
 ctx.save();path(P);ctx.clip();
 for(let i=0;i<60;i++)glow(rr(0,W),rr(0,H),rr(40,160),pick(['#d8c090','#f6ecd0','#cdb486']),.16,'source-over');
 // mer
 const coast=[[W+10,330],[1040,352],[950,392],[900,470],[872,560],[800,640],[742,712],[700,790],[672,860],[660,H+10]];
 const sea=[...coast,[W+10,H+10]];paint(sea,'#7fb4bc',{smooth:0,grad:['#9cc8c8','#6aa2b4','#4f88a4'],edge:0});
 for(let i=0;i<150;i++){const x=rr(680,W),y=rr(340,H);ctx.save();path(sea);ctx.clip();ink([[x,y],[x+6,y-2.5],[x+12,y],[x+18,y-2.5]],{w:1,color:rnd()<.5?'#e8f6f4':'#3f7890',alpha:.5,amp:0});ctx.restore()}
 ink(coast,{w:3.4,color:'#5a4a34',taper:.1});ink(coast.map(q=>[q[0]+7,q[1]+5]),{w:1.2,color:'#f4fbf8',alpha:.8,taper:.1});
 // montagnes au nord
 for(let i=0;i<9;i++){const mx=440+i*84+rr(-20,20),mw=rr(70,120),mh2=rr(34,62),m=[[mx-mw/2,96],[mx-mw*.12,96-mh2],[mx+mw*.06,96-mh2*.86],[mx+mw/2,96]];paint(m,'#9aa8b8',{grad:['#c8d0d8','#8a98a8'],alpha:.85,tex:0});ink([m[0],m[1],m[2],m[3]],{w:1.6,alpha:.8,straight:1});paint([[mx-mw*.2,96-mh2*.74],[mx-mw*.12,96-mh2],[mx+mw*.06,96-mh2*.86],[mx+mw*.12,96-mh2*.6],[mx,96-mh2*.7],[mx-mw*.08,96-mh2*.56]],'#f8f6f0',{tex:0});hatch(m,{gap:6,ang:1.1,alpha:.18})}
 // teintes des quartiers
 const wash=(x,y,rx,ry,c,a=.34)=>{for(let i=0;i<5;i++)glow(x+rr(-rx,rx)*.4,y+rr(-ry,ry)*.4,Math.max(rx,ry)*rr(.7,1.1),c,a*.5,'multiply',ry/rx)};
 wash(250,200,230,170,'#8fae6a',.6);wash(300,520,220,130,'#e0a860',.5);wash(700,300,210,140,'#a890d8',.5);wash(880,560,150,150,'#8aa0a8',.45);
 // rivière et canaux
 const riv=[[330,270],[372,360],[440,440],[520,520],[590,610],[650,700],[706,780]];ink(riv,{w:17,color:'#5a4a34',taper:.15});ink(riv,{w:13,color:'#7fb4bc',taper:.15});ink(riv,{w:2,color:'#e8f6f4',alpha:.6,taper:.5});
 const can=[[440,440],[360,470],[270,470],[170,520],[110,600]];ink(can,{w:9,color:'#5a4a34',taper:.3});ink(can,{w:6,color:'#7fb4bc',taper:.3});
 // grandes rues
 const road=(p,w=7)=>{ink(p,{w:w+2.4,color:'#8a7450',taper:.1,alpha:.8});ink(p,{w,color:'#f0e4c4',taper:.1})};
 road([[120,690],[250,640],[420,600],[560,470],[640,400],[760,380],[900,420]]);road([[330,330],[400,420],[470,470],[560,470]]);road([[560,470],[620,560],[760,600],[860,560]]);road([[640,400],[650,300],[700,220],[800,180]],5);road([[180,440],[250,520],[300,600],[330,700]],5);road([[760,380],[820,300],[900,260],[1000,250]],5);
 // voie ferrée aérienne
 const rail=[[470,150],[560,230],[680,270],[820,330],[900,420],[960,470]];ink(rail,{w:5,color:'#4a4658',taper:.05});const rp=smooth(rail,false,16);for(let i=0;i<rp.length;i+=3)thin(rp[i][0]-3,rp[i][1]-3,rp[i][0]+3,rp[i][1]+3,'#f0e4c4',1.2,.9);
 const O=[];const at=(y,f)=>O.push([y,f]);
 // COLLINE DU TEMPLE
 const hill=[[40,330],[70,230],[130,150],[220,96],[320,110],[400,170],[440,250],[420,320],[330,352],[200,360],[100,356]];blob(hill,'#7f9a5c',{grad:['#9ab070','#6a8a50','#58784a'],line:2.2});
 const h2=[[130,250],[170,170],[240,128],[320,150],[360,220],[330,270],[220,286]];blob(h2,'#8aa862',{grad:['#a8be7a','#789858'],line:1.4,la:.7});hatch(hill,{gap:9,ang:-.5,alpha:.14});glow(380,300,150,'#2a3a2a',.4,'multiply');glow(120,320,110,'#2a3a2a',.3,'multiply');glow(210,130,120,'#fff6c0',.35,'source-over');ctx.save();path(hill,1);ctx.clip();for(const yy of[214,300]){const g=ctx.createLinearGradient(0,yy-16,0,yy+16);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,252,240,.4)');g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.fillRect(30,yy-16,420,32)}ctx.restore();
 for(let i=0;i<5;i++)ink([[80+i*40,340-i*6],[150+i*36,330-i*10],[230+i*30,340-i*8]],{w:1,alpha:.3});
 const st=[[352,342],[330,300],[348,262],[306,236],[322,200],[282,176],[262,150]];ink(st,{w:9,color:'#5a4a34',taper:.05});ink(st,{w:6.5,color:'#d8d0bc',taper:.05});const sp=smooth(st,false,14);for(let i=0;i<sp.length;i+=2)thin(sp[i][0]-3.4,sp[i][1],sp[i][0]+3.4,sp[i][1],'#5a4a34',.8,.8);
 srand(7);for(let i=0;i<110;i++){const a=rr(0,6.3),k=Math.sqrt(rnd()),x=240+Math.cos(a)*k*180,y=236+Math.sin(a)*k*110;let ok=true;for(const q of sp)if(Math.hypot(q[0]-x,q[1]-y)<15)ok=false;if(Math.hypot(x-258,y-126)<44)ok=false;if(ok)at(y,()=>mtree(x,y,rr(8,12),pick(['#c94a2a','#e07a2a','#e8a03a','#4f7d50','#3f6a4a','#4f7d50'])))}
 at(338,()=>mgate(352,344,1.3));at(262,()=>mgate(348,264,1.1));at(200,()=>mgate(322,202,1));
 at(150,()=>{/* pagode */const x=258,y=148;softShadow(x+5,y+2,30,7,.4);for(let k=0;k<3;k++){const w=40-k*9,yy=y-k*20;paint(rect(x-w/2+4,yy-14,w-8,14),'#b8402a',{tex:0,ink:1});const r=[[x-w/2-6,yy-12],[x+w/2+6,yy-12],[x+w/2-3,yy-22],[x-w/2+3,yy-22]];paint(r,'#4a5670',{tex:0,grad:['#6a7890','#3a4660']});outline(r,{w:1.2})}ln(x,y-62,x,y-78,{w:2,color:'#d0a84a'})});
 // VIEUX QUARTIER
 srand(12);for(let i=0;i<46;i++){const a=rr(0,6.3),k=Math.sqrt(rnd()),x=292+Math.cos(a)*k*200,y=546+Math.sin(a)*k*112,w=rr(22,34);let ok=true;const rs=[...smooth(riv,false,10),...smooth(can,false,10)];for(const q of rs)if(Math.hypot(q[0]-(x+w/2),q[1]-(y-8))<24)ok=false;if(Math.hypot(x-250,y-640)<34)ok=false;if(ok)at(y,()=>mh(x,y,w,{col:pick(['#8a5c3c','#7b5239','#9a6a44','#d8c8a4']),rc:pick(['#5a6784','#4d5873','#66739a'])}))}
 for(let i=0;i<10;i++){const x=rr(120,480),y=rr(460,650);at(y,()=>mtree(x,y,rr(7,10),pick(['#4f7d50','#e89ab0','#6a9a50'])))}
 at(700,()=>{for(const[a,b,c,d]of[[150,560,250,580],[260,520,360,548],[330,600,440,574]]){ink([[a,b-22],[(a+c)/2,(b+d)/2-12],[c,d-22]],{w:1,color:'#2a1a12',taper:.1});for(let k=0;k<5;k++){const t=(k+.5)/5,px=a+(c-a)*t,py=b-22+(d-b)*t+10*4*t*(1-t)*.5+2;glow(px,py,8,'#ff9a40',.5,'source-over');blob(ell(px,py+2,2.6,3.2,7),k%2?'#df3a22':'#f0d890',{line:.7,tex:0})}}});
 // CENTRE AUX NÉONS
 srand(31);const NC=['#ff4ad0','#35e0ff','#ffd23a','#7dff5a','#ff6a4a'];for(let i=0;i<26;i++){const a=rr(0,6.3),k=Math.sqrt(rnd()),x=716+Math.cos(a)*k*160,y=312+Math.sin(a)*k*84,w=rr(17,28),h=rr(34,84);if(Math.hypot(x-776,y-252)>40)at(y,()=>mt(x,y,w,h,{col:pick(['#5a5a84','#4a5078','#6a5a8c','#4f6080']),neon:rnd()<.7?pick(NC):0}))}
 at(318,()=>{mt(702,318,34,132,{col:'#3f4878',neon:'#ff4ad0',ant:30});const sx=706,sy=220;paint(rect(sx,sy,26,18),'#ff5a8a',{tex:0,grad:['#ff5a6a','#7a2a9a'],ink:1});});
 // PORT
 srand(44);at(520,()=>{for(const[x,y,w]of[[792,470,58],[858,440,54],[900,516,60],[820,540,50]]){softShadow(x+w/2+4,y+2,w*.6,5,.3);paint(rect(x,y-20,w,20),'#9a8a7a',{grad:['#b0a090','#7a6c5e'],ink:1.1,tex:0});const n=3;for(let k=0;k<n;k++){const a=x+k*w/n,r=[[a,y-20],[a+w/n,y-20],[a+w/n,y-27],[a+3,y-33]];paint(r,k%2?'#6a7a84':'#5a6a74',{tex:0});outline(r,{w:.9})}}});
 at(600,()=>{const cs=['#c8402a','#3a6fb0','#e8a03a','#3f8a6a','#d8d0c0'];for(let r=0;r<3;r++)for(let k=0;k<6;k++){if(rnd()<.85){const x=770+k*20-r*10,y=590+r*17+k*3;softShadow(x+10,y+1,12,3,.3);for(let q=0;q<(rnd()<.5?2:1);q++){paint(rect(x,y-10-q*9,18,10),pick(cs),{tex:0,ink:.8});thin(x+6,y-10-q*9,x+6,y-q*9,INK,.5,.5);thin(x+12,y-10-q*9,x+12,y-q*9,INK,.5,.5)}}}});
 const crane=(x,y,s,m=1)=>{softShadow(x+10,y+2,22*s,5,.35);for(const k of[-8,8])ln(x+k*s,y,x+k*s*.5,y-50*s,{w:2.4*s,color:'#c8402a',taper:.1});for(let q=1;q<4;q++)thin(x-8*s+q*1.2,y-q*12*s,x+8*s-q*1.2,y-q*12*s-6*s,'#8f2a1c',1.3,.9);ln(x-22*s*m,y-50*s,x+44*s*m,y-56*s,{w:3*s,color:'#c8402a',taper:.1});ln(x,y-64*s,x+44*s*m,y-56*s,{w:1.2*s,color:'#3a2c28'});ln(x,y-64*s,x-22*s*m,y-50*s,{w:1.2*s,color:'#3a2c28'});ln(x,y-50*s,x,y-64*s,{w:2*s,color:'#c8402a'});thin(x+34*s*m,y-55*s,x+34*s*m,y-30*s,'#3a2c28',1,.9);paint(rect(x+34*s*m-4,y-30*s,8,5),'#3a6fb0',{tex:0,ink:.7})};
 at(562,()=>crane(884,566,1.5));at(642,()=>crane(812,650,1.3,-1));
 at(700,()=>{for(const[a,b,c,d]of[[872,560,960,600],[800,640,890,690],[742,712,820,770]]){paint([[a,b-5],[c,d-5],[c,d+5],[a,b+5]],'#a88a60',{tex:0});outline([[a,b-5],[c,d-5],[c,d+5],[a,b+5]],{w:1.1});for(let k=1;k<8;k++)thin(a+(c-a)*k/8,b-5+(d-b)*k/8,a+(c-a)*k/8,b+5+(d-b)*k/8,'#5a4020',.7,.6)}});
 const boat=(x,y,s,c,sail)=>{softShadow(x,y+5*s,20*s,4*s,.3);const h=[[x-18*s,y-3*s],[x+20*s,y-3*s],[x+13*s,y+5*s],[x-13*s,y+5*s]];paint(h,c,{tex:0,grad:[lt(c,.2),dk(c,.2)]});outline(h,{w:1.2});if(sail){ln(x,y-3*s,x,y-28*s,{w:1.6});paint([[x+2,y-27*s],[x+15*s,y-7*s],[x+2,y-7*s]],'#f4ecd8',{tex:0,ink:.9});paint([[x-2,y-24*s],[x-11*s,y-7*s],[x-2,y-7*s]],'#e8d8b8',{tex:0,ink:.9})}else{paint(rect(x-6*s,y-11*s,13*s,8*s),'#f0e8d8',{tex:0,ink:.9});paint(rect(x-1*s,y-16*s,4*s,5*s),'#c8402a',{tex:0,ink:.7})}ink([[x-22*s,y+7*s],[x-8*s,y+9*s],[x+8*s,y+7*s],[x+24*s,y+9*s]],{w:1,color:'#f4fbf8',alpha:.8})};
 at(900,()=>{boat(1000,560,1.5,'#3a4a6a');boat(930,700,1,'#8a4a2a',1);boat(1060,720,.9,'#3f6a5a',1);boat(850,820,1.1,'#c8402a');boat(780,900,.8,'#5a4a3a',1);
  /* phare */const x=1052,y=470;blob([[x-40,y+8],[x-10,y-6],[x+30,y],[x+44,y+14],[x+10,y+24],[x-30,y+20]],'#a8a08a',{line:1.6,grad:['#c0b8a0','#8a8270']});paint([[x-7,y+6],[x+7,y+6],[x+4.5,y-44],[x-4.5,y-44]],'#f4ecd8',{tex:0,ink:1.2});paint([[x-6.2,y-8],[x+6.2,y-8],[x+5.4,y-22],[x-5.4,y-22]],'#c8402a',{tex:0});paint(rect(x-6,y-52,12,8),'#ffe27a',{tex:0,ink:1});paint([[x-8,y-52],[x+8,y-52],[x,y-62]],'#3a4660',{tex:0,ink:1});ctx.save();ctx.globalAlpha=.4;ctx.fillStyle='#fff2b0';ctx.beginPath();ctx.moveTo(x+6,y-48);ctx.lineTo(x+110,y-78);ctx.lineTo(x+110,y-28);ctx.fill();ctx.restore();
  /* quelque chose dans l'eau */const sx=1010,sy=850;for(let k=0;k<3;k++)ink([[sx+k*38,sy],[sx+10+k*38,sy-16],[sx+24+k*38,sy]],{w:7-k*1.5,color:'#2a3a52',taper:.5});demon(sx-10,sy-12,1.1,'#2a3a52');for(let k=0;k<5;k++)ink(ell(sx+50,sy+4,30+k*14,6+k*3,10).slice(0,6),{w:.8,color:'#f4fbf8',alpha:.5})});
 for(const[gx,gy]of[[980,400],[1004,410],[956,430],[1080,620]])ink([[gx-6,gy-2],[gx,gy+2],[gx+6,gy-2]],{w:1.4,amp:0});
 // faubourg entre rivière et port, rizières, arbres le long de l'eau
 srand(64);for(let i=0;i<34;i++){const a=rr(0,6.3),k=Math.sqrt(rnd()),x=690+Math.cos(a)*k*120,y=600+Math.sin(a)*k*100,w=rr(20,30);let ok=x<728&&!(x>690&&y>640);for(const q of smooth(riv,false,10))if(Math.hypot(q[0]-(x+w/2),q[1]-(y-8))<26)ok=false;if(ok)at(y,()=>mh(x,y,w,{col:pick(['#8a5c3c','#9a8a7a','#d8c8a4','#7b5239']),rc:pick(['#5a6784','#6a5a50','#66739a','#7a4a3a'])}))}
 for(const[fx,fy,fw,fh]of[[596,792,70,44],[520,712,60,40],[570,850,56,36],[900,300,90,50],[1000,330,80,46],[960,236,80,44],[520,300,70,40],[470,230,64,40]]){const f=[[fx,fy],[fx+fw,fy-8],[fx+fw+12,fy+fh-8],[fx+12,fy+fh]];paint(f,pick(['#a8c080','#c0c878','#98b488']),{alpha:.85,ink:{w:1,alpha:.7}});for(let k=1;k<5;k++)thin(fx+k*fw/5,fy-k*1.6,fx+12+k*fw/5,fy+fh-k*1.6,'#5a7a44',.8,.5);thin(fx+6,fy+fh/2-2,fx+fw+6,fy+fh/2-8,'#5a7a44',.8,.5)}
 for(const[hx,hy]of[[930,372],[1010,300],[560,346],[500,280],[610,880]])at(hy,()=>mh(hx,hy,26,{col:'#9a6a44',rc:'#7a6a50'}));
 srand(65);for(const q of smooth(riv,false,3)){if(rnd()<.55){const sdd=rnd()<.5?-1:1,x=q[0]+sdd*rr(16,22),y=q[1]+rr(-4,8);at(y,()=>mtree(x,y,rr(6,9),pick(['#e89ab0','#4f7d50','#6a9a50','#f4c0cc'])))}}
 for(let i=0;i<26;i++){const x=rr(430,1100),y=rr(120,330);if(Math.hypot((x-716)/190,(y-300)/120)>1&&y<470)at(y,()=>mtree(x,y,rr(6,9),pick(['#4f7d50','#3f6a4a','#6a9a50'])))}
 // ponts
 at(444,()=>{for(const[x,y,a]of[[452,452,-.7],[606,628,-.7],[232,494,.5]]){ctx.save();ctx.translate(x,y);ctx.rotate(a);paint(rect(-16,-5,32,10),'#b8402a',{tex:0,ink:1.1});for(let k=-12;k<14;k+=5)thin(k,-5,k,5,'#3a1410',.7,.7);ctx.restore()}});
 // LE REPAIRE
 at(470,()=>{ctx.save();ctx.translate(556,474);ctx.scale(1.4,1.4);ctx.translate(-556,-474);const x=556,y=474;glow(x,y-30,60,'#ffd060',.4,'source-over');mt(x-22,y,38,36,{col:'#7a6a6a'});softShadow(x+10,y-30,14,3,.3);for(const k of[-7,7])ln(x+k,y-40,x+k,y-52,{w:1.8,color:'#3a2c28'});paint(rect(x-10,y-72,20,22),'#a87448',{tex:0,ink:1.2,grad:['#7a5236','#b88050'],horiz:1});paint([[x-12,y-71],[x,y-84],[x+12,y-71]],'#5a6270',{tex:0,ink:1.1});
  ln(x+10,y-70,x+10,y-104,{w:1.6});const f=[[x+10,y-104],[x+40,y-99],[x+33,y-93],[x+40,y-86],[x+10,y-90]];paint(f,'#d0342a',{tex:0,ink:1.1});blob(ell(x+22,y-95.5,4.4,4.4,8),'#f4efe2',{line:.8,tex:0});ctx.fillStyle='#17132a';ctx.beginPath();ctx.arc(x+22,y-95.5,4,-1.57,1.57);ctx.fill();glow(x,y-58,30,'#ffd060',.35,'source-over');ctx.restore()});
 O.sort((a,b)=>a[0]-b[0]).forEach(o=>o[1]());
 ctx.save();ctx.translate(0,-26);
 // SOUS LA VILLE : coupe du métro et des égouts
 srand(88);const cx=310,cy=806,ug=ell(cx,cy,262,82,22).map(q=>[q[0]+rr(-9,9),q[1]+rr(-7,7)]);softShadow(cx,cy+8,280,100,.35);blob(ug,'#3a2c2a',{grad:['#5a4438','#2a2024','#1a1620'],line:3,lc:'#3a2a1c'});
 ctx.save();path(ug,1);ctx.clip();for(let i=0;i<80;i++)blob(ell(rr(40,580),rr(710,900),rr(2,6),rr(1.5,4),6),pick(['#6a5444','#4a3a30','#7a6a58']),{line:0,tex:0,alpha:.7});
 const tun=[[40,790],[180,772],[330,768],[470,776],[590,800]];ink(tun,{w:40,color:'#15121c',taper:0});ink(tun,{w:34,color:'#4a4a5e',taper:0});ink(tun.map(q=>[q[0],q[1]+11]),{w:9,color:'#2a2834',taper:0});const tp=smooth(tun,false,20);for(let i=0;i<tp.length;i+=2)thin(tp[i][0],tp[i][1]+8,tp[i][0],tp[i][1]+15,'#8a8494',1,.8);for(let i=3;i<tp.length;i+=9)ink(ell(tp[i][0],tp[i][1]-2,3,15,8).slice(0,5),{w:1,color:'#2a2834',alpha:.7});
 // rame
 const tx=250,ty=771;for(let k=0;k<3;k++){const a=tx+k*46;paint([[a,ty-12],[a+42,ty-12-(k==2?-1:0)],[a+43,ty+7],[a,ty+7]],'#d8dce6',{tex:0,grad:['#f0f2f6','#a8aebc'],ink:1.1});paint(rect(a,ty+1,43,3),'#2f9a5a',{tex:0});for(let q=0;q<4;q++)paint(rect(a+4+q*9.5,ty-9,7,7),'#ffe2a0',{tex:0})}glow(tx+150,ty,30,'#fff2b0',.5,'source-over');
 // égouts
 const sew=[[60,850],[200,846],[300,862],[430,850],[560,860]];ink(sew,{w:24,color:'#15121c',taper:0});ink(sew,{w:19,color:'#5a5248',taper:0});ink(sew.map(q=>[q[0],q[1]+5]),{w:8,color:'#4f8a6a',taper:0});ink(sew.map(q=>[q[0],q[1]+4]),{w:1.2,color:'#bfe8c8',alpha:.6,taper:.3});
 for(const[x,y]of[[170,812],[420,818]]){ink([[x,y-22],[x,y+26]],{w:9,color:'#15121c',taper:0,straight:1});ink([[x,y-22],[x,y+26]],{w:6,color:'#7a8a8e',taper:0,straight:1});ink(ell(x,y,7,7,8),{closed:1,w:1.6,color:'#c8402a'})}
 for(const[x,y]of[[120,842],[500,848],[352,852]]){ctx.fillStyle='#ffe66a';ctx.fillRect(x,y,2,1.6);ctx.fillRect(x+4,y,2,1.6)}
 ctx.restore();ink(ug,{closed:1,w:3,color:'#3a2a1c'});
 ctx.restore();
 // entrées de métro et pointillés vers la coupe
 for(const[x,y,tx2,ty2]of[[250,640,250,700],[640,440,470,706],[790,580,540,734]]){metroM(x,y);const p=smooth([[x,y+9],[(x+tx2)/2+10,(y+ty2)/2],[tx2,ty2]],false,12);for(let i=0;i<p.length;i+=2){ctx.fillStyle='#2f9a5a';ctx.beginPath();ctx.arc(p[i][0],p[i][1],1.5,0,6.3);ctx.fill()}}
 // chemins depuis le repaire
 const R0=[556,440];dashed([[540,470],[470,500],[380,530],[300,560]]);dashed([[580,468],[680,520],[780,560],[850,590]]);dashed([[590,440],[640,390],[700,350],[760,318]]);dashed([[548,480],[500,580],[440,650],[404,706]]);dashed([[530,440],[460,380],[400,340],[360,346]]);
 // portails et grands démons
 const PT=[[262,592,1,'Lanternes'],[900,628,2,'Marées'],[790,300,3,'Néons'],[402,786,4,'Rails'],[212,150,5,'Sceau']];for(const[x,y,n]of PT){portal(x,y,17);demon(x+27,y-17,1.15);ctx.save();ctx.fillStyle='#f6ecd2';ctx.beginPath();ctx.arc(x-24,y-16,10,0,6.3);ctx.fill();ctx.restore();ink(ell(x-24,y-16,10,10,9),{closed:1,w:1.6,color:'#b8321f',amp:.2});txt(String(n),x-24,y-10.5,{size:16,color:'#b8321f',align:'center',style:'normal',weight:'bold',font:'Ubuntu,sans-serif'})}
 // nuages aux bords, rose des vents
 const cloud=(x,y,s)=>{const p=[];for(let i=0;i<7;i++)p.push([x+i*22*s,y+Math.sin(i*1.9)*7*s-(i%2)*12*s]);for(let i=6;i>=0;i--)p.push([x+i*22*s,y+12*s+Math.cos(i*1.3)*4*s]);blob(p,'#f8f2e2',{line:1.4,la:.7,alpha:.9,tex:0});ink([[x+20*s,y+4*s],[x+50*s,y+1*s],[x+60*s,y+7*s],[x+48*s,y+9*s]],{w:1,alpha:.5})};
 cloud(20,56,1.2);cloud(430,96,1.1);cloud(-30,400,1);cloud(900,104,1.3);cloud(600,930,1.2);
 const rx=1050,ry=180;for(let i=0;i<8;i++){const a=i*.785-1.57,l=i%2?16:34;paint([[rx,ry],[rx+Math.cos(a-.22)*9,ry+Math.sin(a-.22)*9],[rx+Math.cos(a)*l,ry+Math.sin(a)*l],[rx+Math.cos(a+.22)*9,ry+Math.sin(a+.22)*9]],i%2?'#d8c090':(i==0?'#b8321f':'#3a2c28'),{tex:0,ink:.9})}ink(ell(rx,ry,22,22,12),{closed:1,w:1.1,alpha:.7});txt('N',rx,ry-40,{size:19,align:'center',bold:1});
 // noms
 ribbon('Colline du Temple',170,300);ribbon('Vieux quartier des Lanternes',226,424,{size:20});ribbon('Centre des Néons',770,196);ribbon('Le Port',975,520);ribbon('Métro & Égouts — sous toute la ville',300,884,{size:19});
 ribbon('LE REPAIRE',470,402,{size:20,color:'#b8321f'});arrow([[500,416],[516,424],[530,430]],{color:'#b8321f',w:1.6,s:6});
 txt('le sceau brisé',300,62,{size:18,color:'#b8321f'});arrow([[296,66],[262,78],[236,112]],{color:'#b8321f',w:1.3,s:6});txt('train aérien',488,138,{size:16,color:'#4a4658',rot:.62});txt('rivière Kagami',548,640,{size:17,color:'#2f6078',rot:.9});
 txt('baie de Tsukihama',880,770,{size:22,color:'#2f6078',rot:-.12});txt('« il y a quelque chose là-dessous »',930,900,{size:15,color:'#2a3a52'});
 ctx.restore();outline(P,{w:2.4,bow:.001});ctx.restore()}
